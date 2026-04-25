#!/usr/bin/env bash
#
# llm-wiki-skill installer
#
# Usage:
#   ./install/install.sh trae          [workspace-path]
#   ./install/install.sh hermes        [--replace]
#   ./install/install.sh claude-code   [workspace-path]
#
# Defaults:
#   trae        -> $PWD/.trae/skills/llm-wiki/SKILL.md
#   hermes      -> ~/.hermes/skills/research/llm-wiki-shared/SKILL.md
#                  (pass --replace to overwrite the bundled skill instead)
#   claude-code -> $PWD/.claude/llm-wiki.md
#
# The knowledge-base path inside SKILL.md (default /Users/Shared/obsidian-knowladge)
# must still be edited by the user after install if a different location is wanted.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILL_SRC="${ROOT_DIR}/skill/SKILL.md"

if [[ ! -f "${SKILL_SRC}" ]]; then
  echo "Error: ${SKILL_SRC} not found. Run this script from inside the repo." >&2
  exit 1
fi

agent="${1:-}"
if [[ -z "${agent}" ]]; then
  cat <<USAGE >&2
Usage:
  $0 trae          [workspace-path]
  $0 hermes        [--replace]
  $0 claude-code   [workspace-path]
USAGE
  exit 1
fi
shift

case "${agent}" in
  trae)
    workspace="${1:-${PWD}}"
    dest="${workspace}/.trae/skills/llm-wiki"
    mkdir -p "${dest}"
    cp "${SKILL_SRC}" "${dest}/SKILL.md"
    echo "Installed Trae skill -> ${dest}/SKILL.md"
    echo "Next: edit §2.1 of that file if your wiki path is not /Users/Shared/obsidian-knowladge/"
    ;;

  hermes)
    mode="${1:-shared}"
    if [[ "${mode}" == "--replace" ]]; then
      dest="${HOME}/.hermes/skills/research/llm-wiki"
    else
      dest="${HOME}/.hermes/skills/research/llm-wiki-shared"
    fi
    mkdir -p "${dest}"
    cp "${SKILL_SRC}" "${dest}/SKILL.md"
    echo "Installed Hermes skill -> ${dest}/SKILL.md"
    echo "Next: set WIKI_PATH in ~/.hermes/.env"
    ;;

  claude-code)
    workspace="${1:-${PWD}}"
    dest="${workspace}/.claude"
    mkdir -p "${dest}"
    cp "${SKILL_SRC}" "${dest}/llm-wiki.md"
    echo "Installed Claude Code skill -> ${dest}/llm-wiki.md"
    echo "Next: reference it from your CLAUDE.md, e.g.:"
    echo "  When asked to ingest / save to the wiki, follow .claude/llm-wiki.md."
    ;;

  *)
    echo "Unknown agent: ${agent}" >&2
    echo "Supported: trae | hermes | claude-code" >&2
    exit 1
    ;;
esac
