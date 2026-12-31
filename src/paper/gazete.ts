import "./gazete.css";
import { photo } from "./foto.ts";
import { pageFor } from "./sayfalar.ts";
export interface Page { kick: string; big?: 1; deck?: string; fiyat?: string; cap: string; body: string[]; side: [string, string][]; hava: string; kupon: [string, string]; ads: [string, string][] }
const NAMES = ["Ordu", "Ekonomi", "Halk", "Medya", "Ortak"];
const el = (t: string, c = "", x = "") => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; return e; };
/** Builds the front page. The game's own headline is split at its first comma or colon into banner and deck. */
export function gazete(id: string, option: number, date: string, head: string, eff: number[], note = "") {
  const p = pageFor(id, option, head); if (!p) return null;
  const n = el("article", "gz"), a = p.banner, b = p.deck, up = (s: string) => s.toLocaleUpperCase("tr-TR");
  const top = el("div", "top"), hava = el("div", "ear"), logo = el("div", "logo", "MANŞET"), kup = el("div", "ear kup"); hava.append(el("b", "", "HAVA"), p.hava); kup.append(el("b", "", p.kupon[0]), p.kupon[1]); top.append(hava, logo, kup);
  const line = el("div", "line"); line.append(el("span", "", date), el("span", "", "Ankara baskısı"), el("span", "", p.fiyat ?? "Fiyatı: Dünkünden fazla"));
  const h = el("h2", "", up(a)); 
  // one line across the whole page, whatever the font turns out to be; short on height, it is stretched like the presses did
  const m = el("div", "gz probe"), mh = el("h2", "", up(a)); m.append(mh); document.body.append(m); const fit = Math.min(17.5, 92 / mh.getBoundingClientRect().width * 100); mh.textContent = "MANŞET"; n.style.setProperty("--f", Math.min(1, 320 / mh.getBoundingClientRect().width).toFixed(3)); m.remove();
  h.style.setProperty("--h", fit.toFixed(2)); h.style.setProperty("--sy", Math.max(1, Math.min(1.55, 14 / fit)).toFixed(2));
  const mid = el("div", "mid"), fig = el("div"), cv = document.createElement("canvas"), side = el("div", "side"); photo(cv, id, p.scene); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", p.cap); fig.append(cv, el("p", "cap", p.cap)); for (const [t, x] of p.side) side.append(el("h4", "", t), el("p", "", x)); mid.append(fig, side);
  const cols = el("div", "txt"); cols.append(...p.body.map(t => el("p", "", t)));
  const live = eff.map((v, i) => [NAMES[i], v] as const).filter(x => x[1]), pulse = el("div", "pulse sans"); pulse.style.setProperty("--n", String(live.length)); pulse.append(el("b", "", "ANKARA'NIN NABZI"), ...live.map(([k, v]) => el("span", v < 0 ? "dn" : "", `${k} ${v > 0 ? "+" : "−"}${Math.abs(v)}`)));
  const ads = el("div", "ads"); for (const [t, x] of p.ads) { const d = el("div"); d.append(el("b", "", t), x); ads.append(d); }
  n.append(top, line, el("div", "kick sans", p.kick), h, el("h3", "", b ? b[0].toLocaleUpperCase("tr-TR") + b.slice(1) : ""), mid, pulse, cols, ads); if (note) n.append(el("p", "note sans", note)); return n;
}
