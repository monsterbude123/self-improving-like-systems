---
name: self-improving-like-systems
description: 通用经验/自进化系统技能 —— 四实体契约（Entry/Event/Guard/Promotion）、校验器 CLI、配置链与 registry 模板。触发词：经验系统、自进化、learnings、条目、守卫、六拍、kill-switch、事件捕获、蒸馏提案、退役判定、运维对账、止损冻结。协议通用，绑定在各仓配置，零项目耦合。
---

# self-improving-like-systems — 通用经验/自进化系统

> **边界一句话**：只承载**协议**（四实体 schema 契约 + 校验器 + 配置/registry 模板）；与项目专属 wrapper skill 的分工 = 协议通用在此、项目路径/工具/门禁绑定在各仓自己的配置，协议改动走本技能、绑定改动走项目仓，互不复制判据（单一归宿）。

## 快速入口

- 判据唯一入口：`node scripts/run-tests.mjs` —— 按自身位置定位 `tests/`，与 cwd 无关；找不到 `tests/` 即 exit 2，绝不静默通过。
- 接入一个新项目（一条命令）：`npx self-improving-like-systems install --project-dir . --apply` —— 默认零写盘（不带 `--apply` 只打印将要落什么），`--apply` 只增缺失、绝不覆盖。
- 两条分发通道（GitHub clone / npm）的权威说明在本仓根 `AGENTS.md` 的「两条分发通道」节；免安装试用：`npx self-improving-like-systems init --project-dir . --apply`。**两条通道不共存**：npm 副本没有 git 历史，不要 `git pull`。

## 核心工作流

1. **接入新项目** → 上面的 install 一条命令，一次做完：实例配置 + 注册表 + 项目侧薄壳 + 指针 + 宿主钩子接线 + 运行期目录进 .gitignore + 清单里的 npm 脚本。装得上 ≠ 接得上，接上 ≠ 接对 → 验收用 `hook-install.mjs --doctor` 与从项目目录调判据入口。
2. **协议改动** → 契约（references/schema.md）、判据（scripts/validate.mjs）、fixtures **同批改**（Constraints 有钉）；接入项目的文档只许写一行指针，不复述协议。
3. **改完验证** → `node scripts/run-tests.mjs` 全绿；发版前 `node scripts/check-release.mjs`（tag == package.json version，两条通道发同一份内容）。
4. **配置解析链**（validate.mjs）：`--config` > env `SELF_IMPROVING_CONFIG` > `<git repo 根>/.self-improving.yaml` > 内置默认；仓根 = `git rev-parse --show-toplevel`（非仓库时从 cwd 上溯找 `.git`）。本仓实例 = 仓根 `.self-improving.yaml`（路径/scope/预算/retire/白名单/hook 默认域/kill-switch）+ `.self-improving/registry.yaml`；新项目实例由 init.mjs 从 config.example.yaml **派生**（不要手抄，模板里 `audit_log` 默认值是反例示范）；`scope.values` 留 TODO 标记待人填。

## Constraints（领域铁律）

- MUST 激活：经验系统 schema/校验器/配置/registry/注入引擎/事件捕获/蒸馏提案/生命周期接线（sweep/退役/恢复）/运维对账与止损相关任务；新项目接入（init.mjs）与接线体检（hook-install.mjs --doctor）；条目 frontmatter 违规排查；分析、阅读、推理过程中发现的任何缺陷/反直觉事实/新踩的坑 → 同批 `capture.mjs --source manual`，不等工具报错（PostToolUseFailure 只看得见工具失败那一半，靠分析发现的缺陷对钩子完全不可见；实测案例见 references/components.md capture 节）。
- 禁 O(1) spawn：禁按文件起子进程（前科：48 条目 98s）。
- kill_switch 开启须显式授权；冻结期只许跑只读对账与事件捕获。
- 契约变更同批改 schema.md + validate.mjs + fixtures。
- 注入排序键全平即降级零注入——宁可零注入也不注常量噪音；SessionStart 无 prompt 时零噪音优先。
- user-correction 规范文本必须 ASCII（中文会被归一化抹空，六类信号塌成同一 fingerprint）；注入块上限 900 字（该事件每轮追加不覆盖，宁可截断不可刷屏）；钩子一律 fail-open exit 0（绝不搞失败会话）。
- 蒸馏全程无写正式区的代码路径；`approve --reject` 零变更；生命周期 `verify` 证据不足/事实损坏 exit 1（不 fail-open）。
- 各脚本 CLI 形态、行为细节、坑与出处 → references/components.md 对应节（调脚本 / 排查行为 / 改判据之前先读；next-id.sh 例外：判据在 schema.md §1.3.1）。

## 目录索引（一行职责；细节去向见括号）

