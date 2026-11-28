# 小脆宝 FragxPal · 脆性 X 综合征（FXS）家长代记工作台

> 罕见病 R3 #29 · Issue #130 续建 ｜ `API_PREFIX = 'fragile-x'` ｜ `PLUGIN_ID = 'fragile-x-main'` ｜ `DB_FILE = 'fragile_x_workbench.sqlite'` ｜ `window.FRAGILE_X_APP`

面向脆性 X 综合征（Fragile X Syndrome，FXS；`FMR1` Xq27.3 相关）患儿家长（代记主体）与家系前突变携带者的本机优先个人健康工作台（兼容既有 `prototypes/v0.1` 原型命名 `小脆宝 FXPal`）。坚持**家长代记视角**与**只记录事实、不替代医生判断**的三层信息边界，核心覆盖：
- **FMR1 基因 CGG 重复数、甲基化与家系携带者独立档案**：原样抄录 CGG 三核苷酸重复数（正常 5–44 · 中间型 45–54 · 前突变 55–200 · 全突变 ≥200/>200 定量与嵌合）、启动子甲基化比例与双 X 失活说明；家系亲属筛查清单及前突变携带者（**FXPOI** 早发性卵巢功能不全 / **FXTAS** 震颤共济失调）年度复查节点与患儿记录分档不混轴，导出前显式提示第三人信息；
- **FMRP 蛋白表达与 Vineland-3 / 发育评估报告抄录**：客观抄录外周血淋巴细胞 FMRP 蛋白相对表达率及专科出具的 **Vineland-3 适应行为量表**（综合分及沟通、日常生活技能、社会化领域标准分），工作台绝不自造发育商或严重度总分；
- **ABC-C 异常行为量表（FXS 6 因子）与感统超敏/焦虑爆发诱因日记**：独立追踪 **ABC-C_FX 六因子评分**（易激惹、退缩、刻板动作、多动、不当/重复言语、社交回避），并以「前因—行为—持续时长—支持工具—平复耗时」记录日常感官过载、目光回避沟通与夜间睡眠节律；
- **多系统共患病独立筛查轨道**：癫痫与睡眠脑电图（V-EEG）、反复分泌性中耳炎与鼓膜置管/声导抗听力监测、心脏超声（二尖瓣脱垂 MVP / 主动脉根部内径 Z-score）与结缔组织/扁平足矫形、眼科斜视与屈光随访四条专科轨道各自独立，不设综合严重度总评；
- **言语/感统康复课时（ST/OT/ABA）、IEP 个别化教育衔接与用药观察窗口**：追踪每周 ST（含 PECS/AAC 辅助沟通）、OT 感统、ABA/社交 CBT 实上课时及在园/在校 **IEP 支持策略**（视觉日程、转换预告、安静角、任务拆解），并以「处方变更 + 观察窗口」抄录对症用药观察。

## 原型与生产架构

- **HTML 交互原型（M0–M2 遗产完整保留）**：双击 [prototypes/v0.1/index.html](prototypes/v0.1/index.html) 即开（`file://` 零外链），配套 G1 草案见 [BRIEF.md](docs/BRIEF.md)、[SCENARIOS.md](docs/SCENARIOS.md)、[DIFF-MATRIX.md](docs/DIFF-MATRIX.md)、[SPEC.md](docs/SPEC.md)、[USER-RESEARCH.md](docs/USER-RESEARCH.md)。
- **生产工作台规格（M3–M7 续建）**：详见 [DEV-PLAN.md](docs/DEV-PLAN.md) 与 [SCHEMA.md](docs/SCHEMA.md)；先读 [AGENTS.md](AGENTS.md)。
- **核心数据规模**：25 张 SQLite 表（0 主观判断列）、9 大指标分组共 31 项指标（含 `SENSORY_ANXIETY_OVERLOAD_GRADE`、`SOCIAL_GAZE_COMMUNICATION_GRADE`、`SLEEP_HYPERACTIVITY_GRADE` 3 项离散散点 `chartMode: 'dots'`），内置双患儿家长代记 Demo 画像：**吴小凡**（男，4 岁 6 个月 · 全突变 CGG >200 完全甲基化 · 密集 ST/OT 与中耳炎置管追赶 · 吴妈妈代记）与 **郑小朵**（女，9 岁 2 个月 · 全突变双 X 部分甲基化代偿 · 社交焦虑/共患局灶性癫痫与小学随班就读 IEP · 郑爸爸代记）。

