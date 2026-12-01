/**
 * 自描述守卫 —— 协议仓根 `AGENTS.md` 与 `SKILL.md` 的关键事实、分发面体积阶梯、
 * scripts 索引完备性，不许被悄悄破坏。
 *
 * 存在理由（2026-10-21）：协议层独立成仓后，接盘的人（别人、或换了会话的我自己）
 * 打开的第一个文件是 `AGENTS.md`。它回答「这是什么、判据从哪跑、改动红线是什么、怎么发版」。
 * 只要这几条里少了任何一条，读者就会卡在一个**本该一分钟解决**的问题上
 * ——「判据怎么跑」「npm 包叫什么」「发版前要断言什么」。
 *
 * 而纯散文是守不住的：这两份都是会被顺手编辑的 markdown，
 * 哪天有人「精简一下」把判据入口命令删了，或者把包名换了个写法，
 * 没有任何东西会变红 —— 直到某天有人在一个陌生目录里发现自己不知道该怎么跑判据。
 * 所以这些事实必须是**机器判据**。
 *
 * 判据是**双向**的，缺一不可：
 *   · 正向：真实的文档必须同时含全部条目；
 *   · 反向：把任意一条**拿掉**或**换名**后，同一套检查必须判红 ——
 *     否则这条事实就是摆设（改到最后总能通过 = 恒绿 = 形同没加）。
 *
 * 假阴性纪律（2026-12-01 红队评审收紧，评审实测旧版两处漏报）：
 *   · 多点出现的事实只钉**正主所在处**（快速入口行 / 目录索引行 / §1 判据块）——
 *     「全文任意位置出现过就算数」的钉法对单点编辑 100% 漏报（删掉正主行、
 *     边角提及还在时旧版照样绿）；
 *   · 触发词只认 **frontmatter description 行** —— 宿主激活技能只看 description，
 *     正文词汇对激活零贡献，旧版「词在全文任意位置」的钉法对「重写 description」完全失明；
 *   · 负向断言（SKILL 不复活分发通道表）钉**形状**不只钉历史标题 ——
 *     换个标题贴全表即可绕过单标题符咒。
 *
 * 两组守卫对象（2026-12-01 起 SKILL.md 纳入 —— 此前它只被 no-local-path 扫本地路径，
 * 内容零守卫，于是「tests 十三个」这类事实漂移发生了很多轮无人拦截）：
 *   · AGENTS.md —— 维护者事实：怎么维护 / 怎么验 / 怎么发（FACTS）
 *   · SKILL.md  —— 宿主事实：判据入口 / 领域铁律所在 / 组件手册指针 / 触发词承重墙 / 一键接入（SKILL_FACTS）
 *   · 附加两组：分发面体积阶梯（写作纪律的机器化）+ SKILL 目录索引完备性（新脚本不进索引即红）
 *
 * 与 `tests/no-local-path.test.mjs` 的分工（两个判据刻意不合并）：
 *   · no-local-path —— 分发面不许泄露机器本地绝对路径（扫文档与脚本）
 *   · 本守卫       —— 分发面不许丢关键事实 / 超体积阶梯 / 索引漏脚本（扫两份根文档与 references/）
 * 合并的话，本守卫就得自己再实现一遍路径识别 —— 那等于造第二份判据，
 * 而「判据只此一份」正是本仓最硬的一条纪律。
 */
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const AGENTS = path.join(ROOT, 'AGENTS.md')
const SKILL = path.join(ROOT, 'SKILL.md')
const REFS = path.join(ROOT, 'references')

/**
 * 关键事实清单。每条给出「怎么认出它」与「怎么破坏它」。
 *
 * `scope`（可选）= 只在文本的某个区域内判（如 frontmatter description 行）；
 * `mutate` 必须是**真的**把那条事实从文本里去掉 / 改名（含 scope 区域内的正主），
 * 否则反向断言会因为「变异没生效」而假红 —— 那不是守卫在工作，是测试写错了。
 * 变异后的文本若与原文相同，测试会当场报「变异逻辑坏了」而不是给出误导性的通过。
 */
