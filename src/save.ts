// The running game, kept in this browser so that closing the page or the app does not lose it.
import { Game, type Save } from "./engine.ts";
export interface Kept { game: Save; log: [date: string, text: string][]; sound: boolean }
const KEY = "koltuk90.oyun";
let last = "";
/** The stored game, or null when there is none or it cannot be read */
export function kept(): Kept | null {
  try { const k = JSON.parse(localStorage.getItem(KEY) ?? "null") as Kept | null; return k && Game.readable(k.game) ? { ...k, log: Array.isArray(k.log) ? k.log : [] } : null; } catch { return null; }
}
export function keep(k: Kept) { try { const t = JSON.stringify(k); if (t !== last) { localStorage.setItem(KEY, t); last = t; } } catch { /* storage is off or full: the game goes on without it */ } }
export function forget() { last = ""; try { localStorage.removeItem(KEY); } catch { /* nothing was stored */ } }
