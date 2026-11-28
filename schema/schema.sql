/* 脆性 X 综合征（Fragile X Syndrome，FXS · 小脆宝 FragxPal · 罕见病 R3 #29）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是家长代记与科普视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 脆性 X 综合征（FXS）数据层红线（0 主观判断列）：
 *   A. 全库不设任何主观判断类、综合评分推算类或入选资格类列名；
 *   B. FMR1 CGG 重复数、甲基化比例、FMRP 蛋白表达与家系前突变/全突变档位一律原话照录，工作台绝不推算分档或扩增概率；
 *   C. 9 大分组 27 项核心指标（含 SENSORY_ANXIETY_OVERLOAD_GRADE / SOCIAL_GAZE_COMMUNICATION_GRADE / SLEEP_HYPERACTIVITY_GRADE 离散散点）仅存客观观察与评估报告原值，不合成发育商或总分；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 5岁6个月 · FMR1全突变(CGG>200) · 吴妈妈代记 / 9岁2个月 · FMR1杂合全突变嵌合 · 郑爸爸代记）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- FXS 分子确诊或随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「FMR1 分子确诊随访起点」「学龄融合与 IEP 随访起点」
  action_plan   TEXT,            -- 医生随访与应急处置计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025 / GeneReviews / FORWARD 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验、评估与观察指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 确诊基线 / 康复第3个月 / 学龄期随访 / 半年度评估 / 年度MDT随访
  value         REAL,            -- 数值型测量/评估/观察原值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- TP-PCR与Southern杂交 / 发育行为门诊量表 / 家长ABC日记 / 康复课时统计 / 门诊测量
  org           TEXT,            -- 检验/评估机构或「家长代记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、脆性 X 综合征（FXS）家长代记专属临床与教育实体（7） ---------- */

/* 1. FMR1 基因 CGG 重复、甲基化与 FMRP 蛋白表达报告原话照录 */
CREATE TABLE IF NOT EXISTS fmr1_genetic_profiles (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date          TEXT,            -- 基因检测或确诊报告日期
  gene_symbol_text       TEXT NOT NULL,   -- FMR1 (Xq27.3) 报告原文
  cgg_repeat_verbatim    TEXT NOT NULL,   -- CGG 重复数原文（如「>200 全突变」「29 / >200 杂合全突变」，绝不数值推导）
  allele_class_verbatim  TEXT NOT NULL,   -- 照抄报告档位（全突变 / 前突变 / 中间型 / 正常 / 未检测）
  methylation_verbatim   TEXT,            -- 甲基化状态与嵌合比例报告原文
  fmrp_protein_verbatim  TEXT,            -- FMRP 蛋白表达检测报告原文（若有）
  inheritance_note       TEXT,            -- 母系/父系家系验证与遗传咨询摘要原话
  caregiver_proxy_text   TEXT,            -- 代记家长称谓与家庭照护分工
  report_org             TEXT,
  report_ref             TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER,
  created_on             TEXT
);

/* 2. 言语 ST / 作业 OT 康复训练、学校 IEP 教育支持与对症用药观察窗口历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS rehab_iep_med_logs (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- st_speech_therapy / ot_sensory_therapy / iep_school_support / parent_behavior_coaching / symptom_med_window / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 训练安排、IEP 支持方式或照处方抄录的用药变更原话（不给剂量建议）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示持续执行/观察中
  weekly_hours     REAL,              -- 每周康复或资源教室支持课时（小时/周）
  modality_text    TEXT,              -- 呈现/执行方式（视觉日程 / 提前预告 / 降噪环境 / 一对一康复 / 照处方观察窗）
  observation_note TEXT,              -- 观察窗口内的日常反应与副作用/配合度事实记录
  status_text      TEXT,              -- 进行中 / 观察窗口内 / 已完成 / 已调整
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 3. 感统超敏、焦虑爆发 ABC 前因日记与日常表达面观察（分轨不合成总分） */
CREATE TABLE IF NOT EXISTS sensory_behavior_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on              TEXT NOT NULL,
  timepoint_label          TEXT NOT NULL,   -- 家庭日常 / 幼儿园过渡 / 校园课堂 / 公共场所 / 夜间入睡
  antecedent_tags          TEXT,            -- 前因触发因素（噪音 / 人多 / 活动转换 / 等待 / 身体不适 / 社交要求）
  observable_behavior      TEXT,            -- 可观察行为表现（捂耳 / 尖叫 / 咬手 / 跑开 / 重复提问 / 回避视线）
  duration_min             REAL,            -- 持续时长（分钟）
  sensory_overload_level   INTEGER,         -- 感统超敏与焦虑过载观察分级（0–4 离散节点）
  social_gaze_level        INTEGER,         -- 社交眼神接触与沟通参与分级（0–4 离散节点）
  sleep_hyper_level        INTEGER,         -- 睡眠干扰与日间多动观察分级（0–4 离散节点）
  calming_strategy_note    TEXT,            -- 安抚与环境调整动作及后续状态原话
  recorder_org             TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER,
  created_on               TEXT
);

