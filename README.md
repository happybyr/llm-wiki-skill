# llm-wiki-skill

A cross-agent skill for building a persistent, interlinked Obsidian knowledge base,
inspired by [Andrej Karpathy's LLM Wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
and ported from the excellent [Hermes `research/llm-wiki` skill](https://github.com/evilsocket/hermes) (v2.1.0, MIT).

> **中文 README**: [README.zh-CN.md](./README.zh-CN.md)

---

## Why

Unlike traditional RAG (which rediscovers knowledge from scratch on every query),
an **LLM Wiki compiles knowledge once and keeps it current**:

- Cross-references are already there
- Contradictions have already been flagged
- Synthesis reflects everything that has been ingested

This skill tells your AI agent(s) **how** to maintain such a wiki as plain
Markdown files — no database, no special tooling, works with Obsidian out of the box.

The **unique contribution** of this repo is making the same skill work across
**multiple agents** (Trae, Hermes, Claude Code, OpenCode, Codex, etc.) via a
single SKILL file with a shared core (§1–§5) and per-agent adapter sections (§6).

## Features

- **Three-layer architecture**: immutable `raw/` sources + agent-owned wiki pages + a `SCHEMA.md` meta-layer
- **Anti-hallucination**: `confidence` / `contested` / `contradictions` frontmatter, source provenance markers, sha256 drift detection
- **Lifecycle complete**: ingest → query → lint, with page thresholds, archival, and log rotation
- **Obsidian-native**: `[[wikilinks]]`, YAML frontmatter, Dataview-ready
- **Cross-agent by design**: one skill file, per-agent tool-name adapters, new agents add their section instead of forking

## Quick start

Pick your agent and follow the corresponding install guide:

- **Trae** → [install/trae.md](./install/trae.md)
- **Hermes** → [install/hermes.md](./install/hermes.md) *(Hermes ships its own official version; this repo mirrors it for cross-agent use)*
- **Claude Code** → [install/claude-code.md](./install/claude-code.md)

Or use the one-liner installer:

```bash
# Run directly from GitHub (no clone, no npm publish needed)
npx github:happybyr/llm-wiki-skill trae
npx github:happybyr/llm-wiki-skill hermes
npx github:happybyr/llm-wiki-skill claude-code

# Or, from a local clone:
./install/install.sh trae
./install/install.sh hermes
./install/install.sh claude-code
```

> This package is **not published to the npm registry**. `npx` fetches it
> straight from GitHub, so you need to remember the `github:happybyr/llm-wiki-skill`
> spec. Requires Node.js ≥ 16.

## Repository layout

```
llm-wiki-skill/
├── README.md              # This file (English)
├── README.zh-CN.md        # Chinese README
├── LICENSE                # MIT
├── CHANGELOG.md
├── CREDITS.md             # Upstream acknowledgements
├── package.json           # Enables `npx github:happybyr/llm-wiki-skill`
│
├── skill/
│   ├── SKILL.md           # The skill (English, primary)
│   └── SKILL.zh-CN.md     # The skill (Chinese)
│
├── bin/
│   └── llm-wiki-skill.js  # Node installer (invoked by npx)
│
├── install/
│   ├── trae.md
│   ├── hermes.md
│   ├── claude-code.md
│   └── install.sh         # Bash fallback
│
└── examples/
    ├── SCHEMA.example.md
    ├── index.example.md
    └── log.example.md
```

## Adding support for a new agent

Open [skill/SKILL.md](./skill/SKILL.md) and append a new `§6.N <YourAgent>` section
using the empty table template in §6.1. **Do not modify §1–§5**. Record the
change in §7. Send a PR.

## Credits

- **[Andrej Karpathy](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)** — original LLM Wiki gist
- **[Hermes Agent](https://github.com/evilsocket/hermes)** — the polished v2.1.0 skill this repo ports

See [CREDITS.md](./CREDITS.md) for details.

## License

[MIT](./LICENSE) © [happybyr](https://github.com/happybyr)
