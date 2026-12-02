import { expect, test } from 'claude-code/testing'
import { candidates } from './register'

test('finds absolute, home and backticked relative paths; drops line numbers and URLs', () => {
  const text = 'See `/tmp/a.txt:12`, ~/x/y.md. and `src/b.ts:3:4` or https://github.com/o/r/pull/1 and `not a path`.'
  expect(candidates(text)).toEqual(['/tmp/a.txt', '~/x/y.md', 'src/b.ts'])
})

test('a reply naming an existing file gets a reveal button; a missing one does not', async ($, on) => {
  const ran: string[][] = []
  on('env.get', () => ({ value: '/Users/me' }))
  on('fs.exists', (_, e) => ({ value: e.path === '/Users/me/notes/a.md' }))
  on('process.run', (_, e) => {
    ran.push([...e.argv])
    return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  const ui = await $.ui.mount({
    plugin: 'reveal-path', surface: 'terminal', component: 'AssistantMessage',
    props: { text: 'Wrote `~/notes/a.md:4` and /no/such/file.txt', isFirstOfReply: true },
  })
  const buttons = await ui.findAll({ type: 'Button' })
  expect(buttons.length).toBe(1)
  await ui.press({ key: String(buttons[0]?.props.key) })
  expect(ran).toEqual([['open', '-R', '/Users/me/notes/a.md']])
  await ui.unmount()
})
