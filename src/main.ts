import "@fontsource/jersey-15/latin-400.css"; import "@fontsource/jersey-15/latin-ext-400.css";
import "@fontsource/vt323/latin-400.css"; import "@fontsource/vt323/latin-ext-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css"; import "@fontsource/ibm-plex-mono/latin-ext-500.css";
import "./style.css";
import data from "./data/events.json";
import extras from "./data/extras.json";
import chains from "./data/chains.json";
import { Game, MN, RED, TTL, VOTE_MS, breadStr, dateStr, type Chains, type Channel, type Effects, type GameEvent, type Memory, type Signal } from "./engine.ts";
import { CHANNELS, HIT, cardCanvas, createRoom, drawCard, optionArt, preload } from "./scene/painted.ts";
import { createParliament } from "./scene/parliament.ts";
import { gazete } from "./paper/gazete.ts";
import * as snd from "./sound.ts";
import { setUpInstall } from "./install.ts";
import { forget, keep, kept } from "./save.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const CH: Record<Channel, string> = { tv: "Televizyon", tel: "Kırmızı telefon", fax: "Faks", kapi: "Kapı", evrak: "Evrak" };
const CUE_MS = 450, PAPER_MS = 1600, NOTE_MS = 1000, GUARD_MS = 300, SAVE_MS = 2000;
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Local trial (?dene): only the cards that remember each other, so a chain can be felt in two minutes. Not in the published build.
const trial = import.meta.env.DEV && new URLSearchParams(location.search).has("dene");
const all = { ...data, N: extras } as unknown as { E: GameEvent[]; F: GameEvent[]; N: GameEvent[] };
const game = new Game(trial ? { E: all.E.filter(e => e.id in chains.notes || chains.variants.some(v => v.id === e.id)), F: [], N: all.N } : all, on, Math.random, chains as unknown as Chains);
const S = game.S;
const room = createRoom($<HTMLCanvasElement>("room")), hall = createParliament($<HTMLCanvasElement>("hall"));
let card: GameEvent | null = null, cardAt = 0, cueUntil = 0, paperUntil = 0, paperHeavy = false, pageAt = 0, time = 0, unsaved = false, savedAt = 0;

// ---------- fixed pieces ----------
$("meters").innerHTML = MN.map((n, i) => `<div class="meter" id="mt${i}"><span class="n">${n}</span><b id="mv${i}"></b><span class="bar"><i id="mb${i}"></i></span><span class="d" id="md${i}"></span></div>`).join("");
const spots = Object.fromEntries(CHANNELS.map(ch => {
  const b = document.createElement("button"), [x, y, w, h] = HIT[ch]; b.type = "button"; b.dataset.ch = ch;
  b.style.cssText = `left:${x / 3.2}%;top:${y / 1.8}%;width:${w / 3.2}%;height:${h / 1.8}%`;
  b.innerHTML = "<span></span>"; b.onclick = () => game.answer(ch); $("spots").append(b); return [ch, b];
})) as Record<Channel, HTMLButtonElement>;
$("art").append(cardCanvas());
const show = (id: string, v: boolean) => $(id).classList.toggle("show", v);

