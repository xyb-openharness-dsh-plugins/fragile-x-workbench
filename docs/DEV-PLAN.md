# DEV-PLAN · 小脆宝 FragxPal（脆性 X 综合征 R3 #29 家长代记工作台 · Issue #130 续建）

> **阶段定位**：M0–M2 已有孵化仓接管续建 → M3–M7 生产级本机优先工作台全量落地
> **上游继承**：完整保留既有 G1 草案（[BRIEF.md](./BRIEF.md)、[USER-RESEARCH.md](./USER-RESEARCH.md)、[SCENARIOS.md](./SCENARIOS.md)、[DIFF-MATRIX.md](./DIFF-MATRIX.md)、[SPEC.md](./SPEC.md)、[SCHEMA.md](./SCHEMA.md)）、[research/PRIMER-DRAFT.md](../research/PRIMER-DRAFT.md)、[research/SOURCES-LEDGER.md](../research/SOURCES-LEDGER.md) 与 `prototypes/v0.1/` 原型精华（D1 全突变患儿与前突变携带者分档不共表、D2 行为事件/语言观察/教育支持三类时间形态分轨不自造总分、D3 家族谱系筛查只记录不判断且第三人信息隔离、D4 CGG 重复数与档位照抄不推导、D5 对症用药以「变更 + 观察窗口」为单位、疾病概要四段同源与 0 访谈诚实口径）。
> **生产基线**：对齐 `alagille-workbench` / `vte-workbench` 架构（25 张 SQLite 表 · 0 主观判断列 · 9 大指标分组共 31 项指标 ≥22 项 · 3 项 `chartMode: 'dots'` 离散散点 · 双患儿家长代记 Demo 画像 **吴小凡** 与 **郑小朵** · `npm test` 16/16 + `npm run check` 25/25）。

---

## 1. 核心工程标识与边界约定

| 标识项 | 约定值 | 说明 |
|---|---|---|
| `API_PREFIX` | `'fragile-x'` | `/api/fragile-x/*` 全部后端 API 路由与 `/fragile-x` 静态界面前缀 |
| `PLUGIN_ID` | `'fragile-x-main'` | DSH 插件注册主 ID（`dsh/index.js`、`cordis.patch.yml`、`lib/identity.js` 同源） |
| `DB_FILE` | `'fragile_x_workbench.sqlite'` | 本地 SQLite 数据库文件名 |
| `window.FRAGILE_X_APP` | 全局命名空间 | 前端单页应用挂载对象 |
| 品牌名称 | **小脆宝 FragxPal** | 兼容既有 `prototypes/v0.1/` 中 `小脆宝 FXPal` 原型命名遗产，统一面向患儿家长代记与家系携带者记录 |
| 指南与目录锚点 | 罕见病 R3 #29 · 脆性 X 综合征 | 国家卫健委《86个罕见病病种诊疗指南（2025年版）》（国卫办医政函〔2025〕252号，目录转录第 29 项，官方通知入口页） |

### 家长代记视角（Caregiver-Proxy）与三层信息边界（继承 `docs/SPEC.md` & `DIFF-MATRIX.md` D1–D5）

