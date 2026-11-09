// One-off: remove CSS rules whose classes are no longer used in src/ or index.html.
// Usage: node scripts/purge-css.mjs  (rewrites src/index.css in place)
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const cssPath = path.join(root, "src/index.css");
const files = [];
const walk = (dir) => { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(tsx?|html)$/.test(f)) files.push(p); } };
walk(path.join(root, "src"));
files.push(path.join(root, "index.html"));
const source = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
const tokens = new Set(source.match(/[A-Za-z0-9_-]+/g));
const SAFE = [/^tile-\d$/, /^revealed$/, /^is-/, /^lenis/, /^dark$/];
const used = (cls) => tokens.has(cls) || SAFE.some((r) => r.test(cls));

const css = fs.readFileSync(cssPath, "utf8");
const ast = postcss.parse(css);
let removed = 0;
ast.walkRules((rule) => {
  if (rule.parent?.type === "atrule" && /keyframes/.test(rule.parent.name)) return;
  const keep = rule.selectors.filter((sel) => {
    const classes = sel.match(/\.(?:\\.|[A-Za-z0-9_-])+/g) || [];
    return classes.every((c) => used(c.slice(1).replace(/\\/g, "")));
  });
  if (keep.length === 0) { rule.remove(); removed++; }
  else if (keep.length !== rule.selectors.length) rule.selectors = keep;
});
// Drop empty at-rules (media/supports/layer) left behind.
let changed = true;
while (changed) { changed = false; ast.walkAtRules((at) => { if (["media", "supports", "layer"].includes(at.name) && at.nodes && at.nodes.length === 0) { at.remove(); changed = true; } }); }
// Drop keyframes nobody references any more.
const remaining = ast.toString();
ast.walkAtRules(/keyframes$/, (at) => {
  const name = at.params.trim();
  const refs = remaining.split(name).length - 1;
  if (refs <= 1 && !tokens.has(name) && !/animate-/.test(name)) at.remove();
});
fs.writeFileSync(cssPath, ast.toString());
console.log("rules removed:", removed, "size:", fs.statSync(cssPath).size);
