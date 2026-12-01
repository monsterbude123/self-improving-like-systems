# 附录 · 绑定示例（示例，随项目替换）

> 承接自 `references/schema.md` 文末附录（2026-12-01 骨架化外迁；正文列表逐字未改，标题升为 # 级、引导语两段并作一段）。
> 什么时候读：接入新项目、需要对照「协议通用、绑定在配置」落地形态时。
> 以下是**某仓实例**的绑定事实，仅示范**「协议通用、绑定在配置」如何落地**；换项目时全部按该项目自己的路径/工具替换，不得照抄。

- 实例配置：仓库根 `.self-improving.yaml`；registry 实例：`.self-improving/registry.yaml`。
- 条目语料：`.learnings/`（git-tracked）；事件/提案暂存：`.learnings-work/`（本地 gitignored，
  由 `.git/info/exclude` 排除）。
- scope 枚举与该仓 `.learnings/index.md` 既有主题分组同构（infra/testing/git/data-ui/model/kb/other），
  default=other 永不自动注入。
- 命名门禁实例：`scripts/gates/D6-learnings-naming.sh`（`LRN|ERR|FEAT-YYYYMMDD-HHMMSS` 前缀强制，存量三位兼容；
  fixtures 目录不在其扫描面内）。
- 条目-守卫绑定门禁实例：条目门禁 G2（resolved 必须有 guard_ref 且存在）。
- 宿主钩子同构对象：`scripts/guards/pre-commit.mjs` 的 GUARDS 数组（key/args/when 三键来源）。

## 取号命令示例（承接自 schema.md §1.3.1）

```bash
# 新建条目前取号（**建文件必须走 --claim**;探测模式不落账本,不作为建文件依据）
bash .agents/skills/self-improving-like-systems/scripts/next-id.sh <LRN|ERR|FEAT> --claim
# 排查跨工作树撞号（三/六位双形态）
bash .agents/skills/self-improving-like-systems/scripts/next-id.sh --audit [YYYYMMDD]
```
