---
name: "llm-wiki"
description: "Maintain a Karpathy-style Obsidian knowledge base (three layers: raw/ + entities/concepts + SCHEMA). Invoke when the user says: ingest into wiki / save to vault / save to obsidian / add to knowledge base / summarize into knowledge base / query the wiki / lint / audit wiki. Especially fits 'distill this conversation / article / link into the wiki' intents."
---

# LLM Wiki — Cross-Agent Skill

> Core inspiration: [Karpathy's LLM Wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
> Rule body: adapted from the Hermes official skill at `~/.hermes/skills/research/llm-wiki/SKILL.md` (v2.1.0, MIT)
> Purpose of this file: **the single shared rule source across all agents**. §1–§5 are universal; §6 is a per-agent adapter layer. To onboard a new agent, append a subsection to §6 — do not fork.

> **中文版**: [SKILL.zh-CN.md](./SKILL.zh-CN.md)

---

## 0. For maintainers and new agents (read first!)

This SKILL achieves "cross-agent" by the following separation:

- **§1–§5 are universal.** They describe the knowledge-base structure, operational SOPs, and writing rules. Every reference to tools uses **semantic verbs only** ("read a file", "search contents", "fetch a web page", "execute a script"). No tool name is hard-wired.
- **§6 is the per-agent adapter layer.** Each agent has its own subsection with a table mapping "semantic verb → the agent's actual tool name" plus agent-specific caveats.
- **To onboard a new agent:** let the agent read this SKILL and append a subsection `§6.N <your name>` by copying the empty-table template in §6.1 and listing agent-specific notes. **Do not fork. Do not modify §1–§5** unless you are revising the universal rules themselves.
- If you find a universal rule in §1–§5 that contradicts your agent's capabilities, do not silently change it. Log the conflict in §7 "Changelog" for human or higher-priority-agent review.

---

## 1. What this skill does / when to invoke

### 1.1 What

Maintains a **continuously accumulating, cross-linked Markdown knowledge base** (openable in Obsidian / VS Code / any editor). Unlike traditional RAG (which rediscovers knowledge from scratch per query), this wiki **compiles knowledge once and keeps it current**: cross-references are already there, contradictions have already been flagged, synthesis reflects everything ingested.

**Division of labor:** The human curates sources and directs analysis. The agent summarizes, cross-references, files, and maintains consistency.

### 1.2 Triggers (bilingual)

Invoke when the user's intent matches:

- **English actions:** ingest into wiki / save to vault / save to obsidian / add to knowledge base / summarize into knowledge base / record this / distill this / lint the wiki / audit wiki / health-check wiki / query the wiki
- **Chinese actions (中文):** 沉淀 / 总结成知识 / 记下来 / 归档 / 加到知识库 / 存进 obsidian / 存到 obsidian / 存到 vault / 存到知识库 / 整理到 wiki / 整理 inbox / 整理笔记 / 查一下知识库 / 问一下知识库 / 调研并归档 / 体检知识库 / 检查知识库 / lint 一下 wiki
- **Typical objects:** this content / the above conversation / this article / this link / this paper / this chat log / this meeting note / this code-reading reflection / 这段内容 / 上面的交流 / 这篇文章 / 这个链接 / 这份论文

**Recognition principle:** Whenever the user intends to "**save/distill/summarize some information into a persistent, cross-linked knowledge base**" — regardless of exact wording — invoke this skill. Treat `obsidian / vault / wiki / knowledge base / 知识库 / 笔记库` as synonyms.

---

## 2. Knowledge base location and three-layer architecture (universal)

### 2.1 Location

**Default path:** `/Users/Shared/obsidian-knowladge/`

> Why this path? Many agents (Trae, Claude Code, sandboxed CLI agents)
> only allow file access inside the current workspace or a narrow
> allowlist. `/Users/Shared/` is a macOS-wide shared directory with
> world-writable sticky permissions, typically whitelisted by default
> or trivially added. This makes the wiki reachable from any workspace
> without per-project path tweaking.

Each agent resolves this path differently — see §6.*. If the directory does not exist, follow §3.1 to initialize.

### 2.2 Three-layer architecture

```
<WIKI_ROOT>/
├── SCHEMA.md           # Meta layer: conventions, structure rules, tag taxonomy, domain config
├── index.md            # Sectioned content catalog with one-line summaries
├── log.md              # Chronological action log (append-only, rotated yearly)
├── raw/                # Layer 1: Immutable source material
│   ├── articles/       # Web articles, clippings
│   ├── papers/         # PDFs, arxiv papers
│   ├── transcripts/    # Meeting notes, interviews, chat logs
│   └── assets/         # Images, diagrams referenced by sources
├── entities/           # Layer 2: Entity pages (people, orgs, products, models)
├── concepts/           # Layer 2: Concept / topic pages
├── comparisons/        # Layer 2: Side-by-side analyses
└── queries/            # Layer 2: Filed query results worth keeping
```

- **Layer 1 Raw:** Immutable. The agent **reads but never modifies**. Sources come from URLs / PDFs / pasted text.
- **Layer 2 Wiki:** Agent-owned. Created, updated, cross-referenced.
- **Layer 3 Schema:** `SCHEMA.md` defines structure, conventions, tag taxonomy.

---

## 3. Core operations (universal SOP)

### 3.0 Mandatory at session start: Orient (CRITICAL)

Before any write / query / lint action, **locate the current wiki state**:

① Read `SCHEMA.md` — understand domain, conventions, tag taxonomy
② Read `index.md` — learn which pages exist and their summaries
③ Read the last 20–30 entries of `log.md` — understand recent activity

Skipping this leads to: duplicate pages, missed cross-references, schema violations, repeated work.

For large wikis (100+ pages), also do a quick content search for the topic at hand before deciding to create anything new.

### 3.1 Initialize (when the wiki does not exist)

1. Create the §2.2 skeleton using the **create-directory** tool
2. Ask the user: what domain does this wiki cover? (Be specific: "AI/ML research", "systems-software source reading", "personal health")
3. Write a domain-customized `SCHEMA.md` per §4
4. Write initial `index.md` with sectioned headers
5. Write initial `log.md` with a `create | Wiki initialized` entry
6. Inform the user and suggest first sources to ingest

### 3.2 Ingest (absorb a source)

When the user provides a URL / file / pasted text:

① **Land in raw/**:
- URL → use the **fetch-web** tool to get Markdown, save to `raw/articles/<descriptive-filename>.md`
- PDF → same, save to `raw/papers/`
- Pasted text → save to the appropriate `raw/` subdirectory (chat logs / meeting notes → `raw/transcripts/`)
- Naming: descriptive, e.g. `raw/articles/karpathy-llm-wiki-2026.md`
- **Every raw file requires frontmatter** (see §4.3) with `source_url`, `ingested`, `sha256` (body hash). On re-ingest of the same URL: recompute sha256, skip if identical, flag drift and update if different.

② **Discuss takeaways with the user** (skip in automated/cron contexts)

③ **Check for duplicates**: read `index.md` and use the **content-search** tool to find existing pages for mentioned entities/concepts. This is the difference between a growing wiki and a pile of duplicates.

④ **Write / update wiki pages**:
- New entities/concepts: create pages only if they meet the Page Thresholds in SCHEMA (§4.5) — 2+ source mentions or central to one source
- Existing pages: append new info, update facts, bump `updated` date. On conflicts, follow Update Policy (§4.6)
- Cross-reference: every new or updated page must have at least 2 outbound `[[wikilinks]]`; check inbound links too
- Tags: use only tags declared in the SCHEMA taxonomy
- Provenance: on pages synthesizing 3+ sources, append `^[raw/articles/source.md]` to paragraphs whose claims trace to a specific source
- Confidence: for single-source / opinion-heavy / fast-moving claims, set `confidence: medium | low` in frontmatter

⑤ **Update navigation**:
- Add new pages to `index.md` under the correct section, alphabetically
- Update "Total pages" and "Last updated" in the index header
- Append to `log.md`: `## [YYYY-MM-DD] ingest | <Source Title>`, list every file created or updated

⑥ **Report changes** to the user — list every file touched.

> A single source triggering 5–15 wiki-page updates is **normal and desired** — that's the compounding effect.

### 3.3 Query (ask the wiki)

When the user asks a question in the wiki's domain:

① Read `index.md` to identify relevant pages
② For 100+ page wikis, also **content-search** across `*.md` for key terms
③ **Read** the relevant pages
④ Synthesize an answer from the compiled knowledge; **cite sources**: "Based on [[page-a]] and [[page-b]]…"
⑤ File valuable answers (deep comparisons, novel syntheses) into `queries/` or `comparisons/`; skip trivial lookups
⑥ Append to `log.md`: `query | <question>`

### 3.4 Lint (health check)

When the user asks to lint / audit / health-check, **run a script** (or have the agent implement on-the-fly via search + read) for:

1. **Orphan pages**: pages with zero inbound `[[wikilinks]]`
2. **Broken wikilinks**: `[[link]]` pointing to non-existent pages
3. **Index completeness**: every wiki page on disk should appear in `index.md`
4. **Frontmatter validation**: required fields present, tags are within SCHEMA taxonomy
5. **Stale content**: `updated` date >90 days older than the most recent source covering the same entities
6. **Contradictions**: same-topic pages with conflicting claims; surface all `contested: true` / `contradictions:` pages
7. **Quality signals**: `confidence: low` pages; single-source pages without a confidence field
8. **Source drift**: for every `raw/` file with `sha256:`, recompute and flag mismatches
9. **Page size**: pages >200 lines (split candidates)
10. **Tag audit**: list all tags in use, flag any outside the SCHEMA taxonomy
11. **Log rotation**: if `log.md` >500 entries, rotate to `log-YYYY.md`
12. **Report** findings by severity (broken links > orphans > source drift > contested > stale > style), with concrete paths and suggested actions
13. Append to `log.md`: `lint | N issues found`

---

## 4. SCHEMA.md template and rules (universal)

The block below should be **written directly as the initial `SCHEMA.md`**, then customized by the user or agent per domain.

### 4.1 Conventions

- File names: lowercase, hyphens, no spaces (e.g. `transformer-architecture.md`)
- Every wiki page starts with YAML frontmatter (see §4.2)
- Pages link via `[[wikilinks]]` (minimum 2 outbound links per page)
- Every update must bump `updated`
- Every new page must be added to `index.md` under its correct section
- Every action must be appended to `log.md`
- **Provenance markers:** on pages synthesizing 3+ sources, append `^[raw/articles/source.md]` to paragraphs whose claims come from a specific source. Optional on single-source pages where `sources:` frontmatter suffices.

### 4.2 Wiki-page frontmatter

```yaml
---
title: Page Title
created: YYYY-MM-DD
updated: YYYY-MM-DD
type: entity | concept | comparison | query | summary
tags: [from taxonomy below]
sources: [raw/articles/source-name.md]
# Optional quality signals:
confidence: high | medium | low        # how well-supported the claims are
contested: true                         # set when there are unresolved contradictions
contradictions: [other-page-slug]       # pages this one conflicts with
---
```

`confidence` and `contested` are strongly recommended on opinion-heavy or fast-moving topics. Lint surfaces `contested: true` and `confidence: low` pages so weak claims don't silently harden into wiki "fact".

### 4.3 raw/ frontmatter

```yaml
---
source_url: https://example.com/article   # original URL, if applicable
ingested: YYYY-MM-DD
sha256: <hex digest of the body below the frontmatter>
---
```

`sha256` is computed over the body only (everything after the closing `---`), not the frontmatter itself. On re-ingest, compare hashes: identical → skip, different → flag drift.

### 4.4 Tag taxonomy

Define 10–20 top-level tags in SCHEMA.md. **Any new tag must be added to the taxonomy before being used.** Prevents tag sprawl.

Example for AI/ML:
- Models: model, architecture, benchmark, training
- People/Orgs: person, company, lab, open-source
- Techniques: optimization, fine-tuning, inference, alignment, data
- Meta: comparison, timeline, controversy, prediction

### 4.5 Page thresholds

- **Create a page** when an entity/concept appears in 2+ sources OR is central to one source
- **Add to existing page** when a source mentions something already covered
- **DO NOT create a page** for passing mentions, minor details, or out-of-domain things
- **Split a page** when it exceeds ~200 lines
- **Archive a page** when fully superseded — move to `_archive/`, remove from index

### 4.6 Update policy

When new information conflicts with existing content:

1. Check dates — newer generally supersedes older
2. True contradiction — note both positions with dates and sources
3. Mark frontmatter: `contradictions: [page-name]`
4. Flag for user review in the next lint

### 4.7 index.md template

```markdown
# Wiki Index

> Content catalog. Every wiki page listed under its type with a one-line summary.
> Read this first to find relevant pages for any query.
> Last updated: YYYY-MM-DD | Total pages: N

## Entities
<!-- Alphabetical within section -->

## Concepts

## Comparisons

## Queries
```

**Scaling rule:** When any section exceeds 50 entries, split by first letter or sub-domain. When the index exceeds 200 entries total, create `_meta/topic-map.md` grouping by theme.

### 4.8 log.md template

```markdown
# Wiki Log

> Chronological record of all wiki actions. Append-only.
> Format: `## [YYYY-MM-DD] action | subject`
> Actions: ingest, update, query, lint, create, archive, delete, meta
> When exceeding 500 entries, rename to log-YYYY.md and start fresh.

## [YYYY-MM-DD] create | Wiki initialized
- Domain: <domain>
- Structure created with SCHEMA.md, index.md, log.md
```

---

## 5. Pitfalls (universal)

- **Never modify files in `raw/`** — sources are immutable. Corrections live in wiki pages.
- **Always Orient first** — read SCHEMA + index + recent log before any operation. Skipping causes duplicates and missed cross-references.
- **Always update `index.md` and `log.md`** — skipping these degrades the wiki. They are the navigational backbone.
- **Don't create pages for passing mentions** — follow §4.5 thresholds.
- **Don't create pages without cross-references** — isolated pages are invisible. Every page needs at least 2 outbound links.
- **Frontmatter is required** — search, filtering, staleness detection all depend on it.
- **Tags must come from the taxonomy** — freeform tags decay into noise.
- **Keep pages scannable** — a wiki page should be readable in 30 seconds. Split pages over 200 lines.
- **Ask before mass updates** — if an ingest would touch 10+ existing pages, confirm scope first.
- **Rotate the log** — when `log.md` exceeds 500 entries.
- **Handle contradictions explicitly** — don't silently overwrite. Note both positions with dates and sources.
- **Obsidian compatibility:** the wiki directory works as an Obsidian vault; attachments belong in `raw/assets/`; enable Wikilinks; install Dataview for queries like `TABLE tags FROM "entities"`.

---

## 6. Per-agent adapter layer

### 6.1 Universal template (copy this into your agent's subsection)

Each agent must fill in this table:

```
| Semantic verb            | Tool in your agent       | Notes                              |
|--------------------------|--------------------------|------------------------------------|
| Read a file              |                          |                                    |
| Search by content        |                          | equivalent to grep/ripgrep         |
| Search by filename       |                          | equivalent to glob/find            |
| Write / overwrite a file |                          |                                    |
| Edit a file (partial)    |                          |                                    |
| Create a directory       |                          |                                    |
| Fetch web page to MD     |                          | used for raw/articles              |
| Execute command / script |                          | for lint, sha256, batch processing |
| Path resolution          |                          | ~ and $ENV vary across agents      |
```

Also list agent-specific caveats (permissions, timeouts, Chinese trigger matching, env injection, etc.).

---

### 6.2 Trae

| Semantic verb            | Trae tool                 | Notes |
|--------------------------|---------------------------|-------|
| Read a file              | `Read`                    | Supports offset/limit; paginate for large files |
| Search by content        | `Grep`                    | ripgrep under the hood; filter with `glob: "*.md"` |
| Search by filename       | `Glob`                    | |
| Write / overwrite a file | `Write`                   | Must `Read` the target first before overwriting |
| Edit a file (partial)    | `Edit`                    | Exact-string replacement; must `Read` first |
| Create a directory       | `RunCommand` + `mkdir -p` | No native directory-creation tool |
| Fetch web page to MD     | `WebFetch`                | Returns empty for authenticated/private URLs; for Gists try raw URLs |
| Execute command / script | `RunCommand`              | Set `blocking: true`; prefer native tools over `cat`/`find` |
| Path resolution          | Manually expand `~`       | No env injection; hard-code paths in §2.1 or substitute at runtime |

**Trae-specific notes:**

- **No `$WIKI_PATH` env support.** The default `/Users/Shared/obsidian-knowladge/` is an absolute path and usually works as-is; replace it only if the user has picked a different wiki location.
- **Skill scope is workspace-level.** `.trae/skills/llm-wiki/SKILL.md` is only active inside that workspace; to use elsewhere, copy the directory.
- **Lint implementation.** No bundled scripts. Use `Grep` to scan `\[\[[^\]]+\]\]`, `Glob` to list `*.md`, `Read` to extract frontmatter. For complex batches, `Write` a temporary Python script to `/tmp/` and `RunCommand` it.
- **Trigger matching.** Chinese interaction relies on §1.2 triggers. When the user says "沉淀 / 归档 / 存进 obsidian" this skill must activate.
- **Write-after-Read rule.** Trae enforces that `Edit`/`Write` on an existing file requires a prior `Read` call in the same session.

---

### 6.3 Hermes

Hermes ships an official version: `~/.hermes/skills/research/llm-wiki/SKILL.md` (v2.1.0). **Inside Hermes, prefer the native skill.** This repo mirrors the rules for cross-agent consistency.

| Semantic verb            | Hermes tool        | Notes |
|--------------------------|--------------------|-------|
| Read a file              | `read_file`        | Supports offset/lines |
| Search by content        | `search_files`     | `path` + `file_glob` |
| Search by filename       | `search_files`     | `target="files"` |
| Write / overwrite a file | `write_file`       | |
| Edit a file (partial)    | corresponding edit | |
| Create a directory       | via shell / editor | |
| Fetch web page to MD     | `web_extract`      | Handles PDFs |
| Execute command / script | `execute_code`     | Python in-line; lint logic can be embedded |
| Path resolution          | reads `WIKI_PATH`  | Set in `~/.hermes/.env`; fallback `~/wiki` |

**Hermes-specific notes:**

- `WIKI_PATH` env is read from `~/.hermes/.env`.
- Lint's Python can run inline via `execute_code`; no external script needed.
- Complementary skills: `obsidian`, `arxiv` (see `related_skills`).
- Multi-device sync via `obsidian-headless` + systemd is documented in the upstream SKILL.

---

### 6.4 Claude Code (placeholder — fill when onboarding)

> If you are Claude Code reading this skill: per the §6.1 template, fill in your tool mapping (`Read` / `Grep` / `Glob` / `Edit` / `Write` / `Bash` / `WebFetch`), list Claude-Code-specific caveats (e.g. automatic `CLAUDE.md` loading, workspace discovery, permission prompts), then append a line in §7.
> **Do not modify §1–§5.**

---

### 6.5 OpenCode / OpenClaw / other system-prompt-only agents (placeholder)

> If you are a system-prompt-only agent without a native skill mechanism: describe how to inject this SKILL into your system prompt (e.g. via profile, `cat SKILL.md`) and list your file/search tool names.

---

### 6.6 Aime

> Aime is ByteDance's cloud-hosted AI assistant. It operates on a **mixed local/cloud model**: the agent itself runs in the cloud, but file system operations on the user's personal wiki vault MUST be routed to a `local` task so they execute on the user's device. This is the most important Aime-specific caveat.

| Semantic verb            | Aime tool / mechanism          | Notes |
|--------------------------|-------------------------------|-------|
| Read a file              | `read`                        | Line-range supported; files >30k chars are auto-truncated — paginate for large pages |
| Search by content        | `grep_search`                 | ripgrep under the hood; always pass `glob: "**/*.md"` to limit scope |
| Search by filename       | `glob_search`                 | |
| Write / overwrite a file | `write_file`                  | Set `overwrite: true` for new or full-replacement writes |
| Edit a file (partial)    | `search_replace_file`         | Exact-string replacement; read the file first, copy the exact target string |
| Create a directory       | `bash` + `mkdir -p`           | Wrap in the `local` task; no native directory-creation tool |
| Fetch web page to MD     | delegate to `subagent` task   | Dispatch a subagent to fetch and clean the URL into Markdown, then save to `raw/` |
| Execute command / script | `bash`                        | For lint, sha256, git commits; wrap in `local` task for wiki operations |
| Path resolution          | Absolute paths preferred      | `~` is NOT reliably expanded; always use absolute paths (e.g. `/Users/<you>/wiki`) |

**Aime-specific caveats:**

1. **Local task requirement (CRITICAL):** The wiki vault lives on the user's local machine. ALL file read/write/git operations on the wiki MUST be executed inside a `task_type=local` task — never directly by the cloud-side agent. Cloud-side Aime only orchestrates and delegates.
2. **Git commit after every mutation:** After every `ingest`, `update`, or `archive` operation, the `local` task MUST run `git add . && git commit -m "<action>: <subject>"` inside the wiki directory. This is the cross-agent audit trail.
3. **`author_agent` frontmatter field:** Every wiki page created or materially updated by Aime MUST include `author_agent: Aime` in its YAML frontmatter.
4. **Path discipline:** Hard-code the wiki root (e.g. `/Users/<username>/wiki`) in §2.1 for your setup; do NOT use `~/wiki` since `~` expansion is not guaranteed in all Aime execution contexts.
5. **Fetch via subagent:** For `ingest` operations that require downloading a URL, Aime dispatches a `subagent` task to fetch and clean the page into Markdown, then a `local` task writes the result to `raw/`. The two tasks run sequentially (fetch first, then write).
6. **Lint implementation:** For lint runs, Aime writes a temporary Python script to `/tmp/wiki_lint.py` via `bash` inside a `local` task, then executes it with `python3 /tmp/wiki_lint.py <WIKI_ROOT>`.

---

## 7. Changelog (meta)

When onboarding a new agent or revising §1–§5, append an entry here AND log `meta` in the wiki's `log.md`.

Format: `## [YYYY-MM-DD] <agent-or-human> | <change>`

```
## [2026-04-24] human | Initial release. Ported from Hermes llm-wiki v2.1.0. §6.2 Trae complete; §6.4/§6.5 placeholders.
## [2026-04-25] Aime | Added §6.6 Aime adapter section. Tool mapping, local-task routing rule, author_agent requirement, and git-commit-after-mutation policy.
```
