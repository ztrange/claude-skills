import type { Register } from 'claude-code'

const SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/

function cells(line: string): string[] {
  let s = line.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1)
  return s
    .split(/(?<!\\)\|/)
    .map(c =>
      c
        .trim()
        .replace(/\\\|/g, '|')
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/`([^`]*)`/g, '$1')
        .replace(/\t/g, ' '),
    )
}

/** Every markdown table in `text`: its TSV and the line just past it. Fenced code is skipped. */
export function findTables(text: string): { tsv: string; end: number }[] {
  const lines = text.split('\n')
  const out: { tsv: string; end: number }[] = []
  const at = (k: number): string => lines[k] ?? ''
  let inFence = false
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(```|~~~)/.test(at(i))) inFence = !inFence
    if (inFence) continue
    if (at(i).includes('|') && i + 1 < lines.length && SEP.test(at(i + 1))) {
      const rows = [cells(at(i))]
      let j = i + 2
      while (j < lines.length && at(j).includes('|') && at(j).trim() !== '') {
        rows.push(cells(at(j)))
        j++
      }
      out.push({ tsv: rows.map(r => r.join('\t')).join('\n') + '\n', end: j })
      i = j - 1
    }
  }
  return out
}

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const tables = findTables(e.props.text)
    if (tables.length === 0) return next(e)

    // Split the reply after each table so its button sits right under it. The
    // first piece goes through next() to keep the reply's bullet and styling;
    // the rest draw with Markdown, the same renderer replies use.
    const lines = e.props.text.split('\n')
    const cuts = [0, ...tables.map(t => t.end), lines.length]
    const pieces = cuts.slice(0, -1).map((c, k) => lines.slice(c, cuts[k + 1]).join('\n'))

    const { Box, Button, Markdown, Text } = $.ui.resolve(e)
    const head = await next({ ...e, props: { ...e.props, text: pieces[0] ?? '' } })
    const button = (tsv: string, n: number) => (
      <Box paddingLeft={2}>
        <Button
          key={`copy-table-${n}`}
          plain
          onPress={async press => {
            const r = await $.ui.copy({ text: tsv, surface: press.surface })
            $.ui.toast(r.isCopied ? 'Table copied as TSV' : `Copy failed: ${r.reason}`)
          }}
        >
          <Text backgroundColor="#444444" color="#e0e0e0">
            {tables.length === 1 ? ' ⧉ Copy table ' : ` ⧉ Copy table ${n + 1} `}
          </Text>
        </Button>
      </Box>
    )

    return (
      <Box flexDirection="column">
        {head}
        {tables.map((t, n) => {
          const rest = (pieces[n + 1] ?? '').trim()
          return (
            <Box key={`seg-${n}`} flexDirection="column">
              {button(t.tsv, n)}
              {rest ? (
                <Box paddingLeft={2}>
                  <Markdown text={rest} />
                </Box>
              ) : null}
            </Box>
          )
        })}
      </Box>
    )
  })
}
