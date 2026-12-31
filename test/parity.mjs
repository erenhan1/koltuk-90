// The rules are still the prototype's; only the tempo, the fading rate and the effect numbers have moved on.
// Plays the retimed prototype and the TypeScript engine side by side, same dice and same choices,
// and compares the full game state after every tick. Then checks the JSON content and the run length.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Game } from "../src/engine.ts";

const read = p => readFileSync(new URL(p, import.meta.url), "utf8");
const data = JSON.parse(read("../src/data/events.json"));
const html = read("../prototype/index-tempo.html");
let src = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));
// same tempo on both sides, so any difference is a difference in the rules
const engine = read("../src/engine.ts");
for (const k of ["MONTH_MS", "DAILY_CHANCE", "OPEN_RATE", "QUIET_RATE", "HOLD_AT"]) {
  const v = engine.match(new RegExp(k + " = ([\\d.]+)"))[1], re = new RegExp("\\b" + k + "\\s*=\\s*[\\d.]+");
  assert.ok(re.test(src), k); src = src.replace(re, k + "=" + v);
}
const rate = k => engine.match(new RegExp("\\b" + k + " = ([\\d.]+)"))[1], fade = /i\s*===\s*1\s*\?\s*0?\.7\s*:\s*0?\.45/;
assert.ok(fade.test(src), "fading"); src = src.replace(fade, `i===1?${rate("DECAY_ECO")}:${rate("DECAY")}`);
const dice = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const mk = () => ({ style: {}, children: [], attrs: {}, classList: { toggle() {}, add() {}, remove() {} }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; }, addEventListener() {}, querySelector: () => mk(), appendChild(c) { this.children.push(c); }, insertBefore() {}, removeChild() { this.children.pop(); }, focus() {}, get firstChild() { return null; }, set innerHTML(_) { this.children = []; } });
function prototype(rnd) {
  const els = {}, win = {}, M = Object.create(Math, { random: { value: rnd } });
  for (const k of Object.getOwnPropertyNames(Math)) if (k !== "random") Object.defineProperty(M, k, { value: Math[k] });
  const doc = { getElementById: i => els[i] ||= mk(), createElement: mk, createElementNS: mk, createTextNode: () => ({}), addEventListener() {} };
  new Function("document", "window", "setInterval", "setTimeout", "clearTimeout", "navigator", "Math", src + ";Object.assign(window.__g,{reset,openItem});")(doc, win, () => 0, () => 0, () => 0, {}, M);
  return { g: win.__g, els };
}
const KEYS = ["mi", "prog", "m", "bread", "gov", "inPower", "handled", "missed", "falls", "rescues", "done", "items", "mode", "lastF"];
const pick = S => JSON.stringify([...KEYS.map(k => S[k]), S.modal && S.modal.id, S.mec && [S.mec.left, S.mec.got, S.mec.need, S.mec.seats]]);

// wording, dates and channels are the prototype's; the effects were rebalanced and are checked in balance.mjs
const orig = prototype(Math.random).g, bare = d => JSON.stringify([...d.E, ...d.F].map(e => ({ ...e, o: e.o.map(o => [o[0], o[2]]) })));
assert.equal(bare(data), bare(orig));
const sameNumbers = g => { for (const [a, b] of [[g.E, data.E], [g.F, data.F]]) a.forEach((e, i) => e.o.forEach((o, k) => { o[1] = b[i].o[k][1].slice(); })); };

let ticks = 0, votes = 0, falls = 0;
for (let seed = 1; seed <= 60; seed++) {
  const { g: A, els } = prototype(dice(seed)), B = new Game(data, () => {}, dice(seed)), bot = dice(seed + 9999); sameNumbers(A);
  A.reset(); B.reset();
  let t = 0, busy = 0, wait = 0;
  while (B.S.mode !== "end") {
    A.tick(100); B.tick(100); t += 100; ticks++;
    const S = B.S;
    if (S.mode === "play" && S.modal) {
      const e = B.byId[S.modal.id], words = [e.t, e.x, ...e.o.map(o => o[0])].join(" ").split(/\s+/).length;
      if ((busy += 100) >= words / 200 * 60000 + 2500) { busy = 0; wait = 0; const i = Math.floor(bot() * e.o.length); A.choose(i); B.choose(i); }
    } else if (S.mode === "play") {
      busy = 0;
      // every fifth government is careless, so missed cards are covered too
      if ((wait += 100) >= (seed % 5 ? 1500 : 24000) && S.items.length) { wait = 0; A.openItem(A.S.items[0]); B.open(S.items[0]); }
    } else if (S.mode === "meclis" && (wait += 100) >= (seed % 3 ? 700 : 2600)) {
      wait = 0; votes++;
      A.persuade(els.mecSvg.children.find(c => c.attrs.class === "u")); B.persuade(S.mec.dots.find(d => d.st === "u"));
    } else if (S.mode === "fall") { t += 6000; falls++; A.comeBack(); B.comeBack(); }
    const a = pick(A.S), b = pick(B.S);
    if (a !== b) { console.error("seed", seed, "\nprototype", a, "\nengine   ", b); process.exit(1); }
  }
  assert.ok(data.E.every(e => B.S.done[e.id]), "a scripted event vanished");
}
console.log(`wording identical: ${data.E.length} + ${data.F.length} events`);
console.log(`rules identical: 60 full games, ${ticks} ticks, ${votes} persuasions, ${falls} falls, no event lost`);