1. **代记主体（Caregiver-Proxy）**：患儿本人不直接操作界面，由主要照护家长（如吴妈妈、郑爸爸）联合学校资源教师/康复治疗师代记日常感官与行为事件、语言沟通片段、康复训练课时、IEP 教育支持及专科随访检查报告原话。
2. **只做第 ① 层（客观事实记录）与第 ② 层（公开资料整理），零第 ③ 层（主观临床判读）**：
   - **FMR1 基因 CGG 三核苷酸重复数、甲基化与家系携带者档案（D1 / D3 / D4）**：原样抄录 `FMR1`（Xq27.3）5′UTR CGG 重复数报告原文（正常 5–44 · 中间型/灰区 45–54 · 前突变 55–200 · 全突变 ≥200 或 >200 定量主峰/嵌合型）、启动子区甲基化比例及女性双 X 染色体失活说明；**严禁在代码中用 `parseInt(cgg)` 自动推导档位或输出代际扩增概率/风险百分比**。家系亲属筛查与前突变携带者（**FXPOI** 早发性卵巢功能不全、**FXTAS** 震颤/共济失调）年度复查节点独立成表（`fmr1_family_pedigree`），与患儿日常行为/康复时间轴不混轴，导出 CSV 前必须弹显式第三人信息提示且不含电话/住址。
   - **FMRP 蛋白表达与发育评估 / Vineland-3 适应行为追踪（衔接 D2）**：工作台自身**绝不合成任何自创发育评分或严重度分级**；对外院专科出具的客观检验与标准化评估报告（外周血淋巴细胞 FMRP 蛋白相对表达比例、**Vineland-3 适应行为量表**综合分及沟通/日常生活技能/社会化领域标准分、发育评估报告原文）仅按「报告原值 + 评估机构/日期」客观抄录归档。
   - **ABC-C 异常行为量表（FXS 6 因子修订版）独立分轨**：原样抄录门诊随访的 **ABC-C_FX 六因子分**（因子 I 易激惹 Irritability、因子 II 退缩/嗜睡 Lethargy、因子 III 刻板行为 Stereotypy、因子 IV 多动/不依从 Hyperactivity、因子 V 不当/重复言语 Inappropriate Speech、因子 VI 社交回避 Social Avoidance），六条曲线在一图秀中各自独立归一化并明示「量纲独立、不可跨因子直接比较」。
   - **感觉统合超敏与焦虑爆发诱因日记（ABC 前因-行为-后果）**：延续 `prototypes/v0.1` 的点事件结构——记录诱发前因（商超噪音/人多拥挤/活动切换/等待/目光注视压力）、具体行为表现（捂耳/尖叫/拍手摇晃/咬手或咬衣领/躲藏）、持续分钟数、当场支持工具（降噪耳机/视觉计时器/安静角/咬胶）与平复耗时，不设主观 `severity` 列。
   - **多系统共患病独立筛查轨道（无综合总评）**：针对 FXS 高发共患病设立四条互不合并的专科筛查轨道——① **癫痫与脑电图（V-EEG）**（儿童期约 15%–20% 共患，常为中央颞区局灶性放电）；② **反复分泌性中耳炎与鼓室置管/声导抗听力监测**（直接影响幼儿期语言输入）；③ **结缔组织表型与心脏超声**（二尖瓣脱垂 MVP、主动脉根部内径 Z-score、关节过度活动与扁平足矫形鞋垫）；④ **眼科筛查**（斜视、远视/散光屈光度与配镜随访）。
   - **言语/感统康复课时（ST/OT/PT/ABA）、学校 IEP 衔接与用药「变更 + 观察窗口」（继承 D2 / D5）**：追踪每周言语治疗（ST 含 AAC/PECS 辅助沟通）、作业感统治疗（OT）、行为与社交小组（ABA/CBT）实上课时，以及幼儿园/小学随班就读 **IEP 个别化教育支持策略**（视觉日程、转换预告、安静撤离角、任务拆解、考试与课堂提问调整）；对症药物（注意缺陷多动、社交焦虑、易激惹、睡眠褪黑素、抗癫痫药等）严格按「处方变更原话 + 观察窗口起止 + 期间行为/睡眠/副作用观察引用」记录，不给默认窗口长度、不做剂量加减或停药建议。

---

## 2. 9 大指标分组与 31 项指标规格（`METRIC_GROUPS` + `METRIC_DEFS`）

全站指标卡（3D 翻面卡）与一图秀（多指标时间轴）共用同一份 `METRIC_GROUPS`（9 组）与 `METRIC_DEFS`（31 项 ≥22 项，含 3 项强制 `chartMode: 'dots'` 离散散点指标）：