/* 4. 语言与沟通四类分轨观察记录（自发 / 仿说 / 理解 / 非口语，原话照录） */
CREATE TABLE IF NOT EXISTS language_comm_logs (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on         TEXT NOT NULL,
  comm_kind           TEXT NOT NULL,   -- spontaneous / echolalia / comprehension / nonverbal
  utterance_verbatim  TEXT NOT NULL,   -- 孩子原话或非口语沟通动作照录（不润色）
  scene_context       TEXT,            -- 发生场景（早餐 / 放学路上 / 绘本共读 / 资源教室）
  partner_role        TEXT,            -- 互动对象（妈妈 / 爸爸 / 言语治疗师 / 资源教师）
  support_used        TEXT,            -- 辅助方式（无 / 视觉日程 / 手势提示 / 视觉计时器）
  milestone_flag      INTEGER NOT NULL DEFAULT 0, -- 是否记为重要沟通里程碑事实（仅勾选+日期，不做达成率）
  note                TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 5. ABC-C FXS 6 因子与 Vineland-3 适应行为评估报告原值台账（仅照录机构报告） */
CREATE TABLE IF NOT EXISTS abcc_vineland_logs (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on              TEXT NOT NULL,
  abcc_irritability        REAL,            -- ABC-C 易激惹
  abcc_social_avoidance    REAL,            -- ABC-C 社交回避（FXS 特异因子）
  abcc_hyperactivity       REAL,            -- ABC-C 多动
  abcc_stereotypy          REAL,            -- ABC-C 刻板行为
  abcc_lethargy            REAL,            -- ABC-C 社交退缩
  abcc_inappropriate_sp    REAL,            -- ABC-C 不恰当言语
  vineland_comm            REAL,            -- Vineland 沟通标准分（照录报告）
  vineland_daily_living    REAL,            -- Vineland 日常生活技能标准分（照录报告）
  vineland_socialization   REAL,            -- Vineland 社交标准分（照录报告）
  assessor_org             TEXT,
  report_summary_note      TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 6. 共患病独立随访轨道：癫痫 EEG / 复发性中耳炎 / 心脏二尖瓣脱垂 / 眼科斜视与屈光（无总评） */
CREATE TABLE IF NOT EXISTS comorbidity_screens (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on           TEXT NOT NULL,
  organ_track           TEXT NOT NULL,   -- epilepsy_eeg / ent_otitis / cardiac_mvp / ophthalmology_strabismus
  track_title           TEXT NOT NULL,   -- 轨道展示标题
  finding_verbatim      TEXT,            -- 脑电图 / 耳鼻喉听力 / 心超 / 眼科屈光斜视检查报告原文摘录
  episode_count         REAL,            -- 阶段发作次数（如近 12 月中耳炎次数或近 6 月癫痫发作次数，无则 NULL）
  next_due_note         TEXT,            -- 下次专科复查安排原话
  org                   TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* 7. 家系 FMR1 携带者筛查清单（只记录关系代称与检测状态，不存电话/住址、不推算扩增概率） */
CREATE TABLE IF NOT EXISTS family_carrier_screens (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  relation_label        TEXT NOT NULL,   -- 关系代称（本人 / 母亲 / 父亲 / 外祖母 / 姨母 / 兄弟姐妹等，不填电话住址）
  tested_status         TEXT NOT NULL,   -- 已检测 / 未检测 / 不清楚（严格三值）
  report_date           TEXT,            -- 报告日期，未检测则 NULL
  cgg_repeat_verbatim   TEXT,            -- 报告 CGG 原文（如「约 96」「>200」，未测则 NULL）
  allele_class_verbatim TEXT NOT NULL,   -- 全突变 / 前突变 / 中间型 / 正常 / 未检测（照抄报告）
  lab_org               TEXT,
  fxtas_fxpoi_clue_note TEXT,            -- 家属自述线索（如早绝经史、60岁后意向性震颤线索，仅事实备注不作推论）
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / caregiver_fatigue / school_inclusion / family_carrier_emotion
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 幼儿园/小学融合沟通压力 / 母亲前突变心理调适 / 夜间陪护疲惫
  body          TEXT NOT NULL,
  author        TEXT,            -- 代记家长（吴妈妈 / 郑爸爸）
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 ABC-C 变化 / 言语 OT 课时衔接 / 家系遗传咨询 / 共患病复查）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- FMR1基因检测报告 / ABC-C与Vineland评估 / 脑电图与心超 / 康复IEP计划
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录（以处方为准）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_fmr1_genetic_profile ON fmr1_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_rehab_iep_med_profile ON rehab_iep_med_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_sensory_behavior_profile ON sensory_behavior_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_language_comm_profile ON language_comm_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_abcc_vineland_profile ON abcc_vineland_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_comorbidity_screens_profile ON comorbidity_screens(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_family_carrier_profile ON family_carrier_screens(profile_key, tested_status);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
