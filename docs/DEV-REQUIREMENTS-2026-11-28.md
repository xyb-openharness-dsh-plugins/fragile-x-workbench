# DEV-REQUIREMENTS · 小脆宝 FragxPal（脆性 X 综合征 R3 #29 强约束清单 · 2026-11-28）

每条硬约束均须可通过自动化命令或实渲截图逐项验证：

| # | 强约束项 | 验证命令 / 证据路径 |
|---|---|---|
| R1 | **核心标识同源且 0 底本残留**：`API_PREFIX = 'fragile-x'`、`PLUGIN_ID = 'fragile-x-main'`、`DB_FILE = 'fragile_x_workbench.sqlite'`、`window.FRAGILE_X_APP`，全仓 0 `vte` / `alagille` / `小栓宝` / `小杰宝` 残留 | `node scripts/check-route-prefix.mjs && node scripts/check-derivative-leftovers.mjs .` |
| R2 | **前端语法与 CSS 类前置双门禁**：`package.json` `check` 首两项必为 `check-frontend-syntax.mjs` 与 `check-css-classes.mjs`（未定义 CSS 类 ≤ 2） | `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .` |
| R3 | **25 张 SQLite 表 · 0 主观判读列 · SHA-256 冻结一致**：不设裸 `grade`、`diagnosis`、`risk_level`、`severity` 等判读列；`schema/0001_initial.sql` 与 `schema/schema.sql` 逐字节一致并登记 `schema/freeze-contract.md` | `node scripts/check-schema-words.mjs . && npm test` |
| R4 | **家长代记三层边界与患者可见文案红线**：CGG 重复数与甲基化只照抄不推导，全突变患儿与家系前突变携带者（FXPOI/FXTAS）分轨，私密感受日志三出口 `filterPublicRecords()` 强制隔离，文案红线 0 命中 | `node scripts/check-wording.mjs . && npm test` |
| R5 | **9 大指标分组（≥22 项，实配 31 项）与 3 项 `chartMode: 'dots'` 离散散点**：必须包含 `SENSORY_ANXIETY_OVERLOAD_GRADE`、`SOCIAL_GAZE_COMMUNICATION_GRADE`、`SLEEP_HYPERACTIVITY_GRADE` 三项离散点轨（不连折线），一图秀右侧 `padR >= 168` 防末端标签裁切 | `node scripts/check-ui-parity.mjs && npm test` |
| R6 | **疾病概要四段同源与链接语义闸门**：`README.md`、`research/PRIMER-DRAFT.md` 与 `primer-data.js` 四段顺序固定，治疗全景保留固定出口句「这一句需要问你的医生。」 | `node scripts/check-primer-links.mjs` |
| R7 | **双患儿家长代记 Demo 画像与实渲三图肉眼验收**：内置 **吴小凡**（`profile-a`）与 **郑小朵**（`profile-b`），生成并人工审阅看板、3D 翻面卡与一图秀实渲截图 | `docs/shots/01-dashboard-overview.png`、`02-metrics-cards-flip.png`、`03-timeline-chart.png` |
