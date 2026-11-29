import { it, expect } from "vitest";
import { createRequire } from "node:module";
import { mkdtemp, writeFile, rm, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const resolverRequire = createRequire(
  require.resolve("@rollup/plugin-node-resolve"),
);
const merge = resolverRequire("deepmerge");
it("does not poison a merged object's prototype from either input", () => {
  const payload = JSON.parse('{"__proto__":{"polluted":"yes"}}');
  for (const result of [
    merge(payload, {}),
    merge(Object.create(null), payload),
    merge(payload, payload),
    merge({ nested: payload }, {}).nested,
  ]) {
    expect(Object.getPrototypeOf(result)).toBe(Object.prototype);
    expect(result.polluted).toBeUndefined();
    expect(Object.prototype).not.toHaveProperty("polluted");
  }
});
it("retains nested values, array, symbol and custom-merge behavior used by callers", () => {
  const symbol = Symbol("option");
  const left = { nested: { a: 1 }, values: [1], [symbol]: "kept" };
  const result = merge(left, { nested: { b: 2 }, values: [2] });
  expect(result.nested).toEqual({ a: 1, b: 2 });
  expect(result.values).toEqual([1, 2]);
  expect(result[symbol]).toBe("kept");
  expect(left.nested).toEqual({ a: 1 });
  expect(
    merge(
      { values: [1] },
      { values: [2] },
      {
        customMerge: (key: string) =>
          key === "values" ? (_: unknown, b: unknown) => b : undefined,
      },
    ).values,
  ).toEqual([2]);
});
it("traces and archives files through Nitro's real dependency callers", async () => {
  const nitroRequire = createRequire(import.meta.resolve("nitropack"));
  const { nodeFileTrace } = nitroRequire("@vercel/nft");
  // archiver >= 8 exports archive classes; older versions export a factory.
  const archiverModule = nitroRequire("archiver");
  const createZip = () =>
    typeof archiverModule === "function"
      ? archiverModule("zip")
      : new archiverModule.ZipArchive();
  const dir = await mkdtemp(join(tmpdir(), "funnel-dependency-"));
  try {
    await mkdir(join(dir, "dynamic"));
    await writeFile(
      join(dir, "entry.js"),
      'require("./helper.js"); module.exports = name => require("./dynamic/" + name + ".js");',
    );
    await writeFile(join(dir, "dynamic", "one.js"), "module.exports = 1;");
    await writeFile(join(dir, "dynamic", "two.js"), "module.exports = 2;");
    await writeFile(join(dir, "helper.js"), "module.exports = 42;");
    const nftRequire = createRequire(nitroRequire.resolve("@vercel/nft"));
    const { glob } = nftRequire("glob");
    expect((await glob("*.js", { cwd: dir })).sort()).toEqual([
      "entry.js",
      "helper.js",
    ]);
    await expect(
      glob("**/*", { cwd: dir, signal: AbortSignal.abort() }),
    ).rejects.toThrow();
    const traced = await nodeFileTrace([join(dir, "entry.js")], { base: dir });
    expect(traced.fileList.has("entry.js")).toBe(true);
    expect(traced.fileList.has("helper.js")).toBe(true);
    expect(traced.fileList.has("dynamic/one.js")).toBe(true);
    expect(traced.fileList.has("dynamic/two.js")).toBe(true);
    const archive = createZip();
    const chunks: Buffer[] = [];
    const ended = new Promise<void>((resolve, reject) => {
      archive.on("data", (data: Buffer) => chunks.push(data));
      archive.on("end", resolve);
      archive.on("error", reject);
    });
    archive.glob("*.js", { cwd: dir });
    await archive.finalize();
    await ended;
    const zip = Buffer.concat(chunks);
    expect(zip.readUInt32LE(0)).toBe(0x04034b50);
    expect(zip.includes(Buffer.from("entry.js"))).toBe(true);
    expect(zip.includes(Buffer.from("helper.js"))).toBe(true);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
