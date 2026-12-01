# 治理审计工件 · 2026-12-01 协议仓治理全记录

> 自检工件（按读者分离的边界裁决：file:line 证据、日期、裁决表只落在此类工件，不进甲层正文）。
> 记录一轮协议仓治理的全过程供盘点 / 验收 / 复查；想要验收系统的运行状态请读 [auditing.md](auditing.md)。

## 结论一句话

以 vibe-coding-standards 体系审出的 6 个治理问题全部修复；两轮评审（独立复核 + 红队对抗）共 34 条意见裁决收敛；判据 508 → 514 全绿；产出 4 个本地 commit（未推送）。

## 问题清单与修复（4 个 commit）

| commit | 内容 | 依据的技能门禁 |
|---|---|---|
| `2b878a5` | P0-1：会话 / 运行期目录进 .gitignore（防会话存档误入公开仓；存量原地保留未删） | 本仓 .worktrees/ 先例 |
| `ee761cc` | P0-2 + P2-6：SKILL.md 骨架化（约千行当量巨型表格 → 正文 70 行），细节下沉 references/components.md（新）、entry-fields.md（新）、examples.md（新）、hook-wiring.md；schema.md 527 → 448 行；甲层日期 / 票号全部退出 | skill-creator-v2 六步（validate exit 0，正文 ≤150）+ human-docs 甲层净化 + 体积阶梯 |
| `d6357d0` | P1-3 + P2-6 + P1-4：AGENTS.md §2/§6 十三条去重合并为十一条（语义并集）；自描述守卫扩展到 SKILL.md（+6 条宿主事实，双向验红） | rules-layer-governance 六步（提议→批准→独立复核）+ vibe-coding-standards §5 门禁下沉 |
| `af59670` | 红队对抗评审收敛（见下）：2×MUST-FIX 等共 18 条采纳修复；新增体积阶梯守卫组与 scripts 索引完备性守卫 | adversarial-design-review 完整档 + gate-craft 审计透镜 |

治理期间还落实了一条**用户裁决的模型纠正**：协议层的「生效」绑定在具体项目（实例配置 + 项目侧薄壳 + 宿主钩子）；`~/.agents/skills/` 的 clone 只是分发通道兼运行期层候选；全局经验信号采到用户目录 `collect/<项目>/`。已写进 `AGENTS.md` §4。

## 第一轮评审：AGENTS 合并的独立复核

方式：复核方与执行方分离，派只读子代理做机械比对——旧→新（防丢规则）、新→旧（防杜撰）、非规则内容不变、六条机器事实逐条验证（含实跑 self-description 判据）。结论 **PASS**：13→11 两对合并与声明一致、无杜撰、非规则改动恰限声明三处、六事实全活。复核人点名的唯一张力（§2.2 复述 §4 语义）已当场收掉。

## 第二轮评审：红队对抗（2 个异构子代理）

任务书三件套：宁可推翻不可放行 / 攻击前置（先论证最强反方）/ 盲区配额 ≥2。两个 MUST-FIX 都是红队先抓到的：

1. **collect-logs 载荷口径被写反**（文档重构新引入）：骨架化压缩时把「不采条目正文」（真）与「`--no-content` 只采计数元数据」（条件句）焊成无条件假话「只采计数与元数据」；实现默认采事件 / 审计 / 守卫态全文（`scripts/collect-logs.mjs` 的 `content = true` 与 `tests/collect-logs.test.mjs` 的 `content_included` 断言实证）。
2. **触发词守卫钉错对象**：声称守「description 触发词承重墙」，正则却匹配全文任意位置；红队实测把 description 整行重写、正文留词，守卫照样全绿（承重墙真被拆了还报平安）。已改为 scope 只认 frontmatter description 行。

### 裁决表（34 行 = 意见条数；裁决者 ≠ 提出者）

