# Delegation and token budget

Rules for running work in this repo without burning tokens. They apply to the main session and to every subagent.

## Default: one session

Do the work in the session you are in. One session keeps files, tool output and decisions in a single warm context. Every new child session re-pays the system prompt, the tool schemas and every file it reads.

Spawn a subagent only when **all three** hold:

1. It touches a directory no other workstream touches.
2. Its brief fits in one paragraph and needs no repo reading beyond the files named in it.
3. Its result is a short report, not a diff the parent has to re-verify line by line.

Otherwise do it yourself.

## Decision table

| Situation | Do this |
| --- | --- |
| One app, one directory, iterative fixes | One session, no subagents |
| Two deliverables in disjoint folders (`src/` and `shopify/`) | Two subagents, one each, launched together |
| Log-heavy audit (Playwright sweeps, Lighthouse, large scrapes) | One subagent; it reports the findings table only |
| Follow-up polish on a subagent's work | Parent session |
| Verifying work that already passed | One pass in the parent session |

## Subagent briefs

Never write "read AGENTS.md, README.md, src/README.md, src/data/README.md, src/styles.css, src/pages/\*.tsx" in a brief. That is the largest single source of duplicate tokens: every child re-reads and re-tokenizes the same files.

The parent reads once and passes:

- the exact files to edit, with line ranges
- the facts the child needs, quoted inline (tokens, data shape, constraints)
- one acceptance check and its expected output
- the report format and a line limit

Template:

```
Working in <abs path>. Edit only <files>.
Facts: <3-8 lines quoted from the parent's reading>.
Do: <numbered steps>.
Check: <one command> must print <expected>.
Report: <n> lines — files changed, check output, blockers.
Do not read other files. Run the full suite once.
```

## Verification budget

- Run `npm test`, `npm run typecheck`, `npm run build` once, at the end.
- One verification pass. If it finds a regression, fix it and re-run only the check that covers it.
- Do not run a second "final verification" over work that already passed.
- Take the screenshots the task asks for, once. Do not re-take for a cosmetic diff.

## Context budget

- The context window is a ceiling, not a target.
- Grep and line ranges over whole-file reads.
- Quote the decisive line of command output, not the log.
- If discovery passes ~15 tool calls, stop and write a short plan.

## What went wrong on 2026-12-16

The catalogue + Shopify + audit run spawned four children, each told to read the same six documents, then ran audit → fix → verification → polish as four separate passes:

- 4 cold starts, each paying the full prompt and tool schemas
- 4 × the same six files read and re-tokenized
- 4 sequential passes over the same code

The same work fits in one session plus at most two children (one per disjoint folder), with a single check at the end.
