/* 15-partita.js
   la partita di oggi: scritta una volta nel riquadro Partita,
   letta da match day, convocati, gol, risultato e MVP */

/* Casa a sinistra, ospite a destra: in trasferta noi andiamo a destra.
   Appena c'è un punteggio, quello che manca vale 0. */
function partita(){
  const zero = (a, b) => a || (b ? "0" : "");
  const gn = val("p-gn"), ga = val("p-ga"), rn = val("r-rgn"), ra = val("r-rga");
  const noi  = {nome: val("c-nome"), logo: stemmaVDL, gol: zero(gn, ga), rig: zero(rn, ra)};
  const loro = {nome: val("p-avv"),  logo: logoAvv,   gol: zero(ga, gn), rig: zero(ra, rn)};
  return $("p-dove").value === "t" ? {casa: loro, osp: noi} : {casa: noi, osp: loro};
}

/* Nomi confrontabili: minuscole, senza accenti né punteggiatura. */
const normalizza = n => (n || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
                                 .replace(/[^a-z0-9]+/g, " ").trim();
const chiaveAvv = n => "avv:" + normalizza(n);

/* ---------- punteggio ---------- */
function cambiaPunti(id, d){
  $(id).value = String(Math.max(0, (parseInt(val(id), 10) || 0) + d));
  aggiornaPartita(); disegna(); salvaPresto();
}
document.querySelectorAll(".pm").forEach(function(b){
  b.onclick = function(){ cambiaPunti(b.dataset.id, +b.dataset.d); };
});
$("punteggio").addEventListener("input", aggiornaPartita);

/* Dalla scheda Gol: un gol in più e il marcatore in fondo all'elenco. */
$("g-segna").onclick = function(){
  const chi = [val("g-nome"), val("g-min") ? val("g-min") + "'" : ""].filter(Boolean).join(" ");
  if(chi) $("r-marcatori").value = [val("r-marcatori"), chi].filter(Boolean).join(", ");
  cambiaPunti("p-gn", 1);
  const P = partita();
  $("stato").textContent = "Punteggio " + P.casa.gol + "-" + P.osp.gol +
    (chi ? " · " + chi + " tra i marcatori" : "") + ". Un tocco di troppo? Usa il − qui sopra.";
};

function azzeraPartita(){
  ["p-gn", "p-ga", "r-marcatori", "r-rgn", "r-rga", "r-rigmarc"].forEach(function(id){ $(id).value = ""; });
  $("r-rig").checked = false;
  $("rig-campi").classList.add("nascosto");
}
$("p-azzera").onclick = function(){ azzeraPartita(); aggiornaPartita(); disegna(); salvaPresto(); };

/* Il titolo del riquadro riassume la partita, così chiuso basta un'occhiata. */
function aggiornaPartita(){
  const P = partita();
  $("p-gn-l").textContent = val("c-nome") || "Noi";
  $("p-ga-l").textContent = val("p-avv") || "Avversario";
  let t = "Partita";
  if(val("p-avv")) t += " · " + (P.casa.nome || "Noi") + " – " + (P.osp.nome || "Noi");
  if(P.casa.gol) t += " · " + P.casa.gol + "-" + P.osp.gol;
  else if(val("m-data")) t += " · " + val("m-data");
  $("partita-sum").textContent = t;
}
$("partita").addEventListener("input", aggiornaPartita);
$("c-nome").addEventListener("input", aggiornaPartita);
$("p-dove").onchange = function(){ aggiornaPartita(); disegna(); };

/* ---------- stemma dell'avversario, salvato sotto il suo nome ---------- */
let nomeLogoAvv = "avv:";             // a chi appartiene lo stemma in uso ("avv:" = ancora a nessuno)
function cercaLogoAvv(){
  const k = chiaveAvv(val("p-avv"));
  if(k === nomeLogoAvv) return;
  leggiImg(k).then(function(u){
    if(chiaveAvv(val("p-avv")) !== k) return;          // intanto il nome è cambiato di nuovo
    if(u){
      daDataURL(u, function(im){
        logoAvv = im; nomeLogoAvv = k;
        etichetta("p-lavv-l", "Stemma dell'avversario ✓", true); disegna();
      });
    } else if(logoAvv && nomeLogoAvv === "avv:"){
      nomeLogoAvv = k; salvaImg(k, inDataURL(logoAvv));  // caricato prima di scrivere il nome
    } else {
      logoAvv = null; nomeLogoAvv = k;                   // avversario nuovo: stemma da caricare
      etichetta("p-lavv-l", "Scegli lo stemma dell'avversario", false); disegna();
    }
  });
}
$("p-avv").addEventListener("change", cercaLogoAvv);

function etichetta(id, testo, pieno){
  $(id).textContent = testo;
  $(id).classList.toggle("pieno", pieno);
}
