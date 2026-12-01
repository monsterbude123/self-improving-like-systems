# 组件手册 —— 逐脚本 CLI 形态 · 行为细节 · 坑与出处

> 乙层手记（按读者分离：这里保留日期/票号/事故号等过程记号；SKILL.md 正文不带）。
> 每节 = 什么时候读：**调对应脚本 / 排查其行为 / 改其判据之前**。
> 与 references/ 其他文件互引一律用纯文本路径（references 之间不做 markdown 链接）。

## 1. validate.mjs —— 校验器 CLI

- `node validate.mjs <file...>` / `--all [<dir>]`。
- 导出 validateEntry / validateConfig / validateRegistryEntry / validateGuardBinding / extractFrontmatter 供消费方复用（绑定门禁也 import，判据禁写第二版）。
- YAML 经 scripts/lib/yaml-lite.mjs 双后端：js-yaml 优先，宿主缺依赖自动降级——钩子路径永不断。

## 2. inject.mjs —— 注入引擎 CLI

- `node inject.mjs --scope <域>[,<域>] [--keywords <词>,...] [--config <p>]`。
- 排序：命中数 → recurrence → status 权重 → 最近验证 → ID 收口；**排序键全平即降级零注入**（宁可零注入也不注常量噪音）+ top_k 封顶 + 预算降级；块内含出处与命中计数。
- fail-open 零阻塞；审计落 `config.storage.audit_log`。
- 导出 loadContext（配置链）/ runInject（scope+排序+top_k+预算渲染）/ flushAudit / failOpen 供接线层复用——**过滤与渲染只此一份**。

## 3. hook-session-start.mjs —— SessionStart 预加载（接线层）

- 域取 `--scopes` > `config.hook.default_scopes` > 空（SessionStart 无 prompt，零噪音优先）。
- 超时间预算降级为仅标题行；块尾并入「近期触发事件」小节（票 08 并入点）。
- 任何异常 fail-open exit 0——钩子绝不搞失败会话。

## 4. capture.mjs —— 错误事件捕获

- `node capture.mjs --source <gate|hook|tool|manual> --kind <枚举> [--text <原文>|-] [--payload/-file <JSON>] [--path-prefix <根>] [--json] [--no-block] [--diag <探针路径>]`。
- `--diag` = 接线体检三段留痕 invoked/stdin/exit，默认关闭零副作用（详见 references/hook-wiring.md 的 hook-install 节）。
- 写 `storage.events_dir` 按日分片 JSONL；fingerprint = sha256(kind + 错误码 + 路径归一化后的消息骨架)，同指纹累加 count，近邻只进「待人工合并清单」不自动合并；命中时 stdout 吐注入块（复用 inject 渲染）。
- 事故出处（为什么必须有 manual 通道）：实测 2026-10-17，approve 共享守卫缺陷被修完、测完、提交完，事件库命中数 0，返工时才补捕——PostToolUseFailure 只看得见工具失败那一半，靠分析发现的缺陷对钩子完全不可见。

## 5. hook-user-correction.mjs —— 用户纠正信号捕获（UserPromptSubmit 接线层）

- 六类口头禅：叫停 / 反复 / 违规 / 没读 / 挤牙膏 / 意外 → `capture.mjs --source hook --kind manual`。
- 同类别共用一条稳定规范文本，使复发计数可累积；命中时把 capture 检索到的**存量条目**并进 `additionalContext`（目的是让下次不重犯，不是统计）。
- **规范文本必须 ASCII** —— buildSkeleton 会把中文抹成空串，中文规范文本会让六类信号塌成同一 fingerprint、类别维度彻底丢失（这正是本功能唯一的存在理由被毁掉的方式）。
- **注入块上限 900 字** —— 该事件每轮往消息历史追加、累积不覆盖，宁可截断不可每轮刷屏。
- 未命中零输出零事件；坏载荷 / 取不到提示词一律 exit 0。
- **必须带入口守卫** —— 无守卫时测试 import 会执行 main() 去读 stdin，而 `node --test` 给子进程的 stdin 永不关闭，整个测试文件挂死（症状是「断言全过但进程不退出」，CLI 直跑看不出来）。
- `--probe` 零写盘，报载荷取词键名与命中信号。
- 验收：tests/user-correction.test.mjs（18 条：六类各能命中且业务提问零误判 / 同类别跨会话同一 fingerprint / 不同类别不同 fingerprint / 中文塌陷对照 / 归并 count+1 / 零信号零输出 / 坏载荷 fail-open / kill-switch 关闭时不写事件 / 注入块长度上限 / 信号表条数与 id 集合静态钉）。

