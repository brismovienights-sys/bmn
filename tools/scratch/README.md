These are raw copies of the probes the pass-68 scan wrote in a session scratchpad, saved here so that a restart cannot lose them; most still import `tools/lib.mjs` by an absolute path and write to the scratchpad, so fix both when you promote one.
They are not tools: no check, script in `package.json` or CI job may call them.
Promote one into `tools/` only in the round that first needs it, after it reproduces its hand-measured number (`replay.mjs` already runs from the repo: `node tools/scratch/replay.mjs`).
`faqprobe.mjs` holds the fixed list of 72 everyday words that ANSWER-2 types into the FAQ search (44 of 72 return nothing today); keep the list as it is, so that the "before" stays comparable.
