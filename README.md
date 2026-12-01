# conform

[![CI](https://github.com/ale0aranda/conform/actions/workflows/check.yml/badge.svg)](https://github.com/ale0aranda/conform/actions/workflows/check.yml)
[![npm version](https://img.shields.io/npm/v/@ale0aranda/conform)](https://www.npmjs.com/package/@ale0aranda/conform)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

`conform` is a CLI that checks whether a Node.js project follows a consistent
set of repository standards. It reports missing requirements and suggests how
to fix them.

## Requirements

- Node.js `>=22.13.0`
- A Node.js project using pnpm and `@ale0aranda/rules`

## Usage

Run it in the current project without installing it:

```sh
pnpm dlx @ale0aranda/conform
```

Or install it as a development dependency:

```sh
pnpm add -D @ale0aranda/conform
pnpm exec conform
```

Check a different project directory:

```sh
pnpm dlx @ale0aranda/conform ./path/to/project
```

### Options

```text
Usage: conform [options] [path]

Options:
  -h, --help     Show this help
  -v, --version  Show the installed version
      --json     Output results as JSON
```

The command exits with code `1` when a check fails, so it can be used in CI.
Invalid options exit with code `2`.

### JSON output

Use `--json` for scripts and CI integrations:

```sh
pnpm exec conform --json
```

The output contains the individual check results, including any suggested fix,
and a summary:

```json
{
  "results": [
    {
      "id": "package-json",
      "name": "package.json",
      "status": "pass",
      "message": "Project manifest detected"
    }
  ],
  "summary": {
    "passed": 1,
    "warned": 0,
    "failed": 0,
    "status": "pass"
  }
}
```

## Checks

`conform` currently checks for:

- A `package.json` manifest
- A pnpm lockfile
- The `@ale0aranda/rules` dependency
- Biome and TypeScript configuration files
- A Git repository
- Node.js `>=22.13.0`
- The `check`, `test`, and `build` package scripts

## Development

```sh
pnpm install
pnpm check
pnpm build
```

Releases are managed with [Changesets](https://github.com/changesets/changesets).
On the first release, configure the repository's `NPM_TOKEN` secret with an npm
access token that can publish `@ale0aranda/conform`. The release workflow opens
version pull requests and publishes packages after those pull requests are
merged.

## License

MIT
