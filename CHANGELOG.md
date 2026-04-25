# Changelog

All notable changes to this project will be documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] - 2026-04-24

### Added
- Initial release.
- Bilingual SKILL (`skill/SKILL.md` EN primary, `skill/SKILL.zh-CN.md` ZH).
- Per-agent adapter sections: Trae (complete), Hermes (points to upstream),
  Claude Code / OpenClaw (placeholders with onboarding instructions).
- Install guides for Trae, Hermes, Claude Code under `install/`.
- One-shot installer `install/install.sh`.
- `examples/` with sample `SCHEMA.md`, `index.md`, `log.md`.

### Credits
- Core concept: [Andrej Karpathy's LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f).
- Rule body ported from Hermes Agent's `research/llm-wiki` skill v2.1.0 (MIT).
