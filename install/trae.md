# Install for Trae

This guide installs the `llm-wiki` skill into a Trae workspace so it activates
inside that workspace whenever you talk about distilling things into a knowledge
base.

## 1. Prerequisites

- Trae installed, with workspace-level skills enabled
- A target directory where the knowledge base will live (default `/Users/Shared/obsidian-knowladge/` — see §2.1 of `SKILL.md` for why)
- (Optional) Obsidian installed, pointing to the same directory as a vault

## 2. Install the skill

### Option A: Install via the bundled installer

From the repository root:

```bash
./install/install.sh trae /path/to/your/trae-workspace
```

This copies `skill/SKILL.md` into `<workspace>/.trae/skills/llm-wiki/SKILL.md`.

### Option B: Manual install

```bash
cd <your-trae-workspace>
mkdir -p .trae/skills/llm-wiki
cp <repo>/skill/SKILL.md .trae/skills/llm-wiki/SKILL.md
```

### Option C: Install per user (multiple workspaces)

Trae skills are currently workspace-scoped; there is no global install path.
If you want the skill in several workspaces, copy the directory into each one,
or keep a source checkout and symlink:

```bash
# keep the canonical copy somewhere you control
git clone https://github.com/happybyr/llm-wiki-skill ~/src/llm-wiki-skill

# symlink into each workspace
ln -s ~/src/llm-wiki-skill/skill <your-workspace>/.trae/skills/llm-wiki
```

## 3. Set the wiki path

Open `.trae/skills/llm-wiki/SKILL.md` and edit §2.1 if your wiki lives somewhere
other than `/Users/Shared/obsidian-knowladge/`. Trae does not support environment
variables in skills, so the path must be written into the file.

## 4. Verify activation

Restart Trae (or reload the workspace) and start a new conversation. Say:

> 把上面的交流总结成知识，存进 obsidian

or

> ingest this article into the wiki

Trae should respond by first reading `SCHEMA.md`, `index.md`, and `log.md`.
If the wiki doesn't exist yet, it will offer to initialize it.

## 5. Trae caveats (also documented in §6.2 of SKILL.md)

- Workspace scope only — the skill is invisible from outside the workspace
  that contains `.trae/skills/llm-wiki/`.
- No env injection — the wiki path is hard-coded in `SKILL.md`.
- `Edit` / `Write` require a prior `Read` of the target file in the same session.
- `WebFetch` returns empty for private / authenticated URLs. For Gists, pass
  the raw URL form.

## 6. Troubleshooting

**The skill doesn't activate.**
Check that `.trae/skills/llm-wiki/SKILL.md` starts with a valid YAML frontmatter
containing `name:` and `description:`. Check that you fully reloaded the
workspace after copying the file.

**It tries to write to the wrong path.**
Edit §2.1 in `SKILL.md` to an absolute path.

**Chinese triggers don't fire.**
Use one of the phrasings in §1.2 of `SKILL.md`. If yours is missing, add it
and submit a PR.
