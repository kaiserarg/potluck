// Takes over a commit of Packrat, the memory: node scripts/packrat.ts COMMIT
// A copy, because Node doesn't run TypeScript from node_modules. Its tests stay in its own repository.
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repository = "https://github.com/kaiserarg/packrat";
const commit = process.argv[2] ?? "";
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error("Give the whole id of a commit.");
const from = mkdtempSync(join(tmpdir(), "packrat-"));
const to = fileURLToPath(new URL("../packrat/", import.meta.url));
try {
	execFileSync("git", ["clone", "--quiet", repository, from], { stdio: "inherit" });
	execFileSync("git", ["-C", from, "checkout", "--quiet", commit], { stdio: "inherit" });
	rmSync(to, { recursive: true, force: true });
	for (const name of ["package.json", "src"]) cpSync(join(from, name), join(to, name), { recursive: true });
	writeFileSync(
		join(to, "README.md"),
		`# A copy of Packrat\n\nFrom ${repository} at ${commit}. Don't change it here: change it there, and run \`node scripts/packrat.ts COMMIT\`.\n`,
	);
} finally {
	rmSync(from, { recursive: true, force: true });
}
