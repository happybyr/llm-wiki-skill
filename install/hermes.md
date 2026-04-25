# Install for Hermes

Hermes ships its **own official version** of the llm-wiki skill at
`~/.hermes/skills/research/llm-wiki/SKILL.md` (v2.1.0). That version is the
reference implementation this repo is ported from.

**If you are only using Hermes, you do not need this repo** — use the native
skill. This repo exists to share the same rules across agents (Trae,
Claude Code, OpenCode, etc.) that don't ship the skill natively.

## When to install this copy anyway

- You want the Hermes skill behavior to stay **in lockstep with your Trae /
  Claude Code setup** (same SCHEMA, same tag taxonomy, same SOP).
- You want to version-control your wiki's rules with the rest of your dotfiles.

## How to install

Option A — replace the shipped skill:

```bash
cp skill/SKILL.md ~/.hermes/skills/research/llm-wiki/SKILL.md
```

Option B — install alongside the official one:

```bash
mkdir -p ~/.hermes/skills/research/llm-wiki-shared
cp skill/SKILL.md ~/.hermes/skills/research/llm-wiki-shared/SKILL.md
```

## Configure the wiki path

Hermes reads `WIKI_PATH` from `~/.hermes/.env`:

```bash
echo 'WIKI_PATH=/Users/Shared/obsidian-knowladge' >> ~/.hermes/.env
```

If `WIKI_PATH` is unset, Hermes falls back to `~/wiki`.

## Verify

Start a Hermes session and say:

> ingest <a URL> into the wiki

Hermes will:

1. Read `SCHEMA.md` + `index.md` + `log.md` (orient)
2. Fetch the URL via `web_extract`
3. Write to `raw/articles/...`
4. Update wiki pages, index, and log

## Which skill wins when both are installed?

Hermes activates skills by matching the user's message against each skill's
`description`. The native and shared versions have similar descriptions, so
behavior may vary. To avoid ambiguity, uninstall one:

```bash
rm -rf ~/.hermes/skills/research/llm-wiki-shared    # or the other one
```
