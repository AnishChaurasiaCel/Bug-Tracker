@AGENTS.md

# CLAUDE.md

Claude Code-specific instructions. All repository rules (stack, structure, conventions, boundaries, tests, and commands) are maintained in [AGENTS.md](AGENTS.md). Don't duplicate them here. If a repository rule changes, update AGENTS.md.

## Working Guidelines

- Read every file you plan to modify before making changes. Don't rely on memory or assumptions based on file names.
- Use the Read, Grep, Glob, and Edit tools for file operations. Use the shell only to run the npm/npx commands listed in AGENTS.md. Since this project is developed on Windows, quote paths containing spaces.
- Keep changes small and focused on the task. Explain any important decisions or trade-offs in your final response.
- Ask before making changes that are difficult to undo or outside the requested scope, such as schema migrations, dependency changes, API contract changes, commits, or pushes.

## Investigation and Planning (Complex Tasks)

Treat a task as complex if it involves both packages, changes the schema or API, adds a feature, or touches more than a few files.

For complex tasks:

1. Investigate the existing implementation first. Follow the complete flow (page → service wrapper → route → controller → service → Prisma) and read the relevant tests.
2. Share a short plan before making changes, including the files involved, proposed approach, possible risks, and verification steps. Use plan mode when the user wants to review and approve the approach.
3. Make changes in small steps, run the relevant checks, and track progress with a task list.

## Subagents

Project subagents are available in `.claude/agents/`:

- **bug-fix-agent:** Use for reported bugs. It investigates the root cause, proposes a fix before editing, makes minimal changes, and runs the build.
- **testing-agent:** Use after code changes or when testing and verification are requested. It identifies success, failure, and edge cases, runs the actual tests and build, and reports the results without modifying code.
- **Explore:** Use for broad, read-only searches across multiple files so the main context only needs the findings.

Give each subagent a clear brief covering the goal, relevant files, and known information. Avoid doing the same work in parallel. Treat subagent reports as findings that need verification, especially when they claim tests have passed.

## Code Review and Verification

- Review your changes using `git diff` before finishing. Make sure there are no unrelated changes, unnecessary `any`, `!` or `@ts-ignore`, raw Tailwind palette classes, or leftover debug logs.
- Run the checks listed in the Build and Validation section of AGENTS.md for every package you modify. Report the actual results. If a check fails or is skipped, mention it clearly.
- For UI changes that haven't been checked in a browser, state that they haven't been manually verified.
- When reviewing code, follow the conventions and boundaries in AGENTS.md and report only issues confirmed in the code.