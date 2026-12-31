import data from "../data/events.json"; import oda from "../../docs/oda.jpg"; import { AY } from "../engine.ts"; import { gazete } from "./gazete.ts"; import { PAGES } from "./sayfalar.ts";
type Ev = { id: string; mi: number; t: string; o: [string, number[], string][] };
const list = Object.keys(PAGES).map(id => data.E.find(e => e.id === id) as unknown as Ev);
const css = document.createElement("style"); css.textContent = `*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#140d0f url(${oda}) center/cover fixed;color:#e8dcb8;font:16px/1.4 system-ui}nav{position:sticky;top:0;z-index:2;background:#140d0f;display:flex;gap:8px;align-items:center;justify-content:center;padding:8px;flex-wrap:wrap}nav select{font:inherit;min-height:44px;background:#e8dcb8;color:#140d0f;border:0;padding:4px 8px;max-width:100%}nav button{font:inherit;min-height:44px;padding:6px 16px;background:#3a2118;color:inherit;border:0;border-bottom:3px solid #7f4f2e;cursor:pointer}nav button[aria-pressed=true]{background:#e3b548;color:#140d0f}main{display:grid;place-items:center;padding:22px 10px 40px;background:#140d0fa8;min-height:calc(100vh - 60px)}main>div{filter:drop-shadow(8px 10px 0 #0007);transform:rotate(-1.2deg)}.in>div{animation:gel .45s cubic-bezier(.2,.8,.3,1)}@keyframes gel{from{transform:rotate(-200deg) scale(.1);opacity:0}}@media (prefers-reduced-motion:reduce){.in>div{animation:none}}`; document.head.append(css);
const $ = (id: string) => document.getElementById(id)!, desk = $("desk"), sec = $("sec") as HTMLSelectElement; let cur = 0;
const date = (e: Ev) => `${AY[e.mi % 12]} ${1990 + Math.floor(e.mi / 12)}`;
for (const e of list) sec.add(new Option(`${date(e)}: ${e.t}`, e.id));
function show(i: number) {
  cur = i; const e = list[sec.selectedIndex]; e.o.forEach((o, k) => { const b = $("b" + k); b.textContent = o[0]; b.setAttribute("aria-pressed", String(k === i)); });
  const w = document.createElement("div"); w.append(gazete(e.id, i, date(e), e.o[i][2], e.o[i][1])!); desk.replaceChildren(w); size(); desk.classList.remove("in"); void desk.offsetWidth; desk.classList.add("in");
}
function size() { desk.style.setProperty("--gw", Math.min(620, innerWidth - 24) + "px"); }
addEventListener("resize", size); sec.onchange = () => show(0); for (const k of [0, 1]) $("b" + k).onclick = () => show(k); show(cur);
