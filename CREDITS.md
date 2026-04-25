# Credits

This project stands on two shoulders.

## 1. Andrej Karpathy — the LLM Wiki pattern

The core idea — "a pattern for building personal knowledge bases using LLMs,
designed as a copy-paste prompt file for any LLM agent" — comes from Karpathy's
gist (April 2026):

> <https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f>

The three defining insights we preserve:

1. **A wiki is a `.md` directory, not a database.** Any editor, any agent can
   participate.
2. **Division of labor.** The human curates sources; the agent summarizes,
   cross-references, and files.
3. **Compounding, not rediscovery.** Knowledge is compiled once and maintained,
   which is fundamentally different from retrieval-augmented approaches.

## 2. Hermes Agent — the polished implementation

The specific SOP for ingest / query / lint, the three-layer `raw/entities/concepts`
architecture, the SCHEMA.md template, the provenance markers, the sha256 drift
detection, and the orphan/broken-link lint checks are ported from the Hermes
Agent project's official `research/llm-wiki` skill (v2.1.0, MIT):

> <https://github.com/evilsocket/hermes>

Their `SKILL.md` is arguably the most thoroughly-designed knowledge-base skill
in public circulation as of 2026-04. What this repository adds is **a
cross-agent adaptation layer** (the §6 pattern) so Trae, Claude Code,
OpenCode, Codex and others can all share the same rules without forking.

## 3. Your contribution

If you extend this skill (a new agent section, a new lint check, a better
SCHEMA variant), please send a PR. Add yourself here.
