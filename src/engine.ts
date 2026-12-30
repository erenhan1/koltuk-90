// Game rules only: no DOM, no drawing. The UI listens through `emit`.

export type Channel = "tel" | "fax" | "kapi" | "evrak" | "tv";
/** Effects order: [Ordu, Ekonomi, Halk, Medya, Ortak] */
export type Effects = number[];
export type Option = [label: string, effects: Effects, headline: string];
export interface GameEvent {
  id: string; mi?: number; ch: Channel; t: string; x: string; o: Option[]; heavy: boolean; auto: boolean; fn?: string;
}
export interface Item { id: string; left: number; auto: boolean }
export interface Seat { a: number; row: number; st: "y" | "n" | "u" }
export interface Vote { idx: number; left: number; need: number; got: number; thr: number; seats: number; dots: Seat[] }
export interface State {
  mi: number; prog: number; m: number[]; bread: number; gov: number; inPower: number; handled: number; missed: number;
  falls: number; rescues: number; done: Record<string, 1>; items: Item[]; paused: boolean; speed: number;
  mode: "start" | "play" | "meclis" | "fall" | "end"; modal: Item | null; mec: Vote | null; lastF: string[];
}
export type Signal =
  | { k: "spawn"; e: GameEvent }
  | { k: "open"; e: GameEvent; auto: boolean }
  | { k: "close" }
  | { k: "effects"; eff: Effects; heavy: boolean }
  | { k: "headline"; text: string; eff: Effects | null; e: GameEvent | null }
  | { k: "log"; text: string }
  | { k: "vote" }
  | { k: "persuaded"; text: string }
  | { k: "voteEnd" }
  | { k: "fall"; head: string; text: string; list: string[]; last: boolean }
  | { k: "end"; head: string; text: string; stats: [string, string | number][] }
  | { k: "reset" };

export const MN = ["Ordu", "Ekonomi", "Halk", "Medya", "Ortak"];
export const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

export const MONTH_MS = 900, TTL = 20000, END = 132, VOTE_MS = 12000;
// Pacing: daily-event chance per month, clock rate while a card is open, clock rate when nothing is waiting
const DAILY_CHANCE = 0.06, OPEN_RATE = 0.5, QUIET_RATE = 8;
// The month cannot turn while this many cards wait (one card in the final month), so events are not lost
const HOLD_AT = 2;

const BEDEL = ["bir komutana söz verdiniz", "ilçesine yol sözü verdiniz", "seçim bölgesinde halk bunu duydu", "bir köşe yazarı bunu yazacak", "ortağın kontenjanından bakanlık gitti"];
const FALLH = ["Muhtıra geldi, hükümet istifa etti", "Kasa boş: Hükümet çekildi", "Meydanlar doldu, hükümet düştü", "Manşetler devirdi", "Ortak çekildi, koalisyon bitti"];

const clamp = (v: number) => Math.max(0, Math.min(100, v));
export const dateStr = (mi: number) => AY[mi % 12] + " " + (1990 + Math.floor(mi / 12));
export const breadStr = (v: number) => (Math.round(v / 50) * 50).toLocaleString("tr-TR");

const fresh = () => ({
  mi: 0, prog: 0, m: [55, 55, 55, 55, 55], bread: 500, gov: 1, inPower: 1, handled: 0, missed: 0, falls: 0, rescues: 0,
  done: {}, items: [], paused: false, modal: null, mec: null, lastF: [],
});

export class Game {
  S: State = { ...fresh(), speed: 1, mode: "start" };
  /** The UI sets this while a front page or a ringing cue is on screen: scripted cards wait their turn */
  holdCards = false;
  readonly byId: Record<string, GameEvent> = {};
  readonly E: GameEvent[];
  readonly F: GameEvent[];
  private emit: (s: Signal) => void;
  private rnd: () => number;

  constructor(data: { E: GameEvent[]; F: GameEvent[] }, emit: (s: Signal) => void, rnd: () => number = Math.random) {
    this.E = data.E; this.F = data.F; this.emit = emit; this.rnd = rnd;
    for (const e of [...data.E, ...data.F]) this.byId[e.id] = e;
  }

  now() { return dateStr(Math.min(this.S.mi, END - 1)); }

  reset() {
    Object.assign(this.S, fresh(), { mode: "play" });
    this.emit({ k: "reset" });
    this.emit({ k: "log", text: "Yeni hükümet göreve başladı. Makam odasında ilk gün." });
    this.spawnMonth();
  }

