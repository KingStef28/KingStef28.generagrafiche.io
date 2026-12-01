/* 55-gesti.js
   foto e video si sistemano direttamente sull'anteprima:
   un dito (o il mouse) sposta, due dita (o la rotellina) ingrandiscono.
   I gesti muovono gli stessi cursori di prima, che ora restano nascosti. */

const dita = new Map();          // dito -> punto in coordinate della grafica
let presa = null;                // foto toccata e valori da cui è partito il gesto

function puntoGrafica(e){
  const r = cv.getBoundingClientRect();
  return {x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height};
}
function zonaSotto(p){
  for(let i = zoneFoto.length - 1; i >= 0; i--){
    const z = zoneFoto[i];
    if(p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) return z;
  }
  return null;
}
const cursore = (z, nome) => $(z.pre + "-" + nome + z.k);
function leggi(z){
  return {zoom: +cursore(z, "zoom").value, ox: +cursore(z, "ox").value, oy: +cursore(z, "oy").value};
}
function imposta(z, v){
  const lim = (a, b, x) => String(Math.round(Math.max(a, Math.min(b, x))));
  cursore(z, "zoom").value = lim(100, 300, v.zoom);
  cursore(z, "ox").value = lim(-100, 100, v.ox);
  cursore(z, "oy").value = lim(-100, 100, v.oy);
  $(z.pre + "-zoom" + z.k + "-v").textContent = cursore(z, "zoom").value + "%";
  if(!inAttesa){ inAttesa = true; requestAnimationFrame(function(){ inAttesa = false; disegna(); }); }
}
let inAttesa = false;

/* Il gesto riparte da capo ogni volta che cambia il numero di dita:
   passando da due dita a una la foto non salta. */
function riparti(){
  const ps = [...dita.values()];
  presa.c0 = centro(ps);
  presa.d0 = ps.length > 1 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : 0;
  presa.v0 = leggi(presa.z);
}
function centro(ps){
  return {x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length};
}

cv.addEventListener("pointerdown", function(e){
  const p = puntoGrafica(e);
  if(!presa){
    const z = zonaSotto(p);
    if(!z) return;
    presa = {z: z};
  }
  dita.set(e.pointerId, p);
  try { cv.setPointerCapture(e.pointerId); } catch(err){}
  riparti();
  suggerimentoVisto();
  e.preventDefault();
});
cv.addEventListener("pointermove", function(e){
  if(!presa || !dita.has(e.pointerId)) return;
  dita.set(e.pointerId, puntoGrafica(e));
  const ps = [...dita.values()], z = presa.z, v = presa.v0, c = centro(ps);
  // 1:1 col dito: spostarsi di mezza foto vale 100 sul cursore
  const nuovo = {zoom: v.zoom,
                 ox: v.ox + (c.x - presa.c0.x) / (z.w / 2) * 100,
                 oy: v.oy - (c.y - presa.c0.y) / (z.h / 2) * 100};
  if(ps.length > 1 && presa.d0 > 0)
    nuovo.zoom = v.zoom * Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) / presa.d0;
  imposta(z, nuovo);
  e.preventDefault();
});
function lascia(e){
  if(!dita.delete(e.pointerId)) return;
  if(dita.size) riparti(); else presa = null;
}
cv.addEventListener("pointerup", lascia);
cv.addEventListener("pointercancel", lascia);
cv.addEventListener("wheel", function(e){
  const z = zonaSotto(puntoGrafica(e));
  if(!z) return;
  e.preventDefault();
  const v = leggi(z);
  v.zoom *= Math.exp(-e.deltaY * 0.0015);
  imposta(z, v);
}, {passive: false});

/* Dopo ogni disegno: l'anteprima si tocca solo se c'è una foto da sistemare,
   altrimenti scorre come prima. Il suggerimento sparisce al primo gesto. */
let gestiVisti = false;
try { gestiVisti = localStorage.getItem("vdl-gesti") === "1"; } catch(e){}
function dopoDisegno(){
  cv.classList.toggle("tocca", zoneFoto.length > 0);
  $("suggerimento").classList.toggle("nascosto", gestiVisti || !zoneFoto.length);
}
function suggerimentoVisto(){
  if(gestiVisti) return;
  gestiVisti = true;
  $("suggerimento").classList.add("nascosto");
  try { localStorage.setItem("vdl-gesti", "1"); } catch(e){}
}

/* Al posto dei tre cursori, una riga: percentuale di zoom e Ripristina. */
[["g", ""], ["v", ""], ["s", ""], ["s", 1], ["s", 2], ["s", 3], ["s", 4], ["s", 5], ["s", 6], ["s", 7], ["s", 8]]
  .forEach(function(g){
    const z = {pre: g[0], k: g[1]}, zoom = cursore(z, "zoom");
    const riga = document.createElement("div");
    riga.className = "inquadra";
    riga.innerHTML = '<span>Inquadratura</span><button type="button" class="piccolo">Ripristina</button>';
    riga.querySelector("span").appendChild($(z.pre + "-zoom" + z.k + "-v"));   // la percentuale si sposta qui
    riga.querySelector("button").onclick = function(){ imposta(z, {zoom: 100, ox: 0, oy: 0}); };
    zoom.closest("label").before(riga);
    ["zoom", "ox", "oy"].forEach(function(n){ cursore(z, n).closest("label").classList.add("nascosto"); });
  });