## 6. distill.mjs —— 蒸馏提案器

- `node distill.mjs [--from <事件目录>] [--to <提案目录>] [--scope <域>,...] [--min-count <n>] [--dry-run] [--json] [--config <p>]`。
- 事件库聚成失效模式簇：fp 跨分片求并 + 同 kind/错误码/token 相似度成簇（阈值复用 capture），每簇一份 Entry 草案落 `storage.proposals_dir`（**全程无写正式区的代码路径**）。
- 三要素 = 可证伪 claim / 守卫绑定建议（候选 key + 可执行判据 + 破坏测试自检）/ scope（IDF 加权投票，证据不足明说未归类）。
- stdout 恒空（摘要走 stderr）可挂钩子。

## 7. init.mjs —— 接入一个新项目的第一步

- `node init.mjs --project-dir <仓> [--apply]`：不带 `--apply` 是**演练，零写盘**（与 `approve.mjs --dry-run` 同一条纪律：人第一次跑它时大概率还在看，不该因为「试一下」就在仓里留下文件）。
- `--apply` **只增缺失、绝不覆盖**（比「比对内容是否相同」更强：人改过的 scope / 路径第二次跑时原样保留）。
- 产物 = 仓根 `.self-improving.yaml`（从 config.example.yaml **派生**，模板是形状的单一权威）+ `.self-improving/registry.yaml`（空表，守卫属于具体仓库）。
- 配置派生用**文本替换 + 逐条断言「命中且只命中一次」**，少一条即报错退出——模板改形状而替换表没跟上时，静默产出半成品配置比直接失败糟得多。
- 它替人落实的只有一件事：**目录分层**——永久知识库（entries / registry / archive）在 git-tracked 的 `.self-improving/`，运行时数据（events / proposals / guard_state / audit_log）在必须 gitignored 的 `.self-improving-work/`（模板里 `audit_log` 的默认值是**反例示范**，照抄会让每次探针跑完 `git status` 就多一条未跟踪文件）。
- **只提示、不代改**的两件事：把 `.self-improving-work/` 加进 exclude/gitignore、在 package.json 加 `test:self-improving`；`kill_switch` 三开关保持 false 不动。
- 起源与扩展：2026-10-19 新增；2026-10-21 起 init 也一并落项目侧薄壳（scripts/project-side/self-improving.mjs）——那是宿主钩子的入口（接线片段指向它）与项目侧「层可用性感知」的载体，没有它，钩子无处可指、项目也不知道层没装时该按什么提示去装。

## 8. hook-install.mjs —— 接线片段应用与 --doctor 体检

- 入口三形态（只吐片段零写盘 / `--apply` 只增缺失条目 / `--doctor` 体检）、体检判据全集（静态坑表 + 插件专有变量误用 + 脚本存在性）、体检查不出的盲区、修正史（票 09/10）→ **全部在 references/hook-wiring.md**（「hook-install.mjs」节 + 其上方的「2026-10-18 补」体检判据手册；单一归宿，此处不复制）。

## 9. install-project.mjs —— 一条命令接入一个项目

