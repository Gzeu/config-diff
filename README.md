# Config Diff

[![CI](https://github.com/gzeu/config-diff/actions/workflows/ci.yml/badge.svg)](https://github.com/gzeu/config-diff/actions/workflows/ci.yml)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Compare configuration blocks line by line and report added, removed and changed keys while masking secret values.

![Workbench](assets/screenshot-desktop.png)

_Interactive workbench — open `index.html` or enable GitHub Pages._

## Features

- Key-level added/removed/changed summary
- Masks secret-like values before display
- Detects pure formatting churn
- Strict mode for accidental key removal

## Quick start

```bash
git clone https://github.com/gzeu/config-diff.git
cd config-diff
npm test
node cli.js --help
```

## Usage

Analyze a file or stdin (text or JSON):

```bash
node cli.js sample.txt
node cli.js - --json < input.txt
node cli.js sample.txt --strict
```

Exit code is `1` in `--strict` mode when a `high` severity finding is present, otherwise `0`.

### CLI

```bash
node cli.js <path|-> [--json] [--strict] [--max-lines N]
```

### Library API

```js
import { analyze, formatText, formatJson } from "./src/core.js";

const report = analyze(sampleText);
console.log(formatText(report));
console.log(formatJson(report));
```

## Browser workbench

Open `index.html` locally (or enable GitHub Pages) for the interactive, offline workbench. No data leaves your browser.

## Development

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE). Security policy: [SECURITY.md](SECURITY.md).

---

## Related local-first tools

- [env-hygiene](https://github.com/Gzeu/env-hygiene)
- [sql-guard](https://github.com/Gzeu/sql-guard)
- [diff-pulse](https://github.com/Gzeu/diff-pulse)

Built as part of the local-first, zero-dependency toolkit family: deterministic CLI + browser workbench, no accounts or API keys.
## Architecture & system contract

This repository uses the v2 modular system layout:

- Pure pipeline: ingest → normalize → rules → score → report → baseline diff
- Modules: `src/rules.js` (rule registry), `src/engine.js` (deterministic engine), `src/report.js` (formatters + diff), `src/core.js` (public facade)
- CLI subcommands: `analyze`, `check`, `diff`, `fmt`, `init`, `help` with `--json`, `--strict`, `--format`, `--baseline`, `--max-lines`
- Machine-readable reports: versioned JSON, text, Markdown and SARIF
- Offline browser workbench with Analyze / Findings / Baseline / Report tabs sharing the same core as the CLI
- Full design, data contract and test matrix: `ARCHITECTURE.md` and `docs/SPEC.md`
