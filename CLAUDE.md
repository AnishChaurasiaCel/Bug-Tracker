@AGENTS.md

## Claude-specific instructions

- Inspect the relevant code before modifying it — read the file(s) you're about to change in full rather than assuming their contents from context or memory.
- Keep changes minimal — make the smallest edit that correctly addresses the task.
- Avoid unrelated refactoring — do not rename, reformat, or restructure code that isn't part of the current task, even if you notice something you'd improve.
- Explain important implementation decisions — when a change involves a non-obvious tradeoff or choice, state the reasoning, not just the diff.
- Run relevant tests after changes — per [AGENTS.md](AGENTS.md)'s Tests section, that means `npm run build` at minimum, plus manual verification via `npm run dev` for UI-affecting changes.