| 组别 Key | 组名 | 包含指标 Key（共 31 项，含 3 项 `chartMode: 'dots'`） | 临床与家长代记说明 |
|---|---|---|---|
| `1. fmr1_fmrp_biomarkers` | 1. FMR1 分子遗传与 FMRP 蛋白表达 | `FMR1_CGG_REPEAT_UPPER` (次重复, curve, dec:0)、`FMR1_METHYLATION_PCT` (%, curve, dec:1)、`FMRP_BLOOD_EXPRESSION_PCT` (%, curve, dec:1) | 实验室报告定量的 CGG 扩增上限主峰值、启动子甲基化率与外周血淋巴细胞 FMRP 表达率（仅抄录报告原值） |
| `2. vineland_adaptive_dev` | 2. Vineland-3 适应行为与发育评估 | `VINELAND_ABC_SCORE` (标准分, curve, dec:0)、`VINELAND_COMM_SCORE` (标准分, curve, dec:0)、`VINELAND_DAILY_SCORE` (标准分, curve, dec:0)、`VINELAND_SOCIAL_SCORE` (标准分, curve, dec:0) | 专科评估报告出具的 Vineland-3 综合分及沟通/日常生活/社会化三大核心领域标准分纵向抄录 |
| `3. abcc_fxs_six_factors` | 3. ABC-C 异常行为量表（FXS 6 因子） | `ABCC_FX_IRRITABILITY` (分, curve, dec:0)、`ABCC_FX_HYPERACTIVITY` (分, curve, dec:0)、`ABCC_FX_SOC_AVOIDANCE` (分, curve, dec:0)、`ABCC_FX_LETHARGY` (分, curve, dec:0)、`ABCC_FX_STEREOTYPY` (分, curve, dec:0)、`ABCC_FX_INAPP_SPEECH` (分, curve, dec:0) | FXS 特异性修订版 ABC-C_FX 六因子（易激惹、多动、社交回避、退缩、刻板动作、重复言语）独立追踪 |
| `4. sensory_anxiety_diary` | 4. 感觉统合超敏与焦虑爆发诱因日记 | `SENSORY_ANXIETY_OVERLOAD_GRADE` (级 0–4, **`dots`**, dec:0)、`WEEKLY_MELTDOWN_COUNT` (次/周, curve, dec:0)、`MELTDOWN_RECOVERY_MIN` (分钟, curve, dec:0) | 家长代记感官过载/转换焦虑观察等级、每周爆发事件频次与单次平均平复耗时 |
| `5. language_social_gaze` | 5. 言语表达与社交注视沟通观察 | `SOCIAL_GAZE_COMMUNICATION_GRADE` (级 0–4, **`dots`**, dec:0)、`SPONTANEOUS_PHRASE_LEN` (词/句, curve, dec:1)、`FUNCTIONAL_VOCAB_COUNT` (个, curve, dec:0) | 家长代记目光回避与社交沟通等级、日常自发表达平均词数及稳定掌握的功能性词汇/沟通符号数 |
| `6. sleep_hyperactivity_track` | 6. 睡眠节律与日间多动注意追踪 | `SLEEP_HYPERACTIVITY_GRADE` (级 0–3, **`dots`**, dec:0)、`SLEEP_LATENCY_MIN` (分钟, curve, dec:0)、`NIGHT_AWAKENING_COUNT` (次/夜, curve, dec:1) | 夜间入睡困难/夜醒与日间冲动多动节律等级、上床至入睡时长及每夜平均醒来次数 |
| `7. rehab_iep_hours` | 7. 言语/感统康复课时（ST/OT）与 IEP 衔接 | `WEEKLY_ST_OT_HOURS` (课时/周, curve, dec:1)、`WEEKLY_ABA_SOCIAL_HOURS` (课时/周, curve, dec:1)、`IEP_SUPPORT_ACTIVE_ITEMS` (项, curve, dec:0) | 每周 ST 言语 + OT 感统实上课时、ABA/社交CBT课时与在园/在校执行中的 IEP 支持策略项数 |
| `8. comorbid_seizure_ent_cardio` | 8. 共患病筛查（癫痫/中耳炎/心超/斜视） | `OTITIS_MEDIA_ANNUAL_EPISODES` (次/年, curve, dec:0)、`AORTIC_ROOT_ZSCORE` (Z 值, curve, dec:2)、`SEIZURE_MONTHLY_COUNT` (次/月, curve, dec:0) | 近 12 个月分泌性/急性中耳炎次数、心超主动脉根部内径 Z-score（伴二尖瓣脱垂随访）及月均癫痫发作次数 |
| `9. growth_caregiver_qol` | 9. 生长发育（含头围）与照护者睡眠 | `HEIGHT_CM` (cm, curve, dec:1)、`WEIGHT_KG` (kg, curve, dec:1)、`HEAD_CIRCUMFERENCE_CM` (cm, curve, dec:1) | 身高、体重与头围（记录 FXS 婴幼儿相对大头围客观测量曲线） |