- `npx self-improving-like-systems install --project-dir . --apply`：实例配置 + 注册表 + 项目侧薄壳 + 指针 + 宿主钩子接线 + 运行期目录进 .gitignore + 清单里的 npm 脚本，一次做完。
- 存在理由（2026-10-21）：实测「接进一个新项目」要手工 7 步（init / hook-install / 填 scope / 加 gitignore / 并清单脚本 / 写指针 / 抄三个项目侧脚本），而且 init 还会把**本机绝对路径**写进新项目的清单——装得上 ≠ 接得上，接上 ≠ 接对。
- 纪律：**只增不覆盖**（人改过的 scope / 路径 / 清单脚本原样保留）；**清单文件只在「JSON 往返不变形」时才改**（重排格式会制造整份清单的噪音，那种 diff 会让人开始绕开这个工具）；默认零写盘（不带 `--apply` 只打印将要落什么）。

## 10. lib/layer-resolve.mjs + lib/layer-gate.mjs —— 层定位与门禁单一权威

- 2026-10-21 从某个接入项目搬进协议层。候选顺序 = env 显式 → 宿主 `~/.agents/skills/<层名>`（clone 副本）→ npm 全局目录（npm 副本）→ 协议层自身。
- **判定标记是文件不是目录**（空目录不算装好——那是「装了一半看着像装好了」的降级路径）。
- **clone 候选排在 npm 之前**（clone 可 `git pull`，npm 副本只能 `npm i -g`，让 npm 优先会让「更新 = git pull」悄悄失效且不报错）。
- **显式指定的层装不完整时不静默回落**（你以为让提交按 A 层判据判红，实际判的是 B 层）。
- 门禁三条自治判据：① 仓内副本不许回来（两份事实源）② 层装没装好 ③ 指针必须写全**两条分发通道**（GitHub 仓地址 + 可执行的 npm 命令形态——防的是「换个会话的 agent 根本不知道还有另一条路」）。

## 11. project-side/self-improving.mjs —— 项目侧薄壳

- 由 init / install-project 原样复制进项目，五个子命令：`doctor`（层可用性感知：层没装时给**可操作的安装提示**，不让人猜）/ `install`（clone 通道装/更新层）/ `self-test`（跑全套判据）/ `gate`（门禁，供 pre-commit 调）/ `collect-logs`（采到用户目录）。
- 它是**宿主钩子的入口**：钩子命令写 `node "${ZCODE_PROJECT_DIR}/scripts/self-improving.mjs" <子命令>`——配置里只有项目相对路径（**可移植**、不含机器盘符），运行期由薄壳去层里找真脚本（**正确**、层挪位置也不失效）。
- 薄壳里唯一重复的是「极简层定位」（十几行）——它必须能在「层压根没装」时运行，那正是要给出安装提示的场景。

## 12. collect-logs.mjs —— 运行期信号采集到用户目录

- `npx self-improving-like-systems collect-logs --project-dir . --apply`：把事件 JSONL / 审计日志 / 守卫态复制到 `~/.agents/self-improving-like-systems/collect/<项目>/`，**协议层的维护 agent 在那里读**。
- 分工写成规矩（2026-10-21 新增，用户要的「日志回传通道」）：**项目侧只管产生信号，协议层的维护 agent 负责消费信号**。
- 只采运行期数据、**不采条目正文**（条目是项目的知识，不外传）；采到的是用户自己机器上的用户目录，不离开本机；`--no-content` 只采计数与元数据。

## 13. approve.mjs —— 批准落盘 CLI

- `node approve.mjs --proposal <f> --approve --id <ID> --guard-script <p> [--guard-key/--pattern/--when/--shadow-runs/--dry-run]`；`--reject`（**零变更**）。
- `--approve`：草案过 validateEntry → 落 `storage.entries_dir`（`<ID>-<slug>.md`，status=resolved / guard_ref 指真 key）+ registry 文本追加三键与实体字段（注释保全、整表回验后再落盘）+ 生成守卫骨架（**按守卫脚本扩展名选解释器**：`.sh` → bash/grep，`.mjs` → node/grep；默认两两 token 共现）。
- `--reject` 不碰正式区与 registry。

## 14. run-guard.mjs —— 守卫派发器

