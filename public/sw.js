// Only handle the app's public entry pages. Never store a feed, photos, or
// authenticated responses, and never replay a vote when the network returns.
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !/^\/(?:welcome|c\/[\w-]+)?$/.test(url.pathname)) return;
  event.respondWith(fetch(request).catch(() => new Response(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OneChange · Offline</title>
<style>
  body { margin:0; min-height:100dvh; display:grid; place-items:center; text-align:center;
    background:linear-gradient(145deg,#eff7ff,#fff 56%,#edfbdf); color:#111d44; font:16px/1.5 system-ui,sans-serif }
  main { padding:24px } h1 { font-size:28px; margin:20px 0 8px } p { margin:0 auto 24px; max-width:29ch }
  button { padding:13px 28px; border:0; border-radius:16px; background:#354ddd; color:white; cursor:pointer; font:inherit; font-weight:700 }
</style>
<main>
  <strong>OneChange</strong>
  <h1>You're offline</h1>
  <p>Check your connection to see the latest photos and votes.</p>
  <button type="button" onclick="location.reload()">Try again</button>
</main></html>`, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })));
});
