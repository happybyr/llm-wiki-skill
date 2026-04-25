#!/usr/bin/env node
/**
 * llm-wiki-skill installer
 *
 * Usage:
 *   npx github:happybyr/llm-wiki-skill trae          [workspace-path]
 *   npx github:happybyr/llm-wiki-skill hermes        [--replace]
 *   npx github:happybyr/llm-wiki-skill claude-code   [workspace-path]
 *
 * Defaults:
 *   trae        -> <cwd>/.trae/skills/llm-wiki/SKILL.md
 *   hermes      -> ~/.hermes/skills/research/llm-wiki-shared/SKILL.md
 *                  (pass --replace to overwrite the bundled skill instead)
 *   claude-code -> <cwd>/.claude/llm-wiki.md
 *
 * The knowledge-base path inside SKILL.md (default /Users/Shared/obsidian-knowladge)
 * must still be edited by the user after install if a different location is wanted.
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SKILL_SRC = path.join(ROOT, 'skill', 'SKILL.md');

function die(msg, code = 1) {
  process.stderr.write(`${msg}\n`);
  process.exit(code);
}

function usage() {
  process.stderr.write([
    'Usage:',
    '  llm-wiki-skill trae          [workspace-path]',
    '  llm-wiki-skill hermes        [--replace]',
    '  llm-wiki-skill claude-code   [workspace-path]',
    '',
  ].join('\n'));
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copySkill(dest) {
  if (!fs.existsSync(SKILL_SRC)) {
    die(`Error: ${SKILL_SRC} not found. Is the package intact?`);
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(SKILL_SRC, dest);
}

function main(argv) {
  const agent = argv[0];
  if (!agent) {
    usage();
    process.exit(1);
  }

  const rest = argv.slice(1);

  switch (agent) {
    case 'trae': {
      const workspace = rest[0] || process.cwd();
      const dest = path.join(workspace, '.trae', 'skills', 'llm-wiki', 'SKILL.md');
      copySkill(dest);
      console.log(`Installed Trae skill -> ${dest}`);
      console.log('Next: edit §2.1 of that file if your wiki path is not /Users/Shared/obsidian-knowladge/');
      break;
    }

    case 'hermes': {
      const replace = rest.includes('--replace');
      const dir = replace
        ? path.join(os.homedir(), '.hermes', 'skills', 'research', 'llm-wiki')
        : path.join(os.homedir(), '.hermes', 'skills', 'research', 'llm-wiki-shared');
      const dest = path.join(dir, 'SKILL.md');
      copySkill(dest);
      console.log(`Installed Hermes skill -> ${dest}`);
      console.log('Next: set WIKI_PATH in ~/.hermes/.env');
      break;
    }

    case 'claude-code': {
      const workspace = rest[0] || process.cwd();
      const dest = path.join(workspace, '.claude', 'llm-wiki.md');
      copySkill(dest);
      console.log(`Installed Claude Code skill -> ${dest}`);
      console.log('Next: reference it from your CLAUDE.md, e.g.:');
      console.log('  When asked to ingest / save to the wiki, follow .claude/llm-wiki.md.');
      break;
    }

    default:
      die(`Unknown agent: ${agent}\nSupported: trae | hermes | claude-code`, 1);
  }
}

main(process.argv.slice(2));
