import assert from "node:assert/strict";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkExtensionSyntax } from "../src/syntax-check.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = resolve(root, "..", "..");
const tempDir = join(repoRoot, ".tmp", "r4-runner-syntax-check");

const fixtures = [
  {
    name: "valid-extension",
    ok: true,
    source: `export const dreamCanvasExtension = {
  id: "syntax-check-valid",
  drawEntity({ ctx, rect, helpers }) {
    helpers.strokeRect(ctx, rect, "#fff", 1);
    return true;
  }
};
export default dreamCanvasExtension;
`,
  },
  {
    name: "invalid-extension",
    ok: false,
    source: `export const dreamCanvasExtension = {
  id: "syntax-check-invalid",
  drawEntity() {
    return ;
  },
  broken:
};
export default dreamCanvasExtension;
`,
  },
];

await rm(tempDir, { force: true, recursive: true });
await mkdir(tempDir, { recursive: true });

try {
  for (const fixture of fixtures) {
    const acornResult = checkExtensionSyntax(fixture.source);
    assert.equal(acornResult.ok, fixture.ok, `${fixture.name} acorn result changed`);

    const filePath = join(tempDir, `${fixture.name}.mjs`);
    await writeFile(filePath, fixture.source, "utf8");
    const nodeResult = spawnSync(process.execPath, ["--check", filePath], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(nodeResult.status === 0, fixture.ok, `${fixture.name} node --check result changed`);
    assert.equal(acornResult.ok, nodeResult.status === 0, `${fixture.name} acorn/node parity changed`);
  }
} finally {
  await rm(tempDir, { force: true, recursive: true });
}

console.log("r4-runner syntax-check parity passed");
