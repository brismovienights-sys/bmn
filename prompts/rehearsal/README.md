# The rehearsal of round 0

On 9 December 2026 an agent rehearsed round 0 of `prompts/pass-68-loop.md` in a git worktree, to find out where the prompt and the backlog are unclear before the loop runs for real. It finished steps 0a (FOUND-1) and 0b (FOUND-2) and committed each. Its branch was never pushed, so the work is kept here as files.

| File | What it is |
|---|---|
| `rehearsal-log.md` | 29 numbered points: where the prompt or a backlog item was unclear or contradicted another, what the agent did, and the wording that would have prevented it. Read it before you change the prompt. |
| `0001-FOUND-1-memory-in-the-repo.patch` | Step 0a as a git patch: `AGENTS.md` rule changes, the ledger's `pass68` list started, the three live hosts tested (all blocked), `prompts/progress.md` told. No `site/` edits. |
| `0002-FOUND-2-the-owner-sheet.patch` | Step 0b as a git patch: `npm run owner` (`tools/owner-questions.mjs`), `owner/question-map.json`, `owner/questions.md` (133 questions, ten in the first tier), `owner/answers.json` (empty), the "Decided by the owner" list in `AGENTS.md`. No `site/` edits. |
| `journeys.mjs` | A started FOUND-3 tool (step 0c), 204 lines, never run to completion or promoted. It is meant to live at `tools/journeys.mjs` with an `npm run journeys` script. Compare it with the scan's probe, `tools/scratch/journeys.mjs`, before you use either. |

## Applying the patches

Both apply cleanly on commit `8a08c19` with a three-way merge (checked 18 December 2026; the test was undone):

```
git am -3 prompts/rehearsal/0001-FOUND-1-memory-in-the-repo.patch prompts/rehearsal/0002-FOUND-2-the-owner-sheet.patch
```

Then put right what the rehearsal could not:

1. `prompts/ledger.json`: `pass68branch` names the rehearsal's worktree branch. Set it to the branch you are on.
2. The ledger's step 0a entry carries two fields the `howToAdd.pass68` shape does not have, `hosts` and `note`. Either add `note` to the shape (log point 4) or move the three host results into a decision.
3. Write the rehearsal's choices into the files, so that the backlog says what was built: log points 12 to 29 name each one (the regex for the unmarked variants, the three sources, the weather question as one question with parts, the ten first-tier questions, the "Start here" block, the three extra topics, developer-tagged markers on the sheet, the `published` field in `owner/answers.json`).
4. `.gitignore`: `node_modules/` does not match a symlink; change it to `node_modules` (log point 1).
5. Run `npm run owner` and `npm run check`. Both must pass before the next commit.

The patches' own commit messages end with the attribution lines their session was given. Keep them as they are.

If you decide to redo round 0 instead, keep this folder: the log is still the list of what to fix in the prompt, and the owner sheet is still the reference for what FOUND-2 should produce.
