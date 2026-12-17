---
description: 'Three ways to help AI coding agents work with ngx-codemirror: install the skill, give your agent the llms.txt docs, or mention the library in your project instructions.'
---

# Working with AI

ngx-codemirror is a young library, so AI coding agents are unlikely to know much about it. Left on their own, they tend to guess at an API or fall back to wiring CodeMirror up by hand. There are three ways to fill that gap. Any one of them is enough, so pick the one that fits your tools:

1. [Install the ngx-codemirror skill](#_1-the-ngx-codemirror-skill)
2. [Give your agent the docs for agents](#_2-docs-for-agents)
3. [Mention ngx-codemirror in your project instructions](#_3-project-instructions)

## 1. The ngx-codemirror skill

The skill covers what an agent needs to write correct code with this library: which entry point to import from, how to configure editors through DI, how to read and change the text, which parts of the editor's UI take templates, and where the library stops and CodeMirror begins. Agents that support [skills](https://skills.sh), such as Claude Code, Codex and Cursor, pick it up on their own whenever they work on editor code.

To install it:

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

The skill itself is short. For anything beyond the essentials, it sends the agent back to these docs, so it stays up to date as the library changes.

## 2. Docs for agents

If your tool doesn't support skills, you can give it the docs directly. They're available in a few formats that agents read more easily than HTML:

| URL | Contents |
| --- | --- |
| [`/llms.txt`](https://ngx-codemirror.obsidiancodes.com/llms.txt) | A short overview of the library, with links to every page |
| [`/llms-full.txt`](https://ngx-codemirror.obsidiancodes.com/llms-full.txt) | All of the documentation in a single file |
| Any page URL ending in `.md` | That page as plain markdown, for example [`/guide/editor.md`](https://ngx-codemirror.obsidiancodes.com/guide/editor.md) |

Paste one of these links into the chat, or add it to your tool's documentation sources.

## 3. Project instructions

Most agents read a project instructions file, such as `AGENTS.md` or `CLAUDE.md`, at the start of every session. A short note there sends the agent to the docs on its own, so you don't have to remind it each time:

```md
## CodeMirror

This project uses CodeMirror 6 through `@obsidiancodes/ngx-codemirror`.
Before changing editor code, read https://ngx-codemirror.obsidiancodes.com/llms.txt and the pages it links to.
```