> **本台不做诊断、不做评分、不做推荐。** 页面里出现的都是「你记录的事实」与「公开信息的整理」。

## 疾病概要

> 这一节与看板右上角「?」里的四段**同源**（数据在 `prototypes/v0.1/primer-data.js`，
> 文字底稿在 `research/PRIMER-DRAFT.md`，来源取得状态在 `research/SOURCES-LEDGER.md`）。
> 它属第 ② 层（解释）：只整理公开信息，不判断你家的情况。

### 定义

脆性 X 综合征（Fragile X Syndrome，FXS）是 `FMR1` 基因（Xq27.3）5′ 非翻译区 CGG 三核苷酸重复异常扩增
导致的遗传性神经发育障碍。绝大多数病例由**全突变**（CGG ≥200 重复）引起：重复区通常伴随高甲基化，
`FMR1` 转录被关闭，FMRP 蛋白明显减少或缺失。

`FMR1` 重复数分四档：**正常 5–44 · 中间型（灰区）45–54 · 前突变 55–200 · 全突变 ≥200**。
这四档决定的是「这个人属于哪一类」，不是「病情有几级」。要点：

- 全突变者通常在儿童期出现发育迟缓与智力障碍，并常伴注意与多动、焦虑、刻板动作、感官敏感等行为表型；
  合并孤独症谱系的比例在来源间为「约五成到七成」，不同来源的区间并不完全一致。
- 女性（两条 X）表型通常较男性轻，因为另一条 X 上的 `FMR1` 可部分代偿。
- **前突变携带者不是 FXS 患者**：他们通常仍产生 FMRP，但可能另发两类与年龄相关的结局——
  **FXTAS**（意向性震颤与步态共济失调，通常 60–65 岁起病；男性约 40%、女性 16%–20%）与
  **FXPOI**（40 岁前卵巢功能不全，前突变女性约 20%）。这两类结局的随访与患儿记录**不共表**。
- 遗传方式：前突变在**母系**传递时可扩增为全突变，重复数越长风险越高（>99 重复时「接近 100%」）；
  **父系**前突变只传女儿，且不扩增到全突变。
- 患病估计在各来源之间不一致（男性约 1/4000 ～ 1/5000，女性约 1/8000）。本台写区间，不取单值。

### 医学资料规范和指南情况

| 机构 | 文件 | 版本 / 年份 | 原件 | 本台用途 |
| --- | --- | --- | --- | --- |
| 国家卫生健康委 | 《86个罕见病病种诊疗指南（2025年版）》· 病种「脆性X综合征」 | 2025 年版（2025-07-10 发布，国卫办医政函〔2025〕252号） | **官方入口页（附件 PDF 需自取）** | 病种口径与随访框架的并列引用；本台未取得 PDF 正文 |
| CDC（美国） | Fragile X-Associated Disorders | 页面更新 2026-04-28 | 原件已取得（网页全文） | 全突变 / 前突变两类结局的公开说明 |
| GeneReviews（NCBI Bookshelf） | FMR1 Disorders | 1998 初版 · 2024-05-16 更新 | 未取得原件，据 PubMed 摘要页 | 临床特征与年龄相关结局的二次核对 |
| ACMG | Standards and Guidelines for fragile X testing | 2013（Genet Med 15:575-86） | 未取得原件，据 PubMed 记录 | 只引用「CGG 分档与检测路径有标准口径」这件事 |

读法说明：国内**有**一份覆盖本病的国家级诊疗指南（2025 年版），但本台只有通知页与目录，没有该章正文，
因此「定义」与「治疗全景」两段的事实一律引二次来源，**不冒充指南内容**。没拿到原件时一律写
「未取得原件，据二次来源」并给出可点的二次来源；页码不明的写「页码待核」，不编造。

### 目前治疗全景概要

本段只列来源里出现过的**手段类别**：不列药名、剂量、疗程，不做疗效比较或先后推荐。

**① 教育与日常环境支持**：结构化教学与视觉化日程；班级与资源支持（资源教师/助教协作、座位与环境调整）；
感官过载的环境调整（降低噪音与人群密度、提前给出转换预告）。

**② 沟通与语言**：言语语言治疗（SLT，来源列为最常用的服务之一）；家长参与的语言互动训练（共享叙事、
故事复述一类）；音乐治疗（来源列为帮助非口语儿童表达与社交互动的辅助类别）。

