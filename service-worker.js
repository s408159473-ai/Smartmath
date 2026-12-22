const CACHE = 'smartmath-offline-v15';
const FILES = [
  './', './index.html', './style.css', './lessons.js', './games.js', './activities.js', './app.js',
  './fonts/tajawal-regular.ttf', './fonts/tajawal-bold.ttf',
  './images/primes.png', './images/factor-tree.png', './images/common-factors.png', './images/common-multiples.png', './images/educational-website-background.jpg', './images/math-teacher.jpg', './images/study-partners.jpg',
  './audio/welcome-recording.mp3', './audio/lesson-one-guidance.mp3', './audio/correct-answer.mp3', './audio/incorrect-answer.mp3', './media/prime-composite-lesson.mp3',
  './media/prime-composite-challenge.mp4', './media/prime-composite-challenge.jpg',
  './media/prime-composite-infographic.mp4', './media/prime-composite-infographic.jpg',
  './media/classroom-prime-composite.mp4', './media/classroom-prime-composite.jpg', './media/prime-number-puzzle-poster.jpg', './media/prime-factorization-poster.jpg', './media/lcm-schedules-poster.jpg'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok && new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request, {ignoreSearch:true}).then(cached => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
