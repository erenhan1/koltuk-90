// Every event and every option must have its picture, and nothing unused may travel with the game
import { readFileSync, readdirSync, statSync } from "node:fs";
const d = JSON.parse(readFileSync("src/data/events.json", "utf8")), all = [...(Array.isArray(d) ? d : Object.values(d).flat()), ...JSON.parse(readFileSync("src/data/extras.json", "utf8"))], SAME = { s33: "s8", s50: "s8" };
const need = new Set(all.flatMap(e => [e.id === "s50" ? "s8" : e.id, ...e.o.map((_, i) => `${SAME[e.id] ?? e.id}-${i}`)])), have = readdirSync("public/olay").map(f => f.replace(".webp", ""));
for (const v of JSON.parse(readFileSync("src/data/chains.json", "utf8")).variants) if (v.art) v.o.forEach((_, i) => need.add(i === 2 ? v.art : `${v.id}-${i}`));
const missing = [...need].filter(n => !have.includes(n)), unused = have.filter(n => !need.has(n)), big = have.filter(n => statSync(`public/olay/${n}.webp`).size > 7e4);
console.log(`${all.length} events, ${have.length} pictures; missing: ${missing.join(" ") || "none"}; unused: ${unused.join(" ") || "none"}; too big: ${big.join(" ") || "none"}`);
process.exit(missing.length || unused.length || big.length ? 1 : 0);
