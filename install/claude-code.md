# Install for Claude Code

> **Status:** Not yet validated. Section §6.4 of `SKILL.md` is a placeholder.
> Send a PR if you've tested this in practice.

Claude Code discovers skills via `CLAUDE.md` at the workspace root (or
subdirectories). This guide shows how to expose the llm-wiki skill so Claude
Code picks it up automatically when you open your wiki directory or any
workspace that references it.

## 1. Install the skill

Two common layouts:

### Layout A — install into the wiki directory itself

```bash
cd /Users/Shared/obsidian-knowladge
cp <repo>/skill/SKILL.md ./CLAUDE.md
```

Pros: self-contained, travels with the wiki.
Cons: pollutes the Obsidian vault with a CLAUDE.md file (but it won't be
treated as a wiki page since it's at the root and not in a Layer-2 subfolder).

### Layout B — install into a workspace that operates on the wiki

```bash
cd <your-workspace>
mkdir -p .claude
cp <repo>/skill/SKILL.md .claude/llm-wiki.md
```

Then reference it from the workspace's `CLAUDE.md`:

```markdown
## Skills

When asked to ingest / distill / save to the wiki, follow
`.claude/llm-wiki.md`.
```

## 2. Set the wiki path

Edit §2.1 of the copied SKILL to point to your wiki directory.
Claude Code does not expand `~` reliably across OS contexts, so prefer an
absolute path such as the default `/Users/Shared/obsidian-knowladge/`.

## 3. Fill in the §6.4 Claude Code section

The skill currently leaves §6.4 empty. Complete the adapter table:

```
| Semantic verb            | Claude Code tool |
|--------------------------|------------------|
| Read a file              | Read             |
| Search by content        | Grep             |
| Search by filename       | Glob             |
| Write / overwrite a file | Write            |
| Edit a file (partial)    | Edit             |
| Create a directory       | Bash + mkdir -p  |
| Fetch web page to MD     | WebFetch         |
| Execute command / script | Bash             |
| Path resolution          | Absolute paths   |
```

Also note any Claude-Code-specific caveats:

- Permission prompts for `Bash` / `Write` on first use.
- Auto-loaded `CLAUDE.md` hierarchy (nearest to the working directory wins).
- Long-running commands should use `run_in_background`.

Submit a PR so others benefit.

## 4. Verify

Open the wiki or workspace in Claude Code. In a new chat, say:

> Please ingest <URL> into the wiki.

Claude Code should read the SKILL, orient itself, and proceed.
