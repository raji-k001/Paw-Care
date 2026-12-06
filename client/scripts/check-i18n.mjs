import fs from "fs";

const load = (name) =>
  JSON.parse(fs.readFileSync(new URL(`../src/i18n/locales/${name}.json`, import.meta.url), "utf8"));

// { a: { b: "x" } } becomes ["a.b"]
const flat = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([key, value]) =>
    typeof value === "object" ? flat(value, `${prefix}${key}.`) : [`${prefix}${key}`]
  );

const en = new Set(flat(load("en")));
const ta = new Set(flat(load("ta")));
const missing = [...en].filter((key) => !ta.has(key));
const extra = [...ta].filter((key) => !en.has(key));

console.log(missing.length ? `Missing in Tamil (${missing.length}):\n  ${missing.join("\n  ")}` : "Tamil has every key ✓");
if (extra.length) console.log(`\nOnly in Tamil (remove or add to English):\n  ${extra.join("\n  ")}`);
process.exitCode = missing.length || extra.length ? 1 : 0;