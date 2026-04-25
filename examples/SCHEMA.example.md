# SCHEMA (example — AI/ML research wiki)

> This is an example `SCHEMA.md` for a wiki focused on AI/ML research.
> Copy it to `<WIKI_ROOT>/SCHEMA.md` and adapt. Fields marked `# EDIT` below
> are the ones you're most likely to customize per domain.

## Domain

- **Focus:** AI/ML research — models, papers, people, techniques, timelines.   # EDIT
- **Time horizon:** covers work from roughly 2017 onward (Transformer era).    # EDIT
- **Scope exclusions:** classical ML (pre-deep-learning), industry gossip.     # EDIT

## Conventions

- File names: lowercase, hyphens, no spaces (e.g. `chinchilla-scaling-laws.md`).
- Every wiki page starts with YAML frontmatter (see below).
- Pages link via `[[wikilinks]]`, at least 2 outbound per page.
- Every update bumps `updated:`.
- Every new page is added to `index.md` under its section.
- Every action is appended to `log.md`.
- On pages synthesizing 3+ sources, append `^[raw/articles/source.md]` to
  paragraphs whose claims trace to a specific source.

## Wiki-page frontmatter

```yaml
---
title: Page Title
created: YYYY-MM-DD
updated: YYYY-MM-DD
type: entity | concept | comparison | query | summary
tags: [from the taxonomy below]
sources: [raw/articles/source-name.md]
confidence: high | medium | low        # optional
contested: true                         # optional
contradictions: [other-page-slug]       # optional
---
```

## raw/ frontmatter

```yaml
---
source_url: https://example.com/article
ingested: YYYY-MM-DD
sha256: <hex digest of body>
---
```

## Tag taxonomy                                                                # EDIT

Keep this list to ~15 tags. Sub-categorize in page text, not in tags.

- **Models:** model, architecture, benchmark, training
- **People/Orgs:** person, company, lab, open-source
- **Techniques:** optimization, fine-tuning, inference, alignment, data
- **Meta:** comparison, timeline, controversy, prediction

## Page thresholds

- **Create** an entity/concept page only if it appears in 2+ sources OR is central to one source.
- **Add to existing** page when a new source mentions something already covered.
- **Do not create** pages for passing mentions or out-of-domain items.
- **Split** any page exceeding ~200 lines.
- **Archive** superseded content to `_archive/` and remove from index.

## Update policy

On conflict:

1. Compare dates; newer sources generally supersede older.
2. For a true contradiction, document both positions with dates and sources.
3. Set `contradictions: [other-page-slug]` in frontmatter.
4. Flag for human review in the next `lint`.

## Index scaling rules

- Split a section by first letter or sub-domain once it exceeds 50 entries.
- Create `_meta/topic-map.md` once total pages exceed 200.

## Log rotation

- Rotate `log.md` to `log-YYYY.md` when it exceeds 500 entries.
