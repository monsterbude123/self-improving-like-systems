/**
 * docs.test.mjs —— 人类文档面（docs/）的机器自检。
 *
 * 存在理由：human-docs 的纪律是「禁词靠扫描不靠自觉」；docs/ 是写给不了解开发过程的人的
 * 理解与审计面，空壳化 / 断链 / 缺一句话定位都会让读者在第一屏迷路，而这些退化没有任何
 * 其他守卫盯着 —— 本判据补上这一面。
 *
 * 检查五件事：必备篇章齐且非空 / 每篇首屏有一句话定位 / 每篇关键词覆盖（防空壳全绿）/
 * 文档间导航链接可达 / 链接目标不被 .gitignore 吞掉（本机可达、克隆必断的引用按死链处置）。
 * 退出码由 node:test 承载：全过 exit 0，任一失败非零。
 */
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const DOCS = path.join(ROOT, 'docs')

/** 每篇的必备内容关键词（防空壳：文档名存在 ≠ 内容还在）。原理/数据/生命周期页另钉图形纪律（mermaid）。 */
const PAGES = {
  'README.md': ['how-it-works.md', 'using.md', 'auditing.md', '阅读路径'],
  'how-it-works.md': ['四实体', '守卫', '退役', '一句话结论', '```mermaid'],
  'using.md': ['capture.mjs', 'approve.mjs', 'collect-logs', '--apply', '配置速查'],
  'data-and-flow.md': ['entries/', 'events/', 'gitignore', 'guard-state', '```mermaid'],
  'lifecycle.md': ['影子', '退役', '恢复', '六拍', '```mermaid'],
  'entities.md': ['Entry', 'Event', 'Guard', 'Promotion', '指纹', 'guard_ref'],
  'auditing.md': ['--doctor', 'trace.mjs', 'run-guard.mjs', '探针'],
  'governance-2026-12-01.md': ['裁决表', '未决项'],
}

describe('人类文档面（docs/）机器自检', () => {
  it('docs/ 存在且必备篇章齐且非空', () => {
    assert.ok(existsSync(DOCS), `缺 docs/ 目录：${DOCS}`)
    for (const name of Object.keys(PAGES)) {
      const p = path.join(DOCS, name)
      assert.ok(existsSync(p), `docs 缺篇章：${name}`)
      const lines = readFileSync(p, 'utf8').split('\n').filter((l) => l.trim().length > 0)
      assert.ok(lines.length >= 8, `docs/${name} 只有 ${lines.length} 个非空行 —— 空壳文档让导航全绿是假象`)
    }
  })

  it('每篇首屏有一句话定位（渐进披露第一层不许缺失）', () => {
    for (const name of Object.keys(PAGES)) {
      const head = readFileSync(path.join(DOCS, name), 'utf8').slice(0, 600)
      assert.ok(head.includes('> '),
        `docs/${name} 首屏没有一句话定位（引用块）—— 读者第一屏抓不到结论`)
    }
  })

  it('每篇关键词覆盖（内容退化为空壳时必须变红）', () => {
    for (const [name, keywords] of Object.entries(PAGES)) {
      const content = readFileSync(path.join(DOCS, name), 'utf8')
      const missing = keywords.filter((k) => !content.includes(k))
      assert.equal(missing.length, 0,
        `docs/${name} 缺必备内容关键词：${missing.join('、')} —— 篇章在、内容没了`)
    }
  })

  it('文档间导航链接可达（markdown 相对链接不许断、不许逃出 docs/）', () => {
    for (const name of Object.keys(PAGES)) {
      const content = readFileSync(path.join(DOCS, name), 'utf8')
      for (const m of content.matchAll(/\]\(([^)#\s]+\.md)\)/g)) {
        assert.ok(!m[1].includes('/') || !m[1].includes('..'),
          `docs/${name} 链接形态越界：${m[1]}（本目录导航只许指 docs/ 内相对路径）`)
        const target = path.join(DOCS, m[1])
        assert.ok(existsSync(target), `docs/${name} 链接断链：${m[1]}`)
      }
    }
  })

  it('链接目标不被 .gitignore 吞掉（本机可达、克隆必断 = 死链）', () => {
    const ignores = readFileSync(path.join(ROOT, '.gitignore'), 'utf8').split('\n')
      .map((l) => l.trim()).filter((l) => l.length > 0 && !l.startsWith('#') && !l.startsWith('!'))
    const hits = []
    for (const name of Object.keys(PAGES)) {
      const rel = `docs/${name}`
      for (const line of ignores) {
        const bare = line.replace(/\/$/, '')
        const swallowed = line === rel || bare === rel || line === name || bare === name ||
          (line.startsWith('*.') && name.endsWith(line.slice(1))) ||
          bare === 'docs' || line === 'docs/'
        if (swallowed) hits.push(`${rel} 被 .gitignore 的 «${line}» 覆盖`)
      }
    }
    assert.equal(hits.length, 0, `文档被 .gitignore 断链：${hits.join('；')}`)
  })
})
