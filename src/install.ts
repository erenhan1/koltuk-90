// Putting the game on the home screen, and playing it there without a connection (see pwa/sw.js).
interface InstallEvent extends Event { prompt(): Promise<unknown>; userChoice: Promise<{ outcome: string }> }
interface Fill { done: number; all: number; over?: boolean }
const $ = (id: string) => document.getElementById(id)!;
const app = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
// an iPad calls itself a Mac, but a Mac has no touch screen
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function setUpInstall() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  const button = $("bInstall"), note = $("inNote"); let ask: InstallEvent | null = null, wanted = app;
  const say = (t: string) => { note.textContent = t; note.hidden = !t; };
  const fetchAll = () => { wanted = true; void navigator.serviceWorker.ready.then(r => r.active?.postMessage("hepsi")); };
  navigator.serviceWorker.addEventListener("message", ev => {
    const f = (ev.data as { resim?: Fill }).resim; if (!f || !wanted) return;
    say(f.done >= f.all ? "İnternetsiz oynamaya hazır." : f.over ? "Resimlerin bir kısmı inmedi. İnternet gelince kalanlar iner." : `İnternetsiz oyun için resimler iniyor: ${f.done} / ${f.all}`);
  });
  navigator.serviceWorker.register("./sw.js").then(() => { if (app) { fetchAll(); void navigator.storage?.persist?.(); } }, () => { /* the game works without it */ });
  // an update has taken over: fetch the pictures it redrew
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (wanted) fetchAll(); });
  addEventListener("online", () => { if (wanted) fetchAll(); });
  if (app) return;
  addEventListener("beforeinstallprompt", ev => { ev.preventDefault(); ask = ev as InstallEvent; button.hidden = false; });
  addEventListener("appinstalled", () => { button.hidden = true; fetchAll(); });
  if (apple) button.hidden = false;
  if (!matchMedia("(pointer:coarse)").matches) button.textContent = "Bilgisayara kur";
  button.onclick = async () => {
    if (!ask) { say("Safari'de Paylaş düğmesine, sonra \"Ana Ekrana Ekle\"ye dokunun. Oyunu oradan açınca resimler iner (yaklaşık 8 MB) ve internetsiz de oynanır."); note.scrollIntoView({ block: "end" }); return; }
    const a = ask; ask = null; button.hidden = true; await a.prompt(); await a.userChoice;
  };
}