  tick(dt: number) {
    const S = this.S;
    if (S.mode === "meclis" && S.mec) {
      S.mec.left -= dt;
      if (S.mec.left <= 0) this.endVote(false);
      return;
    }
    if (S.mode !== "play" || S.paused) return;
    const open = S.modal, rate = open ? (open.auto ? 0 : OPEN_RATE) : S.items.length ? 1 : QUIET_RATE, g = dt * S.speed * rate;
    if (g > 0) {
      S.prog = Math.min(S.prog + g / MONTH_MS, S.items.length >= (S.mi >= END - 1 ? 1 : HOLD_AT) ? 0.999 : Infinity);
      for (const it of S.items.slice()) {
        if (it.auto || it === open) continue;
        it.left -= g;
        if (it.left <= 0) this.miss(it);
      }
      while (S.prog >= 1 && S.mode === "play") { S.prog -= 1; this.nextMonth(); }
    }
    if (S.mode === "play" && !S.modal && !this.holdCards) { const a = S.items.find(it => it.auto); if (a) this.open(a); }
  }

  /** Player answers an object */
  answer(ch: Channel) {
    if (this.S.mode !== "play" || this.S.modal) return;
    const it = this.S.items.find(x => this.byId[x.id].ch === ch);
    if (it) this.open(it);
  }
  open(it: Item) { this.S.modal = it; this.emit({ k: "open", e: this.byId[it.id], auto: it.auto }); }
  later() { if (this.S.modal && !this.S.modal.auto) this.close(); }
  private close() { this.S.modal = null; this.emit({ k: "close" }); }

  choose(i: number) {
    const S = this.S, it = S.modal;
    if (!it) return;
    const e = this.byId[it.id], o = e.o[i];
    S.items.splice(S.items.indexOf(it), 1); S.handled++; S.done[e.id] = 1; this.close();
    this.apply(o[1], e.heavy);
    if (e.fn === "sec") { this.election(e, o[1]); return; }
    this.headline(o[2], o[1], e); this.crisis();
  }

  private headline(text: string, eff: Effects | null, e: GameEvent | null) {
    this.emit({ k: "log", text }); this.emit({ k: "headline", text, eff, e });
  }
  private apply(eff: Effects, heavy: boolean) {
    const S = this.S;
    eff.forEach((v, i) => { if (v) S.m[i] = clamp(S.m[i] + v); });
    this.emit({ k: "effects", eff, heavy });
  }
  private spawn(e: GameEvent) { this.S.items.push({ id: e.id, left: TTL, auto: e.auto || !!e.fn }); this.emit({ k: "spawn", e }); }
  private spawnMonth() {
    const S = this.S, list = this.E.filter(e => e.mi === S.mi && !S.done[e.id]);
    list.forEach(e => this.spawn(e));
    const waiting = S.items.filter(it => !it.auto).length;
    if (list.length < 2 && waiting < 2 && this.rnd() < DAILY_CHANCE) {
      const pool = this.F.filter(f => !S.lastF.includes(f.id) && !S.items.some(it => it.id === f.id));
      const f = pool[Math.floor(this.rnd() * pool.length)];
      if (f) { S.lastF.push(f.id); if (S.lastF.length > 9) S.lastF.shift(); this.spawn(f); }
    }
  }
  private growBread() { this.S.bread *= 1 + 0.02 + (100 - this.S.m[1]) * 0.00035; }
  private nextMonth() {
    const S = this.S;
    S.mi++;
    if (S.mi >= END) { this.finish(); return; }
    S.inPower++; this.growBread();
    S.m = S.m.map((v, i) => clamp(v - (i === 1 ? 0.7 : 0.45)));
    this.spawnMonth(); this.crisis();
  }
  private crisis() {
    if (this.S.mode !== "play") return;
    const i = this.S.m.findIndex(v => v <= 0);
    if (i >= 0) this.startVote(i);
  }
  private miss(it: Item) {
    const S = this.S, e = this.byId[it.id], eff = [-2, -2, -6, -6, -4];
    S.items.splice(S.items.indexOf(it), 1); S.missed++; S.done[e.id] = 1;
    this.apply(eff, false); this.headline("Makam sessiz kaldı: " + e.t, eff, e); this.crisis();
  }
  private election(e: GameEvent, eff: Effects) {
    const S = this.S, score = S.m[2] * 0.7 + S.m[4] * 0.15 + S.m[1] * 0.15 + (this.rnd() * 16 - 8);
    if (score >= 45) {
      S.m[4] = Math.max(S.m[4], 55); S.m[2] = clamp(S.m[2] + 5);
      this.headline("Sandıktan yine siz çıktınız", eff, e); this.crisis();
    } else this.fall(-1);
  }

