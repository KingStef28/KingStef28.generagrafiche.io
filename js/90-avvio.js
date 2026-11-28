/* 90-avvio.js
   esportazione e avvio */

function rendiFormato(nome){
  L = FORMATI[nome];
  cv.width = L.W; cv.height = L.H;      // ridimensionare azzera il canvas
  disegna();
  return cv.toDataURL("image/png");
}

$("gen").onclick = function(){
  const base = scheda === "gol" ? ($("g-tipo").value === "rig" ? "rigore-parato" : "gol")
               : (scheda === "md" ? "match-day"
               : (scheda === "ris" ? "risultato"
               : (scheda === "conv" ? "convocati"
               : (scheda === "mvp" ? "mvp"
               : (scheda === "libero" ? "comunicato"
               : (scheda === "cal" ? "calendario"
               : ($("s-tipo").value === "new" ? "nuovo-acquisto" : "riconferma")))))));
  const doppio = scheda !== "gol" && $("c-post").checked;
  const uscite = [];
  try {
    uscite.push({et: "Storia · 1080×1920",
                 nome: base + (doppio ? "-storia" : "") + ".png",
                 dati: cv.toDataURL("image/png")});
    if(doppio){
      uscite.push({et: "Post · 1080×1350", nome: base + "-post.png", dati: rendiFormato("post")});
      rendiFormato("storia");           // ripristina l'anteprima
    }
  } catch(err){
    L = FORMATI.storia; cv.width = L.W; cv.height = L.H; disegna();
    errore("Esportazione bloccata (" + (err.name || err.message) + "): questa anteprima non lascia " +
           "salvare le immagini caricate. Apri la versione online e riprova.");
    return;
  }
  // su iPhone il pannello Condividi porta dritto in Foto o su Instagram, storia e post insieme
  const files = uscite.map(function(u){ return fileDaDataURL(u.dati, u.nome); });
  const condividi = puoiCondividere(files);
  let html = condividi ? '<button type="button" class="condividi" id="condividi">' +
                         'Salva in Foto o condividi</button>' : "";
  uscite.forEach(function(u){
    html += '<div class="uscita"><p class="et">' + u.et + '</p>' +
            '<img src="' + u.dati + '" alt="Grafica ' + u.et + '">' +
            '<br><a href="' + u.dati + '" download="' + u.nome + '">Scarica</a></div>';
  });
  html += condividi
    ? '<p>Tocca il pulsante giallo e scegli “Salva ' + (files.length > 1 ? files.length + ' immagini' : 'immagine') +
      '” per metterle in Foto, oppure Instagram.</p>'
    : '<p>Se il download non parte, tieni premuta l\'immagine e scegli “Aggiungi a Foto”.</p>';
  const o = $("out");
  o.innerHTML = html;
  if(condividi) $("condividi").onclick = function(){ condividiFile(files); };
  o.classList.remove("nascosto");
  mostraDiagnostica();
  o.scrollIntoView({behavior: "smooth", block: "nearest"});
};

/* ---------- condivisione ---------- */
function fileDaDataURL(u, nome){
  const bin = atob(u.slice(u.indexOf(",") + 1)), a = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new File([a], nome, {type: "image/png"});
}
function puoiCondividere(files){
  try { return !!(navigator.canShare && navigator.canShare({files: files})); }
  catch(e){ return false; }
}
function condividiFile(files){
  navigator.share({files: files}).catch(function(e){
    if(e.name !== "AbortError")                  // AbortError: hai chiuso il pannello, va bene così
      errore("Condivisione non riuscita (" + (e.name || e.message) + "): usa “Scarica”.");
  });
}

function mostraDiagnostica(){
  $("stato").innerHTML = '<span style="color:#8F8F88;font-size:12px">' + diagnostica() + '</span>';
}
$("codec").onchange = mostraDiagnostica;
$("r-momento").onchange = disegna;
$("m-invert").onchange = disegna;
$("s-tipo").onchange = disegna;
$("s-chi").onchange = function(){ aggiornaCampiRosa(); disegna(); };
$("g-tipo").onchange = function(){
  $("g-segna").classList.toggle("nascosto", $("g-tipo").value === "rig");   // un rigore parato non è un gol
  disegna();
};
$("c-volto").onchange = disegna;
$("v-opaco").onchange = disegna;
$("v-modo").onchange = function(){ apri("mvp"); };
$("r-rig").onchange = function(){
  $("rig-campi").classList.toggle("nascosto", !$("r-rig").checked);
  disegna();
};
for(let k = 1; k <= 8; k++){
  (function(i){
    ["s-zoom", "s-ox", "s-oy"].forEach(function(pre){
      $(pre + i).oninput = function(){
        if(pre === "s-zoom") $("s-zoom" + i + "-v").textContent = $(pre + i).value + "%";
        disegna();
      };
    });
  })(k);
}
["s-zoom","s-ox","s-oy"].forEach(function(id){
  $(id).oninput = function(){
    if(id === "s-zoom") $("s-zoom-v").textContent = $(id).value + "%";
    disegna();
  };
});
["g-zoom","g-ox","g-oy","v-zoom","v-ox","v-oy"].forEach(function(id){
  $(id).oninput = function(){
    if(id === "g-zoom") $("g-zoom-v").textContent = $(id).value + "%";
    if(id === "v-zoom") $("v-zoom-v").textContent = $(id).value + "%";
    disegna();
  };
});
$("l-testo").oninput = disegna;
$("l-figura").onchange = disegna;
["c-por", "c-dif", "c-cen", "c-att"].forEach(function(id){ $(id).oninput = disegna; });

// prima i valori predefiniti, poi quello che era rimasto salvato sul telefono
$("c-handle").value = CFG.handle;
$("c-tag").value = CFG.hashtag;
$("c-nome").value = CFG.squadra;
const salvati = ripristinaCampi();
mostraDiagnostica();
aggiornaCampiRosa();
aggiornaCampiCal();
aggiornaGiornate();
$("p-giornata").value = salvati["p-giornata"] || "";
$("rig-campi").classList.toggle("nascosto", !$("r-rig").checked);
$("g-segna").classList.toggle("nascosto", $("g-tipo").value === "rig");
aggiornaPartita();
apri(["md", "conv", "gol", "ris", "mvp", "rosa", "cal", "libero"]
       .indexOf(salvati._scheda) >= 0 ? salvati._scheda : "md");
caricaStemmi();

if(document.fonts && document.fonts.load){
  document.fonts.load("100px Anton").then(disegna).catch(disegna);
  document.fonts.ready.then(disegna);
}
disegna();
