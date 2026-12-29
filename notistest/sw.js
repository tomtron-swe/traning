// Notistestets bakgrundsfil: tar emot notisen från brevbäraren och visar den.
// iPhone kräver att varje mottagen notis visas, annars dras tillståndet in.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  e.waitUntil(self.registration.showNotification("Träningskampen", {
    body: "Notistest: det fungerar!",
    icon: "../apple-touch-icon.png",
    tag: "notistest"
  }));
});

// Ett tryck på notisen öppnar testsidan
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fonster) => {
    for (const f of fonster) if ("focus" in f) return f.focus();
    return self.clients.openWindow("./");
  }));
});