> **3 项强制 `chartMode: 'dots'` 离散散点指标定义（只画圆点不连折线）**：
> 1. `SENSORY_ANXIETY_OVERLOAD_GRADE`（感官过载与转换焦虑观察等级，0–4 级）：`0` = 环境切换与嘈杂场景基本平稳 · `1` = 轻度捂耳/身体紧绷，口头提前预告可安抚 · `2` = 需降噪耳机/视觉计时器辅助完成活动切换 · `3` = 每周数次因噪音/等待/转换触发尖叫或躺地 · `4` = 每日高频感官过载爆发伴咬手/咬衣领，须立即撤离环境。
> 2. `SOCIAL_GAZE_COMMUNICATION_GRADE`（社交注视与沟通参与等级，0–4 级）：`0` = 自然目光对视与多轮双向对话 · `1` = 熟人场景可短句交流，陌生人前短暂低头回避 · `2` = 典型侧视回避目光，但可用短语配合手势/图片卡表达 · `3` = 以需求性单字或延迟仿说为主，集体环境明显退缩 · `4` = 极度社交回避，尚无功能性口语，主要靠拉大人手引导。
> 3. `SLEEP_HYPERACTIVITY_GRADE`（睡眠节律与日间多动观察等级，0–3 级）：`0` = 入睡 <30 分钟且整夜安睡，日间可安坐完成结构化短任务 · `1` = 偶有入睡延迟（30–45 分钟）或夜醒 1 次 · `2` = 入睡 >45 分钟或夜醒 ≥2 次，伴日间明显坐立不安与转换冲动 · `3` = 显著入睡困难/早醒剥夺，伴全天高强度跑动冲动。

---

## 3. 25 张 SQLite 表结构规划（0 主观判断列）

严格对齐生产基线 25 表范式、`docs/SCHEMA.md` 四条契约与 `scripts/check-schema-words.mjs` 门禁：
- **列名红线提醒**：SQLite 全表严禁出现独立 `grade`（可用 `*_level` 或 `*_tier` 或 `*_grade` 前缀复合名，但避免裸 `grade`）、`diagnosis`、`risk_level`、`activity_score`、`stage` / `staging`、`line_of_treatment`、`efficacy`、`response_status`、`mrd`、`relapse_score`、`severity_grade`、`day_index`、`prognosis` 等列名；前端与种子代码严禁出现 `diagnosis:`、`riskLevel:`、`risk_level:`、`severity:`、`severityLevel:`、`judgment:`、`conclusion:`、`verdict:` 属性字面量（触发 `check-wording.mjs`）。
- **冻结账本**：`schema/0001_initial.sql` 与 `schema/schema.sql` 保持逐字节一致，并将其 SHA-256 精确写入 `schema/freeze-contract.md`。

### 25 张表清单

1. **一、档案与页面目录（4 张）**
   - `subjects` — 患儿档案主表（`profile_key`, `name`, `age_years`, `meta`, `headline`, `anchor_date`, `anchor_label`, `action_plan`, `dash_keys`, `created_on`, `is_demo`）
   - `section_titles` — 看板与各业务分栏标题配置表
   - `metric_defs` — 31 项指标定义目录表（含 `chart_mode` `'curve'` / `'dots'`）
   - `metric_group_titles` — 9 大指标分组目录表
2. **二、核心客观观测与量表/检验数值序列（1 张）**
   - `lab_results` — 统一指标观测值历史表（关联 `metric_defs`，含 `measured_on`, `care_phase`, `value`, `value_text`, `unit`, `ref_low`, `ref_high`, `method`, `org`, `ver`, `superseded_by`）
