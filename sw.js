const C='es-v1',F=['./','index.html','style.css','script.js','manifest.webmanifest','data/vocabulary.json','data/sentences.json','data/dialogues.json','assets/icons/192.png','assets/icons/512.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)));
self.onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