- `node run-guard.mjs --key <key>` / `--all` / `--dry-run`：按条目 `command` 直调守卫（0 放行 / 2 阻断 / 其他 = 守卫异常 fail-open 只记审计）。
- shadow 裁决：前 `shadow_required`（默认 3）次 warn-only，`shadow_runs ≥ n && shadow_green === shadow_runs` 自动升 blocking。
- 每次派发为 `covered_entries` 记观测账；**单守卫执行上限 10s**（env `SELF_IMPROVING_GUARD_TIMEOUT_MS` 可覆盖；超时按「守卫自身异常」fail-open 记 error，不当命中判据）。
- **wild 命中**记 `pending_records`（**不改仓内条目**，schema.md §3.1/§3.2）；**守卫异常只记 `observed_error_runs`，不发放 `observed_runs`**；守卫级记 `error_runs` / `error_streak` / `ever_hit`。
- **`--probe`**：破坏测试（人造违规）照常派发照常阻断，但命中只记 `probe_hits`，**永不置 `ever_hit`**（自证不作退役证据，schema.md §3.1.1）。
- `--dry-run` 零 spawn 零写盘，逐条报 `evidence=strong/weak/debt/no-evidence` **并单列 `error_streak ≥ 3` 的静默失效守卫**（连续 error = 判据没在跑；fail-open 纪律不变，只提升可见性）。
- **并发互斥**：记账段「锁内重读 + 增量叠加 + 原子写」，多会话同时写账不丢更新。
- `--all` 无条件全量派发；**registry 的 `when` 是声明性注解、派发器不求值**（schema.md §3）。状态落本地 gitignored 文件（`storage.guard_state`）。

## 15. verify.mjs —— 生命周期收口

- `--sweep`（**只计 wild**：账本 → 条目回写 `recurrence`/`last_verified_at` + 正文**末尾**追加 `### 复发 N · 日期` 对质段，历史段落零改动；两阶段记账可崩溃重放。probe 命中只结账成 `swept_probes`，**不写条目**）。
- `--retire`（长期不响且**六条件**证据齐：账有观测（且观测来自真执行了判据的派发）+ 有覆盖守卫 + 该守卫 blocking + 该守卫 `ever_hit`（**只认 wild**）+ 久未观测 + 从未野外出事（`wild_hits == 0` 且 `legacy_hits == 0`）→ 整文件移入 `storage.archive_dir`，只移不改）。
- `--restore <ID>`（字节级可逆）。
- 均支持 `--dry-run --json --config`；证据不足或事实损坏 exit 1（**不** fail-open）；退出码 0/1/2（schema.md §3.2·§3.3）。

## 16. trace.mjs —— 运维验收与止损对账（只读，零写）

- `node trace.mjs [--id <ID>] [--json] [--provenance] [--config <p>]`。
- `--provenance` = 只读出「知识来源与学习路径」：采集口 / learned_via / 条目级回忆链 / 已知缺口，恒 exit 0。
- 主流程再生条目 → 关联事件 → 守卫登记 → 守卫运行 → 拦截 → 回写（题 11 账目）的六拍时间线，每拍带 `文件:行号` 行级引用。
- 数据源**只读五处**（entries / events / registry / guard_state / audit_log）；夹具特征路径（fixtures·tests·*.example.*）一律显式排除并列出、配置指向夹具直接 exit 2。
- 判定二值：exit 0 = 通过 / 1 = 触发冻结（程序见 references/stoploss.md）/ 2 = 用法错误或事实损坏。

## 17. run-tests.mjs —— 全套判据唯一入口

- `node run-tests.mjs`：glob 展开 + 退出码 + TAP 汇总原样透传。**按自身位置（import.meta.url）定位 tests/，不按 cwd**——在项目根跑和在临时目录跑必须同结果。
- 接入项目的 package.json 必须指向**这个脚本**而不是「协议层在某仓某目录」的相对路径：那种写法在协议层独立成仓 / 被 clone 到全局后指向不存在的路径，而 npm 脚本失败常被 CI 当成「不稳定」跳过，于是**静默失去全部回归保护**。
- **找不到 tests/ 即 exit 2**（与 trace.mjs 退出码口径一致），**绝不静默通过**——一个永远 exit 0 的「自检」比没有自检更坏。
- 内部拉起子进程时剥 `NODE_TEST_CONTEXT`：该变量存在时子 `node --test` 会**静默跳过整个文件并 exit 0**，只看退出码的断言会全绿而什么也没跑。