3. **三、脆性 X 综合征（FXS）家长代记专属临床实体（7 张）**
   - `fmr1_genetic_profiles` — FMR1 基因分子档案表（`specimen_date`, `cgg_repeat_verbatim`, `allele_class_verbatim`, `methylation_pct`, `x_inactivation_note`, `fmrp_expression_pct`, `mosaicism_note`, `caregiver_proxy_text`, `report_org`, `report_ref`）
   - `fmr1_family_pedigree` — 家系谱系筛查与前突变携带者独立随访表（`relation_label`, `tested_state`, `report_date`, `cgg_repeat_verbatim`, `allele_class_verbatim`, `carrier_track_note` 如 FXPOI 妇科内分泌 / FXTAS 神经科复查节点与日期、`family_clue_verbatim`，不含联系方式，遵循第三人隐私提示）
   - `vineland_dev_assessments` — Vineland-3 适应行为与发育评估报告原值抄录表（`assessed_on`, `tool_name`, `abc_standard_score`, `comm_score`, `daily_living_score`, `socialization_score`, `motor_score`, `evaluator_note`, `org`）
   - `abcc_fxs_assessments` — ABC-C 异常行为量表（FXS 6 因子）随访抄录表（`assessed_on`, `rater_role`, `irritability_score`, `lethargy_score`, `stereotypy_score`, `hyperactivity_score`, `inapp_speech_score`, `social_avoidance_score`, `context_note`, `org`）
   - `sensory_anxiety_logs` — 感觉统合超敏、焦虑爆发诱因与沟通睡眠观察日记表（`observed_on`, `antecedent_tags`, `behavior_tags`, `duration_min`, `recovery_min`, `support_used_text`, `after_state_text`, `sensory_overload_obs`, `social_gaze_obs`, `sleep_hyperactivity_obs`, `utterance_sample_text`, `recorder_role`）
   - `comorbid_organ_screens` — 共患病多专科独立筛查表（`screened_on`, `organ_track` 取 `seizure_eeg` / `ent_otitis_hearing` / `cardio_mvp_connective` / `ophthalmology_strabismus`、`eeg_seizure_note`, `seizure_monthly_count`, `otitis_annual_episodes`, `tympanogram_tube_note`, `mvp_echo_note`, `aortic_root_zscore`, `connective_orthotics_note`, `strabismus_refraction_note`, `next_due_note`, `org`）
   - `rehab_iep_courses` — 言语/感统/行为康复训练课时、IEP 个别化教育衔接与对症用药观察窗口历程表（同步一图秀干预泳道：`course_kind`, `title`, `regimen_or_goal_text`, `modality_text`, `scene_text`, `start_date`, `end_date`, `weekly_hours`, `window_from`, `window_to`, `observation_note`, `status_text`, `org`）
4. **四、私密感受、复诊准备与临床试验（4 张）**
   - `feelings_logs` — 家长每日照护感受与压力私密记录表（`is_private` 默认 `1`，看板/复诊导出/AI 上下文三出口强制通过 `filterPublicRecords()` 隔离）
   - `visit_prep_items` — 复诊与遗传咨询准备清单表（待问医生/遗传咨询师问题、携带材料核对）
   - `trials_matches` — FXS 临床试验登记字段客观核对表（`matched_count` / `checked_count` / `unknown_count` 计数，展示层仅称「登记字段符合度」并附 `n / m 项对得上` 分母行，硬性不符直接归入不满足组）
   - `viewpoints` — 临床指南与科普观点卡片表（NHC 2025 指南通知入口、CDC 2026、GeneReviews FMR1 Disorders、Int J Mol Sci 2022 综述）
5. **五、资料档案、用药、医院与导入闭环（9 张）**
   - `reports` — 复诊前近三个月一页整理报告与专科检查单摘要表
   - `hospitals` — 罕见病/发育行为儿科/小儿神经/耳鼻喉/心内/遗传咨询就诊机构台账表
   - `documents` — 本地基因检测单、Vineland/ABC-C 量表报告、V-EEG/心超/声导抗与学校 IEP 文件索引表
   - `meds` — 照处方原话抄录的在服药物与营养补充台账表
   - `profile_facts` — 患儿结构化基线事实键值表
   - `import_batches` — MinerU / 文档解析导入批次表
   - `import_candidates` — 解析候选事实表
   - `import_conflicts` — 导入冲突待家长核对表
   - `app_setting` — 应用设置表（主题风格、字号三档、减少动效、当前激活档案 `profile_key`）

---

## 4. 双患儿家长代记 Demo 画像规格（`吴小凡` · `郑小朵`）

两套演示档案均在页面显著标注「虚构演示数据」，切换档案整站看板、9 组指标卡、一图秀、专科轨道、IEP 与家系清单全量联动不串档：