const FACTS = [
  {
    id: 'criteria-entry',
    label: '判据入口命令',
    // 认它：§1 判据块里的那条命令（正主锚定 —— AGENTS.md 其他位置还有提及其名，
    // 但正主只有 §1 这一处；钉任意位置会让「删正主留提及」的编辑漏报）
    re: /## 1\. 判据从哪跑[\s\S]{0,120}?node scripts\/run-tests\.mjs/,
    // 破坏：把它换成另一个不存在的脚本名（全局替换，正主必死）
    mutate: (s) => s.replace(/node scripts\/run-tests\.mjs/g, 'node scripts/run-all-checks.mjs'),
  },
  {
    id: 'github-repo',
    label: 'GitHub 仓库地址',
    re: /https:\/\/github\.com\/monsterbude123\/self-improving-like-systems/,
    // 破坏：换成另一个仓地址（协议内容还留着，但读者会被指到错的地方）
    mutate: (s) => s.replace(/https:\/\/github\.com\/monsterbude123\/self-improving-like-systems/g,
      'https://github.com/monsterbude123/some-other-repo'),
  },
  {
    id: 'npm-package',
    label: 'npm 包名',
    // 认它：包名与「npm」出现在同一行（否则 GitHub 地址里的同名串会误判为已写）
    re: /npm[^\n]*self-improving-like-systems/,
    // 破坏：包名换成别的（npm 上没有这个名字 ⇒ 按它装会失败）
    mutate: (s) => s.replace(/npm[^\n]*self-improving-like-systems/g, 'npm 包名：`si-protocol-x`'),
  },
  {
    id: 'zero-coupling',
    label: '零项目耦合禁令',
    re: /零项目耦合/,
    // 破坏：把禁令字样换掉（红线消失 ⇒ 后来者可能把项目名词写进协议）
    mutate: (s) => s.replace(/零项目耦合/g, '通用性要求'),
  },
  {
    id: 'onboard-one-command',
    label: '接入一个项目的标准动作 = 一条命令',
    re: /self-improving-like-systems\s+install\s+--project-dir/,
    // 破坏：把那条一键接入命令改掉 —— 于是后来的 agent 以为「接入 = 手工若干步」，
    // 就会去教人手工做（那份清单会随时间漂移，且没人再维护它）。
    // mutate 与 re 同宽（含裸形态）——变异比检测窄时，文件漂移会先报「变异逻辑坏了」误导排查。
    mutate: (s) => s.replace(/(?:npx )?self-improving-like-systems install --project-dir/g, '（删掉的一键接入命令）'),
  },
  {
    id: 'release-flow',
    label: '发版流程（含发布前的一致性断言）',
    // 认它：发布动作与「tag 与 version 必须一致」的断言**都在**（顺序无关 ——
    // 发版步骤的排列顺序是叙述细节，判据要钉住的是「两者都在」这件事）
    res: [/npm\s+publish/, /git\s+describe\s+--tags/],
    // 破坏：把断言那句改掉（失去「两条通道发的是同一份内容」的最后一道闸）
    mutate: (s) => s.replace(/npm\s+publish/g, 'npm 打包上传')
      .replace(/git\s+describe\s+--tags/g, 'git rev-parse HEAD'),
  },
]

/**
 * SKILL.md 的宿主事实（2026-12-01 骨架化后钉定）。
 * 钉的是**稳定形态**（快速入口 / Constraints 节 / 指针 / 触发词），不是易漂移的计数
 * —— 此前「tests 十三个」写成散文计数、实际涨到 28 无人拦截，教训就是别把会涨的数字钉进守卫。
 */