| 路径 | 角色 |
|---|---|
| `references/schema.md` | 四实体契约全文（§1 Entry / §2 Event / §3 Guard / §4 Promotion 桩 + §5 运维对账）；协议正文的唯一权威（可选键字段表与绑定示例已外迁，见其内部指针） |
| `references/stoploss.md` | 止损冻结/恢复程序（§0 三开关极性表：`true`=开/`false`=停，与脚本判据对拍；解冻须用户显式发起） |
| `references/agent-self-discipline.md` | 主代理自约束面（授权衰减/可逆动作不问/收尾不外流决策/已决事实台账，规程型） |
| `references/hook-wiring.md` + `hook-wiring{,-distill,-capture}.json` | 宿主钩子接线片段的权威形态（测试直接执行 JSON 验收；片段内容禁抄第二份） |
| `references/components.md` | **逐脚本组件手册**：CLI 形态、行为细节、坑与出处（乙层手记，含日期/票号）——用哪个脚本前读对应节 |
| `docs/` | 人类读者的理解与审计面（工作原理 / 使用 / 数据 / 生命周期 / 实体导览 / 验收 / 治理工件，导航见 docs/README.md；仅 GitHub 通道，npm 分发面不含） |
| `references/entry-fields.md` | Entry 可选键（检索元数据）字段表——定义/校验可选键时读 |
| `references/examples.md` | 守卫绑定示例（示例，随项目替换） |
| `scripts/validate.mjs` | 校验器 CLI：条目/配置/注册表/绑定（导出面与「判据禁写第二版」纪律 → components.md 第 1 节） |
| `scripts/inject.mjs` | 注入引擎 CLI：scope 过滤 + 排序 + 预算降级（导出复用面与「过滤与渲染只此一份」→ components.md 第 2 节） |
| `scripts/hook-session-start.mjs` | SessionStart 预加载（接线层；域取值与降级矩阵 → components.md 第 3 节与 hook-wiring.md） |
| `scripts/hook-user-correction.mjs` | 用户纠正信号捕获（UserPromptSubmit 接线层）：六类口头禅 → capture --source hook --kind manual，命中把存量条目并进 additionalContext |
| `scripts/capture.mjs` | 错误事件捕获：写 events 目录按日分片 JSONL；fingerprint 同指纹累加 count；命中时 stdout 吐注入块（复用 inject 渲染） |
| `scripts/distill.mjs` | 蒸馏提案器：事件库聚成失效模式簇，每簇一份 Entry 草案落 proposals 目录；stdout 恒空可挂钩子 |
| `scripts/init.mjs` | 接入第一步：从模板派生实例配置 + 空注册表 + 落目录分层 + 项目侧薄壳（不带 `--apply` 是演练零写盘） |
| `scripts/install-project.mjs` | 一条命令接入：init + 接线 + gitignore + 清单脚本一次做完（只增不覆盖） |
| `scripts/hook-install.mjs` | 接线片段应用 + `--doctor` 体检（片段与体检形态的权威 → references/hook-wiring.md） |
| `scripts/collect-logs.mjs` | 运行期信号采集到用户目录（**默认采事件/审计/守卫态全文**，`--no-content` 才只采计数与元数据；条目正文永不外传；项目侧产信号、协议层维护 agent 消费） |
| `scripts/approve.mjs` | 批准落盘 CLI：草案过 validateEntry → 落 entries + registry 三键 + 生成守卫骨架；`--reject` 零变更 |
| `scripts/run-guard.mjs` | 守卫派发器：按条目 command 直调守卫（0 放行/2 阻断/其他异常 fail-open）；shadow 裁决自动升级 blocking；probe 命中不作退役证据 |
| `scripts/verify.mjs` | 生命周期收口：`--sweep` / `--retire` / `--restore`（证据不足 exit 1 不 fail-open；退役六条件全文 → components.md 第 15 节） |
| `scripts/trace.mjs` | 运维验收与止损对账（只读）：再生条目 → 关联事件 → 守卫登记 → 守卫运行 → 拦截 → 回写的六拍时间线，每拍带文件:行号引用 |
| `scripts/log-query.mjs` | 诊断日志只读查询面（四子命令与数据源边界 → components.md 第 19 节） |
| `scripts/run-tests.mjs` | 全套判据唯一入口（按 import.meta.url 定位 tests/；NODE_TEST_CONTEXT 剥离等坑 → components.md 第 17 节） |
| `scripts/check-release.mjs` | 发版断言：tag == version + 打包面逐字节一致（prepublishOnly 自动跑） |
| `scripts/migrate-legacy.mjs` / `scripts/install-layer.mjs` / `scripts/index-gen.mjs` / `scripts/hook-tool-events.mjs` | 存量迁移 / 层安装 / 索引再生 / 工具事件记录（细节 → components.md 第 20 节） |
| `scripts/lib/yaml-lite.mjs` / `scripts/lib/layer-resolve.mjs` / `scripts/lib/layer-gate.mjs` / `scripts/lib/atomic-file.mjs` / `scripts/lib/log.mjs` | 内部支撑：YAML 双后端 / 层定位与门禁单一权威 / 原子写 / 诊断日志 |
| `scripts/project-side/self-improving.mjs` | 项目侧薄壳（init/install 原样复制进项目）：doctor / install / self-test / gate / collect-logs；宿主钩子的入口 |
| `scripts/config.example.yaml` / `registry.example.yaml` | 全键示例配置 / 空表模板（实例由 init 派生，不要手抄） |
| `scripts/next-id.sh` | 条目取号分配器（判据与形态的权威 = schema.md §1.3.1；命令示例 = examples.md） |
| `bin/self-improving.mjs` | npm 纯分发器：只把子命令转发到既有 scripts/*.mjs，零业务逻辑 |
| `tests/` | 全套 `*.test.mjs` 套件（node:test 零框架依赖，含破坏测试）+ fixtures；套件地图见 components.md tests 节 |

## Quality Checklist（改完自检）

- 归宿唯一：新增的每条规则/判据只有一个权威位置，其余出现都是指针？
- 体积达标：本文件正文 ≤150 行、references/*.md ≤300 行（schema.md 契约权威但书 ≤450）——机器守卫在 self-description.test.mjs 的体积阶梯组，超限当场变红；超限处理 = 骨架化（细节下沉 + 原位一行指针），规则一条不丢？
- 判据可执行：新规则能变红吗（破坏测试双向验红：去修复变红、换名也变红）？
- 事实同步：改了 scripts/ 或 tests/ 之后，本文件对应行与 references/components.md 对应节回改了吗？
