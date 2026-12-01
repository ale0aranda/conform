import { describe, expect, it } from "vitest";

import { parseCliArgs } from "../src/cli.js";
import { summarizeResults } from "../src/reporter.js";
import type { CheckResult } from "../src/types.js";

describe("parseCliArgs", () => {
	it("parses supported flags and a project path", () => {
		expect(parseCliArgs(["--json", "--version", "./project"])).toEqual({
			help: false,
			version: true,
			json: true,
			path: "./project",
		});
	});

	it("supports a path beginning with a dash after --", () => {
		expect(parseCliArgs(["--", "-project"]).path).toBe("-project");
	});

	it("rejects unknown options and multiple paths", () => {
		expect(() => parseCliArgs(["--wat"])).toThrow("Unknown option: --wat");
		expect(() => parseCliArgs(["one", "two"])).toThrow(
			"Only one project path can be provided.",
		);
	});
});

describe("summarizeResults", () => {
	const result = (status: CheckResult["status"]): CheckResult => ({
		id: status,
		name: status,
		status,
		message: "",
	});

	it("counts each status and prioritizes failures", () => {
		expect(
			summarizeResults([
				result("pass"),
				result("warn"),
				result("fail"),
				result("fail"),
			]),
		).toEqual({ passed: 1, warned: 1, failed: 2, status: "fail" });
	});

	it("returns pass for an empty result list", () => {
		expect(summarizeResults([])).toEqual({
			passed: 0,
			warned: 0,
			failed: 0,
			status: "pass",
		});
	});
});