| 维度 | 画像 A（`profile-a`）：**吴小凡**（学龄前经典全突变男童 · 密集 ST/OT 与中耳炎置管追赶） | 画像 B（`profile-b`）：**郑小朵**（学龄期全突变部分甲基化女童 · 社交焦虑/共患局灶性癫痫与小学随班就读 IEP） |
|---|---|---|
| **患儿与代记人** | 男，**4 岁 6 个月**（2 岁 10 个月因全面发育迟缓与语言落后确诊，随访 1 年 8 个月）；**吴妈妈代记** | 女，**9 岁 2 个月**（5 岁半因社交退缩、注意分散与数学困难伴家族史确诊，随访 3 年 8 个月，普通小学三年级）；**郑爸爸代记** |
| **FMR1 基因、甲基化与 FMRP** | `FMR1` CGG 重复数 **`>200`（TP-PCR/Southern 定量主峰约 340 次，全突变）**；启动子区甲基化 **`98.5%`**（完全甲基化）；外周血 FMRP 表达 **`3.2%`** | `FMR1` 双等位基因 **`29 / >200`（扩增等位基因定量约 265 次，全突变）**；启动子区甲基化 **`54.0%`**（双 X 随机失活部分代偿）；外周血 FMRP 表达 **`46.5%`** |
| **家系携带者独立档案（D1/D3）** | 母亲（33 岁，`CGG 88 次 · 前突变`，AMH 偏低建立妇科内分泌 FXPOI 年度复查节点）；外祖父（64 岁，前突变线索伴轻度持物震颤，神经科 FXTAS 随访节点）；妹妹（1 岁 2 个月，`未检测`）；姨母（`CGG 30/31 · 正常`） | 母亲（38 岁，`CGG 29/96 次 · 前突变`，周期缩短，妇科 FXPOI 随访节点）；表弟（6 岁，`CGG >200 · 全突变`）；姨母（35 岁，`CGG 30/82 次 · 前突变`）；外祖母（63 岁，`未检测`） |
| **Vineland-3 与 ABC-C 6 因子** | Vineland-3 综合分 **56 → 61 → 65**（沟通 52→62、日常 58→66、社会化 57→64）；ABC-C_FX 易激惹 **26→18**、多动 **31→23**、社交回避 **11→8**、刻板拍手 **14→11**、退缩 **9→7**、重复言语 **8→7** | Vineland-3 综合分 **74 → 78 → 81**（沟通 79→85、日常 76→82、社会化 68→75）；ABC-C_FX 社交回避 **15→9**、多动/分心 **22→14**、重复提问言语 **13→8**、易激惹 **12→7**、退缩 **14→9**、刻板 **5→3** |
| **感统超敏、社交注视与睡眠（3 项 `dots`）** | `SENSORY_ANXIETY_OVERLOAD_GRADE` **4 → 3 → 2 级**（商超广播/理发噪音与活动切换诱发捂耳尖叫、咬衣领；配降噪耳机+5 分钟视觉沙漏后周爆发 **6→2 次**，平复 **22→8 分钟**）；`SOCIAL_GAZE_COMMUNICATION_GRADE` **3 → 2 级**（侧视问候，自发句长 **1.2→2.6 词/句**，功能词 **18→86 个**）；`SLEEP_HYPERACTIVITY_GRADE` **3 → 2 → 1 级**（入睡 **62→28 分钟**，夜醒 **3.5→1.0 次/夜**） | `SENSORY_ANXIETY_OVERLOAD_GRADE` **3 → 2 → 1 级**（随堂抽问/临时调课/考试计时诱发哭泣拒学；课前书面预告后周爆发 **4→1 次**，平复 **18→6 分钟**）；`SOCIAL_GAZE_COMMUNICATION_GRADE` **2 → 1 级**（完整长句 **5.4→7.2 词/句**，词汇 **460+ 个**，当众仍低头回避目光，熟人小组自然互动）；`SLEEP_HYPERACTIVITY_GRADE` **2 → 1 级**（入睡 **46→24 分钟**，夜醒 **1.5→0.5 次/夜**） |
| **多系统共患病筛查（4 轨道）** | **耳鼻喉**：既往分泌性中耳炎 **4 次/年**（声导抗 B 型），双侧鼓膜置管术后降至 **1 次/年**，听阈恢复助推学语；**神经/EEG**：睡眠脑电图偶见中央颞区棘慢波，临床发作 **0 次/月**；**心超/结缔组织**：无 MVP，主动脉根部 Z-score **+1.45**，关节过度活动伴扁平足穿定制矫形鞋垫；**眼科**：交替性内斜视伴远视散光戴镜随访 | **神经/癫痫**：7 岁起共患中央颞区棘波局灶性发作（起病 **2 次/月**），左乙拉西坦口服溶液维持下近 18 个月 **0 次/月**；**心超/结缔组织**：**轻度二尖瓣前叶脱垂（MVP）伴微量反流**，主动脉根部 Z-score **+1.62**，年度心超复查；**耳鼻喉**：近一年中耳炎 **0 次/年**，听力正常；**眼科**：屈光参差性散光矫正视力 1.0 |
| **ST/OT 康复课时、IEP 与用药观察窗** | ST（含 PECS/核心词板）+ OT 感统 **6.0 课时/周**，早期行为社交小组 **4.0 课时/周**；幼儿园融合班 **4 项 IEP 策略**（晨间图片日程条、切换前沙漏预告、图书角安静区、手势+短句指令）；夜间褪黑素与行为门诊处方调整观察窗口抄录 | 学龄 OT 执行功能/书写 + 语用 ST **3.0 课时/周**，焦虑 CBT 与同伴社交课 **2.0 课时/周**；小学资源教室 **5 项 IEP 策略**（数学多步骤图文拆解卡、独立安静考位与延时、提前一天课表变动书面告知、感官调节角、小组分享替代无准备当众点名）；左乙拉西坦及注意/焦虑门诊处方观察窗口抄录 |
| **生长发育与下次复诊** | 身高 **96.5 → 108.2 cm**、体重 **14.8 → 18.6 kg**、头围 **50.8 → 52.4 cm**（P90–P97 相对大头围稳定生长）；下次复诊：儿童发育行为科 + 耳鼻喉置管复查 | 身高 **124.0 → 134.6 cm**、体重 **24.5 → 30.2 kg**、头围 **52.6 → 53.5 cm**；下次复诊：小儿神经遗传 MDT 联合门诊 + 年度心脏超声 |

