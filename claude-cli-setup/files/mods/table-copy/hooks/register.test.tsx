import { expect, test } from 'claude-code/testing'

const reply = [
  'Intro', '',
  '| Runner | Cost |', '|:--|--:|', '| **ubuntu** | `1x` |', '| macos | 10x |', '',
  'Middle', '',
  '```', '| not | a table |', '|---|---|', '```', '',
  '| a | b |', '|---|---|', '| 1 | 2 |', '',
  'Outro',
].join('\n')

test('each table gets its own button, copying it as TSV; fenced tables are skipped', async ($, on) => {
  const copied: string[] = []
  on('ui.copy', (_, e) => { copied.push(e.text); return { value: { isCopied: true } } })

  const ui = await $.ui.mount({
    plugin: 'table-copy', surface: 'terminal', component: 'AssistantMessage',
    props: { text: reply, isFirstOfReply: true },
  })
  const buttons = await ui.findAll({ type: 'Button' })
  expect(buttons.length).toBe(2)
  for (const b of buttons) await ui.press({ key: String(b.props.key) })
  expect(copied).toEqual(['Runner\tCost\nubuntu\t1x\nmacos\t10x\n', 'a\tb\n1\t2\n'])
  await ui.unmount()
})

test('a reply with no table gets no button', async $ => {
  const ui = await $.ui.mount({
    plugin: 'table-copy', surface: 'terminal', component: 'AssistantMessage',
    props: { text: 'just prose', isFirstOfReply: true },
  })
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await ui.unmount()
})
