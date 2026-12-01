import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { checkPackageJson } from "../src/checks/package-json.js";
import { checkScripts } from "../src/checks/scripts.js";

describe("package checks", () => {
	let cwd: string;

	beforeEach(async () => {
		cwd = await mkdtemp(join(tmpdir(), "conform-test-"));
	});

	afterEach(async () => {
		await rm(cwd, { recursive: true, force: true });
	});

	it("reports an actionable failure when package.json is missing", async () => {
		const result = await checkPackageJson({ cwd });

		expect(result.status).toBe("fail");
		expect(result.suggestion).toContain("Create a package.json");
	});

	it("detects missing required scripts", async () => {
		await writeFile(join(cwd, "package.json"), JSON.stringify({ scripts: {} }));

		const result = await checkScripts({ cwd });

		expect(result.status).toBe("fail");
		expect(result.message).toBe("Missing scripts: check, test, build");
		expect(result.suggestion).toBeDefined();
	});

	it("passes when all required scripts exist", async () => {
		await writeFile(
			join(cwd, "package.json"),
			JSON.stringify({
				scripts: { check: "lint", test: "vitest", build: "tsup" },
			}),
		);

		const result = await checkScripts({ cwd });

		expect(result.status).toBe("pass");
	});
});
