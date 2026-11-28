/* 小脆宝 FragxPal · 脆性 X 综合征（Fragile X Syndrome，FXS · 罕见病 R3 #29）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者访谈 · 0 临床审核；以下双患儿家长代记档案均为贴合《86个罕见病病种诊疗指南（2025年版）》第29项、GeneReviews FMR1 Disorders 与 CDC 公开资料的虚构合成示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'fmr1_fmrp_biomarkers', title: '1. FMR1 分子遗传与 FMRP 蛋白表达' },
    { key: 'vineland_adaptive_dev', title: '2. Vineland-3 适应行为与发育评估' },
    { key: 'abcc_fxs_six_factors', title: '3. ABC-C 异常行为量表（FXS 6 因子）' },
    { key: 'sensory_anxiety_diary', title: '4. 感觉统合超敏与焦虑爆发诱因日记' },
    { key: 'language_social_gaze', title: '5. 言语表达与社交注视沟通观察' },
    { key: 'sleep_hyperactivity_track', title: '6. 睡眠节律与日间多动注意追踪' },
    { key: 'rehab_iep_hours', title: '7. 言语/感统康复课时 ST/OT 与 IEP 衔接' },
    { key: 'comorbid_seizure_ent_cardio', title: '8. 共患病筛查（癫痫/中耳炎/心超/斜视）' },
    { key: 'growth_caregiver_qol', title: '9. 生长发育（含头围）与照护观察' }
  ]

  var METRIC_DEFS = [
    /* 组 1：FMR1 分子遗传与 FMRP 蛋白表达 */
    {
      key: 'FMR1_CGG_REPEAT_UPPER',
      title: 'FMR1 CGG 重复数定量主峰（报告值）',
      shortTitle: 'FMR1 CGG主峰',
      category: 'fmr1_fmrp_biomarkers',
      unit: '次重复',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1e5a8a',
      ctcaeTerm: 'FMR1 CGG repeat',
      note: '仅抄录 TP-PCR / Southern 杂交分子报告定量主峰；工作台不以数值推算分档或扩增概率（分档一律照抄报告原文）。'
    },
    {
      key: 'FMR1_METHYLATION_PCT',
      title: 'FMR1 启动子甲基化比例（报告值）',
      shortTitle: 'FMR1甲基化率',
      category: 'fmr1_fmrp_biomarkers',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: 'FMR1 methylation',
      note: '全突变常伴高甲基化导致 FMR1 转录沉默；女性因双 X 随机失活或嵌合体可呈部分甲基化，仅照抄报告原值。'
    },
    {
      key: 'FMRP_BLOOD_EXPRESSION_PCT',
      title: '外周血 FMRP 蛋白表达比例（报告值）',
      shortTitle: 'FMRP蛋白表达',
      category: 'fmr1_fmrp_biomarkers',
      unit: '%',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: 'FMRP expression',
      note: '外周血淋巴细胞 FMRP 表达检测结果原值（部分实验室开展）；女性携带另一条正常 X 时表达比例常高于全甲基化男童。'
    },

    /* 组 2：Vineland-3 适应行为与发育评估 */
    {
      key: 'VINELAND_ABC_SCORE',
      title: 'Vineland-3 适应行为综合标准分（外院原值）',
      shortTitle: 'Vineland综合分',
      category: 'vineland_adaptive_dev',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '照录发育行为门诊 Vineland-3 评估报告综合标准分，本台不自算发育商，仅按年度/半年度纵向记录。'
    },
    {
      key: 'VINELAND_COMM_SCORE',
      title: 'Vineland-3 沟通领域标准分',
      shortTitle: 'Vineland沟通',
      category: 'vineland_adaptive_dev',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#38a169',
      ctcaeTerm: null,
      note: '涵盖接受性语言、表达性语言与书面沟通的机构评估原值，与家长日常语言观察分轨并列。'
    },
    {
      key: 'VINELAND_DAILY_SCORE',
      title: 'Vineland-3 日常生活技能标准分',
      shortTitle: 'Vineland自理',
      category: 'vineland_adaptive_dev',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#319795',
      ctcaeTerm: null,
      note: '反映穿衣、进食、如厕、个人安全与家庭/社区适应能力的机构评估原值。'
    },
    {
      key: 'VINELAND_SOCIAL_SCORE',
      title: 'Vineland-3 社会化领域标准分',
      shortTitle: 'Vineland社交',
      category: 'vineland_adaptive_dev',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2c7a7b',
      ctcaeTerm: null,
      note: '反映人际互动、游戏闲暇与规则应对的机构评估原值。'
    },

    /* 组 3：ABC-C 异常行为量表（FXS 6 因子） */
    {
      key: 'ABCC_FX_IRRITABILITY',
      title: 'ABC-C FXS 易激惹因子（Irritability）',
      shortTitle: 'ABC易激惹',
      category: 'abcc_fxs_six_factors',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Irritability',
      note: 'FXS 特异 6 因子结构中的易激惹子项（含情绪爆发、咬手/自伤或尖叫频次评分），照录评估单原值。'
    },
    {
      key: 'ABCC_FX_HYPERACTIVITY',
      title: 'ABC-C FXS 多动冲动因子（Hyperactivity）',
      shortTitle: 'ABC多动冲动',
      category: 'abcc_fxs_six_factors',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#dd6b20',
      ctcaeTerm: 'Hyperactivity',
      note: 'FXS 特异 6 因子结构中的多动与坐立不安子项，照录外院评估原值。'
    },
    {
      key: 'ABCC_FX_SOC_AVOIDANCE',
      title: 'ABC-C FXS 社交回避因子（Social Avoidance）',
      shortTitle: 'ABC社交回避',
      category: 'abcc_fxs_six_factors',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b7791f',
      ctcaeTerm: 'Social Avoidance',
      note: 'FXS 最具代表性的核心行为维度之一（见于 RECONNECT/CONNECT-FX 临床研究终点），照录评估原值。'
    },
    {
      key: 'ABCC_FX_LETHARGY',
      title: 'ABC-C FXS 社交退缩因子（Lethargy）',
      shortTitle: 'ABC社交退缩',
      category: 'abcc_fxs_six_factors',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#975a16',
      ctcaeTerm: null,
      note: '照录 ABC-C FXS 社交退缩子量表原值，与社交回避区分记录。'
    },
    {
      key: 'ABCC_FX_STEREOTYPY',
      title: 'ABC-C FXS 刻板动作因子（Stereotypy）',
      shortTitle: 'ABC刻板动作',
      category: 'abcc_fxs_six_factors',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d69e2e',
      ctcaeTerm: null,
      note: '如兴奋或焦虑时拍手（hand flapping）、摇晃或咬手等刻板动作评分原值。'
    },
    {
      key: 'ABCC_FX_INAPP_SPEECH',
      title: 'ABC-C FXS 不恰当言语因子（Inappropriate Speech）',
      shortTitle: 'ABC重复言语',
      category: 'abcc_fxs_six_factors',
      unit: '分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#805ad5',
      ctcaeTerm: null,
      note: '反映重复提问、延迟仿说与语速急促等言语特征的量表子项原值。'
    },

    /* 组 4：感觉统合超敏与焦虑爆发诱因日记 */
    {
      key: 'SENSORY_ANXIETY_OVERLOAD_GRADE',
      title: '感统超敏与焦虑过载观察分级（0–4 级）',
      shortTitle: '感统焦虑过载',
      category: 'sensory_anxiety_diary',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#e53e3e',
      ctcaeTerm: 'Sensory & Anxiety Overload',
      note: '离散散点（0–4 级）：0=本周无感统过载 · 1=轻度捂耳/退避可自调 · 2=转换或噪音诱发短暂哭闹(<10分) · 3=每周多次明显爆发需撤离现场 · 4=高频爆发伴咬手自伤或持续难以平复。'
    },
    {
      key: 'WEEKLY_MELTDOWN_COUNT',
      title: '每周焦虑/感统崩溃事件次数',
      shortTitle: '每周爆发次数',
      category: 'sensory_anxiety_diary',
      unit: '次/周',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c53030',
      ctcaeTerm: null,
      note: '家长 ABC 日记中每周记录的感统过载或焦虑爆发点事件计数。'
    },
    {
      key: 'MELTDOWN_RECOVERY_MIN',
      title: '单次情绪爆发平均平复时长',
      shortTitle: '单次平复时长',
      category: 'sensory_anxiety_diary',
      unit: '分钟',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9b2c2c',
      ctcaeTerm: null,
      note: '从触发爆发到经环境撤离/降噪/视觉计时安抚恢复平静的中位时长（分钟）。'
    },

    /* 组 5：言语表达与社交注视沟通观察 */
    {
      key: 'SOCIAL_GAZE_COMMUNICATION_GRADE',
      title: '社交眼神接触与沟通参与分级（0–4 级）',
      shortTitle: '眼神社交分级',
      category: 'language_social_gaze',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#1e5a8a',
      ctcaeTerm: 'Social Gaze & Communication',
      note: '离散散点（0–4 级）：0=主动对视并流畅双向对话 · 1=熟人可短暂对视与多轮互动 · 2=典型侧视问候(Fragile X handshake)需预告 · 3=明显回避视线以单/双词或手势沟通 · 4=几乎完全回避陌生环境社交互动。'
    },
    {
      key: 'SPONTANEOUS_PHRASE_LEN',
      title: '自发功能性表达平均词长',
      shortTitle: '自发词长',
      category: 'language_social_gaze',
      unit: '词/句',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: null,
      note: '家长与言语治疗师在日常对话中记录的患儿自发（非仿说）词句平均词数。'
    },
    {
      key: 'FUNCTIONAL_VOCAB_COUNT',
      title: '日常可稳定使用的功能性词汇量',
      shortTitle: '功能词汇量',
      category: 'language_social_gaze',
      unit: '个',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3182ce',
      ctcaeTerm: null,
      note: '患儿在家庭与康复场景中可主动用来提要求、表达感受或命名物体的稳定词汇总数。'
    },

    /* 组 6：睡眠节律与日间多动注意追踪 */
    {
      key: 'SLEEP_HYPERACTIVITY_GRADE',
      title: '睡眠干扰与日间多动观察分级（0–3 级）',
      shortTitle: '睡眠多动分级',
      category: 'sleep_hyperactivity_track',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#6b4c9a',
      ctcaeTerm: 'Sleep & Hyperactivity',
      note: '离散散点（0–3 级）：0=入睡平稳且日间坐定配合 · 1=偶有入睡延迟或课堂分心 · 2=入睡耗时>40分钟或夜醒频发影响次日注意 · 3=持续入睡困难/早醒伴明显日间冲动多动。'
    },
    {
      key: 'SLEEP_LATENCY_MIN',
      title: '夜间上床后入睡所需时间',
      shortTitle: '入睡时长',
      category: 'sleep_hyperactivity_track',
      unit: '分钟',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#805ad5',
      ctcaeTerm: null,
      note: '家长手记的晚间关灯至患儿安稳入睡的周平均时长（分钟）。'
    },
    {
      key: 'NIGHT_AWAKENING_COUNT',
      title: '夜间醒来次数（家长夜间观察）',
      shortTitle: '夜醒次数',
      category: 'sleep_hyperactivity_track',
      unit: '次/夜',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#553c9a',
      ctcaeTerm: null,
      note: '夜间醒来需家长安抚或难以自行再度入睡的周平均次数。'
    },

    /* 组 7：言语/感统康复课时 ST/OT 与 IEP 衔接 */
    {
      key: 'WEEKLY_ST_OT_HOURS',
      title: '每周言语（ST）与作业感统（OT）康复课时',
      shortTitle: 'ST+OT课时',
      category: 'rehab_iep_hours',
      unit: '课时/周',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: null,
      note: '记录机构一对一及家庭泛化言语治疗（ST）与作业治疗（OT）的每周合计课时。'
    },
    {
      key: 'WEEKLY_ABA_SOCIAL_HOURS',
      title: '每周行为支持（ABA/CBT）与社交小组课时',
      shortTitle: 'ABA/CBT课时',
      category: 'rehab_iep_hours',
      unit: '课时/周',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '记录应用行为分析（ABA）、焦虑认知行为支持（CBT）或社交技能训练的每周课时。'
    },
    {
      key: 'IEP_SUPPORT_ACTIVE_ITEMS',
      title: '学校/幼儿园 IEP 个别化支持在用策略项数',
      shortTitle: 'IEP在用策略',
      category: 'rehab_iep_hours',
      unit: '项',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#38a169',
      ctcaeTerm: null,
      note: '在园/在校持续执行的视觉日程、转换预告、安静角、作业拆分与资源教师协作等支持项数。'
    },

    /* 组 8：共患病筛查（癫痫/中耳炎/心超/斜视） */
    {
      key: 'OTITIS_MEDIA_ANNUAL_EPISODES',
      title: '近 12 个月复发性中耳炎发作次数',
      shortTitle: '中耳炎年次数',
      category: 'comorbid_seizure_ent_cardio',
      unit: '次/年',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b7791f',
      ctcaeTerm: 'Otitis media',
      note: 'FXS 幼儿期常伴反复分泌性/急性中耳炎，可能影响听觉与言语发展，按耳鼻喉门诊记录。'
    },
    {
      key: 'AORTIC_ROOT_ZSCORE',
      title: '心脏超声主动脉根部内径 Z-score',
      shortTitle: '主动脉根部Z值',
      category: 'comorbid_seizure_ent_cardio',
      unit: 'Z值',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Aortic root dilation',
      note: '结缔组织疏松相关心脏超声年度随访指标，与二尖瓣脱垂（MVP）超声原话同轨记录。'
    },
    {
      key: 'SEIZURE_MONTHLY_COUNT',
      title: '可疑或确诊癫痫月发作次数',
      shortTitle: '癫痫月发作',
      category: 'comorbid_seizure_ent_cardio',
      unit: '次/月',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#9b2c2c',
      ctcaeTerm: 'Seizure',
      note: '约 15%–20% FXS 患儿共患癫痫（多见睡眠期良性中央颞区局灶发作），与脑电图原话独立记录。'
    },

    /* 组 9：生长发育（含头围）与照护观察 */
    {
      key: 'HEIGHT_CM',
      title: '身高（同方式可比测量）',
      shortTitle: '身高',
      category: 'growth_caregiver_qol',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1e5a8a',
      ctcaeTerm: null,
      note: '儿童期体格生长随访记录，按固定测量方式（站位身高）纵向对比。'
    },
    {
      key: 'WEIGHT_KG',
      title: '体重',
      shortTitle: '体重',
      category: 'growth_caregiver_qol',
      unit: 'kg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: null,
      note: '同步监测部分患儿食欲波动、对症用药期体重变化及体格生长曲线。'
    },
    {
      key: 'HEAD_CIRCUMFERENCE_CM',
      title: '头围（大头畸形趋势监测）',
      shortTitle: '头围',
      category: 'growth_caregiver_qol',
      unit: 'cm',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4a6078',
      ctcaeTerm: null,
      note: 'FXS 儿童期常伴头围偏大（相对大头），儿保门诊定期实测并抄录原值。'
    }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT04977986',
      recordId: 'CTGOV:NCT04977986',
      title: 'ZYN002（经皮大麻二酚凝胶）用于儿童与青少年脆性 X 综合征（FXS）社交回避的 III 期随机双盲研究（RECONNECT）',
      fullTitle: 'A Randomized, Double-Blind, Placebo-Controlled, Multiple-Center, Efficacy and Safety Study of ZYN002 Administered as a Transdermal Gel to Children and Adolescents With Fragile X Syndrome (RECONNECT)',
      conditions: ['Fragile X Syndrome (FXS)', 'FMR1 Full Mutation', 'Social Avoidance'],
      interventions: ['ZYN002 Transdermal Gel', 'Placebo Gel'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE3'],
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFragxSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04977986'
    },
    {
      nctId: 'NCT05163808',
      recordId: 'CTGOV:NCT05163808',
      title: 'Zatolmilast（BPN14770 · PDE4D 变构抑制剂）用于青少年男性脆性 X 综合征（FXS）的 IIb/III 期多中心研究',
      fullTitle: 'A Multicenter, Randomized, Double-Blind, Placebo-Controlled Study of BPN14770 (Zatolmilast) in Adolescent Males With Fragile X Syndrome',
      conditions: ['Fragile X Syndrome', 'FMR1 Gene Disorder', 'Cognitive and Language Function'],
      interventions: ['Zatolmilast (BPN14770)', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE2', 'PHASE3'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFragxSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05163808'
    },
    {
      nctId: 'NCT03479476',
      recordId: 'CTGOV:NCT03479476',
      title: '二甲双胍（Metformin）治疗儿童与青少年脆性 X 综合征（FXS）语言、行为与代谢的随机对照研究',
      fullTitle: 'A Randomized, Double-Blind, Placebo-Controlled Trial of Metformin in Children and Adolescents With Fragile X Syndrome',
      conditions: ['Fragile X Syndrome (FXS)', 'Expressive Language', 'Behavioral Symptoms'],
      interventions: ['Metformin Oral', 'Placebo'],
      studyType: 'INTERVENTIONAL',
      phases: ['PHASE2', 'PHASE3'],
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFragxSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03479476'
    },
    {
      nctId: 'NCT02126995',
      recordId: 'CTGOV:NCT02126995',
      title: 'FORWARD 脆性 X 综合征自然史、共患病与教育康复长期多中心登记队列',
      fullTitle: 'Fragile X Online Registry With Accessible Research Database (FORWARD) Longitudinal Natural History Study',
      conditions: ['Fragile X Syndrome (FXS)', 'FMR1 Full Mutation', 'Natural History Registry'],
      interventions: ['Longitudinal Clinical, Developmental, IEP and Comorbidity Registry'],
      studyType: 'OBSERVATIONAL',
      phases: ['NA'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFragxSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT02126995'
    },
    {
      nctId: 'NCT04821505',
      recordId: 'CTGOV:NCT04821505',
      title: '远程家长介导的言语语言互动训练在脆性 X 综合征儿童中的随机对照研究',
      fullTitle: 'Telehealth Parent-Implemented Language Intervention for Children With Fragile X Syndrome',
      conditions: ['Fragile X Syndrome', 'Expressive Language Delay', 'Parent-Mediated Communication'],
      interventions: ['Parent-Implemented Language Intervention (Telehealth SLT)'],
      studyType: 'INTERVENTIONAL',
      phases: ['NA'],
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isFragxSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04821505'
    },
    {
      nctId: 'NCT05892140',
      recordId: 'CTGOV:NCT05892140',
      title: '中国儿童脆性 X 综合征（FMR1 全突变）及家系前突变携带者多中心自然史与康复随访观察研究',
      fullTitle: 'Multicenter Observational Cohort of Chinese Children With Fragile X Syndrome (FMR1 Full Mutation) and Family Premutation Carriers',
      conditions: ['Fragile X Syndrome (FXS)', 'FMR1 Premutation Carrier', 'Chinese Pediatric Cohort'],
      interventions: ['Observational Genetic, Behavioral, Speech/OT Rehabilitation and Family Follow-up'],
      studyType: 'OBSERVATIONAL',
      phases: ['NA'],
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isFragxSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05892140'
    }
  ]

  var profiles = [
    /* ==================== 画像 A：吴小凡（男，4岁6个月 · 学龄前经典全突变 · 吴妈妈代记） ==================== */
    {
      id: 'profile-a',
      name: '吴小凡',
      ageYears: 4,
      tag: '4岁6个月 · FMR1全突变(CGG>200) · 吴妈妈代记',
      headline: '学龄前经典 FMR1 全突变男童（定量主峰约 340 次，甲基化 98.5%，FMRP 3.2%）。持续开展 ST+OT（6.0 课时/周）、ABA（4.0 课时/周）及幼儿园融合班 4 项 IEP 视觉支持；同步登记母系前突变（母亲 CGG 88 次）与外祖父 FXTAS 家系随访线索。',
      anchorDate: '2024-08-18',
      anchorLabel: 'FMR1 分子确诊随访起点',
      actionPlan: '【儿科发育行为与神经门诊原话照录】1. 每日保持固定视觉日程与 5 分钟沙漏转换预告，公共嘈杂场所优先提供儿童降噪耳机与安静撤离点；2. 每 6 个月复评 Vineland-3 与 ABC-C FXS 6 因子；3. 若出现夜间肢体节律抽动、凝视发呆无反应或耳痛流液，及时录像并前往小儿神经科/耳鼻喉科就诊；4. 所有对症处方观察窗调整须由主诊医生评估，家长不自行增减剂量。',
      dashKeys: ['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE'],
      isDemo: true,
      fmr1Record: {
        specimenDate: '2024-08-18',
        geneSymbolText: 'FMR1 (Xq27.3 · 5′ UTR CGG 三核苷酸重复)',
        cggRepeatVerbatim: '>200 次重复（TP-PCR + Southern 杂交定量主峰约 340 次，原话照录）',
        alleleClassVerbatim: '全突变',
        methylationVerbatim: 'FMR1 启动子区完全甲基化（报告值 98.5%，未见明显未甲基化嵌合带）',
        fmrpProteinVerbatim: '外周血淋巴细胞 FMRP 蛋白表达 3.2%（科研合作实验室报告原值）',
        inheritanceNote: '母系验证：母亲（33 岁）检出 FMR1 前突变（CGG 88 次重复），已转介遗传咨询与妇科 FXPOI 年度随访；外祖父（64 岁）存在轻度持物意向性震颤线索，已提示神经科 FXTAS 评估；妹妹（1 岁 2 个月）当前状态：未检测。',
        caregiverProxyText: '代记家长：吴妈妈（主记录感统日记、语言观察与复诊筹备）；吴爸爸协助晚间入睡与双休日感统户外训练。',
        reportOrg: '国家儿童医学中心 医学遗传实验室（虚构演示）',
        reportRef: 'FXS-GEN-2024-0818（演示编号）',
        subtypeLabel: '全突变（CGG >200 · 完全甲基化 98.5%）'
      },
      treatments: [
        {
          courseKind: 'st_speech_therapy',
          title: '言语 ST + 感统 OT（6 课时/周）',
          regimenText: '机构一对一言语治疗（ST）3 课时/周（重点共享叙事与双三词组合）+ 感觉统合与作业治疗（OT）3 课时/周（听觉脱敏、本体觉重压与精细抓握）。',
          startDate: '2025-09-01',
          endDate: null,
          weeklyHours: 6.0,
          modalityText: '视觉日程 + 绘本共享叙事 + 感统脱敏',
          observationNote: '自发短句词长由 1.2 词/句升至 2.6 词/句，功能性词汇增至 86 个；佩戴降噪耳机后幼儿园音乐课可坚持 15 分钟。',
          statusText: '进行中',
          org: '儿童康复中心言语/作业治疗部（演示）',
          note: '每季度与幼儿园资源教师同步目标'
        },
        {
          courseKind: 'iep_school_support',
          title: '幼儿园融合 IEP（4 项视觉支持）',
          regimenText: '落地 4 项在园个别化支持：① 桌面图文视觉日程板；② 活动切换前 5 分钟沙漏视觉预告；③ 班级角落设置安静减压帐篷与降噪耳机；④ 午睡前由助教陪伴深压安抚。',
          startDate: '2025-11-10',
          endDate: null,
          weeklyHours: 4.0,
          modalityText: '视觉日程 + 提前预告 + 安静角',
          observationNote: '入园及转场期情绪爆发由每周 6 次降至 2 次，平复时长从 22 分钟缩至 8 分钟。',
          statusText: '进行中',
          org: '示范融合幼儿园资源教室（演示）',
          note: '同步每周 4 课时 ABA 社交游戏泛化'
        },
        {
          courseKind: 'symptom_med_window',
          title: '夜间睡眠对症观察窗（照处方）',
          regimenText: '发育行为门诊开具睡前褪黑素类助眠支持观察窗（具体药名、剂量与服法严格以纸质处方为准，本台只记变更日与睡眠客观事实）。',
          startDate: '2026-06-01',
          endDate: null,
          weeklyHours: null,
          modalityText: '照处方观察窗口（不自行调量）',
          observationNote: '入睡耗时由 62 分钟降至 28 分钟，夜醒由 3.5 次/夜降至 1.0 次/夜，白天未见明显嗜睡或烦躁加重。',
          statusText: '观察窗口内',
          org: '发育行为儿科门诊（演示）',
          note: '2026-12 复诊时由主诊医生复核睡眠日记'
        }
      ],
      sensoryBehaviorLogs: [
        {
          observedOn: '2026-11-24',
          timepointLabel: '幼儿园活动转换',
          antecedentTags: '活动转换、走廊人多嘈杂',
          observableBehavior: '双手捂耳、反复说「不要滑梯」、短暂拍手',
          durationMin: 8,
          sensoryOverloadLevel: 2,
          socialGazeLevel: 2,
          sleepHyperLevel: 1,
          calmingStrategyNote: '资源教师提前出示 5 分钟沙漏并递上儿童降噪耳机，带至安静角深呼吸计数后自行回班参与绘本环节。',
          recorderOrg: '吴妈妈 + 资源教师联记'
        },
        {
          observedOn: '2026-08-19',
          timepointLabel: '商场超市等待排队',
          antecedentTags: '广播噪音、排队等待超时',
          observableBehavior: '尖叫、蹲地拒绝前行、轻度咬手背',
          durationMin: 14,
          sensoryOverloadLevel: 3,
          socialGazeLevel: 2,
          sleepHyperLevel: 2,
          calmingStrategyNote: '立刻撤离至室外安静通道，给予硅胶咬胶与视觉倒计时卡片，14 分钟后平静并愿意牵手回家。',
          recorderOrg: '吴妈妈代记'
        },
        {
          observedOn: '2026-02-12',
          timepointLabel: '家庭客访陌生人互动',
          antecedentTags: '陌生访客直视打招呼、环境人多',
          observableBehavior: '侧身躲避、剧烈哭闹躺地、拍手咬衣领',
          durationMin: 22,
          sensoryOverloadLevel: 4,
          socialGazeLevel: 3,
          sleepHyperLevel: 3,
          calmingStrategyNote: '请亲友勿强求对视握手，带回卧室拉上遮光帘用重力毯安抚 22 分钟后恢复。',
          recorderOrg: '吴妈妈代记'
        }
      ],
      languageCommLogs: [
        {
          observedOn: '2026-11-22',
          commKind: 'spontaneous',
          utteranceVerbatim: '「妈妈 戴耳机，外面 太吵了」',
          sceneContext: '放学走出幼儿园大门遇广场音响',
          partnerRole: '吴妈妈',
          supportUsed: '视觉情绪卡提示',
          milestoneFlag: true,
          note: '首次主动说出原因并请求感官防护工具（平均自发词长 2.6 词/句）'
        },
        {
          observedOn: '2026-11-12',
          commKind: 'comprehension',
          utteranceVerbatim: '听懂两步指令「把积木放进红盒子，再拿水杯」并独立完成',
          sceneContext: '晚饭前客厅整理',
          partnerRole: '吴爸爸',
          supportUsed: '无（口头一次）',
          milestoneFlag: true,
          note: '语速放慢且背景安静时理解表现稳定'
        },
        {
          observedOn: '2026-10-28',
          commKind: 'echolalia',
          utteranceVerbatim: '把老师说的「排好队去洗手啦」原调重复两遍后自己走向水池',
          sceneContext: '幼儿园加餐前',
          partnerRole: '班主任',
          supportUsed: '视觉日程板',
          milestoneFlag: false,
          note: '延迟/即时仿说用作自我流程提醒'
        },
        {
          observedOn: '2026-09-15',
          commKind: 'nonverbal',
          utteranceVerbatim: '侧过头回避直视的同时主动伸手轻碰言语治疗师手背（典型侧视问候）',
          sceneContext: 'ST 课前打招呼',
          partnerRole: '言语治疗师',
          supportUsed: '提前口头预告',
          milestoneFlag: true,
          note: '社交意愿明确，尊重侧视习惯未强迫直视'
        }
      ],
      abccVinelandLogs: [
        {
          assessedOn: '2026-11-15',
          abccIrritability: 18,
          abccSocialAvoidance: 8,
          abccHyperactivity: 23,
          abccStereotypy: 11,
          abccLethargy: 12,
          abccInappropriateSp: 7,
          vinelandComm: 68,
          vinelandDailyLiving: 64,
          vinelandSocialization: 63,
          assessorOrg: '儿童医院发育行为评估中心（演示）',
          reportSummaryNote: 'Vineland-3 综合标准分 65（较基线 56 稳步记录变化）；ABC-C 易激惹 26→18、多动 31→23、社交回避 11→8（照录外院评估单原值）。'
        },
        {
          assessedOn: '2026-05-18',
          abccIrritability: 22,
          abccSocialAvoidance: 9,
          abccHyperactivity: 27,
          abccStereotypy: 12,
          abccLethargy: 14,
          abccInappropriateSp: 8,
          vinelandComm: 63,
          vinelandDailyLiving: 60,
          vinelandSocialization: 59,
          assessorOrg: '儿童医院发育行为评估中心（演示）',
          reportSummaryNote: 'Vineland-3 综合标准分 61；语言理解与生活自理较半年前有新观察条目。'
        },
        {
          assessedOn: '2025-11-20',
          abccIrritability: 26,
          abccSocialAvoidance: 11,
          abccHyperactivity: 31,
          abccStereotypy: 14,
          abccLethargy: 16,
          abccInappropriateSp: 9,
          vinelandComm: 57,
          vinelandDailyLiving: 55,
          vinelandSocialization: 54,
          assessorOrg: '儿童医院发育行为评估中心（演示）',
          reportSummaryNote: 'Vineland-3 综合标准分 56（学龄前系统康复前基线评估）。'
        }
      ],
      comorbidityScreens: [
        {
          screenedOn: '2026-10-18',
          organTrack: 'ent_otitis',
          trackTitle: '耳鼻喉与听力（分泌性中耳炎 / 鼓膜置管术后）',
          findingVerbatim: '双侧鼓膜通气管在位通畅，声导抗 B→A 型改善，纯音/游戏测听双耳气导阈值正常；近 12 个月中耳炎发作由术前 4 次/年降至 1 次/年。',
          episodeCount: 1,
          nextDueNote: '2027-04 复查耳内镜与通气管在位情况',
          org: '耳鼻喉头颈外科（演示）'
        },
        {
          screenedOn: '2026-09-06',
          organTrack: 'epilepsy_eeg',
          trackTitle: '神经内科与睡眠脑电图（EEG）',
          findingVerbatim: '4 小时视频睡眠 EEG：背景节律基本对称，非快速眼动睡眠期偶见左侧中央颞区孤立棘慢波；临床无抽搐或愣神发作（0 次/月），暂继续临床随访观察。',
          episodeCount: 0,
          nextDueNote: '年度复查或出现可疑发作时随时复诊',
          org: '小儿神经内科（演示）'
        },
        {
          screenedOn: '2026-08-12',
          organTrack: 'cardiac_mvp',
          trackTitle: '心脏超声与结缔组织（主动脉根部 / 二尖瓣 / 扁平足）',
          findingVerbatim: '经胸心超：房室结构及瓣膜活动正常，未见二尖瓣脱垂（MVP）；主动脉根部内径 Z-score +1.45（尚在随访监测范围）；双足柔韧性扁平足与腕指关节过度活动，已配定制矫形鞋垫。',
          episodeCount: null,
          nextDueNote: '2027-08 年度心超复测主动脉根部 Z-score',
          org: '小儿心内科 / 骨科足踝门诊（演示）'
        },
        {
          screenedOn: '2026-07-22',
          organTrack: 'ophthalmology_strabismus',
          trackTitle: '眼科斜视与屈光筛查',
          findingVerbatim: '交替性内斜视（+15△）伴双眼轻度远视散光（OD +2.25DS/+0.75DC，OS +2.50DS/+0.50DC），已配全矫框架眼镜并规律复查双眼视功能。',
          episodeCount: null,
          nextDueNote: '2027-01 复查眼位与散瞳验光',
          org: '小儿眼科斜弱视专科（演示）'
        }
      ],
      familyCarrierScreens: [
        {
          relationLabel: '本人（吴小凡 · 先证者）',
          testedStatus: '已检测',
          reportDate: '2024-08-18',
          cggRepeatVerbatim: '>200（主峰约 340 次）',
          alleleClassVerbatim: '全突变',
          labOrg: '国家儿童医学中心 遗传室（演示）',
          fxtasFxpoiClueNote: '患儿档案，执行行为/语言/IEP 轨道'
        },
        {
          relationLabel: '母亲（吴妈妈 · 33岁）',
          testedStatus: '已检测',
          reportDate: '2024-09-02',
          cggRepeatVerbatim: '29 / 88 次',
          alleleClassVerbatim: '前突变',
          labOrg: '国家儿童医学中心 遗传室（演示）',
          fxtasFxpoiClueNote: '前突变携带者独立轨道：已建妇科内分泌 FXPOI 年度随访备忘（月经周期与 AMH 复查由专科医生评估）'
        },
        {
          relationLabel: '外祖父（64岁）',
          testedStatus: '未检测',
          reportDate: null,
          cggRepeatVerbatim: null,
          alleleClassVerbatim: '未检测',
          labOrg: null,
          fxtasFxpoiClueNote: '家属自述近 2 年端茶杯时轻度手抖，已记入神经科 FXTAS 咨询问题清单（待遗传咨询师评估）'
        },
        {
          relationLabel: '妹妹（1岁2个月）',
          testedStatus: '未检测',
          reportDate: null,
          cggRepeatVerbatim: null,
          alleleClassVerbatim: '未检测',
          labOrg: null,
          fxtasFxpoiClueNote: '目前独走稳、会叫爸妈，何时做 FMR1 检测及遗传咨询安排问主诊医生'
        }
      ],
      labs: [
        /* 组 1 */
        { metricKey: 'FMR1_CGG_REPEAT_UPPER', date: '2024-08-18', carePhase: '分子确诊', value: 340, unit: '次重复', method: 'TP-PCR与Southern杂交', org: '医学遗传实验室', note: '报告原文：>200 全突变（定量主峰约 340）' },
        { metricKey: 'FMR1_METHYLATION_PCT', date: '2024-08-18', carePhase: '分子确诊', value: 98.5, unit: '%', method: '甲基化特异性PCR', org: '医学遗传实验室', note: '完全甲基化' },
        { metricKey: 'FMRP_BLOOD_EXPRESSION_PCT', date: '2024-09-10', carePhase: '基线研究检测', value: 3.2, unit: '%', method: '外周血免疫荧光', org: '合作遗传实验室', note: '典型全突变低表达' },
        /* 组 2 Vineland-3 */
        { metricKey: 'VINELAND_ABC_SCORE', date: '2025-11-20', carePhase: '基线评估', value: 56, unit: '分', method: 'Vineland-3家长访谈', org: '发育行为门诊' },
        { metricKey: 'VINELAND_ABC_SCORE', date: '2026-05-18', carePhase: '半年度复评', value: 61, unit: '分', method: 'Vineland-3家长访谈', org: '发育行为门诊' },
        { metricKey: 'VINELAND_ABC_SCORE', date: '2026-11-15', carePhase: '年度复评', value: 65, unit: '分', method: 'Vineland-3家长访谈', org: '发育行为门诊' },
        { metricKey: 'VINELAND_COMM_SCORE', date: '2025-11-20', carePhase: '基线评估', value: 57, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_COMM_SCORE', date: '2026-05-18', carePhase: '半年度复评', value: 63, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_COMM_SCORE', date: '2026-11-15', carePhase: '年度复评', value: 68, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_DAILY_SCORE', date: '2025-11-20', carePhase: '基线评估', value: 55, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_DAILY_SCORE', date: '2026-05-18', carePhase: '半年度复评', value: 60, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_DAILY_SCORE', date: '2026-11-15', carePhase: '年度复评', value: 64, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_SOCIAL_SCORE', date: '2025-11-20', carePhase: '基线评估', value: 54, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_SOCIAL_SCORE', date: '2026-05-18', carePhase: '半年度复评', value: 59, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        { metricKey: 'VINELAND_SOCIAL_SCORE', date: '2026-11-15', carePhase: '年度复评', value: 63, unit: '分', method: 'Vineland-3', org: '发育行为门诊' },
        /* 组 3 ABC-C FXS 6 因子 */
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2025-11-20', carePhase: '基线评估', value: 26, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2026-02-20', carePhase: '季度随访', value: 24, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2026-05-18', carePhase: '半年度复评', value: 22, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2026-08-20', carePhase: '季度随访', value: 20, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2026-11-15', carePhase: '年度复评', value: 18, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_HYPERACTIVITY', date: '2025-11-20', carePhase: '基线评估', value: 31, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_HYPERACTIVITY', date: '2026-05-18', carePhase: '半年度复评', value: 27, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_HYPERACTIVITY', date: '2026-11-15', carePhase: '年度复评', value: 23, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2025-11-20', carePhase: '基线评估', value: 11, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2026-05-18', carePhase: '半年度复评', value: 9, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2026-11-15', carePhase: '年度复评', value: 8, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_LETHARGY', date: '2025-11-20', carePhase: '基线评估', value: 16, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_LETHARGY', date: '2026-05-18', carePhase: '半年度复评', value: 14, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_LETHARGY', date: '2026-11-15', carePhase: '年度复评', value: 12, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_STEREOTYPY', date: '2025-11-20', carePhase: '基线评估', value: 14, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_STEREOTYPY', date: '2026-05-18', carePhase: '半年度复评', value: 12, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_STEREOTYPY', date: '2026-11-15', carePhase: '年度复评', value: 11, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_INAPP_SPEECH', date: '2025-11-20', carePhase: '基线评估', value: 9, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_INAPP_SPEECH', date: '2026-05-18', carePhase: '半年度复评', value: 8, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        { metricKey: 'ABCC_FX_INAPP_SPEECH', date: '2026-11-15', carePhase: '年度复评', value: 7, unit: '分', method: 'ABC-C FXS', org: '发育行为门诊' },
        /* 组 4 感统焦虑（含 dots） */
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2025-11-20', carePhase: '基线观察', value: 4, unit: '级', method: '家长ABC日记', org: '吴妈妈代记', note: '高频噪音与转换崩溃伴咬手' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-02-20', carePhase: 'IEP引入后', value: 3, unit: '级', method: '家长ABC日记', org: '吴妈妈代记', note: '视觉预告落地后频率下降' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-05-18', carePhase: '半年度随访', value: 3, unit: '级', method: '家长ABC日记', org: '吴妈妈代记', note: '公共场所仍需提前撤离' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-08-20', carePhase: '季度随访', value: 2, unit: '级', method: '家长ABC日记', org: '吴妈妈代记', note: '主动配合戴降噪耳机' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-11-24', carePhase: '最新观察', value: 2, unit: '级', method: '家长ABC日记', org: '吴妈妈代记', note: '转场沙漏预告后 8 分钟平复' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2025-11-20', carePhase: '基线', value: 6.0, unit: '次/周', method: '家长ABC日记', org: '吴妈妈代记' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2026-02-20', carePhase: '季度', value: 4.5, unit: '次/周', method: '家长ABC日记', org: '吴妈妈代记' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2026-05-18', carePhase: '半年度', value: 3.5, unit: '次/周', method: '家长ABC日记', org: '吴妈妈代记' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2026-08-20', carePhase: '季度', value: 2.5, unit: '次/周', method: '家长ABC日记', org: '吴妈妈代记' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2026-11-24', carePhase: '最新', value: 2.0, unit: '次/周', method: '家长ABC日记', org: '吴妈妈代记' },
        { metricKey: 'MELTDOWN_RECOVERY_MIN', date: '2025-11-20', carePhase: '基线', value: 22, unit: '分钟', method: '家长ABC日记', org: '吴妈妈代记' },
        { metricKey: 'MELTDOWN_RECOVERY_MIN', date: '2026-05-18', carePhase: '半年度', value: 14, unit: '分钟', method: '家长ABC日记', org: '吴妈妈代记' },
        { metricKey: 'MELTDOWN_RECOVERY_MIN', date: '2026-11-24', carePhase: '最新', value: 8, unit: '分钟', method: '家长ABC日记', org: '吴妈妈代记' },
        /* 组 5 言语与社交注视（含 dots） */
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2025-11-20', carePhase: '基线', value: 3, unit: '级', method: '家长+ST观察', org: '吴妈妈代记', note: '明显回避直视，以单词和拉手示意为主' },
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2026-02-20', carePhase: '季度', value: 3, unit: '级', method: '家长+ST观察', org: '吴妈妈代记' },
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2026-05-18', carePhase: '半年度', value: 2, unit: '级', method: '家长+ST观察', org: '吴妈妈代记', note: '出现主动侧视问候' },
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2026-08-20', carePhase: '季度', value: 2, unit: '级', method: '家长+ST观察', org: '吴妈妈代记' },
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2026-11-22', carePhase: '最新', value: 2, unit: '级', method: '家长+ST观察', org: '吴妈妈代记', note: '熟人预告后可侧视对话 2–3 轮' },
        { metricKey: 'SPONTANEOUS_PHRASE_LEN', date: '2025-11-20', carePhase: '基线', value: 1.2, unit: '词/句', method: 'ST语言采样', org: '言语治疗部' },
        { metricKey: 'SPONTANEOUS_PHRASE_LEN', date: '2026-05-18', carePhase: '半年度', value: 1.9, unit: '词/句', method: 'ST语言采样', org: '言语治疗部' },
        { metricKey: 'SPONTANEOUS_PHRASE_LEN', date: '2026-11-22', carePhase: '最新', value: 2.6, unit: '词/句', method: 'ST语言采样', org: '言语治疗部' },
        { metricKey: 'FUNCTIONAL_VOCAB_COUNT', date: '2025-11-20', carePhase: '基线', value: 18, unit: '个', method: '家长词汇表', org: '吴妈妈代记' },
        { metricKey: 'FUNCTIONAL_VOCAB_COUNT', date: '2026-05-18', carePhase: '半年度', value: 49, unit: '个', method: '家长词汇表', org: '吴妈妈代记' },
        { metricKey: 'FUNCTIONAL_VOCAB_COUNT', date: '2026-11-22', carePhase: '最新', value: 86, unit: '个', method: '家长词汇表', org: '吴妈妈代记' },
        /* 组 6 睡眠与多动（含 dots） */
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2025-11-20', carePhase: '基线', value: 3, unit: '级', method: '家长睡眠日记', org: '吴妈妈代记', note: '入睡超过 1 小时、夜醒频繁' },
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2026-02-20', carePhase: '作息调整', value: 2, unit: '级', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2026-05-18', carePhase: '半年度', value: 2, unit: '级', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2026-08-20', carePhase: '观察窗后', value: 1, unit: '级', method: '家长睡眠日记', org: '吴妈妈代记', note: '入睡平稳，偶有夜间醒来' },
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2026-11-24', carePhase: '最新', value: 1, unit: '级', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'SLEEP_LATENCY_MIN', date: '2025-11-20', carePhase: '基线', value: 62, unit: '分钟', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'SLEEP_LATENCY_MIN', date: '2026-05-18', carePhase: '半年度', value: 46, unit: '分钟', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'SLEEP_LATENCY_MIN', date: '2026-08-20', carePhase: '观察窗后', value: 32, unit: '分钟', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'SLEEP_LATENCY_MIN', date: '2026-11-24', carePhase: '最新', value: 28, unit: '分钟', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'NIGHT_AWAKENING_COUNT', date: '2025-11-20', carePhase: '基线', value: 3.5, unit: '次/夜', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'NIGHT_AWAKENING_COUNT', date: '2026-05-18', carePhase: '半年度', value: 2.2, unit: '次/夜', method: '家长睡眠日记', org: '吴妈妈代记' },
        { metricKey: 'NIGHT_AWAKENING_COUNT', date: '2026-11-24', carePhase: '最新', value: 1.0, unit: '次/夜', method: '家长睡眠日记', org: '吴妈妈代记' },
        /* 组 7 康复课时与 IEP */
        { metricKey: 'WEEKLY_ST_OT_HOURS', date: '2025-11-20', carePhase: '启训期', value: 4.0, unit: '课时/周', method: '康复考勤', org: '康复中心' },
        { metricKey: 'WEEKLY_ST_OT_HOURS', date: '2026-05-18', carePhase: '强化期', value: 6.0, unit: '课时/周', method: '康复考勤', org: '康复中心' },
        { metricKey: 'WEEKLY_ST_OT_HOURS', date: '2026-11-24', carePhase: '稳定期', value: 6.0, unit: '课时/周', method: '康复考勤', org: '康复中心' },
        { metricKey: 'WEEKLY_ABA_SOCIAL_HOURS', date: '2025-11-20', carePhase: '启训期', value: 3.0, unit: '课时/周', method: '康复考勤', org: '康复中心' },
        { metricKey: 'WEEKLY_ABA_SOCIAL_HOURS', date: '2026-11-24', carePhase: '稳定期', value: 4.0, unit: '课时/周', method: '康复考勤', org: '康复中心' },
        { metricKey: 'IEP_SUPPORT_ACTIVE_ITEMS', date: '2025-11-20', carePhase: '融合启动', value: 2, unit: '项', method: 'IEP记录', org: '融合幼儿园' },
        { metricKey: 'IEP_SUPPORT_ACTIVE_ITEMS', date: '2026-11-24', carePhase: '在园执行', value: 4, unit: '项', method: 'IEP记录', org: '融合幼儿园' },
        /* 组 8 共患病 */
        { metricKey: 'OTITIS_MEDIA_ANNUAL_EPISODES', date: '2025-11-20', carePhase: '置管前', value: 4, unit: '次/年', method: '耳鼻喉门诊', org: '耳鼻喉科' },
        { metricKey: 'OTITIS_MEDIA_ANNUAL_EPISODES', date: '2026-10-18', carePhase: '鼓膜置管术后', value: 1, unit: '次/年', method: '耳鼻喉门诊', org: '耳鼻喉科' },
        { metricKey: 'AORTIC_ROOT_ZSCORE', date: '2025-08-15', carePhase: '基线心超', value: 1.42, unit: 'Z值', method: '经胸超声心动图', org: '小儿心内科' },
        { metricKey: 'AORTIC_ROOT_ZSCORE', date: '2026-08-12', carePhase: '年度复查', value: 1.45, unit: 'Z值', method: '经胸超声心动图', org: '小儿心内科' },
        { metricKey: 'SEIZURE_MONTHLY_COUNT', date: '2026-05-18', carePhase: '随访', value: 0, unit: '次/月', method: '家长观察', org: '吴妈妈代记' },
        { metricKey: 'SEIZURE_MONTHLY_COUNT', date: '2026-11-24', carePhase: '随访', value: 0, unit: '次/月', method: '家长观察', org: '吴妈妈代记' },
        /* 组 9 生长发育 */
        { metricKey: 'HEIGHT_CM', date: '2025-11-20', carePhase: '儿保体检', value: 101.2, unit: 'cm', method: '站位身高', org: '儿保门诊' },
        { metricKey: 'HEIGHT_CM', date: '2026-05-18', carePhase: '儿保体检', value: 104.8, unit: 'cm', method: '站位身高', org: '儿保门诊' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-18', carePhase: '儿保体检', value: 108.4, unit: 'cm', method: '站位身高', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2025-11-20', carePhase: '儿保体检', value: 16.4, unit: 'kg', method: '门诊体重秤', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2026-05-18', carePhase: '儿保体检', value: 17.5, unit: 'kg', method: '门诊体重秤', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-18', carePhase: '儿保体检', value: 18.6, unit: 'kg', method: '门诊体重秤', org: '儿保门诊' },
        { metricKey: 'HEAD_CIRCUMFERENCE_CM', date: '2025-11-20', carePhase: '儿保体检', value: 51.8, unit: 'cm', method: '软尺实测', org: '儿保门诊' },
        { metricKey: 'HEAD_CIRCUMFERENCE_CM', date: '2026-11-18', carePhase: '儿保体检', value: 52.6, unit: 'cm', method: '软尺实测', org: '儿保门诊' }
      ],
      meds: [
        { name: '睡前褪黑素类助眠支持（照处方抄录）', schedule: '每晚睡前 30 分钟按处方服用（以纸质处方为准，不自行调量）', since: '2026-06-01', note: '发育行为门诊观察窗内，复诊携睡眠日记评估' }
      ],
      visitPrep: [
        { kind: 'question', content: '近 6 个月睡眠入睡耗时已从 62 分钟降至 28 分钟，睡前助眠观察窗下一步是否延续或调整？', sourceRef: '睡眠多动观察日记（2026-06 至 2026-11）', addedOn: '2026-11-25', answeredOn: null },
        { kind: 'question', content: '2026-09 睡眠 EEG 偶见中央颞区孤立棘慢波但临床 0 发作，下次复查脑电图的时间间隔如何安排？', sourceRef: '小儿神经内科 EEG 报告（2026-09-06）', addedOn: '2026-11-20', answeredOn: null },
        { kind: 'question', content: '妹妹现 1 岁 2 个月未做 FMR1 检测、外祖父 64 岁有轻度手抖，家系遗传咨询与检测时机请医生指导。', sourceRef: '家系 FMR1 携带者筛查清单', addedOn: '2026-11-18', answeredOn: null }
      ],
      feelings: [
        { kind: 'family_carrier_emotion', notedOn: '2026-11-21', topic: '得知自己是前突变携带者后的自责感', body: '刚拿到自己 CGG 88 次前突变报告那阵子每天晚上都在掉眼泪，总觉得是对不起小凡；这半年看到他在幼儿园能自己说出「戴耳机」，心里踏实了很多。这条只留给自己看，不进复诊导出。', author: '吴妈妈', private: true },
        { kind: 'school_inclusion', notedOn: '2026-10-30', topic: '幼儿园融合班家长群沟通压力', body: '今天班级群里有家长问起小凡戴降噪耳机的事，心里紧张了一整晚，幸好班主任主动做了正向科普。', author: '吴妈妈', private: true }
      ],
      reports: [
        { reportKey: 'R-A1', title: 'FMR1 基因 CGG 重复与甲基化分子检测报告', kind: 'FMR1基因检测报告', reportedOn: '2024-08-18', sourceState: '原件已登记', keyFinding: 'CGG >200 全突变（定量主峰约 340 次），启动子完全甲基化 98.5%；外周血 FMRP 3.2%。' },
        { reportKey: 'R-A2', title: '2026 年度 Vineland-3 与 ABC-C FXS 6 因子评估报告', kind: 'ABC-C与Vineland评估', reportedOn: '2026-11-15', sourceState: '原件已登记', keyFinding: 'Vineland-3 综合标准分 65（沟通 68、自理 64、社交 63）；ABC-C 易激惹 18、多动 23、社交回避 8。' },
        { reportKey: 'R-A3', title: '双耳鼓膜置管术后耳内镜与听力随访报告', kind: '共患病专科报告', reportedOn: '2026-10-18', sourceState: '原件已登记', keyFinding: '双侧通气管在位通畅，声导抗改善，近 12 月中耳炎发作 1 次。' }
      ],
      docs: [
        { name: '2024-08-18_FMR1全突变与甲基化报告原件.pdf', docType: '基因检测报告', docDate: '2024-08-18', state: '已核对' },
        { name: '2026-11-15_Vineland3与ABCC_FXS评估单.pdf', docType: '发育行为评估', docDate: '2026-11-15', state: '已核对' },
        { name: '2026-09-06_4小时视频睡眠脑电图报告.pdf', docType: '神经科EEG', docDate: '2026-09-06', state: '已登记' }
      ],
      hospitals: [
        { name: '国家儿童医学中心（演示）', dept: '发育行为儿科 / 医学遗传科', contact: '每 6 个月 MDT 联合随访' },
        { name: '儿童耳鼻喉与眼科中心（演示）', dept: '耳鼻喉科 / 斜弱视专科', contact: '每半年复查通气管与眼位' }
      ],
      savedTrials: [
        { nctId: 'NCT05892140', recordId: 'CTGOV:NCT05892140', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT04977986', recordId: 'CTGOV:NCT04977986', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    },

    /* ==================== 画像 B：郑小朵（女，9岁2个月 · 学龄期全突变部分甲基化 · 郑爸爸代记） ==================== */
    {
      id: 'profile-b',
      name: '郑小朵',
      ageYears: 9,
      tag: '9岁2个月 · FMR1全突变部分甲基化(54%) · 郑爸爸代记',
      headline: '学龄期女性 FMR1 杂合全突变患儿（双等位基因 29 / >200，扩增约 265 次；甲基化 54.0%，FMRP 46.5% 双 X 部分代偿）。普通小学三年级随班就读落地 5 项 IEP 策略；7 岁共患中央颞区局灶癫痫经神经科处方维持近 18 个月 0 发作，心超提示轻度二尖瓣前叶脱垂（MVP）年度随访。',
      anchorDate: '2021-05-12',
      anchorLabel: '分子确诊与学龄 IEP 随访起点',
      actionPlan: '【神经内科与发育行为门诊原话照录】1. 左乙拉西坦口服溶液按处方每日早晚规律服用，不可自行突然停药；若出现睡眠期口角抽动或意识不清，立即侧卧防窒息并录像就医；2. 校内优先执行书面分步指令与考试延时，避免突发当众点名引发社交焦虑崩溃；3. 每年复查心脏超声监测二尖瓣前叶脱垂（MVP）及主动脉根部 Z-score。',
      dashKeys: ['ABCC_FX_SOC_AVOIDANCE', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE'],
      isDemo: true,
      fmr1Record: {
        specimenDate: '2021-05-12',
        geneSymbolText: 'FMR1 (Xq27.3 · 双 X 等位基因检测)',
        cggRepeatVerbatim: '29 / >200 次重复（扩增等位基因定量约 265 次，杂合全突变，原话照录）',
        alleleClassVerbatim: '全突变',
        methylationVerbatim: 'FMR1 启动子区部分甲基化 54.0%（双 X 随机失活代偿表现）',
        fmrpProteinVerbatim: '外周血 FMRP 蛋白表达 46.5%（因另一条正常 X 部分代偿，语言与认知表现较典型男性轻）',
        inheritanceNote: '母系验证：母亲（38 岁）检出前突变（CGG 29 / 96 次），已开展 FXPOI 妇科随访；姨母检出前突变（CGG 30 / 82 次）；表弟（6 岁）检出全突变。',
        caregiverProxyText: '代记家长：郑爸爸（主记录学龄 IEP、癫痫用药观察与心超复查）；郑妈妈协助居家 CBT 社交情绪练习。',
        reportOrg: '省级妇幼保健院 医学遗传中心（虚构演示）',
        reportRef: 'FXS-GEN-2021-0512（演示编号）',
        subtypeLabel: '杂合全突变（29 / >200 · 部分甲基化 54.0%）'
      },
      treatments: [
        {
          courseKind: 'iep_school_support',
          title: '小学三年级 IEP（5 项支持策略）',
          regimenText: '普通小学随班就读落地 5 项支持：① 前排靠窗减干扰座位；② 临时调课/随堂测验前 1 天书面预告；③ 数学应用题拆分为分步视觉提示卡；④ 单元测试提供 15 分钟延时与安静考位；⑤ 课堂回答优先采用提前约定举手或纸笔作答。',
          startDate: '2025-09-01',
          endDate: null,
          weeklyHours: 3.0,
          modalityText: '书面预告 + 分步指令 + 考试延时',
          observationNote: '临时调课或抽问诱发的焦虑崩溃由每周 4 次降至 1 次，自发完整句长升至 7.2 词/句。',
          statusText: '进行中',
          org: '实验小学资源教室（演示）',
          note: '每学期初与班主任、数学教师复核 IEP 清单'
        },
        {
          courseKind: 'parent_behavior_coaching',
          title: '语用 ST/OT（3h）+ 焦虑 CBT（2h）',
          regimenText: '每周 3.0 课时执行功能 OT 与语用沟通 ST（轮流对话、理解隐含幽默与书写提速）+ 2.0 课时儿童焦虑认知行为治疗（CBT · 渐进式社交暴露与呼吸放松）。',
          startDate: '2026-01-10',
          endDate: null,
          weeklyHours: 5.0,
          modalityText: 'CBT 情绪工具卡 + 语用小组 + 执行功能 OT',
          observationNote: 'ABC-C 社交回避从 15 分降至 9 分，能提前用情绪温度计卡片告诉老师「我需要 3 分钟休息」。',
          statusText: '进行中',
          org: '儿童心理与康复中心（演示）',
          note: '家长同步参加月度焦虑陪伴工作坊'
        },
        {
          courseKind: 'symptom_med_window',
          title: '左乙拉西坦抗癫痫维持窗（照处方）',
          regimenText: '7 岁起共患中央颞区局灶性癫痫（起病 2 次/月），神经内科开具左乙拉西坦口服溶液早晚维持（具体剂量与复查血药/EEG 计划严格以处方为准）。',
          startDate: '2025-05-01',
          endDate: null,
          weeklyHours: null,
          modalityText: '照处方维持观察（近 18 月 0 发作）',
          observationNote: '近 18 个月临床发作 0 次/月；偶有情绪易烦躁需持续对照观察并向神经科医生反馈。',
          statusText: '观察窗口内',
          org: '小儿神经内科癫痫专科（演示）',
          note: '2027-05 满 2 年无发作时请神经科评估后续随访计划'
        }
      ],
      sensoryBehaviorLogs: [
        {
          observedOn: '2026-11-20',
          timepointLabel: '小学数学随堂小测',
          antecedentTags: '临时更换代课老师、突发随堂抽问',
          observableBehavior: '低头回避目光、反复搓衣角、小声重复问「今天还考吗」',
          durationMin: 6,
          sensoryOverloadLevel: 1,
          socialGazeLevel: 1,
          sleepHyperLevel: 1,
          calmingStrategyNote: '使用书面情绪求助卡示意后，老师改为纸笔提交答案，6 分钟后情绪平稳并完成全部题目。',
          recorderOrg: '郑爸爸 + 资源教师联记'
        },
        {
          observedOn: '2026-05-14',
          timepointLabel: '校园运动会开幕式',
          antecedentTags: '高音喇叭广播、临时调整队列顺序',
          observableBehavior: '捂耳低头哭泣、拒绝进入操场列队',
          durationMin: 15,
          sensoryOverloadLevel: 2,
          socialGazeLevel: 2,
          sleepHyperLevel: 1,
          calmingStrategyNote: '先带至教学楼走廊安静处休息 15 分钟并口头核对后续流程表，随后回到看台参与加油。',
          recorderOrg: '郑爸爸代记'
        },
        {
          observedOn: '2025-11-25',
          timepointLabel: '期中口语展示课',
          antecedentTags: '当众发言、多双眼睛注视',
          observableBehavior: '完全低头沉默、呼吸急促、回家后持续重复提问 30 分钟',
          durationMin: 18,
          sensoryOverloadLevel: 3,
          socialGazeLevel: 2,
          sleepHyperLevel: 2,
          calmingStrategyNote: '与班主任商定后续口语作业改为提前录制音频或小组两人轮流展示。',
          recorderOrg: '郑爸爸代记'
        }
      ],
      languageCommLogs: [
        {
          observedOn: '2026-11-23',
          commKind: 'spontaneous',
          utteranceVerbatim: '「爸爸，今天美术课改成了手工，老师早上先写在黑板上了，所以我没有紧张。」',
          sceneContext: '放学回家路上主动复述',
          partnerRole: '郑爸爸',
          supportUsed: '班级书面预告',
          milestoneFlag: true,
          note: '完整复句表达清晰（平均自发词长 7.2 词/句），能准确描述情绪与前因'
        },
        {
          observedOn: '2026-11-08',
          commKind: 'echolalia',
          utteranceVerbatim: '焦虑时连续重复问三遍「明天数学卷子是不是只写第一页？」',
          sceneContext: '睡前收拾书包',
          partnerRole: '郑妈妈',
          supportUsed: '书面核对清单',
          milestoneFlag: false,
          note: '把答案写在便签纸贴在书包上后立即停止重复提问'
        },
        {
          observedOn: '2026-10-19',
          commKind: 'comprehension',
          utteranceVerbatim: '阅读语文课文后能按分步提纲复述故事起因、经过与结果',
          sceneContext: '语用 ST 课',
          partnerRole: '言语治疗师',
          supportUsed: '故事结构视觉图',
          milestoneFlag: true,
          note: '视觉化支架下逻辑叙事表现突出'
        }
      ],
      abccVinelandLogs: [
        {
          assessedOn: '2026-11-12',
          abccIrritability: 7,
          abccSocialAvoidance: 9,
          abccHyperactivity: 14,
          abccStereotypy: 4,
          abccLethargy: 8,
          abccInappropriateSp: 8,
          vinelandComm: 85,
          vinelandDailyLiving: 83,
          vinelandSocialization: 75,
          assessorOrg: '儿童医院发育行为科（演示）',
          reportSummaryNote: 'Vineland-3 综合标准分 81（较基线 74 稳步记录变化）；ABC-C 社交回避 15→9、注意多动 22→14、重复言语 13→8。'
        },
        {
          assessedOn: '2026-05-10',
          abccIrritability: 9,
          abccSocialAvoidance: 12,
          abccHyperactivity: 18,
          abccStereotypy: 5,
          abccLethargy: 10,
          abccInappropriateSp: 10,
          vinelandComm: 82,
          vinelandDailyLiving: 80,
          vinelandSocialization: 72,
          assessorOrg: '儿童医院发育行为科（演示）',
          reportSummaryNote: 'Vineland-3 综合标准分 78；校园焦虑触发频次较半年前减少。'
        },
        {
          assessedOn: '2025-11-15',
          abccIrritability: 11,
          abccSocialAvoidance: 15,
          abccHyperactivity: 22,
          abccStereotypy: 6,
          abccLethargy: 12,
          abccInappropriateSp: 13,
          vinelandComm: 79,
          vinelandDailyLiving: 77,
          vinelandSocialization: 68,
          assessorOrg: '儿童医院发育行为科（演示）',
          reportSummaryNote: 'Vineland-3 综合标准分 74；呈典型女性 FXS 社交回避与执行功能波动表型。'
        }
      ],
      comorbidityScreens: [
        {
          screenedOn: '2026-10-22',
          organTrack: 'epilepsy_eeg',
          trackTitle: '神经内科与睡眠脑电图（中央颞区局灶性癫痫）',
          findingVerbatim: '24 小时动态视频脑电图：背景正常，睡眠期中央颞区棘波放电较 2025 年明显减少；左乙拉西坦维持观察窗口下近 18 个月临床发作 0 次/月。',
          episodeCount: 0,
          nextDueNote: '2027-05 满 2 年无发作复查长程睡眠 EEG',
          org: '小儿神经内科（演示）'
        },
        {
          screenedOn: '2026-08-25',
          organTrack: 'cardiac_mvp',
          trackTitle: '心脏超声（轻度二尖瓣脱垂 MVP / 主动脉根部）',
          findingVerbatim: '经胸心超：轻度二尖瓣前叶脱垂（MVP）伴微量反流，左室收缩功能正常（EF 66%）；主动脉根部内径 Z-score +1.62，建议年度心超随访对比。',
          episodeCount: null,
          nextDueNote: '2027-08 年度经胸心超复查',
          org: '小儿心内科超声室（演示）'
        },
        {
          screenedOn: '2026-09-14',
          organTrack: 'ophthalmology_strabismus',
          trackTitle: '眼科屈光参差与散光复查',
          findingVerbatim: '屈光参差性散光（OD -0.50DS/-1.50DC，OS -0.25DS/-0.50DC），戴镜最佳矫正视力双眼 1.0，眼位正位。',
          episodeCount: null,
          nextDueNote: '2027-03 半年期验光复查',
          org: '眼科视光中心（演示）'
        },
        {
          screenedOn: '2026-07-10',
          organTrack: 'ent_otitis',
          trackTitle: '耳鼻喉与听力随访',
          findingVerbatim: '双侧鼓膜完整标志清，纯音测听正常，近 12 个月中耳炎 0 次。',
          episodeCount: 0,
          nextDueNote: '常规儿保体检随访即可',
          org: '耳鼻喉科（演示）'
        }
      ],
      familyCarrierScreens: [
        {
          relationLabel: '本人（郑小朵 · 先证者）',
          testedStatus: '已检测',
          reportDate: '2021-05-12',
          cggRepeatVerbatim: '29 / >200（扩增约 265 次）',
          alleleClassVerbatim: '全突变',
          labOrg: '省级妇幼保健院 遗传中心（演示）',
          fxtasFxpoiClueNote: '女性杂合全突变，部分甲基化 54.0%'
        },
        {
          relationLabel: '母亲（郑妈妈 · 38岁）',
          testedStatus: '已检测',
          reportDate: '2021-06-03',
          cggRepeatVerbatim: '29 / 96 次',
          alleleClassVerbatim: '前突变',
          labOrg: '省级妇幼保健院 遗传中心（演示）',
          fxtasFxpoiClueNote: '前突变携带者独立轨道：近 1 年月经周期略缩短，已安排妇科 FXPOI 专科评估'
        },
        {
          relationLabel: '姨母（35岁）',
          testedStatus: '已检测',
          reportDate: '2021-08-19',
          cggRepeatVerbatim: '30 / 82 次',
          alleleClassVerbatim: '前突变',
          labOrg: '外院医学遗传科（演示）',
          fxtasFxpoiClueNote: '因家族史完成检测，已留存遗传咨询摘要'
        },
        {
          relationLabel: '表弟（6岁）',
          testedStatus: '已检测',
          reportDate: '2022-03-11',
          cggRepeatVerbatim: '>200',
          alleleClassVerbatim: '全突变',
          labOrg: '外院医学遗传科（演示）',
          fxtasFxpoiClueNote: '表弟在当地接受语言与感统康复'
        }
      ],
      labs: [
        /* 组 1 */
        { metricKey: 'FMR1_CGG_REPEAT_UPPER', date: '2021-05-12', carePhase: '分子确诊', value: 265, unit: '次重复', method: 'TP-PCR与Southern杂交', org: '医学遗传中心', note: '双等位基因 29 / >200（约 265 次）' },
        { metricKey: 'FMR1_METHYLATION_PCT', date: '2021-05-12', carePhase: '分子确诊', value: 54.0, unit: '%', method: '甲基化特异性PCR', org: '医学遗传中心', note: '双 X 随机失活部分甲基化' },
        { metricKey: 'FMRP_BLOOD_EXPRESSION_PCT', date: '2021-06-20', carePhase: '基线研究检测', value: 46.5, unit: '%', method: '外周血免疫荧光', org: '合作实验室', note: '女性另一条正常 X 部分代偿' },
        /* 组 2 Vineland-3 */
        { metricKey: 'VINELAND_ABC_SCORE', date: '2025-11-15', carePhase: '基线', value: 74, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_ABC_SCORE', date: '2026-05-10', carePhase: '半年度', value: 78, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_ABC_SCORE', date: '2026-11-12', carePhase: '年度', value: 81, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_COMM_SCORE', date: '2025-11-15', carePhase: '基线', value: 79, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_COMM_SCORE', date: '2026-05-10', carePhase: '半年度', value: 82, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_COMM_SCORE', date: '2026-11-12', carePhase: '年度', value: 85, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_DAILY_SCORE', date: '2025-11-15', carePhase: '基线', value: 77, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_DAILY_SCORE', date: '2026-05-10', carePhase: '半年度', value: 80, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_DAILY_SCORE', date: '2026-11-12', carePhase: '年度', value: 83, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_SOCIAL_SCORE', date: '2025-11-15', carePhase: '基线', value: 68, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_SOCIAL_SCORE', date: '2026-05-10', carePhase: '半年度', value: 72, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        { metricKey: 'VINELAND_SOCIAL_SCORE', date: '2026-11-12', carePhase: '年度', value: 75, unit: '分', method: 'Vineland-3', org: '发育行为科' },
        /* 组 3 ABC-C FXS 6 因子 */
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2025-11-15', carePhase: '基线', value: 11, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2026-05-10', carePhase: '半年度', value: 9, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_IRRITABILITY', date: '2026-11-12', carePhase: '年度', value: 7, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_HYPERACTIVITY', date: '2025-11-15', carePhase: '基线', value: 22, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_HYPERACTIVITY', date: '2026-05-10', carePhase: '半年度', value: 18, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_HYPERACTIVITY', date: '2026-11-12', carePhase: '年度', value: 14, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2025-11-15', carePhase: '基线', value: 15, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2026-02-18', carePhase: 'CBT启动', value: 13, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2026-05-10', carePhase: '半年度', value: 12, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2026-08-18', carePhase: '季度', value: 10, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_SOC_AVOIDANCE', date: '2026-11-12', carePhase: '年度', value: 9, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_LETHARGY', date: '2025-11-15', carePhase: '基线', value: 12, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_LETHARGY', date: '2026-11-12', carePhase: '年度', value: 8, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_STEREOTYPY', date: '2025-11-15', carePhase: '基线', value: 6, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_STEREOTYPY', date: '2026-11-12', carePhase: '年度', value: 4, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_INAPP_SPEECH', date: '2025-11-15', carePhase: '基线', value: 13, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_INAPP_SPEECH', date: '2026-05-10', carePhase: '半年度', value: 10, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        { metricKey: 'ABCC_FX_INAPP_SPEECH', date: '2026-11-12', carePhase: '年度', value: 8, unit: '分', method: 'ABC-C FXS', org: '发育行为科' },
        /* 组 4 感统焦虑（dots） */
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2025-11-25', carePhase: '基线', value: 3, unit: '级', method: '家长+校内日记', org: '郑爸爸代记', note: '随堂抽问与临时调课诱发明显焦虑' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-02-20', carePhase: 'CBT介入', value: 2, unit: '级', method: '家长+校内日记', org: '郑爸爸代记' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-05-14', carePhase: '半年度', value: 2, unit: '级', method: '家长+校内日记', org: '郑爸爸代记' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-08-20', carePhase: '季度', value: 1, unit: '级', method: '家长+校内日记', org: '郑爸爸代记' },
        { metricKey: 'SENSORY_ANXIETY_OVERLOAD_GRADE', date: '2026-11-20', carePhase: '最新', value: 1, unit: '级', method: '家长+校内日记', org: '郑爸爸代记', note: '书面预告后 6 分钟自调' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2025-11-25', carePhase: '基线', value: 4.0, unit: '次/周', method: '家长日记', org: '郑爸爸代记' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2026-05-14', carePhase: '半年度', value: 2.0, unit: '次/周', method: '家长日记', org: '郑爸爸代记' },
        { metricKey: 'WEEKLY_MELTDOWN_COUNT', date: '2026-11-20', carePhase: '最新', value: 1.0, unit: '次/周', method: '家长日记', org: '郑爸爸代记' },
        { metricKey: 'MELTDOWN_RECOVERY_MIN', date: '2025-11-25', carePhase: '基线', value: 18, unit: '分钟', method: '家长日记', org: '郑爸爸代记' },
        { metricKey: 'MELTDOWN_RECOVERY_MIN', date: '2026-11-20', carePhase: '最新', value: 6, unit: '分钟', method: '家长日记', org: '郑爸爸代记' },
        /* 组 5 言语与社交注视（dots） */
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2025-11-25', carePhase: '基线', value: 2, unit: '级', method: '家长+CBT观察', org: '郑爸爸代记', note: '当众低头回避目光，熟人可交流' },
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2026-05-14', carePhase: '半年度', value: 2, unit: '级', method: '家长+CBT观察', org: '郑爸爸代记' },
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2026-08-20', carePhase: '季度', value: 1, unit: '级', method: '家长+CBT观察', org: '郑爸爸代记' },
        { metricKey: 'SOCIAL_GAZE_COMMUNICATION_GRADE', date: '2026-11-20', carePhase: '最新', value: 1, unit: '级', method: '家长+CBT观察', org: '郑爸爸代记', note: '熟人可短暂对视多轮交流' },
        { metricKey: 'SPONTANEOUS_PHRASE_LEN', date: '2025-11-25', carePhase: '基线', value: 5.4, unit: '词/句', method: '语用ST采样', org: '言语治疗部' },
        { metricKey: 'SPONTANEOUS_PHRASE_LEN', date: '2026-11-23', carePhase: '最新', value: 7.2, unit: '词/句', method: '语用ST采样', org: '言语治疗部' },
        { metricKey: 'FUNCTIONAL_VOCAB_COUNT', date: '2025-11-25', carePhase: '基线', value: 420, unit: '个', method: '语用评估', org: '言语治疗部' },
        { metricKey: 'FUNCTIONAL_VOCAB_COUNT', date: '2026-11-23', carePhase: '最新', value: 580, unit: '个', method: '语用评估', org: '言语治疗部' },
        /* 组 6 睡眠与多动（dots） */
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2025-11-25', carePhase: '基线', value: 2, unit: '级', method: '家长睡眠日记', org: '郑爸爸代记' },
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2026-05-14', carePhase: '半年度', value: 1, unit: '级', method: '家长睡眠日记', org: '郑爸爸代记' },
        { metricKey: 'SLEEP_HYPERACTIVITY_GRADE', date: '2026-11-20', carePhase: '最新', value: 1, unit: '级', method: '家长睡眠日记', org: '郑爸爸代记' },
        { metricKey: 'SLEEP_LATENCY_MIN', date: '2025-11-25', carePhase: '基线', value: 46, unit: '分钟', method: '家长睡眠日记', org: '郑爸爸代记' },
        { metricKey: 'SLEEP_LATENCY_MIN', date: '2026-05-14', carePhase: '半年度', value: 32, unit: '分钟', method: '家长睡眠日记', org: '郑爸爸代记' },
        { metricKey: 'SLEEP_LATENCY_MIN', date: '2026-11-20', carePhase: '最新', value: 24, unit: '分钟', method: '家长睡眠日记', org: '郑爸爸代记' },
        { metricKey: 'NIGHT_AWAKENING_COUNT', date: '2025-11-25', carePhase: '基线', value: 1.5, unit: '次/夜', method: '家长睡眠日记', org: '郑爸爸代记' },
        { metricKey: 'NIGHT_AWAKENING_COUNT', date: '2026-11-20', carePhase: '最新', value: 0.5, unit: '次/夜', method: '家长睡眠日记', org: '郑爸爸代记' },
        /* 组 7 康复与 IEP */
        { metricKey: 'WEEKLY_ST_OT_HOURS', date: '2025-11-25', carePhase: '学龄期', value: 3.0, unit: '课时/周', method: '康复考勤', org: '康复中心' },
        { metricKey: 'WEEKLY_ST_OT_HOURS', date: '2026-11-20', carePhase: '学龄期', value: 3.0, unit: '课时/周', method: '康复考勤', org: '康复中心' },
        { metricKey: 'WEEKLY_ABA_SOCIAL_HOURS', date: '2026-01-15', carePhase: 'CBT启动', value: 2.0, unit: '课时/周', method: '心理门诊', org: '儿童心理科' },
        { metricKey: 'WEEKLY_ABA_SOCIAL_HOURS', date: '2026-11-20', carePhase: '稳定期', value: 2.0, unit: '课时/周', method: '心理门诊', org: '儿童心理科' },
        { metricKey: 'IEP_SUPPORT_ACTIVE_ITEMS', date: '2025-09-01', carePhase: '三年级上', value: 4, unit: '项', method: 'IEP清单', org: '实验小学' },
        { metricKey: 'IEP_SUPPORT_ACTIVE_ITEMS', date: '2026-11-20', carePhase: '三年级下', value: 5, unit: '项', method: 'IEP清单', org: '实验小学' },
        /* 组 8 共患病 */
        { metricKey: 'OTITIS_MEDIA_ANNUAL_EPISODES', date: '2026-07-10', carePhase: '年度随访', value: 0, unit: '次/年', method: '耳鼻喉门诊', org: '耳鼻喉科' },
        { metricKey: 'AORTIC_ROOT_ZSCORE', date: '2025-08-20', carePhase: '年度心超', value: 1.58, unit: 'Z值', method: '经胸超声心动图', org: '小儿心内科' },
        { metricKey: 'AORTIC_ROOT_ZSCORE', date: '2026-08-25', carePhase: '年度心超', value: 1.62, unit: 'Z值', method: '经胸超声心动图', org: '小儿心内科' },
        { metricKey: 'SEIZURE_MONTHLY_COUNT', date: '2025-04-15', carePhase: '启药前', value: 2, unit: '次/月', method: '神经科病历', org: '小儿神经内科' },
        { metricKey: 'SEIZURE_MONTHLY_COUNT', date: '2025-11-15', carePhase: '维持期', value: 0, unit: '次/月', method: '家长日记', org: '郑爸爸代记' },
        { metricKey: 'SEIZURE_MONTHLY_COUNT', date: '2026-11-20', carePhase: '满18月无发作', value: 0, unit: '次/月', method: '家长日记', org: '郑爸爸代记' },
        /* 组 9 生长发育 */
        { metricKey: 'HEIGHT_CM', date: '2025-11-15', carePhase: '校体检', value: 130.5, unit: 'cm', method: '站位身高', org: '儿保门诊' },
        { metricKey: 'HEIGHT_CM', date: '2026-11-15', carePhase: '校体检', value: 136.2, unit: 'cm', method: '站位身高', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2025-11-15', carePhase: '校体检', value: 27.6, unit: 'kg', method: '门诊体重秤', org: '儿保门诊' },
        { metricKey: 'WEIGHT_KG', date: '2026-11-15', carePhase: '校体检', value: 30.8, unit: 'kg', method: '门诊体重秤', org: '儿保门诊' },
        { metricKey: 'HEAD_CIRCUMFERENCE_CM', date: '2025-11-15', carePhase: '校体检', value: 53.2, unit: 'cm', method: '软尺实测', org: '儿保门诊' },
        { metricKey: 'HEAD_CIRCUMFERENCE_CM', date: '2026-11-15', carePhase: '校体检', value: 53.6, unit: 'cm', method: '软尺实测', org: '儿保门诊' }
      ],
      meds: [
        { name: '左乙拉西坦口服溶液（照处方抄录）', schedule: '每日早晚各 1 次按处方口服（以神经科纸质处方为准，切勿自行停药）', since: '2025-05-01', note: '近 18 个月无临床癫痫发作，关注情绪与睡眠波动' }
      ],
      visitPrep: [
        { kind: 'question', content: '左乙拉西坦维持下已满 18 个月无临床发作，明年满 2 年前需要提前安排哪些长程睡眠 EEG 复查？', sourceRef: '小儿神经内科 EEG 随访（2026-10-22）', addedOn: '2026-11-24', answeredOn: null },
        { kind: 'question', content: '心超提示轻度二尖瓣前叶脱垂（MVP）伴微量反流及主动脉根部 Z-score +1.62，体育课耐力项目有哪些注意事项？', sourceRef: '心脏超声年度报告（2026-08-25）', addedOn: '2026-11-18', answeredOn: null },
        { kind: 'question', content: '升入小学四年级后数学应用题难度增加，IEP 执行功能支持清单如何与资源教师提前衔接？', sourceRef: 'Vineland-3 与小学 IEP 记录', addedOn: '2026-11-15', answeredOn: null }
      ],
      feelings: [
        { kind: 'school_inclusion', notedOn: '2026-11-19', topic: '四年级学业与同伴关系的担忧', body: '小朵很敏感，能察觉到同学们做数学题比她快，放学路上偶尔会说「我是不是笨」。我们一直在家里强化她的画画和绘本优势，但还是担心高年级社交压力。', author: '郑爸爸', private: true },
        { kind: 'family_carrier_emotion', notedOn: '2026-10-08', topic: '陪伴妻子做 FXPOI 妇科随访的心情', body: '陪爱人去挂妇科内分泌看前突变相关月经变化时，全家人都很忐忑，还好医生解释得很耐心。这条私密记录仅本机自留。', author: '郑爸爸', private: true }
      ],
      reports: [
        { reportKey: 'R-B1', title: 'FMR1 基因双等位基因与甲基化报告（29 / >200）', kind: 'FMR1基因检测报告', reportedOn: '2021-05-12', sourceState: '原件已登记', keyFinding: '双等位基因 29 / >200（扩增约 265 次），部分甲基化 54.0%，FMRP 表达 46.5%。' },
        { reportKey: 'R-B2', title: '24 小时动态视频脑电图复查报告', kind: '神经科EEG报告', reportedOn: '2026-10-22', sourceState: '原件已登记', keyFinding: '睡眠期中央颞区棘波较前减少，近 18 个月临床发作 0 次/月。' },
        { reportKey: 'R-B3', title: '年度经胸心脏超声（MVP / 主动脉根部）报告', kind: '心超报告', reportedOn: '2026-08-25', sourceState: '原件已登记', keyFinding: '轻度二尖瓣前叶脱垂（MVP）伴微量反流，主动脉根部 Z-score +1.62，EF 66%。' }
      ],
      docs: [
        { name: '2021-05-12_FMR1杂合全突变与甲基化报告.pdf', docType: '基因检测报告', docDate: '2021-05-12', state: '已核对' },
        { name: '2026-10-22_24h视频睡眠脑电图报告.pdf', docType: '神经科EEG', docDate: '2026-10-22', state: '已核对' },
        { name: '2026-08-25_经胸心超二尖瓣与主动脉根部报告.pdf', docType: '心脏超声', docDate: '2026-08-25', state: '已登记' }
      ],
      hospitals: [
        { name: '省级儿童医院（演示）', dept: '小儿神经内科 / 发育行为科', contact: '每 6 个月联合复诊' },
        { name: '儿童心脏中心（演示）', dept: '小儿心内科超声室', contact: '每年 8 月定期心超复查' }
      ],
      savedTrials: [
        { nctId: 'NCT05892140', recordId: 'CTGOV:NCT05892140', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 1, statusNote: '登记状态，未核实' },
        { nctId: 'NCT02126995', recordId: 'CTGOV:NCT02126995', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: '登记状态，未核实' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
