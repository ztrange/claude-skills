# skills

Git-versioned [Claude Code](https://code.claude.com/docs/en/skills) configuration: the skills I
use, plus my global user prompt. Everything here is loaded by symlinking it into `~/.claude/`, so
edits are live — there is no build or install step for day-to-day use.

- Each top-level folder is one skill (`<skill>/SKILL.md` + optional `scripts/`, `references/`).
- `user-prompt/` is the exception: it holds the global user prompt, not a skill.

## Skills

- **[`delegate`](delegate/SKILL.md)** — solve tasks in subagents to keep the main context clean.
  When to delegate vs. do it inline, the five-part subagent prompt with an explicit return
  contract, parallel fan-out and worktree isolation, and how the orchestrator verifies and relays
  results without re-reading everything.

- **[`tldr`](tldr/SKILL.md)** — the wall of text minus the wall: bottom line, the few facts that
  change what you do next, the caveat buried in paragraph six, the pending decision. Compresses
  text that already exists and adds nothing to it — it never goes and observes the tree.

- **[`duck`](duck/SKILL.md)** — the rubber duck, inverted: I'm the duck, so explain it to me —
  but only the issue, not the project, in plain words with a concrete example and exact names. It
  goes a layer at a time: the first duck is a ~5-line summary with the ask; each repeat on the same
  issue goes one level deeper — the mechanism, what was ruled out and the options with their cost,
  then the evidence (`file:line`, commands, logs). The sections follow what I pointed at: a whole
  decision, a single option, or a finding I couldn't parse.
- **[`weigh`](weigh/SKILL.md)** — both sides of a decision or idea before anyone commits: the
  strongest honest case for, the strongest case against (always including "do nothing" and the
  cheaper version), the one or two questions it really hinges on, and a lean with what would flip
  it. Duck's plain style and depth ladder: short first, deeper each time I ask again; a point I
  don't follow gets ducked. Argues the decision itself — `grilling` interviews me instead.
- **[`afk`](afk/SKILL.md)** — keep going; stop only when nothing is left. No mid-run check-ins,
  "should I continue?" or progress summaries; a question or a stubborn failure parks that piece
  (question recorded in the PR body) and the run moves to the next one. Meant to be said to a veri
  run or a `vish` session as much as to a plain one. Changes when the run stops, nothing else: it
  grants no permission, merging included.

- **[`coach-asertividad`](coach-asertividad/SKILL.md)** — assertiveness coaching in Spanish,
  built on Manuel J. Smith's *Cuando digo no, me siento culpable*: role-played scenes for broken
  record, fogging, negative assertion, negative inquiry, workable compromise and self-disclosure,
  with short out-of-character feedback. Reads a claude.ai progress doc before starting and appends
  a log row at the end: a 1–5 score per technique, plus a rough turn-gap time (message timestamps,
  so it includes speaking time — useful only as a trend), pauses asked for and false starts.
  **On demand** — reach it with `/dev-tools asertividad`; `/sync-config` leaves it unlinked.

- **[`house-style`](house-style/SKILL.md)** — my engineering conventions for a project that doesn't
  know them yet: AWS + serverless + CDK + TypeScript where the choice is open, invariants made
  structural rather than documented, one schema as the contract, test-first with the red verified
  to fail for the right reason, and docs that point at their authority instead of asserting a
  number. Ends by writing them into that repo's own `CLAUDE.md`, so it fires once per project
  rather than once per session. Existing code wins on style; these steer what's newly designed.
  **On demand** — reach it with `/dev-tools house-style`, not a trigger phrase.

- **[`low-fuel`](low-fuel/SKILL.md)** — the budget is nearly gone and the work isn't finished:
  throttle spending and get what's in flight somewhere durable. Commit, push, draft PR, *then*
  prose — the chat summary costs the most and survives the least, which is the inversion agents
  running dry usually get backwards. Cuts breadth, not the check that stops broken work landing,
  and never lets a low budget excuse skipping a confirmation gate.

- **[`wrap-up`](wrap-up/SKILL.md)** — close out finished work: land the change, clean scratch
  files, remove the git worktree, archive the session. Fails closed on anything unmerged,
  unpushed, or uncommitted.

- **[`handoff`](handoff/SKILL.md)** — a prompt that resumes the work in a fresh context: objective,
  observed state, the next concrete action, the dead ends worth not repeating, and the working mode —
  veri for development if the project already uses it, `/delegate` for everything else, to keep the
  next context small. It lands as a markdown file and hands back one line pointing at it, so resuming
  is a paste of the path rather than of the prompt. Two kinds, picked by argument: `/handoff reset`
  for this same session after a `/clear`, which records the session's name and id so the resuming
  agent can check the paste landed where it was meant to, and `/handoff delegate` for a different
  session or machine, which deliberately carries no such check — an identity gate there would refuse
  the only session that was supposed to run it. The kind is in the filename too, since the path is
  all I see before pasting.
- **[`merge`](merge/SKILL.md)** — land a PR on a `main` that may have moved: detect it locally
  rather than trusting `mergeStateStatus`, rebase, force-push under a *pinned* lease (the bare one
  silently clobbers after any fetch), read the CI result instead of the tick — *and* instead of the
  missing tick, since an empty rollup and an empty `conclusion` are both what a not-yet-started
  check looks like — then ready a draft, merge, and clean up branch, primary clone and worktree,
  each only behind an explicit `state == MERGED` check, since deleting a PR's head branch closes it.

- **[`canva-deck`](canva-deck/SKILL.md)** — a brief becomes a flashy-but-tasteful Canva deck in
  three gated stages, each ending in a stop for edits: the full text of every slide; prototypes
  built as a native-shape `.pptx` (so text stays editable in Canva) and screenshotted from an HTML
  preview; then a *brand-new* Canva design, imported and given one page animation per slide in
  Claude in Chrome. Animations live in the slides' speaker notes until stage 3, because Canva drops
  PowerPoint animations on import. [`scripts/deck_kit.py`](canva-deck/scripts/deck_kit.py) takes
  the brand (font, colours, SVG/PNG logo) as a JSON file;
  [`references/example_build.py`](canva-deck/references/example_build.py) shows five layout
  patterns to copy per run. Keynote is out: its AppleScript export hangs.

- **[`setup-git-guardrail`](setup-git-guardrail/SKILL.md)** — **on demand**, reached with
  `/dev-tools guardrails`. Make the rules enforceable instead of
  remembered: a `reference-transaction` hook that refuses commits on `main` even under
  `--no-verify` (the only hook that flag can't skip), scoped so `git pull` still works, plus
  optional GitHub branch protection for the layer that can't be bypassed locally. The one thing no
  git hook can refuse is a branch *switch*, so
  [`scripts/session-drift-check.sh`](setup-git-guardrail/scripts/session-drift-check.sh) runs as a
  Claude Code `SessionStart` hook and reports a primary clone left on the wrong branch — into the
  agent's context, in the session that would otherwise trip over it. Its
  [`scripts/test-guardrail.sh`](setup-git-guardrail/scripts/test-guardrail.sh) builds a throwaway
  repo, installs the hook bodies extracted from `SKILL.md`, and asserts all 50 behaviours —
  including what each refusal *says*, since the message is the whole interface — run it before
  changing the skill.

- **[`sync-config`](sync-config/SKILL.md)** — bring the installed config up to date: pull the repos
  behind the symlinks in `~/.claude/`, report what changed (trigger descriptions, global prompt
  rules, new skills), then reconcile the links — add the missing ones, repoint the ones whose repo
  moved, remove only what has no replacement anywhere, always pointing at the main clone. Ends
  every run with the roster of what is actually installed, including runs where nothing changed —
  a delta is unreadable without the set it applies to, and anomalies (dangling links, links into a
  worktree) are flagged in the row rather than a footnote. `scripts/deps.py` adds what the links
  don't show: each skill's dependencies on other skills (flagged when not linked — reported, never
  auto-linked) and repos it reads by path (`audit` → `fc/my-skills`), which are pulled too.

- **[`housekeeping`](housekeeping/SKILL.md)** — clean the repo of what nobody is using: local
  branches whose PR landed, worktrees whose work is provably on `main`, remote-tracking refs for
  branches gone from origin, dead worktree registrations. Every deletion cites an observed fact —
  PR state and head sha, ancestry of `origin/main`, a clean tree, no process with its cwd inside —
  never age or a name that looks temporary, and never `git branch --merged`, which lies under
  squash merges. Remote branches and stray files wait for an explicit yes; stashes and anything
  with an open PR are never touched. `wrap-up` closes out *this* session's work; this one sweeps
  everything the previous sessions left behind.

- **[`audit`](audit/SKILL.md)** — a read-only, graded audit of a whole repository, landed as
  `docs/codebase-audit-<YYYY-MM-DD>.md` in a PR. Six steps: pin the commit, split the repo into
  areas from its layout and manifests, build an import graph, fan out one review per area plus one
  for tests, get a blind second audit whose every finding is re-read in the code, then merge and
  re-grade into High/Medium/Low. The judgement is Fran's `manage-complexity`, `refactor` and
  `test-quality`, read by path from `fc/my-skills` and never copied — the skill stops and names the
  path if that clone is missing, rather than pass off built-in guidance as his.

- **[`machine-health`](machine-health/SKILL.md)** — **on demand**, reached with
  `/dev-tools machine-health`, since the scheduled agent below does its routine work unattended
  and the check is only needed when that agent notifies. The same idea as `housekeeping`, for the
  machine instead of the repo: load against cores, memory and swap, and CPU summed per owning
  Claude session (with its cwd) rather than per process — fifteen pytest workers at 90% each are
  one session's test run, not fifteen problems. Flags leaked Claude Bash shells (PPID 1, still
  looping from `.claude/shell-snapshots/`), orphans that aren't launchd jobs, zombies, idle
  week-old sessions, and runaway `fseventsd` (by CPU, and by memory footprint for the leak that
  shows only as swap filling up)/Spotlight — with the `sudo killall` /
  `killall -9 fseventsd` recovery the user runs, since it needs root. Read-only until a yes names
  the pid. [`scripts/snapshot.py`](machine-health/scripts/snapshot.py) does the measuring;
  `--fix` kills leaked Claude shells, the one fix safe to run unattended. macOS only.

- **[`machine-health-schedule`](machine-health-schedule/SKILL.md)** — **on demand**, reached with
  `/dev-tools machine-health-schedule`: install or uninstall the unattended side, both $0 (no model runs).
  A user LaunchAgent runs `snapshot.py --fix` every 30 min, notifying only on what it can't fix;
  a root LaunchDaemon restarts `fseventsd` after two consecutive samples at ≥ 80% CPU, or one
  reading of a ≥ 4 GB footprint (TERM, then
  `-9`), with a 15-minute cooldown so a persistent storm logs instead of looping. The daemon is
  installed as a root-owned *copy* in `/usr/local/libexec/` — launchd running a root job from a
  user-writable repo file would hand root to any user process. The agent runs a copy too, in
  `~/Library/Application Support/`, because macOS privacy protection blocks launchd jobs from
  `~/Documents` (exit 126). So editing any of the three scripts takes a re-install to go live.

- **[`kitty-setup`](kitty-setup/SKILL.md)** — **on demand**, `/dev-tools kitty`: install kitty on
  a Mac exactly as configured here. Homebrew casks for kitty and JetBrainsMono Nerd Font, then
  [`files/kitty.conf`](kitty-setup/files/kitty.conf) — the ~25 lines we changed out of kitty's
  3,650-line commented template, each with why — plus the Dracula theme and the zsh `claude()`
  wrapper that sets kitty's `in_claude` user var, without which the Claude-only `cmd+v` image
  paste and `cmd+backspace` clear-input maps never fire. Copies, not symlinks (kitty's theme
  kitten rewrites `kitty.conf` in place); replaced files are kept as `.bak-<timestamp>`. Also
  `files/pr-diff.sh`: `ctrl+shift+p` `d` picks any `#N` or GitHub PR URL on screen — a Claude
  reply included — and opens that PR in `kitten diff`.

- **[`claude-cli-setup`](claude-cli-setup/SKILL.md)** — **on demand**, `/dev-tools claude-cli`:
  make Claude Code run as it does here — the `copy-code` mod (a Copy button per code block), the
  `table-copy` mod (a Copy button under each markdown table, copying it as TSV so it pastes as
  cells in Excel / Google Sheets), the status line, a hook naming the session after its auto-generated title until `/rename`, the `custom:mine` theme, `cmd+z` undo, and the `settings.json` keys that wire them,
  deep-merged so other keys survive. Carries `skipDangerousModePermissionPrompt: true`, which the
  skill says out loud before running; leaves `autoMode` behind as project-specific.

- **[`dev-tools`](dev-tools/SKILL.md)** — the dispatcher for the once-only jobs, by argument:
  `/dev-tools guardrails`, `/dev-tools house-style`, `/dev-tools aws-sso`, `/dev-tools machine-health`,
  `/dev-tools machine-health-schedule`, `/dev-tools kitty`, `/dev-tools claude-cli`,
  `/dev-tools asertividad`. A skill body is already
  lazy — it isn't in the prompt until it's called — but its `description` is resident in every
  session of every project, and a description is mostly trigger phrases. These three carried 362
  words of trigger surface between them for 2 invocations total, so they moved behind a 24-word
  slash-only description. `dev-tools/` holds a symlink to each real directory, so a `references/…`
  path inside one still resolves and nothing had to be rewritten — and `dev-tools/references/`
  symlinks the four reference files too, so the same path resolved against the dispatcher by
  mistake reads the right file instead of erroring. No argument prints the table.

- **[`aws-sso-sessions`](aws-sso-sessions/SKILL.md)** — **on demand, not installed by default.**
  Migrates `~/.aws/config` off the legacy per-profile SSO form onto `sso-session` blocks, which is
  what buys several SSO logins at once and refresh tokens that outlive the first hour; then
  explains where session duration actually lives (console only — no API returns it) and which of
  the three settings in that panel is the one that matters. Backs up before writing, verifies the
  rewrite without opening a browser, and never runs `aws sso login` itself. The job happens once
  per machine, so it carries an `.on-demand` marker: `/sync-config` deliberately leaves it
  unlinked. Reach it with `/dev-tools aws-sso` — that replaces the older dance of linking it for
  the migration and removing it afterwards, so there is nothing to install by hand and nothing to
  remember to undo.

- **`ja-changelog`** — **moved** into its product repo `erliamx/ja-changelog` (under `skill/`), so it
  sits with the app it feeds (DynamoDB + API + site). Since 2026-08-13 it also *installs* with that
  repo — a tracked `.claude/skills/ja-changelog -> ../../skill` symlink — so it is no longer linked
  into `~/.claude/skills/` at all. A frozen snapshot is kept in [`deprecated/`](deprecated/) for
  history; don't edit that copy.

- **`sitrep`** — folded into [`wrap-up`](wrap-up/SKILL.md) (2026-10-18), which now observes the tree
  itself and closes with a very succinct report. The global prompt no longer mandates a report
  format at all; a project that wants one defines its own sections. Frozen snapshot in
  [`deprecated/`](deprecated/).

## User prompt

[`user-prompt/CLAUDE.md`](user-prompt/CLAUDE.md) is my global user prompt — the standing
instructions Claude Code loads for *every* project on this machine (how to write, which repo work
may touch, what it may spend, git and PR rules, verification standards, what to do when I push
back). It is tracked here so changes to it
are reviewable and revertable like any other code.

Install it the same way as a skill, by symlink:

```bash
mv ~/.claude/CLAUDE.md ~/.claude/CLAUDE.md.bak   # first time only, if a real file is there
ln -s "$PWD/user-prompt/CLAUDE.md" ~/.claude/CLAUDE.md
```

Once symlinked, editing `user-prompt/CLAUDE.md` changes the live prompt immediately — a new
session picks it up, no restart needed. Scope check before adding a rule: this file applies
everywhere, so anything that is only true for one repo belongs in that repo's own `CLAUDE.md`.

## Use in Claude Code (live, no rebuild)

Each skill is loaded by symlinking it into `~/.claude/skills/`. The directory name becomes the
slash command:

```bash
mkdir -p ~/.claude/skills
ln -s "$PWD/<skill>" ~/.claude/skills/<skill>
```

A skill can live in any repo; the link just has to point at its `SKILL.md` directory. Edits to the
target are picked up live within a session. Creating `~/.claude/skills/` for the first time
requires restarting Claude Code once so the new directory gets watched.

**A skill that only makes sense inside one project belongs to that project, not to
`~/.claude/skills/`.** Commit the symlink in the project instead — `erliamx/ja-changelog` carries
`.claude/skills/ja-changelog -> ../../skill` in git — and it arrives with the clone, versions with
the code it drives, and needs nothing installed per machine. User-level linking is for the skills
that are useful everywhere, which is what this repo holds.

Link to the **main clone**, not a worktree: the worktree goes away when its branch lands, and the
link dies with it. After that, `/sync-config` keeps the install current — it pulls the repos behind
the links, says what changed, and adds, repoints or prunes links to match.

## Build a bundle for Cowork

Cowork installs a packaged `.skill` file (it can't follow the symlink). Rebuild after changes:

```bash
python3 package_skill.py <skill-dir> .      # writes <skill>.skill (gitignored)
```

Then import the `.skill` in Cowork.