**③ 运动与感知**：物理治疗（PT，针对走路、平衡与肌张力偏低）；作业治疗（OT，常以感觉统合取向处理感官过敏，
青少年阶段转向独立生活与职业技能）；规律的体育活动。

**④ 行为与情绪**：应用行为分析（ABA）取向的行为干预；家长培训与行为管理；认知行为治疗（CBT）。

**⑤ 对症药物治疗（按症状类别，不列药名）**：注意与多动类症状、焦虑类症状、攻击或易激惹行为、
睡眠问题——来源把这几类列为药物治疗最常针对的目标；来源同时指出 FXS 个体在同等剂量下可能更容易出现
副作用，实际用法与剂量由医生决定并逐次评估。

**⑥ 遗传咨询与家族筛查**：遗传咨询（解释 CGG 分档、母系传递时可能扩增、家系中其他人检测的意义）；
家系检测（来源把「家族史 / 亲属携带可能」列为应讨论检测的情形之一）。

**排序口径（显式登记）**：所据来源按**症状领域**分述各类干预，**未给出治疗之间的先后、优劣或疗程排序**；
本台据此只按来源文本顺序分组呈现，不作临床排序（`primer-data.js` 的 `ordering.mode = 'source-order'`）。

> 以上是文献与指南里列出的手段类别，按来源文本顺序呈现，**不代表任何一项适合你**。
> 选哪一个，**这一句需要问你的医生。**

### 发展趋势

只记录已经发生的事实（指南发布、版本更替、登记数量、页面更新），不含展望、推荐或优劣评价。

1. **2025-07-10**：国家卫生健康委办公厅发布《86个罕见病病种诊疗指南（2025年版）》
   （国卫办医政函〔2025〕252号），脆性X综合征为其中之一；该批指南对应 2023-09 发布的《第二批罕见病目录》。
2. **2024-05-16**：GeneReviews「FMR1 Disorders」章节最近一次更新（据 MedlinePlus Genetics 页面引文；
   本台未取得该章原件）。
3. **2026-04-28**：美国 CDC「Fragile X-Associated Disorders」页面标注的最近更新日期。
4. **截至 2026-11-25**：ClinicalTrials.gov 以条件词「Fragile X Syndrome」检索到登记 **123 条**；
   按登记阶段计 **I 期 16 条、II 期 51 条、III 期 14 条**（本台自采快照，检索日 2026-11-25；
   其余条目属早期阶段、IV 期或未标注阶段）。
5. **2022-02-09**：《Int J Mol Sci》刊出 FXS 从分子机制到临床治疗的综述（23(4):1935），
   把「早期非药物干预 + 必要时对症药物 + 靶向治疗研究」作为当时治疗框架的叙述方式。
6. **2013**：ACMG 发布脆性 X 检测的标准与指南（Genet Med 15:575-86），确立 CGG 重复分档与检测路径的口径。

## 当前能力

**1. 生产级家长代记工作台（M3–M7 续建规格，详见 [docs/DEV-PLAN.md](docs/DEV-PLAN.md)）**

- **宿主与路由契约**：`business-first`（`customFrame: true`, `businessWidth: 0.65`），`API_PREFIX = 'fragile-x'`、`PLUGIN_ID = 'fragile-x-main'`、`DB_FILE = 'fragile_x_workbench.sqlite'`、`window.FRAGILE_X_APP`；
- **25 张 SQLite 规范化表（0 主观判断列）**：涵盖 `fmr1_genetic_profiles`、`fmr1_family_pedigree`、`vineland_dev_assessments`、`abcc_fxs_assessments`、`sensory_anxiety_logs`、`comorbid_organ_screens`、`rehab_iep_courses` 等专属实体及私密感受三出口隔离（`filterPublicRecords()`）；
- **9 大指标分组（31 项指标 ≥22 项）与 3 项离散散点（`chartMode: 'dots'`）**：共享 `METRIC_GROUPS` 与 `METRIC_DEFS`，支持 3D 翻面指标卡与一图秀多泳道时间轴（含 `SENSORY_ANXIETY_OVERLOAD_GRADE`、`SOCIAL_GAZE_COMMUNICATION_GRADE`、`SLEEP_HYPERACTIVITY_GRADE` 三项离散点轨）；
- **双患儿家长代记 Demo 画像**：`profile-a` **吴小凡**（4 岁 6 个月男童 · 全突变 CGG >200 完全甲基化 · 吴妈妈代记）与 `profile-b` **郑小朵**（9 岁 2 个月女童 · 全突变双 X 部分甲基化代偿 · 郑爸爸代记）。