  // ---------- confidence vote ----------
  private startVote(idx: number) {
    const S = this.S;
    if (S.modal) this.close();
    S.mode = "meclis";
    const total = S.mi < 72 ? 90 : 110, thr = Math.floor(total / 2) + 1, need = Math.min(5 + 2 * S.rescues, 13), und = need + 5, yes = thr - need;
    const radii = [70, 95, 120, 145, 170], sum = radii.reduce((a, b) => a + b, 0);
    const counts = radii.map(r => Math.round(r / sum * total)); counts[4] += total - counts.reduce((a, b) => a + b, 0);
    const dots: Seat[] = [];
    counts.forEach((c, row) => { for (let k = 0; k < c; k++) dots.push({ a: Math.PI * (k + 0.5) / c, row, st: "n" }); });
    dots.sort((p, q) => p.a - q.a);
    dots.forEach((d, i) => { d.st = i < yes ? "y" : i < yes + und ? "u" : "n"; });
    S.mec = { idx, left: VOTE_MS, need, got: 0, thr, seats: total === 90 ? 450 : 550, dots };
    this.emit({ k: "vote" });
  }
  persuade(seat: Seat | undefined) {
    const S = this.S, v = S.mec;
    if (S.mode !== "meclis" || !v || !seat || seat.st !== "u") return;
    seat.st = "y"; v.got++;
    let j; do { j = Math.floor(this.rnd() * 5); } while (j === v.idx);
    S.m[j] = clamp(S.m[j] - 2);
    this.emit({ k: "persuaded", text: "İkna edilen: " + v.got + " / " + v.need + ". Bedeli: " + BEDEL[j] + "." });
    if (v.got >= v.need) this.endVote(true);
  }
  private endVote(ok: boolean) {
    const S = this.S, idx = S.mec!.idx;
    S.mec = null; this.emit({ k: "voteEnd" });
    if (ok) {
      S.rescues++; S.m = S.m.map((v, i) => i === idx ? 30 : Math.max(v, 8)); S.mode = "play";
      this.headline("Güvenoyu çıktı: Hükümet kıl payı ayakta", null, null);
    } else this.fall(idx);
  }

  // ---------- fall, opposition, end ----------
  private fall(idx: number) {
    const S = this.S, list: string[] = [], waiting = S.items.filter(it => it.id[0] === "s" && !S.done[it.id]);
    S.mode = "fall"; S.falls++; S.items = []; S.modal = null;
    // Unopened scripted cards are not lost: they join the opposition list
    waiting.forEach(it => { const e = this.byId[it.id]; S.done[e.id] = 1; list.push(dateStr(e.mi!) + ": " + e.t); });
    for (let k = 0; k < 8; k++) {
      S.mi++; if (S.mi >= END) break; this.growBread();
      this.E.filter(e => e.mi === S.mi && !S.done[e.id]).forEach(e => { S.done[e.id] = 1; list.push(dateStr(S.mi) + ": " + e.t); });
    }
    this.emit({
      k: "fall", head: idx < 0 ? "Sandık konuştu: İktidar değişti" : FALLH[idx], list, last: S.mi >= END,
      text: "Sekiz ay muhalefet sıralarında oturdunuz. Kürsüden bağırdınız, kulislerde pazarlık yaptınız." + (list.length ? " Siz yokken olanlar:" : " Bu arada kayda değer bir şey olmadı."),
    });
  }
  comeBack() {
    const S = this.S;
    if (S.mode !== "fall") return;
    if (S.mi >= END) { this.finish(); return; }
    S.gov++; S.m = [50, Math.max(35, Math.min(55, S.m[1])), 52, 50, 58]; S.prog = 0; S.mode = "play"; S.inPower++;
    this.emit({ k: "log", text: S.gov + ". hükümet güvenoyu aldı." }); this.spawnMonth();
  }
  private finish() {
    const S = this.S;
    S.mode = "end"; S.items = []; S.modal = null;
    const p = Math.min(S.inPower, END), sc = p - S.falls * 6 - S.missed;
    const rank = sc >= 115 ? "Devlet adamı" : sc >= 95 ? "Kurt politikacı" : sc >= 70 ? "Koalisyon cambazı" : "Geçici başbakan";
    this.emit({
      k: "end", head: "Unvanınız: " + rank,
      text: "2000 bitti. On bir yılın " + p + " ayında koltukta siz oturdunuz. Bu arada ekmek 500 liradan " + breadStr(S.bread) + " liraya çıktı.",
      stats: [["Koltukta geçen ay", p + " / " + END], ["Kurulan hükümet", S.gov], ["Karar verilen iş", S.handled], ["Bakılmayan iş", S.missed], ["Kazanılan güvenoyu", S.rescues], ["Düşen hükümet", S.falls]],
    });
  }

  // ---------- progress across a republish ----------
  snapshot() {
    const { mi, m, bread, gov, inPower, handled, missed, falls, rescues, done, mode } = this.S;
    return { mi, m, bread, gov, inPower, handled, missed, falls, rescues, done, started: mode === "play" };
  }
  restore(d: Partial<ReturnType<Game["snapshot"]>> | undefined) {
    if (!d || !d.started || d.mi === undefined || d.mi >= END) return;
    this.reset();
    const { started: _, ...rest } = d;
    Object.assign(this.S, rest, { done: d.done || {}, items: [], paused: true });
  }
}
