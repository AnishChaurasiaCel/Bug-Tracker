# Bug Fix Report: Loading Indicator Stuck on API Failure

## Bug Summary

| Field | Detail |
|---|---|
| **Title** | Loading indicator remains visible when user API request fails |
| **Actual Result** | The loading indicator continued displaying even after the API request failed. The application did not properly exit the loading state. |
| **Expected Result** | 1. Loading indicator disappears after the request completes, regardless of success/failure.<br>2. An appropriate error message is displayed on failure.<br>3. The user can retry the operation. |
| **Impact** | Users could assume the app was stuck processing, with no visible way to recover from an API failure. |
| **Affected file** | `src/App.tsx` (`handleLoadUsers` function) |

## Root Cause

The UI is driven entirely by a single `status` state variable (`'idle' | 'loading' | 'success' | 'error'`). In `handleLoadUsers`, the `catch` block captured and stored the error message via `setError(...)` but never transitioned `status` to `'error'`. As a result, after `setStatus('loading')` ran at the start of the call, nothing ever moved `status` out of `'loading'` on the failure path:

- The `role="status"` loading paragraph (gated on `status === 'loading'`) never unmounted.
- The `role="alert"` error paragraph (gated on `status === 'error'`) never rendered, even though `error` held a valid message.
- The "Load Users" button (`disabled={status === 'loading'}`) stayed disabled, blocking retry.

## Fix Applied

**File:** `src/App.tsx`, inside the `catch` block of `handleLoadUsers`.

```diff
     } catch (err) {
       setError(err instanceof Error ? err.message : 'Something went wrong.');
+      setStatus('error');
     }
```

One line added. No changes to `src/api.ts`, the `User` type, the `fetchUsers()` contract, or any unrelated file — consistent with the project's minimal-change and scoped-fix requirements (`AGENTS.md` / `CLAUDE.md`).

## Claude Code Execution Evidence

This fix was produced via Claude Code's multi-agent workflow, per the project's `AGENTS.md` Section 5 (AI Agent Collaboration), using two specialized subagents in sequence:

### 1. `bug-fix-agent` (Bug Fix Specialist)
- **Role:** Investigate root cause, propose and apply a minimal fix, preserve API contracts.
- **Actions taken:**
  - Read `src/App.tsx` and `src/api.ts` in full before making changes.
  - Identified that `status` never reached `'error'` in the catch branch.
  - Applied the single-line fix shown above.
  - Ran `npm run build` to confirm the change compiles and builds cleanly.
- **Reported build result:** `tsc -b && vite build` completed with zero TypeScript diagnostics; Vite produced `dist/index.html`, `dist/assets/index-*.css`, `dist/assets/index-*.js` (`✓ built in 1.21s`, exit code 0).

### 2. `testing-agent` (Software Testing Specialist)
- **Role:** Identify test scenarios, validate the fix, report actual results, without modifying application code.
- **Actions taken:**
  - Re-read `src/App.tsx`, `src/api.ts`, and `src/main.tsx` to independently confirm the fix was present and correct.
  - Enumerated 8 test scenarios covering the success path, the failure path (the original bug), retry-after-failure, success-then-failure transitions, rapid-click/race conditions, button disabled-state boundaries, a defensive non-`Error` throw case, and initial idle state.
  - Re-ran `npm run build` (twice) and explicitly captured the real process exit code (`NPM_BUILD_EXIT_CODE=0`) to rule out an unrelated shell/harness artifact that had made the wrapper report exit code 1.
  - Performed a manual line-by-line trace of the failure branch confirming `status` transitions `loading → error`, the `role="alert"` element renders, and the button's `disabled` expression evaluates to `false` afterward.
  - Confirmed no automated test framework (Jest/Vitest/RTL) exists in the repo, consistent with `AGENTS.md` Section 4, and did not invent one or modify source code.
- **Verdict: PASS** — all three expected outcomes confirmed:
  - (a) Loading indicator disappears on both success and failure ✅
  - (b) Appropriate error message displayed on failure ✅
  - (c) User can retry ✅
- **Caveat noted by the agent:** live browser interaction via `npm run dev` was not performed (no browser automation tool available in-session); verification was via static/code-level trace plus the build check. Manual click-through in a browser is still recommended to visually confirm both the ~75% success and ~25% failure branches (per `api.ts`'s `MOCK_FAILURE_RATE`).

## Outcome

| Check | Result |
|---|---|
| Root cause identified | ✅ Missing `setStatus('error')` in catch block |
| Fix scoped to relevant file only | ✅ `src/App.tsx` only |
| API contracts preserved | ✅ `User` type and `fetchUsers()` unchanged |
| `npm run build` | ✅ Passes, exit code 0 |
| Independent test verification | ✅ `testing-agent` verdict: PASS |
| Manual browser verification | ⚠️ Recommended but not performed in this session (no browser tool available) |

**Recommendation:** Run `npm run dev`, click "Load Users" several times to trigger both the success and ~25% failure paths, and visually confirm the loading indicator clears and the error/retry flow behaves as expected before closing out the ticket.
