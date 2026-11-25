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

## 浏览器层实测（验收方补齐，2026-11-25）

家族官方探针 `probe-page-view` / `probe-disease-primer` 依赖 `puppeteer-core`，本机无该依赖（exit 2）。
为不让"浏览器层"继续空着，本仓加入 **零依赖 CDP 探针** `scripts/probe-cdp-universal.mjs`
（Node 内置 `child_process` + 全局 `WebSocket`，自动找 Chrome、临时 profile、跑完清理）。

```bash
node scripts/probe-cdp-universal.mjs              # 正测
node scripts/probe-cdp-universal.mjs --self-test  # 反向对照：空壳夹具必须报 FAIL
```

**实测结果：`SUMMARY pass=11 fail=0 total=11`**

| 断言 | 内容 | 实测 |
|---|---|---|
| B1 | 页面能打开且 JS 执行 | DOM 渲染 1701 字符正文 |
| B2 | 零外部网络请求 | 零外部 http(s) 请求 |
| B3 | 无 ES module import / 无 fetch( | 无 ES module import、无 fetch( |
| B4 | 五个以上一级页签 | 6 个页签：home,behavior,language,support,family,primer |
| B5 | 指标卡 preserve-3d 与卡高 | preserve-3d 存在；卡高 38 |
| B6 | 一图秀有真实 svg 图表 | 图表 svg=7 path=10 circle=15 |
| B7 | 整页视图 history 导航 | history.length=2，pushState 与 history.back 均存在 |
| B8 | 减少动效下曲线仍可见 | 减少动效生效；可见 path 10/10 |
| B9 | 两档宽度无整页横向溢出 | 390 宽：scrollWidth=390 ≤ clientWidth=390 |
| B9 | 两档宽度无整页横向溢出 | 1440 宽：scrollWidth=1440 ≤ clientWidth=1440 |
| B10 | 版本 chip 可见 | 版本 chip 可见：v0.1.0 |

**诚实边界（不许读成"官方探针已过"）**：
1. 自研探针 ≠ 官方 A1–A10 / P1–P8 细则；官方探针仍未跑。
2. 探针只验**结构**，不验**交互状态切换**（如两套档案切换不串档仍属"未点击走查"）。
3. 390 / 1440 是 CDP 设备模拟，不是真机。
