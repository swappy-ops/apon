# Apon prototype automation workflow

## 2026-12-04 — Static pipeline selected

The user chose a static content pipeline rather than an admin workspace or backend. Approved product records are the source for catalog cards, story/source reveals, image paths, demo totals, and the curated WhatsApp message. Generated images are created offline and reviewed before inclusion. Payment status is simulated locally; no real charge or customer order is allowed.

The personal WhatsApp test recipient stays in private local configuration and must not be written into source, committed environment files, docs, or wiki pages. See ADR `0024` and `0025` in the external worktree decision log.

## 2026-12-04 — Delegated execution policy

The user chose GPT-6 Luna for the CEO/coordinator and delegated selection of the other OpenCode Go models. Each task is implemented once, then checked by two independent verifiers before dependent tasks begin. Every owner and verifier must load relevant installed skills, use applicable integrations, and report evidence; unavailable integrations must be reported, never simulated. The parent agent orchestrates ChatGPT and Gemini in Brave. Each of the eight product images gets one candidate from each model in a fresh chat, then a comparison and selection. Plan critique uses one independent pass and one cross-review, stopping when no material new issue remains. See ADRs `0028`–`0033` in the external worktree decision log and the [implementation spec issue](https://github.com/swappy-ops/cott/issues/1).
