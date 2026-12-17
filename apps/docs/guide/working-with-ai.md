---
description: 'Three ways to help AI coding agents work with ngx-codemirror: install the skill, give your agent the llms.txt docs, or mention the library in your project instructions.'
---

# Working with AI

ngx-codemirror is new, so AI coding agents don't know it yet. Pick one of these:

1. [Install the ngx-codemirror skill](#_1-the-ngx-codemirror-skill)
2. [Give your agent the docs for agents](#_2-docs-for-agents)
3. [Mention ngx-codemirror in your project instructions](#_3-project-instructions)

## 1. The ngx-codemirror skill

Agents that support [skills](https://skills.sh), such as Claude Code, Codex and Cursor, load it on their own when they work on editor code. It covers entry points, configuration, reading and changing the text, templates and the library's limits, and links to these docs for the rest.

::: code-group

```bash [pnpm]
pnpm dlx skills add obsidiancodes/skills --skill ngx-codemirror
```

```bash [npm]
npx skills add obsidiancodes/skills --skill ngx-codemirror
```

```bash [bun]
bunx skills add obsidiancodes/skills --skill ngx-codemirror
```

:::

## 2. Docs for agents

Paste one of these links into the chat, or add it to your tool's documentation sources:

| URL | Contents |
| --- | --- |
| [`/llms.txt`](https://ngx-codemirror.obsidiancodes.com/llms.txt) | A short overview of the library, with links to every page |
| [`/llms-full.txt`](https://ngx-codemirror.obsidiancodes.com/llms-full.txt) | All of the documentation in a single file |
| Any page URL ending in `.md` | That page as plain markdown, for example [`/guide/editor.md`](https://ngx-codemirror.obsidiancodes.com/guide/editor.md) |

## 3. Project instructions

Add a note to the file your agent reads at the start of each session, such as `AGENTS.md` or `CLAUDE.md`:

```md
## CodeMirror

This project uses CodeMirror 6 through `@obsidiancodes/ngx-codemirror`.
Before changing editor code, read https://ngx-codemirror.obsidiancodes.com/llms.txt and the pages it links to.
```
