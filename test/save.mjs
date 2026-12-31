// A game that is closed and opened again and again must end exactly like the same game played in one go.
import { readFileSync } from "node:fs"; import assert from "node:assert/strict"; import { Game, END } from "../src/engine.ts";
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), data = { ...read("../src/data/events.json"), N: read("../src/data/extras.json") }, chains = read("../src/data/chains.json");
const dice = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const through = o => JSON.parse(JSON.stringify(o)), met = { play: 0, waiting: 0, meclis: 0, midVote: 0, fall: 0, grave: 0 }; let saves = 0, cards = 0, sample;
function play(n, closing) {
  const r = dice(n), bot = dice(n + 555), when = dice(n + 99); let end = null, fell = null, vote = 0; const on = s => { if (s.k === "end") end = s; if (s.k === "fall") fell = s; if (s.k === "vote") vote++; };
  let g = new Game(data, on, r, chains); g.reset();
  for (let guard = 0; g.S.mode !== "end"; guard++) {
    assert.ok(guard < 4e5); g.tick(200); const S = g.S;
    if (S.mode === "play") { if (S.modal) { if (!S.modal.auto && bot() < .1) g.later(); else g.choose(Math.floor(bot() * 2)); } else if (bot() < (n % 3 ? .3 : .02)) { const it = S.items.find(i => !i.auto); if (it) g.open(it); } }
    else if (S.mode === "meclis") { if (bot() < .06 * (1 + n % 4)) g.persuade(S.mec.dots.find(d => d.st === "u")); } else if (S.mode === "fall" && bot() < .2) g.comeBack();
    if (!closing || g.S.mode === "end" || g.S.modal || when() > .03) continue;
    const kept = through(g.snapshot()), m = g.S.mode, before = fell, h = new Game(data, on, r, chains); fell = null; vote = 0;
    assert.ok(h.restore(kept)); assert.deepEqual(through(h.snapshot()), kept); saves++; met[m]++; if (kept.items.length) met.waiting++; if (kept.mec?.got) met.midVote++; if (kept.grave) met.grave++;
    assert.equal(vote, m === "meclis" ? 1 : 0); assert.deepEqual(fell, m === "fall" ? before : null); if (m !== "fall") fell = before; if (m === "play") sample = kept; g = h;
  }
  assert.equal(g.snapshot(), null, "a finished game must not come back"); const { modal, ...S } = g.S; return { S, end };
}
for (let n = 1; n <= 500; n++) assert.deepEqual(play(n, true), play(n, false), "game " + n);
for (const [k, v] of Object.entries(met)) assert.ok(v > 20, `${k} was hardly tried: ${v}`);
// closed with a card on the desk: the card waits again with the time it had, a tragedy opens again by itself
for (let n = 1; n <= 200; n++) {
  const g = new Game(data, () => {}, dice(n), chains), bot = dice(n + 1); g.reset();
  for (let k = 0; k < 4000 && g.S.mode === "play"; k++) {
    g.tick(200); if (g.S.mode === "play" && !g.S.modal) { const it = g.S.items.find(i => !i.auto); if (it && bot() < .3) g.open(it); } if (!g.S.modal) continue;
    const it = g.S.modal, h = new Game(data, () => {}, dice(n), chains); assert.ok(h.restore(through(g.snapshot()))); assert.equal(h.S.modal, null); assert.deepEqual(h.S.items.find(x => x.id === it.id), { ...it }); cards++;
    if (it.auto) { h.tick(100); assert.equal(h.S.modal?.auto, true); } g.choose(0);
  }
}
// damaged or foreign data is refused, and leaves the game as it was
const bad = [null, undefined, 5, "x", [], {}, { ...sample, v: 0 }, { ...sample, v: undefined }, { ...sample, m: [1, 2] }, { ...sample, m: [1, 2, 3, 4, null] }, { ...sample, mi: "3" }, { ...sample, mi: END }, { ...sample, mi: -1 }, { ...sample, items: null }, { ...sample, items: [null] }, { ...sample, extra: 3 }, { ...sample, mode: "meclis", mec: null }, { ...sample, mode: "fall", fell: null }, { ...sample, mode: "end" }, { ...sample, mode: "start" }, { ...sample, chose: null }];
for (const d of bad) { const g = new Game(data, () => assert.fail("touched"), dice(1), chains); assert.equal(g.restore(d), false, JSON.stringify(d)?.slice(0, 80)); assert.equal(g.S.mode, "start"); }
{ const g = new Game(data, () => {}, dice(1), chains); assert.ok(g.restore({ ...sample, items: [{ id: "gone", left: 5, auto: true }], extra: ["gone", "n1"] })); assert.deepEqual([g.S.items, g.S.extra], [[], ["n1"]]); g.tick(100); }
console.log(`save: 500 games closed ${saves} times end like the unbroken ones (${JSON.stringify(met)}); ${cards} open cards came back; ${bad.length} damaged saves refused`);
