/* FairShare service worker: web push + notification clicks.
   No fetch caching — the app is small and always-online-ish; caching stale
   JS against a synced backend causes more trouble than it saves. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let title = "FairShare";
  let body = "New activity in your household.";
  try {
    if (event.data) {
      const data = event.data.json();
      if (data.title) title = data.title;
      if (data.body) body = data.body;
    }
  } catch {
    /* empty or non-JSON payload: keep defaults */
  }
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: new URL("./icon-192.png", self.registration.scope).href,
      badge: new URL("./icon-192.png", self.registration.scope).href,
      tag: "fairshare-activity",
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) return client.focus();
      }
      return self.clients.openWindow(new URL("./", self.registration.scope).href);
    }),
  );
});
