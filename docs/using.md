# 使用指南 —— 按任务找命令

> 每节 = 一个任务：场景 → 命令 → 边界。原理见 [how-it-works.md](how-it-works.md)，数据去向见 [data-and-flow.md](data-and-flow.md)，变化过程见 [lifecycle.md](lifecycle.md)，验收见 [auditing.md](auditing.md)。

## 任务索引

| 我要…… | 去哪节 | 一句话 |
|---|---|---|
| 把系统接进一个项目 | 接入 | 一条命令，接完跑验收 |
| 让它记住这次踩的坑 | 记录经验 | 三种口：自动钩子 / 口头纠正 / 手动补捕 |
| 把一堆事件变成一条经验 | 事件变条目 | 蒸馏提案 → 人批准 → 守卫骨架 |
| 让经验真的能拦人 | 写守卫 | 退出码 0/2 契约 + 影子期挣拦截权 |
| 让老经验在会话里自动出现 | 注入 | 会话开始自动检索，域与预算可调 |
| 清理不再响的经验 | 退役与恢复 | 六条件证据门，误退可恢复 |
| 把运行信号交维护方分析 | 信号回传 | 一条命令采到用户目录 |
| 升级协议层本体 | 升级 | 两条通道，项目侧零改动 |

## 接入一个项目

```bash
npx self-improving-like-systems install --project-dir . --apply
```

- 一次铺好：实例配置 + 注册表 + 项目侧薄壳 + 钩子接线 + 运行期目录进 ignore + npm 脚本。
- **只增不覆盖**：人改过的配置原样保留；重复执行安全。
- 边界：不带 `--apply` 是零写盘演练（先看它要落什么）；接完做验收（[auditing.md](auditing.md)）。

## 让系统记录经验（三种口）

1. **自动**：工具失败、门禁拦截会自动进证据账——什么都不用做。
2. **口头纠正**：会话里直接说这六类话即可被捕获——叫停 / 反复 / 违规 / 没读 / 挤牙膏 / 意外。
3. **手动补捕**（分析中发现的缺陷，钩子看不见，必须主动补）：

```bash
node scripts/capture.mjs --source manual --kind <类型> --text "缺陷的完整描述"
```

边界：事件账**只增不改**（证据不被事后结论污染）；重复事件按指纹归并计数，不会刷屏。

## 事件变条目（人批准）

```bash
node scripts/distill.mjs --dry-run                 # 看看聚出了哪些提案（零写盘）
node scripts/approve.mjs --proposal <草案> --approve --id <条目ID> --guard-script <守卫脚本>
node scripts/approve.mjs --proposal <草案> --reject   # 驳回：零变更
```

- 批准落三样：条目进永久知识库 + 注册表登记 + 守卫骨架生成（按脚本扩展名选解释器）。
- 边界：**判据要人写**——骨架只是起点；一份值得批的提案必须有可证伪断言、守卫绑定建议、主题域三要素；
  条目 ID 必须经取号分配器发放，不要手编。

## 写守卫（让经验真的能拦人）

- 退出码契约：`0` 放行 / `2` 命中判据（阻断）/ 其他 = 守卫自身异常（放行但记审计）。
- 注册三键（key / args / when）随批准落注册表；`when` 是给人读的触发面注解，派发时全量执行。
- **影子期**：新守卫先观察 3 次（只警告不阻断），连续 3 次放行才自动升级为真拦截——判据抓不准就停在警告，是正确状态。
- 自测（人造违规验证守卫真能拦）：

```bash
node scripts/run-guard.mjs --probe --key <key> --text "<人造违规内容>"
```

边界：探针命中照常拦截但**只记探针账**，不算经验复发、不作退役证据；不绑守卫的条目永远攒不到「起作用」的证据。

## 注入（经验回到上下文）

- 自动：会话开始时检索注入，无需操作。
- 调优（实例配置）：`hook.default_scopes` 填项目主题域（不填 = 零注入）；`injection.top_k` / `budget_chars` / `budget_ms` 控制量。
- 边界：宁缺勿噪——默认「未归类」桶永不注入；超字符预算降级为标题行列表；排序依据全平时一条都不注。

## 退役与恢复

```bash
node scripts/verify.mjs --sweep      # 把守卫命中账回写条目（复发计数 + 对质段）
node scripts/verify.mjs --dry-run    # 预览：哪些条目符合退役证据
node scripts/verify.mjs --retire     # 执行退役（整文件移入退役区）
node scripts/verify.mjs --restore <条目ID>   # 误退恢复（字节级还原）
```

边界：退役要**六条件证据齐**（长期不响 + 有覆盖守卫 + 该守卫真拦截过野外命中 + …）；
只认野外真实命中，人造探针与来源不可知的旧命中一律不算。

## 信号回传

```bash
npx self-improving-like-systems collect-logs --project-dir . --apply
```

把运行期事件 / 审计 / 守卫态采到用户目录 `collect/<项目>/` 供维护方分析。默认含内容；`--no-content` 只采计数。条目正文任何模式都不外传。

## 升级协议层

- clone 通道：在技能目录 `git pull`；npm 通道：`npm i -g`。同一台机器两通道**不共存**。
- 项目侧零改动：生效绑定在项目（配置 + 薄壳 + 钩子），层更新后项目下次运行自动用新版。

## 配置速查（实例 `.self-improving.yaml` 主键）

| 键 | 作用 | 边界 |
|---|---|---|
| `kill_switch.injection/capture/distill` | 三大功能总开关 | `true`=开 / `false`=停；默认全停；开启须显式授权；冻结期只许只读对账 + 继续捕获 |
| `scope.values` / `scope.default` | 主题域枚举 / 回落桶 | default 桶永不自动注入 |
| `injection.*` | 注入条数、字符 / 时间预算、排序权重 | 超预算逐级降级，绝不阻塞会话 |
| `hook.default_scopes` | 会话开始默认注入域 | 不含 default 桶；空数组 = 不注入 |
| `retire.cycle_days` | 退役判定周期 | 同一个数也是探针证据的有效期 |
| `storage.*` | 各数据区路径 | 相对**配置文件所在目录**解析；事件 / 审计 / 守卫态 / 日志必须落在被 ignore 的路径（模板里 audit_log 的默认值是反例示范，不可照抄） |
| `event_sources` | 事件来源白名单 | 表外来源一律拒收 |

全键注释的权威 = `scripts/config.example.yaml`；字段契约 = `references/schema.md`。
