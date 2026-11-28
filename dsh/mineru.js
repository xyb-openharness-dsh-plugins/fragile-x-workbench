/**
 * MinerU 六部件（脆性 X 综合征 · 小脆宝 FragxPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 家长核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.fragile-x-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'FMR1_CGG_REPEAT_UPPER', names: ['FMR1 CGG重复数', 'CGG重复数', 'CGG定量主峰', 'FMR1_CGG_REPEAT_UPPER'] },
  { code: 'FMR1_METHYLATION_PCT', names: ['FMR1甲基化比例', '启动子甲基化', '甲基化率', 'FMR1_METHYLATION_PCT'] },
  { code: 'FMRP_BLOOD_EXPRESSION_PCT', names: ['FMRP蛋白表达', 'FMRP表达率', 'FMRP', 'FMRP_BLOOD_EXPRESSION_PCT'] },
  { code: 'VINELAND_ABC_SCORE', names: ['Vineland-3综合分', 'Vineland综合分', 'VINELAND_ABC_SCORE'] },
  { code: 'VINELAND_COMM_SCORE', names: ['Vineland沟通', 'Vineland沟通标准分', 'VINELAND_COMM_SCORE'] },
  { code: 'VINELAND_DAILY_SCORE', names: ['Vineland日常生活', 'Vineland日常技能', 'VINELAND_DAILY_SCORE'] },
  { code: 'VINELAND_SOCIAL_SCORE', names: ['Vineland社交', 'Vineland社会化', 'VINELAND_SOCIAL_SCORE'] },
  { code: 'ABCC_FX_IRRITABILITY', names: ['ABC-C易激惹', '易激惹因子', 'Irritability', 'ABCC_FX_IRRITABILITY'] },
  { code: 'ABCC_FX_HYPERACTIVITY', names: ['ABC-C多动', '多动冲动因子', 'Hyperactivity', 'ABCC_FX_HYPERACTIVITY'] },
  { code: 'ABCC_FX_SOC_AVOIDANCE', names: ['ABC-C社交回避', '社交回避因子', 'Social Avoidance', 'ABCC_FX_SOC_AVOIDANCE'] },
  { code: 'ABCC_FX_LETHARGY', names: ['ABC-C社交退缩', '社交退缩因子', 'Lethargy', 'ABCC_FX_LETHARGY'] },
  { code: 'ABCC_FX_STEREOTYPY', names: ['ABC-C刻板行为', '刻板动作因子', 'Stereotypy', 'ABCC_FX_STEREOTYPY'] },
  { code: 'ABCC_FX_INAPP_SPEECH', names: ['ABC-C不恰当言语', '不恰当言语因子', 'ABCC_FX_INAPP_SPEECH'] },
  { code: 'SENSORY_ANXIETY_OVERLOAD_GRADE', names: ['感统超敏与焦虑过载分级', '感统焦虑过载分级', 'SENSORY_ANXIETY_OVERLOAD_GRADE'] },
  { code: 'WEEKLY_MELTDOWN_COUNT', names: ['每周爆发次数', '焦虑爆发周频次', 'WEEKLY_MELTDOWN_COUNT'] },
  { code: 'MELTDOWN_RECOVERY_MIN', names: ['单次平复时长', '崩溃平复时间', 'MELTDOWN_RECOVERY_MIN'] },
  { code: 'SOCIAL_GAZE_COMMUNICATION_GRADE', names: ['社交眼神与沟通分级', '眼神沟通分级', 'SOCIAL_GAZE_COMMUNICATION_GRADE'] },
  { code: 'SPONTANEOUS_PHRASE_LEN', names: ['自发平均词长', '自发词长', 'SPONTANEOUS_PHRASE_LEN'] },
  { code: 'FUNCTIONAL_VOCAB_COUNT', names: ['功能性词汇量', '功能词汇数', 'FUNCTIONAL_VOCAB_COUNT'] },
  { code: 'SLEEP_HYPERACTIVITY_GRADE', names: ['睡眠与多动分级', '睡眠多动观察分级', 'SLEEP_HYPERACTIVITY_GRADE'] },
  { code: 'SLEEP_LATENCY_MIN', names: ['入睡潜伏期', '夜间入睡时间', '入睡耗时', 'SLEEP_LATENCY_MIN'] },
  { code: 'NIGHT_AWAKENING_COUNT', names: ['夜醒次数', '夜间醒来次数', 'NIGHT_AWAKENING_COUNT'] },
  { code: 'WEEKLY_ST_OT_HOURS', names: ['每周ST+OT课时', '言语感统课时', 'WEEKLY_ST_OT_HOURS'] },
  { code: 'WEEKLY_ABA_SOCIAL_HOURS', names: ['每周ABA/CBT课时', '行为社交课时', 'WEEKLY_ABA_SOCIAL_HOURS'] },
  { code: 'IEP_SUPPORT_ACTIVE_ITEMS', names: ['IEP在用支持项', 'IEP策略数', 'IEP_SUPPORT_ACTIVE_ITEMS'] },
  { code: 'OTITIS_MEDIA_ANNUAL_EPISODES', names: ['中耳炎年发作次数', '分泌性中耳炎', 'OTITIS_MEDIA_ANNUAL_EPISODES'] },
  { code: 'AORTIC_ROOT_ZSCORE', names: ['主动脉根部Z值', '主动脉根部Z-score', 'AORTIC_ROOT_ZSCORE'] },
  { code: 'SEIZURE_MONTHLY_COUNT', names: ['癫痫月发作次数', '月发作次数', 'SEIZURE_MONTHLY_COUNT'] },
  { code: 'HEIGHT_CM', names: ['身高', '身长', 'HEIGHT_CM'] },
  { code: 'WEIGHT_KG', names: ['体重', 'WEIGHT_KG'] },
  { code: 'HEAD_CIRCUMFERENCE_CM', names: ['头围', 'HEAD_CIRCUMFERENCE_CM'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
