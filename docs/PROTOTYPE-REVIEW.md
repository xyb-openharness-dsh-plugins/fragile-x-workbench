# HTML 交互原型确认记录 · 脆性 X 综合征

> **状态：待用户确认（G2 ☐ 未签）。** 本文件记录"做出了什么、怎么自检的、哪些没验证"，不是"已确认"。
> 未签期间**不得**据此写业务实现（见 `AGENTS.md` / `docs/14-HTML-AND-DATA-CONTRACT.md`）。
> 本文件由**验收方（lead）**在开发方交付后补写；开发方提供的数字与验收方复跑结果分别标注。

## 一、原型标识

| 项 | 值 |
|---|---|
| 实际路径 | `prototypes/v0.1/index.html`（单文件，内联 CSS/JS，双击 `file://` 可开） |
| 版本 | `v0.1.0`（项目 `VERSION` 同为 0.1.0） |
| 内容摘要（SHA-256 前 12 位） | `index.html` = `25EB874E6156` · `demo-data.js` = `7B4523E3AEA3` · `primer-data.js` = `30C878BC1BE5` |
| 复核命令 | `node -e "const c=require('crypto'),f=require('fs');for(const p of ['prototypes/v0.1/index.html','prototypes/v0.1/demo-data.js','prototypes/v0.1/primer-data.js'])console.log(p,c.createHash('sha256').update(f.readFileSync(p)).digest('hex').slice(0,12))"` |
| 当前 SPEC / 场景版本 | `docs/SPEC.md`（G1 草案）+ `docs/SCENARIOS.md` + `docs/DIFF-MATRIX.md` |

## 二、覆盖范围

| 模块 / 功能 | 对应实现 | 走查证据 | 用户确认 |
|---|---|---|---|
| 看板 | 档案状态卡 + 今日要记的事 + 近 30 天计数 | 静态结构 + 演示数据派生 | ☐ 待确认 |
| ① 行为事件 | 行为频次按家长描述分类计数 | 结构断言 | ☐ |
| ② 语言与沟通 | 语言里程碑 + 非口语沟通方式（谁在说） | 结构断言 | ☐ |
| ③ 教育/行为支持与用药 | 支持策略 + 用药流水 + 调整原因原话 | 结构断言 | ☐ |
| ④ 家族筛查与遗传咨询 | 亲属 → 是否已检测 → 结果状态（只记录不判断） | 结构断言 | ☐ |
| ⑤ 疾病概要（整页） | 四段固定 + 来源行 + `history` 导航 | 静态断言（四段齐 / pushState 与 back 均在） | ☐ |
| 指标卡 | 固定高度 3D 翻面（`preserve-3d` / `rotateY`） | 结构断言 | ☐ |
| 一图秀 | 多指标分开画、单点不连线、写明不可比 | 结构断言 | ☐ |
| 两套档案 A/B | A 幼儿刚确诊 / B 学龄长期随访 | 结构断言：两套数据分离 | ☐ |
| 设置 | 大字档 + 减少动效 | 结构断言（`prefers-reduced-motion` 存在） | ☐ |
| 版本 chip | 顶栏 + 页脚 | 结构断言 | ☐ |

**已知与本批其它项目的差异**：本原型**未实现主题（配色）切换**（FAP / Rett 有；家族基线只强制"标准/大字"，主题非强制项）。已记入 `docs/MILESTONE-EVIDENCE.md` 的未验证清单。

## 三、自检（实做）

| 检查 | 方法 | 结果 |
|---|---|---|
| 零外部依赖 | 扫描 `index.html`：`import=0`、`fetch=0`；唯一 `http` 命中是 SVG 命名空间常量 `http://www.w3.org/2000/svg`（非网络请求） | 通过 |
| 四段概要齐 | 文本包含四段标题且顺序固定 | 4/4 |
| 导航栈 | `history.pushState` / `history.back` 均存在，整页视图返回与关闭双入口 | 存在 |
| 文案红线 | `npm run check` 的 `check-wording` | 0 命中 |
| 疾病概要门禁 | `node scripts/check-primer-links.mjs` | **25 项断言 → 22 通过 / 0 失败** |
| 项目检查链 | `npm run check` | **exit 0** |
| 闭环审计 | `npm run audit:loop` | **15 pass / 6 skip / 0 fail（21 条）** |
| 浏览器渲染 | headless Chrome，`file://` 与 `http://` 各 **43/43** 断言 | 通过（开发方实做） |

## 四、未验证（不许当成已通过）

1. **家族探针未跑**：`probe-page-view.mjs` / `probe-disease-primer.mjs` 需 `puppeteer-core`，本机无 → exit 2；A1–A10 / P1–P8 的官方断言**未执行**，上面的 43 条是开发方等价断言。
2. **未在 DSH Desktop 装机、未在 customFrame iframe 容器里渲染**；窄业务区（窗口 60%–75%）未量。
3. **未做用户确认**：无预览签署 → **G2 未签**。
4. **医学内容未核对**：0 访谈、0 🩺 复核；概要四段来自公开来源摘录，未取得原件处已标「据二次来源」。
5. **主题切换未实现**（见上）。

## 五、待用户确认的问题

1. 五个页签的分组是否符合实际记录习惯（"行为/语言/教育"三分是否过细）？
2. 全突变患者与前突变携带者**是否该做两套档案而不是档案内分档**？
3. 家族筛查矩阵只存关系代称，是否满足使用（还是要支持导入谱系图）？
4. 复诊准备的默认区间与包含项？
5. 品牌占位名「小脆宝 FXPal」是否保留？
