import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

describe("package metadata", () => {
  it("keeps package.json, server.json, and the CLI on the same version", () => {
    const pkg = JSON.parse(read("package.json"));
    const server = JSON.parse(read("server.json"));
    const cli = read("src/cli.ts");
    const mcp = read("src/mcp.ts");
    assert.equal(pkg.version, server.version);
    assert.equal(pkg.version, server.packages[0].version);
    assert.match(cli, new RegExp(`const VERSION = "${pkg.version}"`));
    assert.match(mcp, new RegExp(`const VERSION = "${pkg.version}"`));
    assert.equal(pkg.mcpName, server.name);
    assert.equal(pkg.bugs.url, "https://github.com/vjyavatar/recallferry/issues");
  });

  it("does not describe the registry manifest as unpublished", () => {
    const readme = read("README.md");
    const layout = read("docs/layout.md");
    const mcp = read("docs/mcp.md");
    for (const text of [readme, layout, mcp]) {
      assert.equal(text.includes("prepared for a future publish"), false);
      assert.equal(text.includes("prepared for a future MCP registry publish"), false);
    }
    assert.match(readme, /0\.3\.0/);
    assert.match(readme, /0\.3\.1/);
  });
});
