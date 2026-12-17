# ngx-codemirror

CodeMirror 6 for Angular. Configure editors through dependency injection, read their state as signals, and use Angular templates for panels, tooltips, lint messages, completion info, fold placeholders, search panels and diff controls.

[Docs](https://ngx-codemirror.obsidiancodes.com) · [Live demo](https://obsidiancodes.github.io/ngx-codemirror-examples/) · [Examples](https://github.com/ObsidianCodes/ngx-codemirror-examples) · [npm](https://www.npmjs.com/package/@obsidiancodes/ngx-codemirror)

```bash
npm install @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view @codemirror/commands
```

[Getting started](https://ngx-codemirror.obsidiancodes.com/guide/getting-started) has your first editor in three steps. The library isn't at 1.0 yet, so the API can change between versions.

## In this repo

| Folder | What it is |
| --- | --- |
| [`packages/ngx-codemirror`](packages/ngx-codemirror) | The library |
| [`apps/docs`](apps/docs) | The docs site (VitePress) |
| [`apps/demo`](apps/demo) | A demo app for trying changes to the library |

## Development

You need Node 24 or newer and pnpm.

```bash
pnpm install
pnpm nx serve demo    # demo app
pnpm nx serve docs    # docs site
pnpm nx run-many -t lint test build typecheck
```

## Contributing

Everybody is welcome. Please open an issue first: see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