**2. HTML 交互原型遗产（v0.1，完整保留可独立双击打开）**

- 路径：`prototypes/v0.1/index.html`（`file://` 零外链，含看板、5 个页签、3D 翻面指标卡、一图秀、整页视图、字号三档与三套演示档案 A/B/C）；
- 疾病概要：四段固定顺序 + 逐条来源（原件 / 二次来源 / 官方入口页三种形态，与 `prototypes/v0.1/primer-data.js`、`research/PRIMER-DRAFT.md` 同源）。

## 0 访谈（调研口径）

**本轮用户访谈 = 0，问卷 = 0，可用性测试 = 0。**
`docs/USER-RESEARCH.md` 的 F1–F10 全部是「文献 + 疾病结构 + 家族规范」的推断，
其中 F9（单次记录 ≤30 秒才可持续）、F10（成年携带者最关心复查节点）明确标为**假设，未验证**。
可执行的验证方案（V1–V4）写在 `docs/USER-RESEARCH.md` §7，**一条都还没跑**。
任何「家长觉得好用」之类的结论在本仓都不成立，直到有人真的跑过 V1–V4。

## 开发顺序

先共创 SPEC 与候选数据关系，再交付 HTML 交互工作台；由开发者确认对应版本/模块后，复核 SCHEMA/API
并实现生产功能。确认记录见 [docs/PROTOTYPE-REVIEW.md](docs/PROTOTYPE-REVIEW.md)（**G2 未签**）；
模型不依赖前端 Tab/流程。模板骨架不是业务已确认。

## 开发与本地验收

需要 Node.js 22+、Git、包管理器和可用 DSH Desktop；采用 SQLite 时另核验 `node:sqlite` 版本条件。

```bash
npm install
npm run check          # 装包相关的 19 条闸门（语法 + 装包合同 + 文案红线 + 疾病概要链接…）
npm run audit:loop     # 21 条家族门禁的 pass / skip / fail 三态
node scripts/check-primer-links.mjs   # 疾病概要「原件/二次来源」语义闸门
npm run audit          # 家族一致性（结构缺口清单）
npm run pack:check
```

`npm run check` 第一天就该是绿的；`npm run audit` 的 fail 是待办清单（当前 8 条，全部是 M5 才需要的
`lib/layout.js` / `public/` / `DEV-PLAN` 这类结构，见 [docs/MILESTONE-EVIDENCE.md](docs/MILESTONE-EVIDENCE.md)）。
`skip` **不是通过**：交付说明必须写清缺什么。

原型自检（本轮实做的）：

```bash
# 1) file:// 打开并证明 JS 执行
chrome --headless=new --dump-dom "file:///…/prototypes/v0.1/index.html"
# 2) CDP 断言（40 条）——需要 puppeteer 之外的裸 CDP 驱动；本仓 scripts/ 的官方探针未跑（缺 puppeteer-core）
```

`npm install` 可能按 npm 策略解析 peer；勿为消警告重复打包宿主 runtime。
本地安装入口以当前 Desktop/CLI 帮助为准。静态检查不代表已加载。

## HTML 先行与数据演进

业务开发前先交付 HTML 交互工作台原型、实际预览并由开发者确认版本/hash 和范围。数据设计先区分
领域事实、流程状态和页面读模型，走查前端/流程变化、兼容与迁移；原型对象不直接作为表。
见[规范](docs/14-HTML-AND-DATA-CONTRACT.md)。领域模型草案见 `docs/SPEC.md` §4。

## 来源与致谢

疾病概要的四段来源逐条登记在 [research/SOURCES-LEDGER.md](research/SOURCES-LEDGER.md)：
国家卫生健康委（2025 年版指南通知页）、美国 CDC（病种页）、GeneReviews / NCBI Bookshelf、
*Int J Mol Sci* 2022 年综述、ACMG 2013 检测标准（仅记录口径存在）、ClinicalTrials.gov（自采快照）。
**未取得原件的条目已逐条标注**，不声称读过。

Logo 来源与使用限制见 `assets/README.md`。许可证、作者、仓库/发布策略由本项目维护者确认后填写；
模板默认为 private/UNLICENSED。感谢小x宝社区、DataElement 社区，以及 sam / hhx / 繁华的 ❤️ 贡献。
