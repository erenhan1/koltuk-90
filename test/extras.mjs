// The mid-size events: well-formed, about half of them in every game, none lost, and no light note next to a tragedy.
import { readFileSync } from "node:fs"; import assert from "node:assert/strict"; import { Game, END } from "../src/engine.ts";
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), data = { ...read("../src/data/events.json"), N: read("../src/data/extras.json") }, chains = read("../src/data/chains.json"), { E, N } = data;
const dice = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const words = s => s.split(/\s+/).length;
assert.equal(new Set([...E, ...data.F, ...N].map(e => e.id)).size, E.length + data.F.length + N.length);
for (const e of N) {
  assert.ok(e.mi >= 0 && e.mi < END && ["tel", "fax", "kapi", "evrak", "tv"].includes(e.ch), e.id); assert.equal(e.o.length, 2); assert.ok(e.o.every(o => o[0] && o[2]), e.id);
  assert.ok(words(e.x) <= (e.small ? 20 : 28), `${e.id}: ${words(e.x)} words`); assert.equal(e.heavy, e.auto);
  if (e.small) { const h = [...E, ...N].find(x => x.heavy && (x.mi === e.mi || x.mi === e.mi - 1)); assert.ok(!h, `${e.id} next to ${h?.id}`); }
}
const seen = {}, sizes = []; let after = 0, shown = 0;
for (let n = 1; n <= 1500; n++) {
  let last = null; const bot = dice(n + 333), g = new Game(data, s => { if (s.k === "open") { shown++; if (s.e.small && last?.heavy) after++; last = s.e; } }, dice(n), chains); g.reset();
  const x = g.S.extra, early = JSON.parse(JSON.stringify(g.snapshot())); sizes.push(x.length); x.forEach(id => seen[id] = (seen[id] ?? 0) + 1); let guard = 0;
  while (g.S.mode !== "end") {
    assert.ok(guard++ < 4e5, "stuck"); g.tick(200); const S = g.S; assert.ok(S.items.every(i => i.id[0] !== "n" || x.includes(i.id)));
    if (S.mode === "play") { if (S.modal) { if (!S.modal.auto && bot() < .15) g.later(); else g.choose(Math.floor(bot() * 2)); } else if (bot() < (n % 4 ? .3 : .01)) { const it = S.items.find(i => !i.auto); if (it) g.open(it); } }
    else if (S.mode === "meclis") g.persuade(S.mec.dots.find(d => d.st === "u")); else if (S.mode === "fall") g.comeBack();
  }
  for (const id of x) assert.ok(g.S.done[id] || g.byId[id].small, "lost: " + id);
  const h = new Game(data, () => {}, dice(n + 1), chains); assert.ok(h.restore({ ...early, mi: 50 })); assert.deepEqual(h.S.extra, x);
}
assert.equal(after, 0, "a light note straight after a tragedy");
const f = Object.values(seen).map(v => v / 1500); assert.equal(f.length, N.length, "never dealt"); assert.ok(Math.min(...f) > .35 && Math.max(...f) < .9, "uneven deal");
assert.ok(Math.min(...sizes) >= 30 && Math.max(...sizes) <= 40);
console.log(`extras: ${N.length} events, ${Math.min(...sizes)}-${Math.max(...sizes)} per game, each in ${Math.round(Math.min(...f) * 100)}-${Math.round(Math.max(...f) * 100)}% of games; light note straight after a tragedy: ${after} of ${shown} cards`);
