/* 疾病概要数据 · 脆性 X 综合征（FXS）
 * 36 号规范：四段固定顺序（定义 → 医学资料规范和指南情况 → 目前治疗全景概要 → 发展趋势）。
 * 本文件只放公开信息的整理（第 ② 层），不放任何「你该怎么办」的判断。
 * 与 README「## 疾病概要」、research/PRIMER-DRAFT.md 三处同源，改一处必须同步另两处。
 * 来源取得状态逐条对应 research/SOURCES-LEDGER.md（S1–S8）。
 */
window.DISEASE_PRIMER = {
  brand: '小脆宝 FXPal',
  name: '脆性X综合征',
  en: 'Fragile X Syndrome（FXS，FMR1 相关）',
  updated: '2026-11-25',
  sections: [
    {
      id: 'definition',
      title: '定义',
      intro: '脆性X综合征（Fragile X Syndrome，FXS）是 FMR1 基因（Xq27.3）5′ 非翻译区 CGG 三核苷酸重复异常扩增导致的遗传性神经发育障碍。绝大多数病例由全突变（CGG ≥200 重复）引起：重复区通常伴随高甲基化，FMR1 转录被关闭，FMRP 蛋白明显减少或缺失。',
      points: [
        'CGG 重复数分四档：正常 5–44 · 中间型（灰区）45–54 · 前突变 55–200 · 全突变 ≥200。这四档决定的是「这个人属于哪一类」，不是「病情有几级」。',
        '全突变者通常在儿童期出现发育迟缓与智力障碍，并常伴注意与多动、焦虑、刻板动作、感官敏感等行为表型；合并孤独症谱系的比例在来源间为「约五成到七成」，不同来源的区间并不完全一致。',
        '女性（两条 X）表型通常较男性轻，因为另一条 X 上的 FMR1 可部分代偿。',
        '前突变携带者不是 FXS 患者：他们通常仍产生 FMRP，但可能另发两类与年龄相关的结局——FXTAS（意向性震颤与步态共济失调，通常 60–65 岁起病；男性约 40%、女性 16%–20%）与 FXPOI（40 岁前卵巢功能不全，前突变女性约 20%）。这两类结局的随访与患儿记录不共表。',
        '遗传方式：前突变在母系传递时可扩增为全突变，重复数越长风险越高（>99 重复时「接近 100%」）；父系前突变只传女儿，且不扩增到全突变。',
        '患病估计在各来源之间不一致（男性约 1/4000 ～ 1/5000，女性约 1/8000）。本台写区间，不取单值。'
      ],
      sources: [
        { org: 'CDC（美国疾控中心）', doc: 'Fragile X-Associated Disorders', version: '页面更新 2026-04-28', original: true, kind: 'fulltext', url: 'https://www.cdc.gov/fragile-x-syndrome/associated-disorders/index.html', note: '本台已打开该页，据此整理全突变与前突变两类结局' },
        { org: 'GeneReviews（NCBI Bookshelf）', doc: 'FMR1 Disorders', version: '1998 初版 · 2024-05-16 更新', original: false, secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/20301558/', note: '章节页本次被 NCBI 反爬校验拦截未打开；本台据该章 PubMed 摘要页核对' },
        { org: 'Int J Mol Sci', doc: 'Fragile X Syndrome: From Molecular Aspect to Clinical Treatment（综述）', version: '2022-02-09 · 23(4):1935', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8875233/', note: '本台已打开全文' },
        { org: 'ACMG', doc: 'Standards and Guidelines for fragile X testing（Genet Med 2013;15:575-86）', version: '2013', original: false, secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/23765048/', note: '期刊全文在订阅页；本台只读到 PubMed 记录，仅用于确认「分档与检测路径有标准口径」这件事' }
      ]
    },
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro: '这一段只回答「有哪些文件、版本是什么、本台有没有拿到原件」。本台不复制指南正文，也不把指南内容当成对你家的建议。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件', '本台用途'],
        rows: [
          ['国家卫生健康委', '《86个罕见病病种诊疗指南（2025年版）》· 病种「脆性X综合征」', '2025 年版（2025-07-10 发布，国卫办医政函〔2025〕252号）',
            { text: '官方入口页（附件 PDF 需自取）', kind: 'hub', note: '附件为 86 病种合订 PDF，须在该页自行下载；本台未取得该版 PDF 原件，目录序号按公开目录转录', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml' },
            '病种口径与随访框架的并列引用；本台没有该章正文'],
          ['CDC（美国）', 'Fragile X-Associated Disorders', '页面更新 2026-04-28',
            { text: '已取得：网页全文', kind: 'fulltext', url: 'https://www.cdc.gov/fragile-x-syndrome/associated-disorders/index.html' },
            '全突变 / 前突变两类结局的公开说明'],
          ['GeneReviews（NCBI Bookshelf）', 'FMR1 Disorders', '1998 初版 · 2024-05-16 更新',
            { text: '未取得原件，据 PubMed 摘要页', original: false, secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/20301558/' },
            '临床特征与年龄相关结局的二次核对'],
          ['ACMG', 'Standards and Guidelines for fragile X testing', '2013（Genet Med 15:575-86）',
            { text: '未取得原件，据 PubMed 记录', original: false, secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/23765048/' },
            '只用于确认「CGG 分档与检测路径有标准口径」']
        ]
      },
      points: [
        '读法：国内有一份覆盖本病的国家级诊疗指南（2025 年版），但本台只有通知页与目录，没有该章正文，因此「定义」与「治疗全景」两段的事实一律引二次来源，不冒充指南内容。',
        '目录序号（公开目录转录为 29）与本仓 BACKLOG 任务编号 #164 不是同一套编号，页面不混用。',
        '没有拿到原件时一律写「未取得原件，据二次来源」并给出可点的二次来源；页码不明的写「页码待核」，不编造。'
      ],
      sources: [
        { org: '国家卫生健康委（医政司）', doc: '关于印发软骨发育不全等86个罕见病病种诊疗指南(2025年版)的通知', version: '国卫办医政函〔2025〕252号 · 2025-07-10', entry: true, kind: 'hub', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml', note: '附件 PDF 需在该页自行下载；本台未取得该版原件，不声称读过正文' },
        { org: 'GeneReviews（NCBI Bookshelf）', doc: 'FMR1 Disorders', version: '2024-05-16 更新', original: false, secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/20301558/', note: '章节页被反爬拦截，未取得原件' }
      ]
    },
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      intro: '本段只列来源里出现过的「手段类别」：不列药名、剂量、疗程，不做疗效比较或先后推荐。分组按来源文本中的顺序呈现。',
      groups: [
        {
          label: '① 教育与日常环境支持',
          points: [
            '结构化教学与视觉化日程：把一天的活动顺序用图片或文字固定下来，减少「接下来做什么」的不确定性。',
            '班级与资源支持：由学校安排的资源教师或助教协作、座位与教室环境调整，属教育安置层面的安排。',
            '感官过载的环境调整：降低噪音与人群密度、提前给出转换预告（transition warning）。'
          ]
        },
        {
          label: '② 沟通与语言',
          points: [
            '言语语言治疗（SLT）：来源把它列为 FXS 儿童最常用的服务之一，目标含表达性语言与语用。',
            '家长参与的语言互动训练（共享叙事、故事复述一类）：把训练放进日常对话，而不是只在上课时做。',
            '音乐治疗：来源列为帮助非口语儿童表达与社交互动的辅助类别。'
          ]
        },
        {
          label: '③ 运动与感知',
          points: [
            '物理治疗（PT）：针对走路、平衡与肌张力偏低；来源提到可在需要时使用矫形鞋垫或助行器具。',
            '作业治疗（OT）：常以感觉统合取向处理感官过敏与参与游戏的能力；青少年阶段转向独立生活与职业技能。',
            '规律的体育活动：来源列为与注意、认知控制有正向关联的日常做法。'
          ]
        },
        {
          label: '④ 行为与情绪',
          points: [
            '应用行为分析（ABA）取向的行为干预：来源指出合并孤独症谱系的孩子更可能从中获益，常从学龄前开始。',
            '家长培训与行为管理：来源列为减少攻击、多动与情绪爆发的家长侧做法。',
            '认知行为治疗（CBT）：来源列为处理焦虑（以及较高功能个体的社交与情绪问题）的谈话治疗类别。'
          ]
        },
        {
          label: '⑤ 对症药物治疗（按症状类别，不列药名）',
          points: [
            '来源把注意与多动类症状、焦虑类症状、攻击或易激惹行为、睡眠问题，列为药物治疗最常针对的目标。',
            '来源同时指出：FXS 个体在同等剂量下可能更容易出现副作用，实际用法与剂量由医生决定并逐次评估。'
          ]
        },
        {
          label: '⑥ 遗传咨询与家族筛查',
          points: [
            '遗传咨询：解释 CGG 分档、母系传递时可能扩增、以及家系中其他人做检测的意义。结论由遗传咨询师给出。',
            '家系检测：来源把「家族史 / 亲属携带可能」列为应当讨论检测的情形之一。'
          ]
        }
      ],
      points: [
        '以上是文献与指南里列出的手段类别，按来源文本顺序呈现，不代表任何一项适合你。选哪一个，这一句需要问你的医生。'
      ],
      ordering: {
        mode: 'source-order',
        rationale: '所据来源按症状领域分述各类干预，未给出治疗之间的先后、优劣或疗程排序；本台据此只按来源文本顺序分组呈现，不作临床排序。',
        sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8875233/'
      },
      sources: [
        { org: 'Int J Mol Sci', doc: 'Fragile X Syndrome: From Molecular Aspect to Clinical Treatment（综述）', version: '2022-02-09 · 23(4):1935', original: true, kind: 'fulltext', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8875233/', note: '手段类别的主要依据；本台已打开全文' },
        { org: 'GeneReviews（NCBI Bookshelf）', doc: 'FMR1 Disorders', version: '2024-05-16 更新', original: false, secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/20301558/', note: '未取得原件，据 PubMed 摘要页' }
      ]
    },
    {
      id: 'trend',
      title: '发展趋势',
      intro: '只记录已经发生的事实（指南发布、版本更替、登记数量、页面更新），不含展望、推荐或优劣评价。',
      points: [
        '2025-07-10：国家卫生健康委办公厅发布《86个罕见病病种诊疗指南（2025年版）》（国卫办医政函〔2025〕252号），脆性X综合征为其中之一；该批指南对应 2023-09 发布的《第二批罕见病目录》。',
        '2024-05-16：GeneReviews「FMR1 Disorders」章节最近一次更新（据 MedlinePlus Genetics 页面引文；本台未取得该章原件，见「医学资料规范和指南情况」一段）。',
        '2026-04-28：美国 CDC「Fragile X-Associated Disorders」页面标注的最近更新日期。',
        '截至 2026-11-25：ClinicalTrials.gov 以条件词「Fragile X Syndrome」检索到登记 123 条；按登记阶段计 I 期 16 条、II 期 51 条、III 期 14 条（本台自采快照，检索日 2026-11-25；其余条目属早期阶段、IV 期或未标注阶段）。',
        '2022-02-09：《Int J Mol Sci》刊出 FXS 从分子机制到临床治疗的综述（23(4):1935），把「早期非药物干预 + 必要时对症药物 + 靶向治疗研究」作为当时治疗框架的叙述方式。',
        '2013：ACMG 发布脆性X检测的标准与指南（Genet Med 15:575-86），确立 CGG 重复分档与检测路径的口径；本台只引用该口径，不复制原文。'
      ],
      sources: [
        { org: 'ClinicalTrials.gov（NLM）', doc: 'API v2 登记检索 · 条件词 Fragile X Syndrome', version: '检索日 2026-11-25', original: true, kind: 'registry', url: 'https://clinicaltrials.gov/api/v2/studies?query.cond=Fragile%20X%20Syndrome', note: '自采快照；第三方原件未存档。数字只在同一条检索式与检索日下有效' },
        { org: '国家卫生健康委（医政司）', doc: '86个罕见病病种诊疗指南(2025年版)的通知', version: '国卫办医政函〔2025〕252号 · 2025-07-10', entry: true, kind: 'hub', url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2.shtml', note: '官方入口页；附件 PDF 需自行下载，本台未取得该版原件' },
        { org: 'CDC（美国疾控中心）', doc: 'Fragile X-Associated Disorders', version: '页面更新 2026-04-28', original: true, kind: 'fulltext', url: 'https://www.cdc.gov/fragile-x-syndrome/associated-disorders/index.html' }
      ]
    }
  ]
};