// ---------- signals from the rules ----------
function on(s: Signal) {
  unsaved = true;
  switch (s.k) {
    case "reset": ["ovStart", "ovEv", "ovMec", "ovFall", "ovEnd"].forEach(id => show(id, false)); hidePaper(); closePage(); $("log").replaceChildren(); card = null; snd.stopAll(); break;
    case "spawn": preload(game.recall(s.e.id).e); snd.ring(s.e.ch, s.e.heavy); if (s.e.auto || s.e.fn) cueUntil = performance.now() + CUE_MS; break;
    case "open": snd.answered(); openCard(s.e, s.auto, s.past); break;
    case "close": card = null; show("ovEv", false); break;
    case "effects": if (!s.heavy) badges(s.eff); break;
    case "log": addLog(s.text); break;
    case "headline": frontPage(s.text, s.eff, s.e); break;
    case "vote": openVote(); snd.hall(true); break;
    case "persuaded": $("mecS").textContent = s.text; snd.persuaded(); if (S.mec && S.mec.got >= S.mec.need) snd.won(); break;
    case "voteEnd": show("ovMec", false); hall.end(); snd.hall(false); break;
    case "fall":
      hidePaper(); $("fallD").textContent = game.now(); $("fallH").textContent = s.head; $("fallX").textContent = s.text;
      $("fallL").replaceChildren(...s.list.map(t => Object.assign(document.createElement("li"), { textContent: t })));
      $("bBack").textContent = s.last ? "Karneyi gör" : "Yeniden hükümeti kur"; show("ovFall", true); snd.paper(); $("bBack").focus(); break;
    case "end":
      show("ovFall", false); show("ovEv", false); hidePaper(); $("endH").textContent = s.head; $("endX").textContent = s.text; $("bCopy").textContent = "Sonucu kopyala";
      $("endS").innerHTML = s.stats.map(r => `<div>${r[0]}<b>${r[1]}</b></div>`).join(""); show("ovEnd", true); if (!trial) forget(); break;
  }
}
function openCard(e: GameEvent, auto: boolean, past: Memory[]) {
  hidePaper(); card = e; cardAt = performance.now();
  $("evSrc").textContent = CH[e.ch]; $("evDate").textContent = dateStr(S.mi); $("evT").textContent = e.t; $("evX").textContent = e.x;
  $("evB").hidden = !past.length;
  $("evB").replaceChildren(...past.map(p => { const li = document.createElement("li"), b = document.createElement("b"); b.textContent = p.date; li.append(b, " " + p.text); return li; }));
  $("card").className = `sheet card ${e.ch}${e.heavy ? " heavy" : ""} pic${past.length ? " past" : ""}`;
  $("ovEv").classList.toggle("heavy", e.heavy); $("evLater").hidden = auto;
  $("evO").replaceChildren(...e.o.map((o, i) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = o[0];
    const src = optionArt(e, i); if (src) { const im = new Image(); im.alt = ""; im.onerror = () => im.remove(); im.src = src; b.className = "wp"; b.prepend(im); }
    // the tap that answered the phone must not also pick an answer
    b.onclick = () => { if (performance.now() - cardAt > GUARD_MS) { snd.decide(e.heavy); game.choose(i); } }; return b;
  }));
  drawCard(e, time);
  show("ovEv", true); $("card").scrollTop = 0; ($("evO").firstChild as HTMLElement).focus({ preventScroll: true });
}
function badges(eff: Effects) {
  eff.forEach((v, i) => { if (!v) return; const d = $("md" + i); d.textContent = (v > 0 ? "+" : "") + v; d.className = "d"; void d.offsetWidth; d.className = "d " + (v > 0 ? "up" : "dn"); });
}
function addLog(text: string, date = game.now()) {
  const li = document.createElement("li"), d = document.createElement("span"); d.textContent = date; li.append(d, text);
  $("log").prepend(li); while ($("log").children.length > 6) $("log").lastChild!.remove();
}

// ---------- front page ----------
const PHOTO: Record<Channel, [number, number]> = { tel: [18, 100], fax: [216, 100], kapi: [118, 30], evrak: [108, 122], tv: [212, 30] };
function frontPage(text: string, eff: Effects | null, e: GameEvent | null) {
  const p = $("paper"), heavy = !!e?.heavy, mini = !!S.modal, chose = e ? S.chose[e.id] : undefined;
  if (e && eff && !heavy && !mini && S.done[e.id] && chose !== undefined) {
    const page = gazete(e.id, chose, game.now(), text, eff, game.remembered(e.id) ? "Ankara bunu unutmaz." : "");
    if (page) { hidePaper(); $("gzPage").replaceChildren(page); pageAt = performance.now(); fitPage(); show("gazete", true); $("gazete").scrollTop = 0; $("bGz").focus({ preventScroll: true }); snd.paper(); return; }
  }
  $("pHead").textContent = text; $("pDate").textContent = game.now();
  $("pChips").innerHTML = eff && !heavy ? eff.map((v, i) => v ? `<span class="${v < 0 ? "dn" : ""}">${MN[i]} ${v > 0 ? "+" : ""}${v}</span>` : "").join("") : "";
  $("pMem").hidden = !e || heavy || !S.done[e.id] || S.chose[e.id] === undefined || !game.remembered(e.id);
  const c = $<HTMLCanvasElement>("pPic").getContext("2d")!, [x, y] = PHOTO[e?.ch ?? "evrak"];
  if (!heavy) c.drawImage(room.canvas, x * room.scale, y * room.scale, 96 * room.scale, 56 * room.scale, 0, 0, 384, 224);
  p.className = ""; void p.offsetWidth; p.className = `show${heavy ? " heavy" : ""}${mini ? " mini" : ""}`;
  paperUntil = performance.now() + (e?.small ? NOTE_MS : PAPER_MS); paperHeavy = heavy; if (!mini) snd.paper(heavy);
}
function hidePaper() { paperUntil = 0; paperHeavy = false; $("paper").classList.remove("show"); }
$("paper").onclick = hidePaper;
// The large page: the calendar stands still until it is put down
function closePage() { pageAt = 0; show("gazete", false); $("gzPage").replaceChildren(); }
const putDown = () => { if (!pageAt || performance.now() - pageAt < GUARD_MS) return; closePage(); if (S.mode === "meclis") hall.canvas.focus({ preventScroll: true }); };
$("bGz").onclick = $("gzPage").onclick = putDown;
function fitPage() { const w = Math.min(620, innerWidth - 24), tall = (innerHeight - 96) / 1.42; $("gzPage").style.setProperty("--gw", Math.round(tall >= 340 ? Math.min(w, tall) : Math.min(w, 560)) + "px"); }
addEventListener("resize", fitPage);