## 18. config.example.yaml / registry.example.yaml —— 模板（形状的单一权威）

- config.example.yaml：全键示例配置；kill_switch 三开关默认 false；`hook.default_scopes` 默认空 = 不注入。
- 接 = 由 init.mjs 从本模板派生，**不要手抄**——`audit_log` 的模板默认值是反例示范。
- registry.example.yaml：空表 + key/args/when 三键结构说明（registry 是项目实例数据，技能只带 example；`when` = 声明性注解，派发器不求值）。

## 19. log-query.mjs —— 诊断日志只读查询面

- `--stats`（现在是不是在工作：按级别/模块聚合 + 失败 span + 异常行数）/ `--trace <traceId|runId>`（一次调用的完整周期）/ `--cycle <entry_id|guard_key|fingerprint|proposal>`（跨调用串六拍）/ `--errors [--since]`。
- 退出码 0 = 查到 / 1 = 没查到 / 2 = 用法错误。
- 数据源**只读** `logging.dir` 下的 si.log[.N] / si-error.log[.N] / si-trace-*.jsonl[.N]，**不读审计与事件账**（那两本是证据，归 trace.mjs）。

## 20. 辅助脚本四件

- migrate-legacy.mjs：存量条目 frontmatter 迁移引擎（通用、零依赖、幂等）——**只做机械插入**，语义判断（scope / claim / status 归一）= 映射文件（项目实例数据，默认 `<repo根>/.self-improving/legacy-mapping.yaml`，换仓只换映射）；契约判据 import validate.mjs 的导出做写前自检，不另立第二份字段表。不变量：只在文件**最前**插入 frontmatter，正文一个字节不改。
- install-layer.mjs：把协议层装到宿主技能目录（clone 通道）/ 更新它——「装协议层」①由它管，「接协议层」②由 install-project.mjs 管；拆出来的理由：装法/更新方式（git pull vs npm i -g）/装坏了怎么办此前在 N 个接入项目里各写一份迟早分叉，而两条通道不共存的形态纪律只有住在层里才说得清。
- index-gen.mjs：条目索引再生器——从条目实况再生 `<entries_dir>/index.md`（幂等）；`--check` 只验不写（现存索引 == 重新生成内容且链接可达）；`--link-check` 只验链接目标 ∈ `git ls-files`；退出码 0/1/2。
- hook-tool-events.mjs：PostToolUse 工具事件记录器（票 08 · 验证节奏可观测化）——现有钩子只覆盖「工具失败」，它对**成功路径**留痕；「写×9 验×1」与「写-验交替」是两种形状，票 10 的事件时序门禁判的正是这个，没有事件源无从判起；载荷走 stdin（与 PostToolUseFailure → capture.mjs 同一传输形态）。

## 21. tests/ —— 判据套件地图

- 运行：协议层自身 `node scripts/run-tests.mjs`（与 cwd 无关）；接入项目 `npm run test:self-improving`（项目门禁 D6/D12/D13 与 pre-commit when 谓词另见 `npm run test:gates`）。
- 全部 node:test 零框架依赖，含破坏测试（双向验红）。套件分域：

### 校验与注入
- validate.test.mjs：条目/配置/注册表/绑定四类校验 + 破坏样例。
- inject.test.mjs：注入排序（注入排序夹具）、top_k、预算降级、fail-open。
- yaml-lite.test.mjs：双引号标量反转义（单趟扫描，Windows 路径里的 CR/LF 组合不被吃成换行）+ 未知转义宽松放行 + 损坏输入显式报错 + 旧顺序替换实现过不了的破坏自检。

### 钩子与捕获
- hook.test.mjs / hook-install.test.mjs：直接读并执行 references/hook-wiring*.json 的 argv 验收；体检判据（详见 references/hook-wiring.md）。
- capture.test.mjs：事件捕获、fingerprint 累加、分片。
- user-correction.test.mjs：18 条（清单见本文件第 5 节）。
- distill.test.mjs：聚类与三要素。

