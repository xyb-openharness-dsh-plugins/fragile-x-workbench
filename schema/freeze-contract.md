# Schema 冻结契约（小脆宝 FragxPal · 脆性 X 综合征 · 罕见病 R3 #29）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`8db44fc92a74288bc15fe96b9ae1fe4943e268bf655cd07d95a60bc2cefa69bb`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何主观判断类、综合评分推算类或入选资格类列名；FMR1 CGG 重复原文、甲基化比例、FMRP 蛋白表达与家系档位仅原话照录。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