// ---------- confidence vote ----------
function openVote() {
  const v = S.mec!; hidePaper(); hall.begin(v);
  $("mecH").textContent = MN[v.idx] + " çöktü: Güvenoyu";
  $("mecX").textContent = "Muhalefet gensoru verdi. " + v.seats + " sandalyeli Meclis'te çoğunluk için " + v.need + " kararsız vekili daha ikna etmeniz gerek. Sarı yanan sıralara tıklayın. Her ikna bir şeye mal olur.";
  $("mecS").textContent = "İkna edilen: " + v.got + " / " + v.need; hall.frame(time); show("ovMec", true); hall.canvas.focus({ preventScroll: true });
}
const persuade = (d = S.mec?.dots.find(x => x.st === "u")) => { if (d) { hall.mark(d, time); game.persuade(d); } };
hall.canvas.addEventListener("pointerdown", ev => {
  const r = hall.canvas.getBoundingClientRect(), d = hall.pick((ev.clientX - r.left) / r.width * hall.canvas.width, (ev.clientY - r.top) / r.height * hall.canvas.height);
  if (d) persuade(d);
});
hall.canvas.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && !ev.repeat) { ev.preventDefault(); persuade(); } });

// ---------- controls ----------
// A game waiting in this browser: offer to go on, and ask twice before it is thrown away
const old = trial ? null : kept(); let sure = false;
if (old) {
  const g = old.game; $("ovStart").classList.add("again"); $("stH").textContent = "Koltuğunuz sizi bekliyor, Sayın Başbakan"; $("stD").textContent = dateStr(Math.min(g.mi, 131));
  $("stX").textContent = `Kaldığınız yer: ${dateStr(Math.min(g.mi, 131))}, ${g.gov}. hükümet. ` + (g.mode === "meclis" ? "Meclis'te güvenoyu sürüyor." : g.mode === "fall" ? "Muhalefettesiniz." : g.items.length ? "Makamda bekleyen iş var." : "Makam odası şimdilik sakin.");
  $("bResume").hidden = false; $("bStart").textContent = "Baştan başla";
}
$("bResume").onclick = () => {
  snd.wake(); if (!old || !game.restore(old.game)) return;
  if (old.sound === false) $("bSound").click();
  old.log.slice().reverse().forEach(([d, t]) => addLog(String(t), String(d))); $("bSpeed").setAttribute("aria-pressed", String(S.speed === 2));
  S.items.forEach(it => preload(game.recall(it.id).e));
  refresh();
};
$("bStart").onclick = () => {
  if (old && !sure) { sure = true; $("bStart").textContent = "Eski oyun silinir. Emin misiniz?"; return; }
  snd.wake(); game.reset();
};
/** Writes the game down; does nothing before the start and after the end */
function store() {
  const g = trial ? null : game.snapshot(); unsaved = false; savedAt = performance.now(); if (!g) return;
  keep({ game: g, log: [...$("log").children].map(li => [li.firstChild!.textContent!, li.lastChild!.textContent!]), sound: snd.isOn() });
}
addEventListener("pagehide", store); document.addEventListener("visibilitychange", () => { if (document.hidden) store(); });
$("bAgain").onclick = () => game.reset();
$("bBack").onclick = () => { show("ovFall", false); game.comeBack(); };
$("evLater").onclick = () => game.later();
$("bPause").onclick = () => { S.paused = !S.paused; };
$("bSpeed").onclick = () => { S.speed = S.speed === 1 ? 2 : 1; $("bSpeed").setAttribute("aria-pressed", String(S.speed === 2)); };
$("bSound").onclick = () => { snd.wake(); snd.mute(snd.isOn()); $("bSound").setAttribute("aria-pressed", String(snd.isOn())); };
$("bCopy").onclick = () => {
  const t = "Koltuk '90: " + $("endH").textContent + ". " + Math.min(S.inPower, 132) + " ay koltukta kaldım, " + S.gov + " hükümet kurdum.", b = $("bCopy");
  try { navigator.clipboard.writeText(t).then(() => { b.textContent = "Kopyalandı"; }, () => { b.textContent = t; }); } catch { b.textContent = t; }
};
document.addEventListener("keydown", ev => { if (ev.key === "Escape") { if (pageAt) putDown(); else if (S.modal) game.later(); else hidePaper(); } });

