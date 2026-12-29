// Träningskampens bakgrundsfil. Den gör en enda sak: tar emot notiser, visar dem och sätter siffran på appens ikon.
// Den sparar ingenting och rör inte hur appen laddas, så appen hämtas alltid färsk från nätet som förut.
const VERSION = 2;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// iPhone kräver att varje mottagen notis visas, annars dras tillståndet in. Därför visas alltid något.
self.addEventListener("push", (e) => {
  let d = null, n = null;
  try { d = e.data ? e.data.json() : null; if (d && d.web_push === 8030 && d.notification) n = d.notification; } catch (fel) { /* ingen läsbar text: visa den allmänna raden */ }
  const rubrik = (n && typeof n.title === "string" && n.title) || "Träningskampen";
  const text = (n && typeof n.body === "string" && n.body) || "Det har hänt något i Träningskampen.";
  const jobb = [self.registration.showNotification(rubrik, { body: text, icon: "apple-touch-icon.png", lang: "sv" })];
  // Siffran på ikonen: brevbäraren skickar med hur många notiser som väntar. Appen nollar den när den öppnas.
  const antal = Math.floor(Number(n && n.app_badge));
  if (antal > 0 && self.navigator && typeof self.navigator.setAppBadge === "function") {
    try { jobb.push(Promise.resolve(self.navigator.setAppBadge(antal)).catch(() => {})); } catch (fel) { /* telefonen har inga siffror på ikoner */ }
  }
  e.waitUntil(Promise.all(jobb));
});

// Ett tryck på notisen tar fram appen
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fonster) => {
    for (const f of fonster) if ("focus" in f) return f.focus();
    return self.clients.openWindow("./");
  }));
});

self.addEventListener("message", (e) => { if (e.data === "version" && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION); });
