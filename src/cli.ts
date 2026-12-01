import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { runChecks } from "./index.js";
import { reportResults, summarizeResults } from "./reporter.js";

interface CliOptions {
	help: boolean;
	version: boolean;
	json: boolean;
	path?: string;
}

class CliArgumentError extends Error {}

export function parseCliArgs(args: string[]): CliOptions {
	const options: CliOptions = {
		help: false,
		version: false,
		json: false,
	};
	const paths: string[] = [];
	let positionalOnly = false;

	for (const arg of args) {
		if (positionalOnly) {
			paths.push(arg);
			continue;
		}

		switch (arg) {
			case "--":
				positionalOnly = true;
				break;
			case "--help":
			case "-h":
				options.help = true;
				break;
			case "--version":
			case "-v":
				options.version = true;
				break;
			case "--json":
				options.json = true;
				break;
			default:
				if (arg.startsWith("-")) {
					throw new CliArgumentError(`Unknown option: ${arg}`);
				}
				paths.push(arg);
		}
	}

	if (paths.length > 1) {
		throw new CliArgumentError("Only one project path can be provided.");
	}

	if (paths[0]) {
		options.path = paths[0];
	}

	return options;
}

function renderHelp(): void {
	console.log(`Usage: conform [options] [path]

Check whether a Node.js project follows the configured repository standards.

Options:
  -h, --help     Show this help
  -v, --version  Show the installed version
      --json     Output results as JSON

If path is omitted, the current working directory is checked.`);
}

async function getVersion(): Promise<string> {
	const packageJson = JSON.parse(
		await readFile(new URL("../package.json", import.meta.url), "utf8"),
	) as { version: string };

	return packageJson.version;
}

export async function main(args = process.argv.slice(2)): Promise<number> {
	let options: CliOptions;

	try {
		options = parseCliArgs(args);
	} catch (error) {
		if (!(error instanceof CliArgumentError)) {
			throw error;
		}

		console.error(`Error: ${error.message}\nRun conform --help for usage.`);
		return 2;
	}

	if (options.help) {
		renderHelp();
		return 0;
	}

	if (options.version) {
		console.log(await getVersion());
		return 0;
	}

	const cwd = resolve(options.path ?? process.cwd());
	const results = await runChecks(cwd);

	if (options.json) {
		console.log(
			JSON.stringify({ results, summary: summarizeResults(results) }, null, 2),
		);
	} else {
		reportResults(results);
	}

	return results.some((result) => result.status === "fail") ? 1 : 0;
}

if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
	process.exitCode = await main();
}
