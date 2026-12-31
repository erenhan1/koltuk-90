// Past decisions must change later cards, only the listed ones, and never offer an option that is simply better.
import { readFileSync } from "node:fs"; import assert from "node:assert/strict"; import { Game } from "../src/engine.ts";
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), data = { ...read("../src/data/events.json"), N: read("../src/data/extras.json") }, chains = read("../src/data/chains.json"), by = Object.fromEntries([...data.E, ...data.N].map(e => [e.id, e]));
const dice = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
for (const v of chains.variants) {
  assert.ok(by[v.id] && v.id); assert.equal(v.o.length, v.art ? 3 : by[v.id].o.length); assert.ok(v.art || v.o.every((o, i) => o[0] === by[v.id].o[i][0])); assert.ok(v.add.length > 20);
  for (const k in v.any) { assert.ok(by[k].mi < by[v.id].mi, k + " comes later than " + v.id); assert.ok(chains.notes[k][v.any[k]]); assert.ok(by[k].o[v.any[k]]); }
  for (const [l, f, h] of v.o) { assert.ok(l && (h || by[v.id].fn)); assert.equal(f.length, 5); }
  for (const a of v.o) for (const b of v.o) if (a !== b) assert.ok(a[1].some((x, i) => x < b[1][i]), `${v.id}: "${a[0]}" beats "${b[0]}" on every meter`);
}
for (const k in chains.notes) assert.equal(chains.notes[k].length, by[k].o.length);
for (const v of chains.variants) assert.equal(new Game(data, () => {}, Math.random, chains).recall(v.id).e, by[v.id]);
const seen = {}, plain = {}, sources = new Set(chains.variants.map(v => v.id));
for (let n = 1; n <= 2000; n++) {
  let shown = null; const r = dice(n), bot = dice(n + 7777), g = new Game(data, s => { if (s.k === "open") shown = s; }, r, chains); g.reset(); let guard = 0;
  while (g.S.mode !== "end") {
    assert.ok(guard++ < 4e5); g.tick(200); const S = g.S;
    if (S.mode === "play" && S.modal) {
      const { e, past } = shown, base = g.byId[e.id];
      if (!sources.has(e.id)) assert.equal(e, base, "an unlisted card changed: " + e.id);
      else if (past.length) { const i = chains.variants.findIndex(v => v.id === e.id && Object.entries(v.any).some(([k, o]) => S.chose[k] === o)); assert.equal(e.o, chains.variants[i].o); seen[i] = (seen[i] ?? 0) + 1; }
      else { assert.equal(e, base); plain[e.id] = (plain[e.id] ?? 0) + 1; }
      g.choose(Math.floor(bot() * e.o.length));
    } else if (S.mode === "play") { const it = S.items.find(i => !i.auto); if (it && bot() < .3) g.open(it); }
    else if (S.mode === "meclis") g.persuade(S.mec.dots.find(d => d.st === "u")); else if (S.mode === "fall") g.comeBack();
    if (n % 50 === 0 && guard % 400 === 0 && S.mode === "play") { const h = new Game(data, () => {}, r, chains); h.restore(JSON.parse(JSON.stringify(g.snapshot()))); if (S.mi < 132) assert.deepEqual(h.S.chose, S.chose); }
  }
}
assert.equal(Object.keys(seen).length, chains.variants.length, "a variant never appeared");
console.log("chains: 2000 games, returns per variant", chains.variants.map((v, i) => v.id + " " + JSON.stringify(v.any) + ": " + seen[i]).join(", "), "| original card kept when nothing was decided:", JSON.stringify(plain));
