import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const src = fileURLToPath(new URL("../src/", import.meta.url));
const color = /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const blank = (text) => text.replace(/[^\n]/g, " ");

// Only the allowed values are blanked, so anything else on the same line is still checked.
// A meta tag cannot read CSS variables.
function colorLiterals(file, text) {
  const checked = (file === "styles/global.css"
    ? text.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[{;])(\s*--[\w-]+:[^;}]*)/gm, (_, start, declaration) => start + blank(declaration))
    : text)
    .replace(/<meta name="theme-color" content="[^"]*"/g, blank);
  return checked.split("\n").flatMap((line, index) => (color.test(line) ? [`src/${file}:${index + 1}`] : []));
}

test("colors are only defined as variables in global.css", () => {
  const literals = readdirSync(src, { recursive: true })
    .filter((file) => /\.(astro|css|ts)$/.test(file))
    .flatMap((file) => colorLiterals(file, readFileSync(join(src, file), "utf8")));
  assert.deepEqual(literals, [], "Use a variable from src/styles/global.css instead of a color literal");
});

test("only the allowed value is exempt, not the rest of its line", () => {
  assert.deepEqual(colorLiterals("styles/global.css", "  --shadow: 0 1px #000,\n    0 2px rgba(0, 0, 0, 0.1);"), []);
  assert.deepEqual(colorLiterals("styles/global.css", "  --a: #fff; color: #f00;"), ["src/styles/global.css:1"]);
  assert.deepEqual(colorLiterals("components/A.astro", "  --a: #fff;"), ["src/components/A.astro:1"]);
  assert.deepEqual(colorLiterals("components/A.astro", "mask-image: linear-gradient(#000, transparent);"), ["src/components/A.astro:1"]);
  assert.deepEqual(colorLiterals("styles/global.css", ":root { --a: #fff }\n.b { color: #f00; }"), ["src/styles/global.css:2"]);
  assert.deepEqual(colorLiterals("styles/global.css", "/* see --a: below */\n.b { color: #f00; }"), ["src/styles/global.css:2"]);
  assert.deepEqual(colorLiterals("layouts/A.astro", '<meta name="theme-color" content="#ffffff" /><p style="color: color(display-p3 1 0 0)">'), ["src/layouts/A.astro:1"]);
});
