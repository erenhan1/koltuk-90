// The listening page of the quick game's sounds. Local only: it is not part of the published game.
import "@fontsource/jersey-15/latin-400.css"; import "@fontsource/jersey-15/latin-ext-400.css"; import "@fontsource/ibm-plex-mono/latin-500.css"; import "@fontsource/ibm-plex-mono/latin-ext-500.css"; import "./desk.css";
import { OFFICE, type OfficeId } from "./office.ts";
import { PICKS, hall, play, stopAll, wake } from "../sound.ts";

const app = document.getElementById("app")!, el = <K extends keyof HTMLElementTagNameMap>(t: K, cls = "", text = "") => { const e = document.createElement(t); if (cls) e.className = cls; e.textContent = text; return e; };
const btn = (text: string, cls: string, act: () => void) => { const b = el("button", cls, text); b.type = "button"; b.onclick = act; return b; };
let picks: Partial<Record<OfficeId, string>> = {}; try { picks = JSON.parse(localStorage.getItem(PICKS) ?? "{}") ?? {}; } catch { /* start from the suggestions */ }
let now: HTMLButtonElement | null = null, timer = 0, later: number[] = []; const rows: (() => void)[] = [];
const pickOf = (id: OfficeId) => picks[id] ?? OFFICE.find(s => s.id === id)!.oneri;

function stop() { clearTimeout(timer); later.forEach(clearTimeout); later = []; stopAll(.1); if (now) { now.textContent = now.dataset.t!; now.classList.remove("on"); } now = null; }
function start(b: HTMLButtonElement, act: () => number) { const same = now === b; stop(); if (same) return; wake(); now = b; b.dataset.t = b.textContent!; b.textContent = "Durdur"; b.classList.add("on"); timer = window.setTimeout(stop, act() * 1000 + 150); }
/** A stretch of play: each step is [second, sound] */
function scene(steps: [number, OfficeId | "sus"][], end: number) { for (const [t, id] of steps) later.push(window.setTimeout(() => { if (id === "sus") hall(false); else play(id, { take: pickOf(id) }); }, t * 1000)); return end; }

app.append(el("h1", "", "Oyunun sesleri"), el("p", "lead", "Eski bip seslerinin yerine gelenler. Dinle, her satırda beğendiğini seç. Önerdiklerim şimdiden seçili."));
const all = el("div", "all"), day = btn("Bir iş gününü dinle", "main", () => start(day, () => scene([[0, "tel"], [2.3, "karar"], [2.9, "gazete"], [4.6, "kapi"], [6.1, "karar"], [6.7, "gazete"], [8.4, "fax"], [11, "evrak"], [12.4, "karar"], [13, "gazete"], [14.8, "tv"]], 17))), vote = btn("Güvenoyunu dinle", "", () => start(vote, () => scene([[0, "meclis"], [1.6, "ikna"], [2.7, "ikna"], [3.5, "ikna"], [4.6, "ikna"], [5.5, "ikna"], [5.7, "alkis"], [5.9, "sus"]], 8.6))), sad = btn("Ağır olayı dinle", "", () => start(sad, () => scene([[0, "tel"], [.7, "agir"]], 5)));
all.append(day, vote, sad); app.append(all);
for (const s of OFFICE) {
  const sec = el("section"), left = el("div"), list = el("div", "v"); left.append(el("h2", "", s.ad), el("p", "yer", s.yer));
  for (const v of s.v) {
    const row = el("div", "row"), listen = btn("Dinle", "play", () => start(listen, () => { const d = play(s.id, { take: v.id }); return s.loop ? 9 : d; })), t = el("div"), pick = btn("", "pick", () => { picks[s.id] = v.id; try { localStorage.setItem(PICKS, JSON.stringify(picks)); } catch { /* this page still remembers */ } rows.forEach(f => f()); });
    listen.setAttribute("aria-label", `${s.ad}, ${v.ad}: dinle`); t.append(el("b", "", v.ad), el("span", "not", v.not + (v.id === s.oneri && s.v.length > 1 ? ". Önerim bu." : "")));
    rows.push(() => { const on = pickOf(s.id) === v.id; row.classList.toggle("sel", on); pick.textContent = on ? "Seçildi" : "Seç"; pick.setAttribute("aria-pressed", String(on)); }); row.append(listen, t, pick); list.append(row);
  } sec.append(left, list); app.append(sec);
}
const bar = el("div"), hint = el("span", "", "Seçimlerini bana yapıştır, oyuna onları koyayım."), copy = btn("Seçimlerimi kopyala", "", () => { navigator.clipboard.writeText(OFFICE.filter(s => s.v.length > 1).map(s => `${s.ad}: ${s.v.find(v => v.id === pickOf(s.id))!.ad}`).join("\n")).then(() => { copy.textContent = "Kopyalandı"; }, () => { copy.textContent = "Kopyalanamadı"; }); setTimeout(() => { copy.textContent = "Seçimlerimi kopyala"; }, 1600); });
bar.id = "bar"; bar.append(hint, copy); document.body.append(bar); rows.forEach(f => f());
