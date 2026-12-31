// Pressing one button blindly must not win, thinking must, and acting humanely after a tragedy must never cost the title.
import { readFileSync } from "node:fs"; import assert from "node:assert/strict"; import { Game } from "../src/engine.ts";
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), data = { ...read("../src/data/events.json"), N: read("../src/data/extras.json") }, chains = read("../src/data/chains.json");
const sum = o => o[1].reduce((a, b) => a + b, 0), all = [...data.E, ...data.F, ...data.N, ...chains.variants.filter(v => !v.art).map(v => ({ ...v, heavy: data.E.concat(data.N).find(e => e.id === v.id).heavy }))];
for (const e of all) for (const a of e.o) {
  assert.equal(a[1].length, 5, e.id); assert.ok(a[1].some(v => v < 0) && a[1].some(v => v > 0), `${e.id}: "${a[0]}" has no price or no gain`);
  for (const b of e.o) if (a !== b) { assert.ok(a[1].some((v, i) => v > b[1][i]), `${e.id}: "${a[0]}" is never worth it`); assert.ok(Math.abs(sum(a) - sum(b)) <= (e.heavy ? 11 : 7), `${e.id}: lopsided, ${sum(a)} against ${sum(b)}`); }
}
const dice = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const VOTES = [21, 71, 111], best = (e, f) => e.o.map(f).reduce((b, v, i, a) => v > a[b] ? i : b, 0);
const think = (e, S) => { const soon = (VOTES.map(m => m - S.mi).find(d => d >= 0) ?? 99) < 14 ? .9 : .3; return best(e, o => o[1].reduce((a, v, k) => a - Math.max(0, 45 - Math.min(100, S.m[k] + v)) ** 2 / 18 + v * .25, soon * o[1][2])); };
const STYLES = {
  "always first": () => 0, "always last": e => e.o.length - 1, "at random": (e, S, r) => Math.floor(r() * e.o.length), "always the people": e => best(e, o => o[1][2]), "always the money": e => best(e, o => o[1][1]),
  "thinks half the time": (e, S, r) => r() < .5 ? think(e, S) : Math.floor(r() * e.o.length), "thinks": think, "thinks, humane in tragedies": (e, S) => e.heavy ? 0 : think(e, S),
};
const N = 150, share = {};
for (const [name, f] of Object.entries(STYLES)) {
  const c = {}; let red = 0, votes = 0, falls = 0;
  for (let k = 0; k < N; k++) {
    let cur, end; const bot = dice(k + 5000), g = new Game(data, s => { if (s.k === "open") cur = s.e; if (s.k === "end") end = s.head.replace("Unvanınız: ", ""); }, dice(k + 1), chains); g.reset();
    while (g.S.mode !== "end") { g.tick(250); const S = g.S; if (S.mode === "play") { if (S.modal) g.choose(f(cur, S, bot)); else { const it = S.items.find(i => !i.auto); if (it) g.open(it); } } else if (S.mode === "meclis") g.persuade(S.mec.dots.find(d => d.st === "u")); else if (S.mode === "fall") g.comeBack(); }
    c[end] = (c[end] ?? 0) + 1; red += g.S.red; votes += g.S.rescues; falls += g.S.falls;
  }
  share[name] = (c["Devlet adamı"] ?? 0) / N; console.log(name.padEnd(28), JSON.stringify(c), `red ${(red / N).toFixed(0)}, votes ${(votes / N).toFixed(1)}, falls ${(falls / N).toFixed(1)}`);
}
for (const n of ["always first", "always last", "at random", "always the people", "always the money"]) assert.ok(share[n] < .05, n + " wins too often");
assert.ok(share["thinks"] > .4); assert.ok(share["thinks, humane in tragedies"] > .25, "humane players are punished");
