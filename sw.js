// Family Pick'Em: shows notifications while the app is closed.
// It never saves or serves pages, so it can't hold on to an old version of the app.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let n = {}; try { n = (e.data && e.data.json().notification) || {}; } catch (x) { /* shown as a plain alert */ }
  const jobs = [self.registration.showNotification(n.title || "Family Pick'Em", { body: n.body || '', tag: n.tag || undefined, icon: 'icon.png', data: { url: n.navigate || './' } })];
  if (n.app_badge !== undefined && self.navigator.setAppBadge) { const c = +n.app_badge; jobs.push((c ? self.navigator.setAppBadge(c) : self.navigator.clearAppBadge()).catch(() => {})); }
  e.waitUntil(Promise.all(jobs));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const url = (e.notification.data && e.notification.data.url) || './';
    const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0];
    if (w) { try { const f = (await w.focus()) || w; f.postMessage({ go: url }); return; } catch (x) { /* open it fresh instead */ } }
    return self.clients.openWindow(url);
  })());
});