---

## 5. M3–M7 实施与验收里程碑

1. **M3（Schema & Seed 冻结）**：落地 `schema/0001_initial.sql`、`schema/schema.sql`（25 张表，0 主观判读列）与 `schema/freeze-contract.md`（SHA-256 精确一致）；完成 `lib/db.mjs` 自动迁移与双患儿家长代记种子（**吴小凡**、**郑小朵**）注入。
2. **M4（后端路由与宿主插件契约）**：完成 `lib/identity.js`、`lib/layout.js`（`businessWidth: 0.65`, `customFrame: true`）、`dsh/index.js` 与 `dsh/server.js`（`API_PREFIX = 'fragile-x'`, `PLUGIN_ID = 'fragile-x-main'`, `DB_FILE = 'fragile_x_workbench.sqlite'`）、`lib/privacy.mjs` 三出口私密隔离，彻底清零任何底本病种残留。
3. **M5（前端单页工作台与双面卡片/一图秀）**：构建 `src/client.js` → `lib/client.js` 与 `public/`（看板、9 大指标分组 31 项 3D 翻面指标卡、一图秀多泳道 + 3 项 `dots` 离散散点 + `padR` 防裁切、FMR1/FMRP 与家系携带者分轨台账、感统焦虑 ABC 日记、Vineland/ABC-C 6 因子记录、共患病 4 轨道、ST/OT 课时与 IEP 衔接、临床试验字段核对、复诊一页整理与四段同源疾病概要），同时保留 `prototypes/v0.1/` 原型遗产与 `primer-data.js` 22/22 链接断言通过。
4. **M6（全量单测与静态门禁）**：完整迁移并适配 `test/*.test.mjs`，确保 `npm test`（**16/16 PASS**）与 `npm run check`（**25/25 PASS**，首两项为 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs` 未定义 CSS 类 ≤2）全绿。
5. **M7（高保真视觉实渲验收）**：适配并运行 `scripts/capture-shots.mjs`，生成 `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png`（0 控制台报错），由 Auditor 使用 `read_file` 肉眼逐张审阅排版与标签完整性。
