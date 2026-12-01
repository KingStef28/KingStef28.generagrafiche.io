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
  if(!val("g-min")) minutoDalCronometro(true);           // minuto vuoto: lo prende dal cronometro
  const chi = [val("g-nome"), val("g-min") ? val("g-min") + "'" : ""].filter(Boolean).join(" ");
  if(chi) $("r-marcatori").value = [val("r-marcatori"), chi].filter(Boolean).join(", ");
  cambiaPunti("p-gn", 1);
  $("g-min-mano").value = "";                            // il prossimo gol riprende il minuto da solo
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

/* ---------- cronometro ----------
   fasi: 0 prima · 1 primo tempo · 2 intervallo · 3 secondo tempo · 4 finita.
   Si salvano gli orari d'inizio e fine: conta anche a telefono bloccato o pagina chiusa. */
const fase = () => parseInt(val("cr-fase"), 10) || 0;
const durata = () => parseInt(val("cr-durata"), 10) || 40;

/* Minuto all'uso del calcio: da 0:00 a 0:59 è il primo; oltre la durata del tempo è recupero. */
function minutoDi(inizio, ora, base){
  const fine = base + durata(), m = base + Math.floor(Math.max(0, ora - inizio) / 60000) + 1;
  return m > fine ? fine + "+" + (m - fine) : String(m);
}
function minutoAttuale(){
  if(fase() === 1) return minutoDi(+val("cr-t1"), Date.now(), 0);
  if(fase() === 3) return minutoDi(+val("cr-t2"), Date.now(), durata());
  return "";
}

function aggiornaCrono(){
  const f = fase();
  let min = "", tit = "", sotto = "", tasto = "▶ Fischio d'inizio", pieno = true;
  if(f === 1 || f === 3){
    min = minutoAttuale() + "'";
    tit = f === 1 ? "1° tempo" : "2° tempo";
    sotto = min.indexOf("+") >= 0 ? "recupero" : "in corso";
    tasto = f === 1 ? "Fine 1° tempo" : "Fine partita"; pieno = false;
  } else if(f === 2){
    min = "—"; tit = "Intervallo"; sotto = "Risultato: fine 1° tempo"; tasto = "▶ 2° tempo";
  } else if(f === 4){
    min = minutoDi(+val("cr-t2"), +val("cr-f2"), durata()) + "'";
    tit = "Finita"; sotto = "Risultato: finale"; tasto = "Azzera"; pieno = false;
  }
  $("cr-min").textContent = min;
  $("cr-testo").textContent = tit;
  if(sotto){ const b = document.createElement("b"); b.textContent = sotto; $("cr-testo").appendChild(b); }
  $("cr-via").textContent = tasto;
  $("cr-via").classList.toggle("pieno", pieno);
  $("crono").classList.toggle("inizio", f === 0);
  $("cr-durata-box").classList.toggle("nascosto", f !== 0);
  $("g-ora").classList.toggle("nascosto", f !== 1 && f !== 3);
}

function azzeraCrono(){
  ["cr-t1", "cr-f1", "cr-t2", "cr-f2"].forEach(function(id){ $(id).value = ""; });
  $("cr-fase").value = "0";
}

$("cr-via").onclick = function(){
  const f = fase(), ora = String(Date.now());
  if(f === 0) $("cr-t1").value = ora;
  if(f === 1){ $("cr-f1").value = ora; $("r-momento").value = "primo"; }   // il Risultato segue la partita
  if(f === 2) $("cr-t2").value = ora;
  if(f === 3){ $("cr-f2").value = ora; $("r-momento").value = "finale"; }
  if(f === 4) azzeraCrono(); else $("cr-fase").value = String(f + 1);
  aggiornaCrono(); salvaCampi(); disegna();
};
setInterval(function(){ if(fase() === 1 || fase() === 3) aggiornaCrono(); }, 1000);

/* Il minuto del gol: si riempie da solo aprendo la scheda Gol, finché non lo scrivi
   a mano; il pulsante ⏱ lo riprende in qualsiasi momento. */
function minutoDalCronometro(forza){
  const m = minutoAttuale();
  if(!m || (!forza && val("g-min-mano"))) return;
  $("g-min").value = m;
  $("g-min-mano").value = "";
  disegna(); salvaPresto();
}
$("g-min").addEventListener("input", function(){ $("g-min-mano").value = "1"; });
$("g-ora").onclick = function(){ minutoDalCronometro(true); };
