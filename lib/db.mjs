/**
 * 小脆宝 FragxPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与吴小凡/郑小朵演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'fmr1_genetic_profiles', 'rehab_iep_med_logs', 'sensory_behavior_logs',
  'language_comm_logs', 'abcc_vineland_logs', 'comorbidity_screens', 'family_carrier_screens',
  'feelings_logs', 'visit_prep_items', 'trials_matches', 'viewpoints', 'reports',
  'hospitals', 'documents', 'meds', 'profile_facts', 'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'fmr1_fmrp_biomarkers', title: '1. FMR1 分子遗传与 FMRP 蛋白表达' },
  { key: 'vineland_adaptive_dev', title: '2. Vineland-3 适应行为与发育评估' },
  { key: 'abcc_fxs_six_factors', title: '3. ABC-C 异常行为量表（FXS 6 因子）' },
  { key: 'sensory_anxiety_diary', title: '4. 感觉统合超敏与焦虑爆发诱因日记' },
  { key: 'language_social_gaze', title: '5. 言语表达与社交注视沟通观察' },
  { key: 'sleep_hyperactivity_track', title: '6. 睡眠节律与日间多动注意追踪' },
  { key: 'rehab_iep_hours', title: '7. 言语/感统康复课时 ST/OT 与 IEP 衔接' },
  { key: 'comorbid_seizure_ent_cardio', title: '8. 共患病筛查（癫痫/中耳炎/心超/斜视）' },
  { key: 'growth_caregiver_qol', title: '9. 生长发育（含头围）与照护观察' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGenetic = db.prepare(`INSERT INTO fmr1_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, cgg_repeat_verbatim, allele_class_verbatim,
       methylation_verbatim, fmrp_protein_verbatim, inheritance_note, caregiver_proxy_text,
       report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insRehab = db.prepare(`INSERT INTO rehab_iep_med_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, weekly_hours,
       modality_text, observation_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insSensory = db.prepare(`INSERT INTO sensory_behavior_logs
      (profile_key, observed_on, timepoint_label, antecedent_tags, observable_behavior, duration_min,
       sensory_overload_level, social_gaze_level, sleep_hyper_level, calming_strategy_note,
       recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLang = db.prepare(`INSERT INTO language_comm_logs
      (profile_key, observed_on, comm_kind, utterance_verbatim, scene_context, partner_role,
       support_used, milestone_flag, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insAbcc = db.prepare(`INSERT INTO abcc_vineland_logs
      (profile_key, assessed_on, abcc_irritability, abcc_social_avoidance, abcc_hyperactivity,
       abcc_stereotypy, abcc_lethargy, abcc_inappropriate_sp, vineland_comm, vineland_daily_living,
       vineland_socialization, assessor_org, report_summary_note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insComorb = db.prepare(`INSERT INTO comorbidity_screens
      (profile_key, screened_on, organ_track, track_title, finding_verbatim, episode_count,
       next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
    const insFamily = db.prepare(`INSERT INTO family_carrier_screens
      (profile_key, relation_label, tested_status, report_date, cgg_repeat_verbatim,
       allele_class_verbatim, lab_org, fxtas_fxpoi_clue_note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.fmr1Record && p.fmr1Record.geneSymbolText) {
        const gp = p.fmr1Record
        insGenetic.run(
          p.id, gp.specimenDate ?? null, gp.geneSymbolText || 'FMR1 (Xq27.3)',
          gp.cggRepeatVerbatim || '', gp.alleleClassVerbatim || '未检测',
          gp.methylationVerbatim ?? null, gp.fmrpProteinVerbatim ?? null,
          gp.inheritanceNote ?? null, gp.caregiverProxyText ?? null,
          gp.reportOrg ?? null, gp.reportRef ?? null, seed.TODAY,
        )
        if (gp.subtypeLabel) insFact.run(p.id, 'fmr1_allele_label', gp.subtypeLabel, seed.TODAY)
      }
      for (const t of p.treatments || []) {
        insRehab.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.weeklyHours ?? null, t.modalityText ?? null, t.observationNote ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const sb of p.sensoryBehaviorLogs || []) {
        insSensory.run(
          p.id, sb.observedOn, sb.timepointLabel || '日常观察', sb.antecedentTags ?? null,
          sb.observableBehavior ?? null, sb.durationMin ?? null, sb.sensoryOverloadLevel ?? null,
          sb.socialGazeLevel ?? null, sb.sleepHyperLevel ?? null, sb.calmingStrategyNote ?? null,
          sb.recorderOrg ?? null, sb.note ?? null, seed.TODAY,
        )
      }
      for (const lg of p.languageCommLogs || []) {
        insLang.run(
          p.id, lg.observedOn, lg.commKind || 'spontaneous', lg.utteranceVerbatim || '',
          lg.sceneContext ?? null, lg.partnerRole ?? null, lg.supportUsed ?? null,
          lg.milestoneFlag ? 1 : 0, lg.note ?? null, lg.private ? 1 : 0,
        )
      }
      for (const av of p.abccVinelandLogs || []) {
        insAbcc.run(
          p.id, av.assessedOn, av.abccIrritability ?? null, av.abccSocialAvoidance ?? null,
          av.abccHyperactivity ?? null, av.abccStereotypy ?? null, av.abccLethargy ?? null,
          av.abccInappropriateSp ?? null, av.vinelandComm ?? null, av.vinelandDailyLiving ?? null,
          av.vinelandSocialization ?? null, av.assessorOrg ?? null, av.reportSummaryNote ?? null,
          av.private ? 1 : 0,
        )
      }
      for (const cm of p.comorbidityScreens || []) {
        insComorb.run(
          p.id, cm.screenedOn, cm.organTrack || 'epilepsy_eeg', cm.trackTitle || '共患病筛查',
          cm.findingVerbatim ?? null, cm.episodeCount ?? null, cm.nextDueNote ?? null,
          cm.org ?? null, cm.note ?? null, cm.private ? 1 : 0,
        )
      }
      for (const fm of p.familyCarrierScreens || []) {
        insFamily.run(
          p.id, fm.relationLabel || '亲属', fm.testedStatus || '未检测', fm.reportDate ?? null,
          fm.cggRepeatVerbatim ?? null, fm.alleleClassVerbatim || '未检测', fm.labOrg ?? null,
          fm.fxtasFxpoiClueNote ?? null, fm.private ? 1 : 0,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '代记家长', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genRow = db.prepare('SELECT * FROM fmr1_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'fmr1_allele_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const fmr1Record = genRow ? {
    specimenDate: genRow.specimen_date,
    geneSymbolText: genRow.gene_symbol_text,
    cggRepeatVerbatim: genRow.cgg_repeat_verbatim,
    alleleClassVerbatim: genRow.allele_class_verbatim,
    methylationVerbatim: genRow.methylation_verbatim,
    fmrpProteinVerbatim: genRow.fmrp_protein_verbatim,
    inheritanceNote: genRow.inheritance_note,
    caregiverProxyText: genRow.caregiver_proxy_text,
    reportOrg: genRow.report_org,
    reportRef: genRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genRow.allele_class_verbatim || '',
  } : null

  const treatments = db.prepare('SELECT * FROM rehab_iep_med_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    weeklyHours: r.weekly_hours,
    modalityText: r.modality_text,
    observationNote: r.observation_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const sensoryBehaviorLogs = db.prepare('SELECT * FROM sensory_behavior_logs WHERE profile_key = ? ORDER BY observed_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    timepointLabel: r.timepoint_label,
    antecedentTags: r.antecedent_tags,
    observableBehavior: r.observable_behavior,
    durationMin: r.duration_min,
    sensoryOverloadLevel: r.sensory_overload_level,
    socialGazeLevel: r.social_gaze_level,
    sleepHyperLevel: r.sleep_hyper_level,
    calmingStrategyNote: r.calming_strategy_note,
    recorderOrg: r.recorder_org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const languageCommLogs = db.prepare('SELECT * FROM language_comm_logs WHERE profile_key = ? ORDER BY observed_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    commKind: r.comm_kind,
    utteranceVerbatim: r.utterance_verbatim,
    sceneContext: r.scene_context,
    partnerRole: r.partner_role,
    supportUsed: r.support_used,
    milestoneFlag: Boolean(r.milestone_flag),
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const abccVinelandLogs = db.prepare('SELECT * FROM abcc_vineland_logs WHERE profile_key = ? ORDER BY assessed_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    assessedOn: r.assessed_on,
    abccIrritability: r.abcc_irritability,
    abccSocialAvoidance: r.abcc_social_avoidance,
    abccHyperactivity: r.abcc_hyperactivity,
    abccStereotypy: r.abcc_stereotypy,
    abccLethargy: r.abcc_lethargy,
    abccInappropriateSp: r.abcc_inappropriate_sp,
    vinelandComm: r.vineland_comm,
    vinelandDailyLiving: r.vineland_daily_living,
    vinelandSocialization: r.vineland_socialization,
    assessorOrg: r.assessor_org,
    reportSummaryNote: r.report_summary_note,
    private: Boolean(r.is_private),
  }))

  const comorbidityScreens = db.prepare('SELECT * FROM comorbidity_screens WHERE profile_key = ? ORDER BY screened_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    organTrack: r.organ_track,
    trackTitle: r.track_title,
    findingVerbatim: r.finding_verbatim,
    episodeCount: r.episode_count,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const familyCarrierScreens = db.prepare('SELECT * FROM family_carrier_screens WHERE profile_key = ? ORDER BY rowid ASC').all(profileKey).map((r) => ({
    id: r.id,
    relationLabel: r.relation_label,
    testedStatus: r.tested_status,
    reportDate: r.report_date,
    cggRepeatVerbatim: r.cgg_repeat_verbatim,
    alleleClassVerbatim: r.allele_class_verbatim,
    labOrg: r.lab_org,
    fxtasFxpoiClueNote: r.fxtas_fxpoi_clue_note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE']),
    isDemo: Boolean(s.is_demo),
    fmr1Record,
    treatments,
    sensoryBehaviorLogs,
    languageCommLogs,
    abccVinelandLogs,
    comorbidityScreens,
    familyCarrierScreens,
    labs,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('患儿姓名/称呼不能为空')
  const key = String(input.profileKey || ('fragx-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建脆性 X 综合征（FXS）家长代记随访档案').trim()
  const headline = String(input.headline || `${name} 的本机家长代记随访档案，可在各模块陆续登记 FMR1 CGG 重复与甲基化报告原文、ABC-C/Vineland 评估、感统焦虑 ABC 日记、言语 OT/ST 课时与家系携带者筛查。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.cggRepeatVerbatim || input.alleleClassVerbatim || input.caregiverProxyText) {
    db.prepare(`INSERT INTO fmr1_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, cgg_repeat_verbatim, allele_class_verbatim, caregiver_proxy_text, created_on)
      VALUES (?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.geneSymbolText || 'FMR1 (Xq27.3)'), String(input.cggRepeatVerbatim || '待补充基因报告原文'), String(input.alleleClassVerbatim || '未检测'), input.caregiverProxyText ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访期',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '家长代记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'rehab_iep') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('康复/IEP或用药观察事件名称不能为空')
    const info = db.prepare(`INSERT INTO rehab_iep_med_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, weekly_hours, modality_text, observation_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.weeklyHours != null && p.weeklyHours !== '' ? Number(p.weeklyHours) : null,
        p.modalityText ?? null, p.observationNote ?? null, p.statusText || '进行中',
        p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'sensory_behavior') {
    const info = db.prepare(`INSERT INTO sensory_behavior_logs
      (profile_key, observed_on, timepoint_label, antecedent_tags, observable_behavior, duration_min, sensory_overload_level, social_gaze_level, sleep_hyper_level, calming_strategy_note, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.observedOn || today, p.timepointLabel || '日常观察', p.antecedentTags ?? null,
        p.observableBehavior ?? null, p.durationMin != null && p.durationMin !== '' ? Number(p.durationMin) : null,
        p.sensoryOverloadLevel != null && p.sensoryOverloadLevel !== '' ? Number(p.sensoryOverloadLevel) : null,
        p.socialGazeLevel != null && p.socialGazeLevel !== '' ? Number(p.socialGazeLevel) : null,
        p.sleepHyperLevel != null && p.sleepHyperLevel !== '' ? Number(p.sleepHyperLevel) : null,
        p.calmingStrategyNote ?? null, p.recorderOrg || '家长代记', p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'language_comm') {
    const utt = String(p.utteranceVerbatim || '').trim()
    if (!utt) throw new Error('语言或非口语观察内容不能为空')
    const info = db.prepare(`INSERT INTO language_comm_logs
      (profile_key, observed_on, comm_kind, utterance_verbatim, scene_context, partner_role, support_used, milestone_flag, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.observedOn || today, p.commKind || 'spontaneous', utt,
        p.sceneContext ?? null, p.partnerRole ?? null, p.supportUsed ?? null,
        p.milestoneFlag ? 1 : 0, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'abcc_vineland') {
    const info = db.prepare(`INSERT INTO abcc_vineland_logs
      (profile_key, assessed_on, abcc_irritability, abcc_social_avoidance, abcc_hyperactivity, abcc_stereotypy, abcc_lethargy, abcc_inappropriate_sp, vineland_comm, vineland_daily_living, vineland_socialization, assessor_org, report_summary_note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.assessedOn || today,
        p.abccIrritability != null && p.abccIrritability !== '' ? Number(p.abccIrritability) : null,
        p.abccSocialAvoidance != null && p.abccSocialAvoidance !== '' ? Number(p.abccSocialAvoidance) : null,
        p.abccHyperactivity != null && p.abccHyperactivity !== '' ? Number(p.abccHyperactivity) : null,
        p.abccStereotypy != null && p.abccStereotypy !== '' ? Number(p.abccStereotypy) : null,
        p.abccLethargy != null && p.abccLethargy !== '' ? Number(p.abccLethargy) : null,
        p.abccInappropriateSp != null && p.abccInappropriateSp !== '' ? Number(p.abccInappropriateSp) : null,
        p.vinelandComm != null && p.vinelandComm !== '' ? Number(p.vinelandComm) : null,
        p.vinelandDailyLiving != null && p.vinelandDailyLiving !== '' ? Number(p.vinelandDailyLiving) : null,
        p.vinelandSocialization != null && p.vinelandSocialization !== '' ? Number(p.vinelandSocialization) : null,
        p.assessorOrg ?? null, p.reportSummaryNote ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'comorbidity') {
    const info = db.prepare(`INSERT INTO comorbidity_screens
      (profile_key, screened_on, organ_track, track_title, finding_verbatim, episode_count, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.organTrack || 'epilepsy_eeg', p.trackTitle || '共患病筛查',
        p.findingVerbatim ?? null, p.episodeCount != null && p.episodeCount !== '' ? Number(p.episodeCount) : null,
        p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'family_carrier') {
    const rel = String(p.relationLabel || '').trim()
    if (!rel) throw new Error('家系关系代称不能为空')
    const info = db.prepare(`INSERT INTO family_carrier_screens
      (profile_key, relation_label, tested_status, report_date, cgg_repeat_verbatim, allele_class_verbatim, lab_org, fxtas_fxpoi_clue_note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, rel, p.testedStatus || '未检测', p.reportDate || null,
        p.cggRepeatVerbatim ?? null, p.alleleClassVerbatim || '未检测',
        p.labOrg ?? null, p.fxtasFxpoiClueNote ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'question', content, p.sourceRef ?? null, 1, p.addedOn || today, p.answeredOn || null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('私密记录内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '代记家长', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物名称不能为空')
    const info = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
      .run(key, name, p.schedule ?? '以处方为准', p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('文件名称不能为空')
    const info = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('不支持的记录类型：' + kind)
}
