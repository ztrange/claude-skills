import type { Register } from 'claude-code'

const MAX = 8
// Absolute (/a/b) or home (~/a) paths anywhere; not the //host part of a URL.
const ABS = /(?<![\w:/.~-])(?:~|)\/[^\s`'"()<>[\]{}|,;*]+/g
// Relative paths (a/b.ext) only inside `code` spans, where Claude cites files.
const SPAN = /`([^`\n]+)`/g
const REL = /^[\w.@-]+(?:\/[\w.@-]+)+$/

/** Path-like strings in `text`, in order, deduped, `file:line[:col]` and trailing punctuation dropped. */
export function candidates(text: string): string[] {
  const raw: string[] = []
  for (const m of text.matchAll(ABS)) raw.push(m[0])
  for (const m of text.matchAll(SPAN)) {
    const s = (m[1] ?? '').trim()
    if (REL.test(s.replace(/:\d+(?::\d+)?$/, ''))) raw.push(s)
  }
  const out: string[] = []
  for (const r of raw) {
    const p = r.replace(/:\d+(?::\d+)?$/, '').replace(/[.:)]+$/, '')
    if (p.length > 1 && p !== '~/' && !out.includes(p)) out.push(p)
  }
  return out
}

const known = new Map<string, boolean>()

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const found = candidates(e.props.text)
    if (found.length === 0) return next(e)
    const home = (await $.env.get('HOME')) ?? ''
    const paths: string[] = []
    for (const p of found) {
      const full = p.startsWith('~/') ? home + p.slice(1) : p
      let ok = known.get(full)
      if (ok === undefined) {
        ok = await $.fs.exists(full).catch(() => false)
        known.set(full, ok)
      }
      if (ok && !paths.includes(full)) paths.push(full)
      if (paths.length >= MAX) break
    }
    if (paths.length === 0) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const body = await next(e)
    return (
      <Box flexDirection="column">
        {body}
        <Box paddingLeft={2} flexWrap="wrap" columnGap={1}>
          {paths.map((full, n) => (
            <Button key={`reveal-${n}`} plain onPress={async () => {
              const r = await $.process.run(['open', '-R', full])
              $.ui.toast(r.exitCode === 0 ? `Revealed ${full}` : `Finder: ${r.stderr.trim() || 'failed'}`)
            }}>
              <Text backgroundColor="#444444" color="#e0e0e0">{` ⌕ ${full.split('/').filter(Boolean).pop() ?? full} `}</Text>
            </Button>
          ))}
        </Box>
      </Box>
    )
  })
}
