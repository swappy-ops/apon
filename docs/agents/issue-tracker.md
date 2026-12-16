# Issue tracker: GitHub

Issues and specs for this repo live in GitHub Issues at `swappy-ops/apon`. Use the `gh` CLI for tracker operations.

## Conventions

- Create an issue with `gh issue create --repo swappy-ops/apon --title "..." --body "..."`; use a body file for multi-line content.
- Read an issue with `gh issue view <number> --repo swappy-ops/apon`.
- List issues with `gh issue list --repo swappy-ops/apon`.
- Apply or remove labels with `gh issue edit <number> --repo swappy-ops/apon --add-label "..."` or `--remove-label "..."`.
- Use GitHub's native issue dependencies for blockers where available; otherwise include a `Blocked by: #...` line in the issue body.
- Infer the repo from `git remote -v` when convenient, but verify the target is `swappy-ops/apon` before creating an issue.
- File work only in this project, never in `mattpocock/skills`.

## Pull requests as a triage surface

**PRs as a request surface: no.**

When a skill says to publish a spec to the issue tracker, create a GitHub issue.
