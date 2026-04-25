# Wiki Log

> Chronological record of all wiki actions. Append-only.
> Format: `## [YYYY-MM-DD] action | subject`
> Actions: ingest, update, query, lint, create, archive, delete, meta
> When exceeding 500 entries, rename to log-YYYY.md and start fresh.

## [2026-04-24] create | Wiki initialized
- Domain: AI/ML research
- Structure created with SCHEMA.md, index.md, log.md

## [2026-04-24] ingest | Karpathy LLM Wiki gist
- Source: raw/articles/karpathy-llm-wiki-2026.md
- Created: concepts/llm-wiki-pattern.md, concepts/compounding-knowledge.md, entities/andrej-karpathy.md

## [2026-04-25] ingest | Anthropic Skills announcement
- Source: raw/articles/anthropic-skills-2026.md
- Created: entities/anthropic.md
- Updated: concepts/llm-wiki-pattern.md (added Skill-format adapter section)

## [2026-04-26] update | concepts/llm-wiki-pattern.md
- Added provenance markers to "History" section

## [2026-04-27] ingest | comparison write-up
- Created: comparisons/llm-wiki-vs-rag.md
- Updated: index.md (new Comparisons entry), concepts/compounding-knowledge.md

## [2026-04-28] query | "What's the difference between llm-wiki and RAG?"
- Answered using [[comparisons/llm-wiki-vs-rag]] and [[concepts/compounding-knowledge]]
- Not filed to queries/ (trivial lookup)

## [2026-04-29] lint | 3 issues found
- 1 orphan page: concepts/provenance-marker.md (no inbound links) — add link from concepts/llm-wiki-pattern.md
- 1 low-confidence page: entities/anthropic.md (single source) — mark confidence: low or add second source
- 1 missing frontmatter: concepts/provenance-marker.md — add `created`, `updated`, `type`, `tags`

## [2026-05-01] meta | skill-update
- Added §6.4 Claude Code adapter to SKILL.md (by agent: Claude Code)
