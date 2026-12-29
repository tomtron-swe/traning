// Notistestets bakgrundsfil: tar emot notisen från brevbäraren och visar den.
// iPhone kräver att varje mottagen notis visas, annars dras tillståndet in.
const VERSION = 3;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  // Med text: brevbäraren skickar rubrik och text i standardformatet. Utan text visas den fasta raden.
  let n = null;
  try { const d = e.data ? e.data.json() : null; if (d && d.web_push === 8030 && d.notification) n = d.notification; } catch (fel) { /* ingen läsbar text: visa den fasta raden */ }
  const rubrik = (n && typeof n.title === "string" && n.title) || "Träningskampen";
  const text = (n && typeof n.body === "string" && n.body) || "Notistest: det fungerar!";
  const jobb = [self.registration.showNotification(rubrik, { body: text, icon: "../apple-touch-icon.png", tag: "notistest" })];
  // Siffran på ikonen, om brevbäraren skickar med en
  const antal = Math.floor(Number(n && n.app_badge));
  if (antal > 0 && self.navigator && typeof self.navigator.setAppBadge === "function") {
    try { jobb.push(Promise.resolve(self.navigator.setAppBadge(antal)).catch(() => {})); } catch (fel) { /* telefonen har inga siffror på ikoner */ }
  }
  e.waitUntil(Promise.all(jobb));
});

// Ett tryck på notisen öppnar testsidan
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fonster) => {
    for (const f of fonster) if ("focus" in f) return f.focus();
    return self.clients.openWindow("./");
  }));
});

// Sidan frågar vilken version som är igång, så att loggen visar det
self.addEventListener("message", (e) => { if (e.data === "version" && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION); });
