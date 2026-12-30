// How long a full game takes, including the interface's own pauses:
// 0.45 s of ringing before a scripted card and up to 1.6 s of front page.
import { readFileSync } from "node:fs";
import { Game } from "../src/engine.ts";
const data = JSON.parse(readFileSync(new URL("../src/data/events.json", import.meta.url), "utf8"));
const CUE = 450, PAPER = 1600, SKIP = 1500;
function play(wpm, think) {
  let t = 0, cue = 0, paper = 0, at = 0, from = 0, state = "";
  const g = new Game(data, s => {
    if (s.k === "spawn" && (s.e.auto || s.e.fn)) cue = t + CUE;
    if (s.k === "headline" && !g.S.modal) paper = t + PAPER;
    if (s.k === "open" || s.k === "vote" || s.k === "fall") paper = 0;
  });
  g.reset();
  while (g.S.mode !== "end") {
    t += 100; g.holdCards = t < cue || t < paper; g.tick(100);
    const S = g.S, now = S.mode + (S.modal?.id ?? "") + (S.items.length > 0);
    if (now !== state) { state = now; from = t; }
    at = t - from;
    if (S.mode === "play" && S.modal) {
      const e = g.byId[S.modal.id], w = [e.t, e.x, ...e.o.map(o => o[0])].join(" ").split(/\s+/).length;
      if (at >= w / wpm * 60000 + think) g.choose(Math.floor(Math.random() * e.o.length));
    } else if (S.mode === "play") { const it = S.items.find(i => !i.auto); if (it && at >= SKIP) g.open(it); }
    else if (S.mode === "meclis") { if (at >= 700) { from = t; g.persuade(S.mec.dots.find(d => d.st === "u")); } }
    else if (S.mode === "fall" && at >= 6000) g.comeBack();
  }
  return t / 60000;
}
for (const [name, wpm, think] of [["fast reader   ", 260, 1500], ["average reader", 200, 2500], ["slow reader   ", 150, 4000]]) {
  const r = Array.from({ length: 200 }, () => play(wpm, think)).sort((a, b) => a - b), q = p => r[Math.floor(p * 199)].toFixed(1);
  console.log(`${name} median ${q(.5)} min, 90th percentile ${q(.9)} min, under 12 min: ${Math.round(r.filter(x => x < 12).length / 2)}%`);
}