| id | 级别 | 裁决 | 落点 / 理由 |
|---|---|---|---|
| A1-1 | MUST | 采纳 | SKILL 目录索引 + components §21 载荷口径纠偏 |
| A1-2 | SHOULD | 采纳 | hook-wiring.md 补点名「插件专有变量误用 + 脚本存在性」 |
| A1-3 | NICE | 采纳 | examples.md 迁移声明改诚实 + 原引导语恢复 |
| A2-1 | SHOULD | **维持** | schema 尾句 = 家法 locator（同 §1.1/§2/§3 款），代码符号是真权威；entry-fields 保全原文 |
| A2-2 | SHOULD | 采纳 | SKILL 六行瘦身至职责 + 指针 |
| A2-3 | NICE | 采纳 | components §8 重写为纯指针 |
| A2-4 | NICE | **维持** | 契约判断须在 schema §1.3.1 现场可见；examples 注释 = 原文保全 |
| A2-5 | — | 不成立 | §4 注记授权消费面自足 + 双守卫钉死 |
| A3-1 | — | 不成立 | 全量指针核验存活 |
| A3-2 | NICE | 采纳 | 指针改「节 + 其上方体检手册」 |
| A3-3 | SHOULD | 采纳 | SKILL 增 next-id.sh 行 + components §22 指针节 |
| A4-1 | SHOULD | 采纳 | §4 用途列 + 生效绑定段（用户裁决模型） |
| A4-2 / A5 / A6 / A7 | — | 不成立 | 攻击失败：口径一致 / 甲层零残留 / 体积全达标 / 双向 grep 清零 |
| R1-BZ-1 | SHOULD | 采纳 | 阶梯但书写进 SKILL + 新增体积阶梯守卫组 |
| R1-BZ-2 | SHOULD | 采纳 | §4 init 命令补 `--apply` + 演练说明 |
| R1-BZ-3 | NICE | 采纳 | AGENTS §3 + README 目录表补新文件行 |
| R1-BZ-4 | NICE | **维持** | README = 消费面自足（§4 注记授权），双写收敛另议 |
| G1-1 | MUST | 采纳 | 触发词 scope = description 行 + 行级 mutate |
| G2-1 | SHOULD | 采纳 | 三条事实正主锚定（§1 判据块 / 快速入口行 / 索引行） |
| G2-2 | — | 不成立 + NICE | 漏报无洞；mutate 与 re 同宽化已修 |
| G3-1 | — | 不成立 | 实测改名 = 响亮红（假阳性方向，可接受） |
| G3-2 | SHOULD | 采纳 | 通道负向断言连表格形状一起判 |
| G4-1 | — | 不成立 | 门禁挂点证据链完整（NODE_TEST_CONTEXT 剥离 / 缺 tests 即 exit 2） |
| G5-1 | — | 不成立 | coupling / portability 实测零命中 |
| G6-1 | SHOULD | 采纳 | `out/` 锚定根级 `/out/`（dot 目录随 .worktrees/ 惯例不锚定） |
| G6-2 | — | 不成立 | 中缀斜杠天然根锚定 |
| G7-1 | NICE | 采纳 | 删 2 条冗余反向对照 it、缺失消息带 label |
| R2-BZ-1 | SHOULD | 采纳 | AGENTS §6 改「两份根文档」 |
| R2-BZ-2 | SHOULD | 采纳 | 新增索引完备性 it（scripts 全量 + next-id.sh） |
| R2-BZ-3 | NICE | **维持** | 显式列举让新形态至少被看见一次；白名单会静默吞将来想入库的配置 |
| R2-BZ-4 | — | 记录 | 注释史实查证准确，无动作 |

### 验证口径（评审收敛后）

- `node scripts/run-tests.mjs`：**514/514 全绿**（508 基线 + 6 条 SKILL 事实 − 2 冗余 it + 体积阶梯 2 it + 索引完备性 1 it）。
- skill-creator-v2 `validate_skill.py`：exit 0（余 5 条 path.windows warn 为脚本注释存量示例路径，逐条确认维持）。
- human-docs `check-doc-hygiene.sh`：exit 0。
- `git status` 干净；分发面无 CR 字节。

## 未决项（审计跟踪）

1. 发版链（`check-release.mjs`）只断言 tag/version 与打包面字节，**不跑判据**；建议发版前串 `run-tests`（G4-1 的 NICE 备忘，未实施）。
2. README 的通道表仍是 AGENTS §4 的全文级复刻（消费面自足授权下维持，是否收敛待裁定）。
3. `references/agent-self-discipline.md` 中指向根 AGENTS.md「域 skill 强约束索引」表的引用，该表并不存在——存量死引用，待修。
4. 本仓存量会话目录（.planning / .trae 等）已 gitignore 但**原地保留未删**（删除属破坏性操作，待显式确认后处置）。
