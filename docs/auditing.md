# 验收指南：这套系统在我项目里真的在跑吗

> 给接入项目的人。接入完成 ≠ 在跑；本文只写可观察行为、用法、边界。
> 协议原理与安装见仓根 `README.md` 与 `AGENTS.md`；逐脚本细节见 references/components.md。

## 一句话结论

配置全绿不等于事件在落库；验收只认三件事：**取号唯一、六拍链走得通、守卫真的在拦**。

## 验收三件事

### 1. 接线体检 + 运行期探针

- 静态体检：`node scripts/hook-install.mjs --doctor --project-dir .` —— exit 0 = 配置形态合法（钩子开关、事件名、字段形态、超时单位、脚本存在性等静态坑全部查过）。
- 边界：**体检通过 ≠ 事件已落库**。宿主若没把事件载荷投给钩子，配置层完全看不出来。
- 运行期探针：给失败事件钩子挂一条零副作用探针（`capture.mjs --source tool --kind tool_error --text - --no-block --diag <留痕文件>`），按三段留痕分流：
  - 连 invoked 都没有 → 钩子没被调起（查事件名 / matcher / 配置有没有被读到）；
  - 有 invoked、无 stdin → 宿主没投递载荷（换钩子类型，process 与 command 的投递路径不同）；
  - 有 stdin、事件库无新增 → 脚本侧问题（查参数解析 / 开关 / 写盘）。
- 边界：钩子配置改动**下个会话才生效**（会话启动时读一次），当轮验证不了。

### 2. 六拍对账

- `node scripts/trace.mjs --id <条目ID>`：再生条目 → 关联事件 → 守卫登记 → 守卫运行 → 拦截 → 回写，exit 0 = 全链走通；每拍带出处引用。
- `node scripts/trace.mjs --provenance`：看知识来源与学习路径（采集口 / 关联链 / 已知缺口）。
- 退出码口径：0 = 通过；1 = 触发止损冻结（处置程序见 `AGENTS.md` 指向的止损文档）；2 = 用法错误或事实损坏。
- 边界：规程型条目（只有规程出处、无机器判据）拍 2-6 **预期为红**，是设计行为不是故障——判红防止的是给这类条目伪造空壳守卫。

### 3. 守卫真的在拦

- `node scripts/run-guard.mjs --dry-run`：逐条报证据分级（strong / weak / debt / no-evidence）；**error_streak ≥ 3 的守卫被单列出** = 判据连续没在跑。
- 边界：守卫自身报错按设计放行（不阻塞提交，fail-open）；「放行但看不见」由守卫债可见性出口兜底——会话开头的守卫健康度小节 + 派发输出末尾的汇总行，零债时零噪音。

## 日常体检

- 诊断日志面：`node scripts/log-query.mjs --stats`（现在是不是在工作）→ `--errors --since <时间>`；一次调用的完整周期用 `--trace <id>`；跨调用串一条经验的完整周期用 `--cycle <条目或守卫键>`。
- 信号回传：`npx self-improving-like-systems collect-logs --project-dir . --apply` 把运行期事件 / 审计 / 守卫态采到用户目录 `collect/<项目>/`，供协议层维护方分析升级。**默认含正文**，`--no-content` 才只采计数与元数据；条目正文（项目的知识）任何模式都不外传。
- 生命周期抽查：`node scripts/verify.mjs --dry-run` 看退役建议（长期不响且证据齐全的守卫），确认后 `--retire` 落退役区；误退 `--restore` 字节级可逆。

## 全量判据

- 协议层自身：`node scripts/run-tests.mjs`（与执行目录无关）。
- 接入项目：`npm run test:self-improving`。
