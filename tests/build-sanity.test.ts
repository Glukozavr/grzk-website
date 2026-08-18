import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, "..", "dist");
const indexPath = resolve(distDir, "index.html");

describe("build output", () => {
  it("produces a dist/index.html", () => {
    expect(existsSync(indexPath)).toBe(true);
  });

  it("includes the hero wordmark and every content section", () => {
    const html = readFileSync(indexPath, "utf-8");
    expect(html).toContain("glukozavr");
    expect(html).toContain('id="games"');
    expect(html).toContain('id="shows"');
    expect(html).toContain('id="books"');
    expect(html).toContain('id="tabletop"');
    expect(html).toContain('id="floating-objects"');
  });

  it("bundles a hashed JS entry and a stylesheet into dist/assets", () => {
    const assetsDir = resolve(distDir, "assets");
    expect(existsSync(assetsDir)).toBe(true);
    const files = readdirSync(assetsDir);
    expect(files.some((f) => f.endsWith(".js"))).toBe(true);
    expect(files.some((f) => f.endsWith(".css"))).toBe(true);
  });
});