const SKILL_FACTS = [
  {
    id: 'skill-criteria-entry',
    label: 'SKILL.md 判据入口命令',
    // 正主锚定：「判据唯一入口」那一行（快速入口节首条；别处的提及不算数）
    re: /判据唯一入口[^\n]*node scripts\/run-tests\.mjs/,
    mutate: (s) => s.replace(/node scripts\/run-tests\.mjs/g, 'node scripts/run-all-checks.mjs'),
  },
  {
    id: 'skill-constraints-section',
    label: 'SKILL.md Constraints（领域铁律）节',
    // 认它：领域铁律的集中节存在（宿主激活技能时必须能一眼找到禁令）
    re: /##\s*Constraints（领域铁律）/,
    mutate: (s) => s.replace(/##\s*Constraints（领域铁律）/, '## 其他说明'),
  },
  {
    id: 'skill-no-o1-spawn',
    label: 'SKILL.md 禁 O(1) spawn 铁律',
    re: /禁 O\(1\) spawn/,
    mutate: (s) => s.replace(/禁 O\(1\) spawn/g, '少用子进程'),
  },
  {
    id: 'skill-components-pointer',
    label: 'SKILL.md → components.md 组件手册指针',
    // 正主锚定：目录索引里的组件手册行（Constraints 里、Checklist 里的提及不算数 ——
    // 出口断了 = 手册成了孤儿，钉任意位置会让「删索引行留提及」漏报）
    re: /`references\/components\.md` \| \*\*逐脚本组件手册\*\*/,
    mutate: (s) => s.replace(/references\/components\.md/g, 'references/manual.md'),
  },
  {
    id: 'skill-trigger-words',
    label: 'SKILL.md 触发词承重墙（description 抽样）',
    // 只认 **frontmatter description 行**：宿主激活技能匹配的就是这一行，
    // 正文词汇对激活零贡献 —— 2026-12-01 红队实测旧版「全文任意位置」钉法在
    // description 被整体重写时照样绿（承重墙真被拆了守卫还报平安）。
    scope: (s) => (s.match(/^description:[^\n]*/m) || [''])[0],
    res: [/经验系统/, /自进化/, /kill-switch/, /六拍/, /蒸馏提案/, /运维对账/],
    mutate: (s) => s.replace(/^description:[^\n]*/m, 'description: 通用技能包（触发词已清空）'),
  },
  {
    id: 'skill-install-command',
    label: 'SKILL.md 一键接入命令',
    re: /self-improving-like-systems\s+install\s+--project-dir/,
    mutate: (s) => s.replace(/(?:npx )?self-improving-like-systems install --project-dir/g, '（删掉的一键接入命令）'),
  },
]

/** 文本里缺了哪些关键事实（按传入的事实清单判；scope 事实只在其区域内判）。 */
function missingFacts(facts, content) {
  return facts.filter((f) => {
    const text = f.scope ? f.scope(content) : content
    if (f.res) return !f.res.every((re) => re.test(text))
    return !f.re.test(text)
  }).map((f) => `${f.id}（${f.label}）`)
}

describe('协议仓自描述：AGENTS.md 的关键事实不许消失', () => {
  it('AGENTS.md 存在', () => {
    assert.ok(existsSync(AGENTS), `协议仓根缺 AGENTS.md：${AGENTS}`)
  })

  it('关键事实齐全（判据入口 / GitHub 地址 / npm 包名 / 零耦合禁令 / 一键接入 / 发版流程）', () => {
    const content = readFileSync(AGENTS, 'utf8')
    const missing = missingFacts(FACTS, content)
    assert.equal(missing.length, 0,
      `AGENTS.md 缺这些关键事实：${missing.join('、')} —— 读者会在这些点上卡住`)
  })

  it('破坏测试自检：把任意一条事实换掉后必须判红（防守卫恒绿）', () => {
    const content = readFileSync(AGENTS, 'utf8')
    for (const f of FACTS) {
      const mutated = f.mutate(content)
      assert.notEqual(mutated, content,
        `事实「${f.label}」的破坏变异没生效 —— 变异逻辑本身坏了，这条断言会在给假红`)
      const missing = missingFacts(FACTS, mutated)
      assert.ok(missing.some((m) => m.startsWith(f.id)),
        `把「${f.label}」换掉后判据仍然通过 ⇒ 这条事实形同没钉住`)
    }
  })

  it('AGENTS.md 不写协议正文（只留指针行，避免造第二份事实源）', () => {
    const content = readFileSync(AGENTS, 'utf8')
    // 四实体契约的完整定义在 references/schema.md；AGENTS.md 若自己抄一份，
    // 两份必然漂移 —— 而漂移的那份没人知道该信谁。
    assert.ok(!/##\s*四实体契约(全文|：)/.test(content),
      'AGENTS.md 不得承载四实体契约正文（那属于 references/schema.md）')
    assert.ok(content.includes('references/schema.md'),
      'AGENTS.md 必须指向协议正文所在的 references/schema.md')
  })
})

describe('协议仓自描述：SKILL.md 的宿主事实不许消失', () => {
  it('SKILL.md 存在', () => {
    assert.ok(existsSync(SKILL), `协议仓根缺 SKILL.md：${SKILL}`)
  })

  it('宿主事实齐全（判据入口 / Constraints 节 / O(1) spawn 禁令 / 组件手册指针 / 触发词 / 一键接入）', () => {
    const content = readFileSync(SKILL, 'utf8')
    const missing = missingFacts(SKILL_FACTS, content)
    assert.equal(missing.length, 0,
      `SKILL.md 缺这些宿主事实：${missing.join('、')} —— 宿主激活技能时会在这些点上迷路`)
  })

  it('破坏测试自检：把任意一条宿主事实换掉后必须判红（防守卫恒绿）', () => {
    const content = readFileSync(SKILL, 'utf8')
    for (const f of SKILL_FACTS) {
      const mutated = f.mutate(content)
      assert.notEqual(mutated, content,
        `事实「${f.label}」的破坏变异没生效 —— 变异逻辑本身坏了，这条断言会在给假红`)
      const missing = missingFacts(SKILL_FACTS, mutated)
      assert.ok(missing.some((m) => m.startsWith(f.id)),
        `把「${f.label}」换掉后判据仍然通过 ⇒ 这条事实形同没钉住`)
    }
  })

  it('SKILL.md 不复活分发通道表（钉形状，不只钉历史标题）', () => {
    const content = readFileSync(SKILL, 'utf8')
    // 通道表全文的唯一权威在 AGENTS.md §4 —— SKILL 只留指针与一条命令形态。
    // 只钉历史标题是单标题符咒：换个标题把同一张表贴回来即可绕过
    //（2026-12-01 红队实测），故连表格形状一起判。
    assert.ok(!/##\s*两条分发通道（同一份内容）/.test(content) && !/\|\s*\*\*GitHub clone\*\*/.test(content),
      'SKILL.md 不得承载分发通道表全文（历史标题或表格形状都不行；权威在 AGENTS.md §4）')
    assert.ok(content.includes('AGENTS.md'),
      'SKILL.md 必须指向 AGENTS.md 的通道权威节')
  })

  it('SKILL.md 目录索引覆盖 scripts/ 全量（新脚本不进索引即红）', () => {
    const content = readFileSync(SKILL, 'utf8')
    const missing = []
    // scripts 三个层的 *.mjs 全部要在索引里出现（按文件名判 —— 索引行写的是含路径的全名）
    for (const dir of [path.join(ROOT, 'scripts'), path.join(ROOT, 'scripts', 'lib'),
      path.join(ROOT, 'scripts', 'project-side')]) {
      for (const name of readdirSync(dir)) {
        if (name.endsWith('.mjs') && !content.includes(name)) missing.push(`${path.basename(dir)}/${name}`)
      }
    }
    // 非 .mjs 的脚本也要在册
    if (!content.includes('next-id.sh')) missing.push('scripts/next-id.sh')
    assert.equal(missing.length, 0,
      `SKILL.md 目录索引漏了这些脚本：${missing.join('、')} —— 代码里存在而索引不知道，等于对宿主不存在`)
  })
})

describe('分发面体积阶梯（写作纪律的机器守卫）', () => {
  // 阶梯与但书的权威表述在 SKILL.md Quality Checklist；本组让它真的会变红。
  const SKILL_BODY_MAX = 150
  const REF_MAX = 300
  const SCHEMA_MAX = 450 // schema.md 契约权威的但书（超骨架化的豁免线）

  function bodyLines(file) {
    const c = readFileSync(file, 'utf8')
    const fm = c.match(/^---\n[\s\S]*?\n---\n/)
    return (fm ? c.slice(fm[0].length) : c).split('\n').filter((l) => l.trim().length > 0).length
  }

  it('SKILL.md 正文 ≤150 行', () => {
    const n = bodyLines(SKILL)
    assert.ok(n <= SKILL_BODY_MAX,
      `SKILL.md 正文 ${n} 行 > ${SKILL_BODY_MAX}：回炉骨架化（细节下沉 references/ + 原位一行指针），别在超长正文上打补丁`)
  })

  it('references/*.md ≤300 行（schema.md 但书 ≤450）', () => {
    const over = []
    for (const name of readdirSync(REFS)) {
      if (!name.endsWith('.md')) continue
      const max = name === 'schema.md' ? SCHEMA_MAX : REF_MAX
      const n = readFileSync(path.join(REFS, name), 'utf8').split('\n').filter((l) => l.trim().length > 0).length
      if (n > max) over.push(`${name}=${n} 行 > ${max}`)
    }
    assert.equal(over.length, 0,
      `references 体积超阶梯：${over.join('；')} —— 骨架化（细节下沉 + 指针），规则一条不丢`)
  })
})