### 落盘与生命周期
- approve.test.mjs：批准落盘 + 六拍端到端重放 + shadow 拦截权自检 + Tier 0 增量预算 + **全目录零项目耦合扫描**。
- lifecycle.test.mjs：sweep 回写 + 复发对质 append-only + 退役六条件 + 空守卫不退役 + restore 字节级可逆 + **撞号 ID 三路不污染**（sweep/retire/restore）+ **退役区不入库则拒绝退役**（跨副本，schema.md §3.3.1）+ **判据恒绿/恒红自证**。
- trace.test.mjs：六拍全绿样本 + 逐拍抽证判红 + 只读零写断言 + 夹具冒充排除/拒绝 + exit 1/2 分流。
- stoploss.test.mjs：文档极性 ↔ 源码判据对拍。
- concurrency.test.mjs：真并发（多进程同时起跑）多守卫计数/事件计数/命中账不丢更新 + 陈旧锁回收 + 等锁超时不永久死锁 + 原子写无残留。
- hit-split.test.mjs：wild/probe 命中分野（职责详见文件头注释）。

### 接入与分发
- init.test.mjs：演练零写盘 + 二次运行逐字节不覆盖 + 目录分层落到产物文本 + kill_switch 恒 false + 不代改本机 git exclude 文件 + 条目区外零目录 + npm 片段可 JSON.parse + 模板形状漂移 fail-closed 三态 + 判据入口 cwd 无关 / 找不到 tests 即 exit 2。
- install-project.test.mjs：一条命令接入的端到端（含 .gitignore 幂等追加、清单不变形）。
- onboarding.test.mjs：**跨项目接入的端到端验收**——临时项目自己 git init → init --apply → 并入接线片段 → validate --all → 注册表 → 从项目目录调判据入口 → hook-install --doctor，五个环节各配一条破坏断言（移走仓根配置 / kill_switch 写成字符串 / 注册表塞非法守卫 / enabled=false / 脚本换成不存在的文件），外加「全程不引用本仓」「不改本机 git exclude 文件」「项目里不出现判据副本」三条零耦合断言。
- project-shell.test.mjs：项目侧薄壳（doctor/指针识别，临时目录演练）。
- collect-logs.test.mjs：信号采集（默认含事件/审计/守卫态正文，manifest.content_included 断言；条目正文永不采）。
- next-id.test.mjs：条目取号分配器（claim/探测双模式）。

### 治理与自检
- no-local-path.test.mjs：分发面（根级四文档 + references//scripts//bin/ 递归）禁盘符路径。
- portability.test.mjs：tests/ 内位置假设守卫（层级截断 / 写死 .agents 路径等四种形态禁入 + 豁免台账）。
- self-description.test.mjs：仓根 AGENTS.md 与 SKILL.md 关键事实守卫（删事实即红，含破坏测试）。
- self-check-hygiene.test.mjs：日志卫生（跑判据不得弄脏仓内 logs，失败落 tmp 兜底）。
- check-release.test.mjs：发版断言（tag==version + 打包面 LF 逐字节）。
- guard-debt.test.mjs：守卫债可见性（SessionStart 注入 + run-guard 汇总行）。
- timing-view.test.mjs：计时视图（职责详见文件头注释）。
- log.test.mjs / lib/：诊断日志解析与 tests/lib 支撑（coupling-scan 等）。
- fixtures/：扫描/非法配置/注入/注入排序/接线/事件捕获/蒸馏/批准落盘/生命周期/对账/接入场景等夹具目录。

## 22. 未单列节的小件（指针节）

- `scripts/next-id.sh`：条目取号分配器——判据、形态与坑的权威 = schema.md §1.3.1，命令示例 = examples.md。
- `scripts/check-release.mjs`：发版断言（tag == version + 打包面逐字节）——行为权威 = 其文件头注释 + tests/check-release.test.mjs。
- `scripts/lib/atomic-file.mjs` 等内部支撑件：以各自文件头注释为权威（本手册只收录有跨脚本行为语义的件）。
