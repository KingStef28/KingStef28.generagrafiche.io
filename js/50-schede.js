/* 50-schede.js
   passaggio da una scheda all'altra */

/* Storia o post: l'anteprima è già nel formato che verrà generato.
   Il gol esiste solo in formato storia. */
function formatoScelto(){ return scheda !== "gol" && $("f-post").checked ? "post" : "storia"; }

function disegna(){
  const f = FORMATI[formatoScelto()];
  if(L !== f){ L = f; cv.width = L.W; cv.height = L.H; }   // ridimensionare azzera il canvas
  zoneFoto.length = 0;
  if(scheda === "gol") disegnaGol();
  else if(scheda === "md") disegnaMd();
  else if(scheda === "ris") disegnaRis();
  else if(scheda === "conv") disegnaConv();
  else if(scheda === "rosa") disegnaRosa();
  else if(scheda === "cal") disegnaCal();
  else if(scheda === "libero") disegnaLibero();
  else disegnaMvp();
  // 55-gesti.js: anteprima toccabile se c'è una foto (all'avvio può non essere ancora caricato)
  if(typeof dopoDisegno === "function") dopoDisegno();
}

/* ---------- interazione ---------- */
function apri(nome){
  scheda = nome;
  $("t-gol").classList.toggle("on", nome === "gol");
  $("t-md").classList.toggle("on", nome === "md");
  $("t-ris").classList.toggle("on", nome === "ris");
  $("t-conv").classList.toggle("on", nome === "conv");
  $("t-rosa").classList.toggle("on", nome === "rosa");
  $("t-cal").classList.toggle("on", nome === "cal");
  $("t-mvp").classList.toggle("on", nome === "mvp");
  $("t-libero").classList.toggle("on", nome === "libero");
  $("p-gol").classList.toggle("nascosto", nome !== "gol");
  $("p-md").classList.toggle("nascosto", nome !== "md");
  $("p-ris").classList.toggle("nascosto", nome !== "ris");
  $("p-conv").classList.toggle("nascosto", nome !== "conv");
  $("p-rosa").classList.toggle("nascosto", nome !== "rosa");
  $("p-cal").classList.toggle("nascosto", nome !== "cal");
  $("p-mvp").classList.toggle("nascosto", nome !== "mvp");
  $("p-libero").classList.toggle("nascosto", nome !== "libero");
  const conVideo = nome === "gol" || (nome === "mvp" && $("v-modo").value === "riquadro");
  $("genvid").classList.toggle("nascosto", !conVideo);
  $("codecbox").classList.toggle("nascosto", !conVideo);
  $("postbox").classList.toggle("nascosto", nome === "gol");
  $("voltobox").classList.toggle("nascosto", nome !== "gol" && nome !== "rosa" && nome !== "mvp");
  // riquadro Partita sulle grafiche della partita, punteggio dove si vede il risultato
  const diPartita = ["md", "conv", "gol", "ris", "mvp"].indexOf(nome) >= 0;
  $("partita").classList.toggle("nascosto", !diPartita);
  $("punteggio").classList.toggle("nascosto", ["gol", "ris", "mvp"].indexOf(nome) < 0);
  if(diPartita) aggiornaGiornate();
  if(nome === "gol") minutoDalCronometro(false);
  salvaPresto();
  disegna();
}
$("t-gol").onclick = () => apri("gol");
$("t-md").onclick  = () => apri("md");
$("t-ris").onclick = () => apri("ris");
$("t-conv").onclick = () => apri("conv");
$("t-rosa").onclick = () => apri("rosa");
$("t-cal").onclick = () => apri("cal");
$("t-mvp").onclick = () => apri("mvp");
$("t-libero").onclick = () => apri("libero");

document.querySelectorAll("input[type=text]").forEach(function(i){ i.oninput = disegna; });

/* ---------- caricamento file senza blob URL (bloccati nelle anteprime protette) ---------- */
