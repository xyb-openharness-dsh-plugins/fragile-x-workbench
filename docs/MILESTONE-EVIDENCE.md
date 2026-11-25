# MILESTONE-EVIDENCE · 脆性 X 综合征（FXS）工作台

> 纪律：**没有证据，不算完成。** 每条结论必须回指到这里的证据条目；回指不到的降级为「未验证」。
> 本文件由**验收方（lead）**在开发方（子任务）交付后独立复核补写 —— 证据产生者 ≠ 检查者（LESSONS L114）。
> 环境：Windows 11 · Node v24.22.1 · 脚手架 `xyb-workbench-starter`（rc.70 + 门禁修复补丁）。

## M0 起盘

| 交付物 | 证据 | 状态 |
|---|---|---|
| 认领 Issue | `xyb-openharness-dsh-plugins/.github#130`（claim / claimed / triage，已 `/claim` 指派） | ✅ |
| 私有孵化仓 | `xyb-openharness-dsh-plugins/fragile-x-workbench`（visibility=private，default_branch=main） | ✅ |
| 脚手架初始化 | `node scripts/init.mjs …` → `files=283`，exit 0 | ✅ |
| 门禁同步 | 从脚手架 PR #7 分支同步 `check-patient-create.mjs`(8151 B) / `check-trial-chain.mjs`(11477 B) / `check-primer-links.mjs`(18220 B) | ✅ |

> **M0 发现并当场修的阻塞**：脚手架 rc.70 的 `check-patient-create` 用裸词表判"功能面是否存在"，而本项目 `package.json` description 含「患者…档案」→ 被误判成"已有患者功能面"→ M0 项目被判红。开发方上报后，验收方同步 PR #7 修复版（按创建入口 / `/profiles|/subjects` 路由 / 真表判），红转 SKIP。

## M1 调研

| 交付物 | 状态 |
|---|---|
| `docs/USER-RESEARCH.md`（证据分层 + 缺口 + 0 访谈声明） | ✅ |
| `docs/BRIEF.md` | ✅ |
| `docs/SCENARIOS.md` | ✅ |
| `docs/DIFF-MATRIX.md`（13654 B） | ✅ |
| `docs/SPEC.md`（7722 B，G1 草案） | ✅ |
| `research/PRIMER-DRAFT.md` + `research/SOURCES-LEDGER.md` | ✅ |

## M2 HTML 原型

| 交付物 | 摘要（SHA-256 前 12 位） |
|---|---|
| `prototypes/v0.1/index.html` | 97037 B · `25EB874E6156` |
| `prototypes/v0.1/demo-data.js` | 23532 B · `7B4523E3AEA3` · 两套演示档案（A 幼儿刚确诊 / B 学龄长期随访） |
| `prototypes/v0.1/primer-data.js` | 13546 B · `30C878BC1BE5` · 四段 + sources |
| `docs/PROTOTYPE-REVIEW.md` | 验收方补写（路径/版本/摘要/自检/**G2 未签**/待拍板） |
| `docs/ACCEPTANCE.md` | 4846 B（分层验收矩阵） |

**零依赖断言（验收方复跑）**：`import=0`、`fetch=0`；唯一 `http` 命中为 SVG 命名空间常量 `http://www.w3.org/2000/svg`（非网络请求）。大字 / 减少动效 / 演示标注 / 版本 chip / 患者固定出口句 **均存在**。

**已知缺口（如实记录，未修）**：**未实现主题（配色）切换**。家族基线只强制「标准/大字切换」，主题非强制项；同批 FAP 与先前的 Rett 有主题，本台与无脉络膜症没有 → 属于批内不一致，已写入下一批的硬要求。

### 浏览器层（开发方实做，验收方未复跑）

- `file://` 与 `http://` 各 **43/43 断言通过**（headless Chrome）。
- 说明：开发方自写等价断言，**不是**家族探针 `probe-page-view.mjs` / `probe-disease-primer.mjs`（本机无 `puppeteer-core`，探针 exit 2）。

## 门禁实测（验收方独立复跑）

| 命令 | 结果 |
|---|---|
| `npm run check` | **exit 0** |
| `npm run audit:loop` | **15 pass / 6 skip / 0 fail（共 21）**，exit 0 |
| `node scripts/check-primer-links.mjs` | **25 项结构断言 → 22 通过 / 0 失败**，exit 0 |
| 文案红线 | `check-wording` 0 命中（文档中的禁词均为"规则原文引用"） |
| 脱敏 | 无本机绝对路径 / 无 token / 无真实患者信息 |

## 未验证清单

- **家族探针未跑**（缺 `puppeteer-core` → exit 2）；一图秀 C3/C6 只有实现、无官方断言。
- **`npm run audit`（conformance）**：开发方报 28/38，8 条 fail 全属 M5/脚手架结构，不在本阶段范围。
- **打包 / 装机 / Desktop 真加载（V2）/ 业务闭环（V3）**：全部**未验证**（G2 未签，未写业务实现）。
- **医学层**：**0 访谈、0 🩺 复核**。
- **主题切换未实现**（见上）。

## 闸口状态

| 闸口 | 状态 |
|---|---|
| G1 需求与范围 | ☐ **未签** |
| G2 HTML 原型 | ☐ **未签** |
| G3 数据契约 | ☐ **未签** |

## 待用户拍板

1. 五页签分组（行为 / 语言 / 教育支持三分）是否过细；
2. 全突变患者与前突变携带者**是否该拆成两套档案**而非档案内分档；
3. 家族筛查矩阵只存关系代称是否够用（是否要支持谱系图导入）；
4. 复诊准备的默认区间与包含项；
5. 品牌占位名「小脆宝 FXPal」是否保留。
