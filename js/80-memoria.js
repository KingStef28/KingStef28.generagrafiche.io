/* 80-memoria.js
   ricorda campi e stemmi sul telefono: chiudere Safari non fa perdere niente */

/* ---------- campi: in localStorage ----------
   Si salva tutto tranne file e cursori di zoom (le foto non si salvano,
   quindi lo zoom della foto di ieri non avrebbe senso su quella di oggi). */
const CHIAVE_CAMPI = "vdl-campi";

let fermo = false;                       // durante il "Ripulisci" non si salva più niente
function salvaCampi(){
  if(fermo) return;
  const dati = {_scheda: scheda};
  document.querySelectorAll("input[id], select[id], textarea[id]").forEach(function(c){
    if(c.type === "file" || c.type === "range") return;
    dati[c.id] = (c.type === "checkbox" || c.type === "radio") ? c.checked : c.value;
  });
  try { localStorage.setItem(CHIAVE_CAMPI, JSON.stringify(dati)); } catch(e){}
}

function ripristinaCampi(){
  let dati = null;
  try { dati = JSON.parse(localStorage.getItem(CHIAVE_CAMPI)); } catch(e){}
  if(!dati) return {};
  Object.keys(dati).forEach(function(id){
    const c = $(id);
    if(!c || c.type === "file" || c.type === "range") return;
    if(c.type === "checkbox" || c.type === "radio") c.checked = !!dati[id]; else c.value = dati[id];
  });
  return dati;
}

let timerSalva = null;
function salvaPresto(){ clearTimeout(timerSalva); timerSalva = setTimeout(salvaCampi, 300); }
document.addEventListener("input", salvaPresto);
document.addEventListener("change", salvaPresto);
window.addEventListener("pagehide", salvaCampi);

/* Ripulisci: via testi, punteggi e foto di tutte le grafiche. Restano i dati della
   società, le preferenze e il calendario della stagione; poi la pagina riparte da capo. */
const RESTANO = /^(c-(nome|handle|tag|volto)|f-(storia|post)|cr-durata$|cal-|codec$)/;
$("ripulisci").onclick = function(){
  if(!confirm("Cancello testi, punteggi e foto di tutte le grafiche?\n\n" +
              "Restano lo stemma e il nome della società, handle, hashtag e il calendario.")) return;
  clearTimeout(timerSalva); salvaCampi();
  let dati = {};
  try { dati = JSON.parse(localStorage.getItem(CHIAVE_CAMPI)) || {}; } catch(e){}
  const tenuti = {_scheda: dati._scheda};
  Object.keys(dati).forEach(function(k){ if(RESTANO.test(k)) tenuti[k] = dati[k]; });
  try { localStorage.setItem(CHIAVE_CAMPI, JSON.stringify(tenuti)); } catch(e){}
  fermo = true;
  location.reload();
};

/* ---------- immagini: in IndexedDB, che non ha i limiti di spazio di localStorage ---------- */
function archivio(modo, fare){
  return new Promise(function(ok, ko){
    let r;
    try { r = indexedDB.open("vdl", 1); } catch(e){ ko(e); return; }
    r.onupgradeneeded = function(){ r.result.createObjectStore("img"); };
    r.onerror = function(){ ko(r.error); };
    r.onsuccess = function(){
      const t = r.result.transaction("img", modo), q = fare(t.objectStore("img"));
      t.oncomplete = function(){ ok(q.result); };
      t.onerror = function(){ ko(t.error); };
    };
  });
}
const salvaImg = (k, u) => archivio("readwrite", s => s.put(u, k)).catch(function(){});
const leggiImg = k => archivio("readonly", s => s.get(k)).catch(function(){ return null; });

/* Uno stemma non serve più grande di 600 px: le grafiche lo disegnano a 400 al massimo. */
function inDataURL(media){
  const d = misura(media), f = Math.min(1, 600 / Math.max(d[0], d[1]));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(d[0] * f)); c.height = Math.max(1, Math.round(d[1] * f));
  c.getContext("2d").drawImage(media, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}
function daDataURL(u, ok){
  const im = new Image();
  im.onload = function(){ ok(im); };
  im.src = u;
}

/* All'avvio: lo stemma della società e quello dell'ultimo avversario. */
function caricaStemmi(){
  leggiImg("stemma").then(function(u){
    if(!u){ $("societa").open = true; return; }        // la prima volta il riquadro si apre da solo
    daDataURL(u, function(im){
      stemmaVDL = im;
      etichetta("c-stemma-l", "Stemma della società ✓", true);
      disegna();
    });
  });
  cercaLogoAvv();
}