setUpInstall(); snd.prepare();

// ---------- screen refresh ----------
const put = (id: string, v: string) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
function refresh() {
  put("date", game.now()); put("gov", S.gov + ". hükümet"); put("bread", "Ekmek " + breadStr(S.bread) + " TL"); put("bPause", S.paused ? "Devam et" : "Duraklat");
  $("halt").classList.toggle("show", S.paused && S.mode === "play" && !S.modal);
  S.m.forEach((v, i) => { put("mv" + i, String(Math.round(v))); $("mb" + i).style.width = v + "%"; $("mt" + i).classList.toggle("low", v < RED); });
  const r = room.st; r.mi = Math.min(S.mi, 131); r.prog = S.prog; r.open = card?.ch ?? null; r.heavy = !!card?.heavy || paperHeavy;
  for (const ch of CHANNELS) {
    const list = S.items.filter(it => it !== S.modal && game.byId[it.id].ch === ch), first = list[0], b = spots[ch], name = first ? game.byId[first.id].t : "";
    r.ring[ch] = !!first && !r.heavy; r.count[ch] = list.length; r.fuse[ch] = first && !first.auto ? first.left / TTL : 0;
    b.classList.toggle("on", !!first); b.setAttribute("aria-label", CH[ch] + (first ? ": " + name : ": bekleyen iş yok")); (b.firstChild as HTMLElement).textContent = name;
  }
  if (S.mec) { put("mecT", Math.max(0, S.mec.left / 1000).toFixed(1) + " sn"); ($("mecBar").firstChild as HTMLElement).style.width = Math.max(0, S.mec.left / VOTE_MS * 100) + "%"; }
}
function fit() {
  const w = document.documentElement.clientWidth, roomy = innerHeight > 520, spare = roomy ? 112 : 0;
  const h = innerHeight - $("top").offsetHeight - $("meters").offsetHeight - 26 - spare;
  const s = Math.max(.8, Math.min(w / 320, h / 180, 4.5));
  document.documentElement.style.setProperty("--w", Math.round(320 * s) + "px");
}
addEventListener("resize", fit); fit(); void document.fonts?.ready.then(fit);

let last = performance.now();
setInterval(() => {
  const n = performance.now(), dt = Math.min(250, n - last); last = n;
  if (paperUntil && n > paperUntil) hidePaper();
  game.holdCards = !!paperUntil || n < cueUntil;
  // nothing moves while the page is out of sight
  if (!pageAt && !document.hidden) game.tick(dt); if (trial) S.m = S.m.map(v => Math.max(v, 40)); refresh();
  if (unsaved || n - savedAt > SAVE_MS) store();
}, 100);
let drawn = 0;
function draw(ms: number) {
  requestAnimationFrame(draw);
  if (ms - drawn < 62) return;
  const dt = Math.min(.2, (ms - drawn) / 1000); drawn = ms; time = still ? 1 : ms / 1000;
  if (S.mec) { hall.frame(time); return; }
  room.step(still ? 1 : dt); room.frame(time);
  if (card) drawCard(card, time);
}
refresh(); requestAnimationFrame(draw);

// Keep progress when a published copy is updated under an open tab
interface Hot { snapshot(f: () => unknown): void; ready?(f: (d: never) => void): void; data?: never }
try { const hot = (window as { claude?: { hot?: Hot } }).claude?.hot; if (hot) { hot.snapshot(() => game.snapshot()); const back = (d: unknown) => { if (game.restore(d)) S.paused = true; }; if (hot.ready) hot.ready(back); else back(hot.data); } } catch { /* plain web page */ }
if (import.meta.env.DEV) Object.assign(window, { __g: { game, S, room, hall, persuade } });
