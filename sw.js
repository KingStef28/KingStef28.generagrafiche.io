/* Service worker: tiene in cache tutto il necessario, così al campo
   la grafica funziona anche senza rete. Cambia VERSIONE dopo ogni modifica. */
const VERSIONE = "vdl-22";
const FILE = [
  "./", "./index.html", "./css/stile.css", "./manifest.webmanifest",
  "./assets/facefinder", "./assets/Anton-sub.woff2", "./assets/guerriero.webp",
  "./assets/icona-180.png", "./assets/icona-192.png", "./assets/icona-512.png",
  "./js/00-pico.js", "./js/10-base.js", "./js/15-partita.js", "./js/20-volti.js", "./js/25-loghi.js",
  "./js/30-stile.js", "./js/40-gol.js", "./js/41-matchday.js", "./js/42-risultato.js",
  "./js/43-convocati.js", "./js/44-rosa.js", "./js/45-calendario.js", "./js/46-mvp.js", "./js/47-libero.js",
  "./js/50-schede.js", "./js/55-gesti.js", "./js/60-file.js", "./js/70-video.js", "./js/80-memoria.js", "./js/90-avvio.js"
];

self.addEventListener("install", function(e){
  // cache "reload": i file arrivano davvero dalla rete e non dalla cache del browser,
  // dove GitHub Pages li fa tenere 10 minuti. Così non si mescolano file vecchi e nuovi.
  e.waitUntil(caches.open(VERSIONE).then(function(c){
    return c.addAll(FILE.map(function(f){ return new Request(f, {cache: "reload"}); }));
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){ return n !== VERSIONE; })
                        .map(function(n){ return caches.delete(n); }));
  }).then(function(){ return self.clients.claim(); }));
});

// Risponde solo dalla cache della propria versione: pagina e script arrivano
// sempre dalla stessa, mai metà da una e metà dall'altra.
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  e.respondWith(caches.open(VERSIONE)
    .then(function(c){ return c.match(e.request, {ignoreSearch: true}); })
    .then(function(r){ return r || fetch(e.request); }));
});
