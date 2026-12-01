/* 45-calendario.js
   grafica calendario, con icone casa e trasferta */

function tracciaSagoma(punti, cx, cy, s, specchia){
  ctx.beginPath();
  punti.forEach(function(q, i){
    const x = cx + q[0] * s, y = cy + q[1] * s;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  });
  if(specchia){
    for(let i = punti.length - 2; i >= 0; i--)
      ctx.lineTo(cx + punti[i][0] * s, cy - punti[i][1] * s);
  }
  ctx.closePath();
}

function iconaCasa(cx, cy, s, col){
  const sagoma = [[-0.50,0.08],[0,-0.44],[0.50,0.08],[0.34,0.08],[0.34,0.44],
                  [-0.34,0.44],[-0.34,0.08]];
  ctx.save();
  ctx.translate(cx, cy);

  if(s >= 26){
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = s * 0.16;
    ctx.shadowOffsetX = s * 0.05; ctx.shadowOffsetY = s * 0.10;
    tracciaSagoma(sagoma, 0, 0, s, false);
    ctx.fillStyle = ORO_SCURO; ctx.fill();
    ctx.restore();
  }

  // tetto chiaro e muro più in ombra: lo stacco dà volume
  const g = ctx.createLinearGradient(0, -0.44 * s, 0, 0.44 * s);
  g.addColorStop(0.00, ORO_CHIARO);
  g.addColorStop(0.55, ORO_CHIARO);
  g.addColorStop(0.60, ORO);
  g.addColorStop(1.00, ORO_SCURO);
  tracciaSagoma(sagoma, 0, 0, s, false);
  ctx.fillStyle = s >= 22 ? g : col; ctx.fill();

  if(s >= 26){
    ctx.lineWidth = Math.max(1, s * 0.028);
    ctx.strokeStyle = "rgba(13,13,13,0.5)";
    ctx.stroke();
  }
  ctx.fillStyle = T.fondo;                       // la porta, per definire la sagoma
  ctx.fillRect(-0.11 * s, 0.14 * s, 0.22 * s, 0.30 * s);
  ctx.restore();
}

function iconaAereo(cx, cy, s, col){
  const sagoma = [[0.50,0.00],[0.33,0.065],[0.14,0.09],[0.06,0.095],
                  [-0.08,0.46],[-0.24,0.46],[-0.22,0.10],[-0.34,0.08],
                  [-0.37,0.30],[-0.47,0.30],[-0.48,0.06],[-0.50,0.00]];
  const ang = -40 * Math.PI / 180;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);                                   // in diagonale, muso in alto a destra

  if(s >= 26){
    // ombra portata: l'offset è calcolato per cadere in basso a destra sullo schermo
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = s * 0.16;
    ctx.shadowOffsetX = -0.02 * s; ctx.shadowOffsetY = 0.10 * s;
    tracciaSagoma(sagoma, 0, 0, s, true);
    ctx.fillStyle = ORO_SCURO; ctx.fill();
    ctx.restore();
  }

  // sfumatura metallica trasversale: dà volume alla fusoliera
  const g = ctx.createLinearGradient(0, -0.46 * s, 0, 0.46 * s);
  g.addColorStop(0.00, ORO);
  g.addColorStop(0.30, ORO_CHIARO);
  g.addColorStop(0.52, ORO_CHIARO);
  g.addColorStop(0.74, ORO);
  g.addColorStop(1.00, ORO_SCURO);
  tracciaSagoma(sagoma, 0, 0, s, true);
  ctx.fillStyle = s >= 22 ? g : col; ctx.fill();

  if(s >= 26){
    ctx.lineWidth = Math.max(1, s * 0.028);
    ctx.strokeStyle = "rgba(13,13,13,0.5)";
    ctx.stroke();
    // riflesso sulla schiena della fusoliera
    ctx.beginPath();
    ctx.moveTo(0.42 * s, -0.012 * s);
    ctx.lineTo(-0.30 * s, -0.030 * s);
    ctx.lineTo(-0.30 * s, -0.055 * s);
    ctx.lineTo(0.40 * s, -0.040 * s);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,240,190,0.55)"; ctx.fill();
  }
  ctx.restore();
}

function quanteCal(){
  return Math.max(1, Math.min(30, parseInt($("cal-quante").value, 10) || 1));
}

function disegnaCal(){
  T = TEMI.scuro;
  mutoAtt = T.muto;
  sfondo();

  // il campo resta in vista: aggiungiamo metà campo e cerchio
  ctx.strokeStyle = T.righe; ctx.lineWidth = 3;
  const my = L.H / 2;
  ctx.beginPath(); ctx.moveTo(L.bordo, my); ctx.lineTo(L.W - L.bordo, my); ctx.stroke();
  ctx.beginPath(); ctx.arc(540, my, L.W * 0.135, 0, Math.PI * 2); ctx.stroke();

  if(stemmaVDL) logoSopraCerchio(stemmaVDL, 540, L.convLogo, L.convLogoR);
  else {
    ctx.strokeStyle = "rgba(200,155,60,0.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(540, L.convLogo, L.convLogoR, 0, Math.PI * 2); ctx.stroke();
  }
  scriviLimitato(val("cal-top").toUpperCase(), 540, L.convTipo, L.tipoS, 16, 820,
                 T.inch, SERIF, L.tipoLS);
  const tit = (val("cal-titolo") || "CALENDARIO").toUpperCase();
  testoOro(tit, 540, L.convT, adattaTesto(tit, L.convTS, 860, "Anton", 2), 2);

  const storia = L.H === 1920;
  // guerriero in basso a destra, come nel post libero
  const G = posaGuerriero(storia ? 900 : 640, storia ? 90 : 40);
  const xL = L.bordo + 70, xR = L.W - L.bordo - 60, gapG = storia ? 28 : 22;

  const n = quanteCal();
  const unaColonna = n <= 8;                 // fino a 8 sta comoda una colonna sola
  const colonne = unaColonna ? 1 : 2;
  const nRighe = Math.ceil(n / colonne);
  const lh = Math.min(L.calH * (unaColonna ? 0.108 : 0.080), (L.calH * 0.94) / nRighe);
  const fs = Math.max(15, Math.round(lh * (unaColonna ? 0.50 : 0.58)));
  // col guerriero la lista sale un po', per lasciargli spazio in basso
  const y0 = L.calY + (L.calH - nRighe * lh) * (sinistraG ? 0.3 : 0.5) + lh * 0.5;
  const colDi = i => Math.floor(i / nRighe), yDi = i => y0 + (i % nRighe) * lh;
  const destra = y => Math.min(xR, G.limite(y - lh * 0.45, y + lh * 0.45, gapG));

  // un solo corpo per tutti i nomi: quello che fa entrare il più lungo
  const largNome = unaColonna ? 600 : 265;
  const nomi = [];
  let fsNomi = fs;
  for(let i = 0; i < n; i++){
    const nm = val("cal-sq" + (i + 1)).toUpperCase();
    nomi.push(nm);
    if(nm) fsNomi = Math.min(fsNomi, adattaTesto(nm, fs, largNome, "Anton", 0));
  }

  // icone incolonnate e nomi allineati: ogni colonna è centrata sul nome più lungo;
  // se una riga finisce sul guerriero la colonna scorre a sinistra, e se non basta
  // i nomi si rimpiccioliscono (tutti insieme)
  const largIcona = fs * 1.35, spazio = fs * 0.55;
  const centri = unaColonna ? [540] : [315, 765];
  let sx;
  for(;; fsNomi--){
    const larg = nomi.map(nm => nm ? larghezzaTesto(nm, fsNomi, "Anton", 0) : 0);
    const maxNome = Math.max(0, ...larg);
    const maxSin = Math.max(0, ...larg.slice(0, nRighe));
    sx = centri.map(cx => cx - (largIcona + spazio + maxNome) / 2);
    larg.forEach(function(w, i){
      sx[colDi(i)] = Math.min(sx[colDi(i)], destra(yDi(i)) - largIcona - spazio - w);
    });
    if(colonne === 2) sx[0] = Math.min(sx[0], sx[1] - fs * 0.8 - largIcona - spazio - maxSin);
    if(sx[0] >= xL || fsNomi <= 14) break;
  }

  for(let i = 0; i < n; i++){
    const y = yDi(i), x = sx[colDi(i)];
    const casa = $("cal-dove" + (i + 1)).value === "c";
    if(casa) iconaCasa(x + largIcona / 2, y, fs * 1.02, ORO_CHIARO);
    else     iconaAereo(x + largIcona / 2, y, fs * 1.18, ORO);
    if(nomi[i])
      scrivi(nomi[i], x + largIcona + spazio, y + centroInk(nomi[i], fsNomi, "Anton", 0),
             fsNomi, ORO_CHIARO, "Anton", 0, "left");
  }
  // in basso il piede finirebbe dietro la spada: col guerriero sale sotto il titolo
  piede(sinistraG ? L.convT + L.piedeS * 1.9 : 0);

  // per ultimo, con un alone dorato che lo stacca dal nero
  G.disegna("rgba(241,196,25,0.55)", storia ? 46 : 36, 0, 0);
}

/* ---------- calendario incollato come testo ----------
   Va bene un elenco semplice ("Val di Loreto - Foiano", una partita per riga, con o
   senza data) e anche il calendario LND a due colonne con andata e ritorno.
   Si tengono solo le partite della nostra squadra: chi è scritto prima gioca in casa. */
function isoData(g, m, a){
  g = parseInt(g, 10); m = parseInt(m, 10);
  if(!(g >= 1 && g <= 31 && m >= 1 && m <= 12)) return "";
  const oggi = new Date();
  const inizio = oggi.getFullYear() - (oggi.getMonth() < 6 ? 1 : 0);   // la stagione parte a luglio
  let y = a ? parseInt(a, 10) : (m >= 7 ? inizio : inizio + 1);
  if(y < 100) y += 2000;
  return y + "-" + String(m).padStart(2, "0") + "-" + String(g).padStart(2, "0");
}
const RE_DATA = /(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?/g;
const RE_GIORNI = /(^|\s)(luned[iì]|lun|marted[iì]|mar|mercoled[iì]|mer|gioved[iì]|gio|venerd[iì]|ven|sabato|sab|domenica|dom|ore)\.?(?=\s|$)/gi;

function leggiCalendario(testo, chiave){
  const righe = testo.replace(/\r/g, "").split("\n");
  // copiato da una pagina web i nomi possono stare su righe separate: "Val di Loreto / - / Foiano"
  for(let i = 1; i < righe.length - 1; i++)
    if(/^\s*(\d+\s*)?[-–](\s*\d+)?\s*$/.test(righe[i])){
      righe[i - 1] += " - " + righe[i + 1]; righe[i] = righe[i + 1] = "";
    }
  const pulisci = t => t.replace(RE_GIORNI, " ").replace(/^\W*\d+\s*[ªa°]?\s*(giornata)?\W*\s/i, "")
                        .replace(/\s+\d+\s*[-–]\s*\d+\s*$/, "").replace(/[\s.,;:*-]+$/, "")
                        .replace(/^[\s.,;:*-]+/, "").replace(/\s+/g, " ").trim();
  const andata = [], ritorno = [];
  let colonne = [], ultima = "";
  righe.forEach(function(r){
    // intestazione LND: "ANDATA: 13/09/26 ... RITORNO: 17/01/27", una coppia per colonna
    const ar = [...r.matchAll(/ANDATA\D*(\d{1,2})\/(\d{1,2})\/(\d{2,4})[\s\S]*?RITORNO\D*(\d{1,2})\/(\d{1,2})\/(\d{2,4})/gi)];
    if(ar.length){
      colonne = ar.map(m => ({pos: m.index, a: isoData(m[1], m[2], m[3]), r: isoData(m[4], m[5], m[6])}));
      return;
    }
    let pos = 0;
    r.split(/[|!]/).forEach(function(pezzo){
      const inizio = pos; pos += pezzo.length + 1;
      let t = pezzo.replace(RE_DATA, function(x, g, m, a){
        const d = isoData(g, m, a);
        if(!d) return x;                       // 15.30 è un orario, non una data
        ultima = d; return " ";
      }).replace(/\b\d{1,2}[:.]\d{2}\b/g, " ").replace(/\s\d+\s*[-–]\s*\d+\s/, " - ");
      const m = t.match(/^(.*?\S)\s+[-–]\s+(\S.*)$/);
      if(!m) return;
      const a = pulisci(m[1]), b = pulisci(m[2]);
      const casa = normalizza(a).indexOf(chiave) >= 0, fuori = normalizza(b).indexOf(chiave) >= 0;
      if(casa === fuori || !a || !b) return;   // partita di altri, o riga che non è una partita
      // nel calendario LND la colonna è quella con l'intestazione più vicina a sinistra
      let col = null;
      colonne.forEach(function(c){ if(c.pos <= inizio + 6) col = c; });
      if(!col && colonne.length) col = colonne[0];
      andata.push({avv: casa ? b : a, casa: casa, data: col ? col.a : ultima});
      if(col) ritorno.push({avv: casa ? b : a, casa: !casa, data: col.r});
    });
  });
  const tutte = andata.concat(ritorno);
  if(tutte.length && tutte.every(p => p.data))
    tutte.sort((x, y) => x.data < y.data ? -1 : x.data > y.data ? 1 : 0);
  return tutte;
}

/* La parola che riconosce la nostra squadra: la più lunga del nome ("loreto"). */
function parolaSquadra(){
  return normalizza(val("c-nome") || CFG.squadra).split(" ")
    .sort(function(a, b){ return b.length - a.length; })[0] || "";
}

$("cal-importa").onclick = function(){
  const chiave = parolaSquadra();
  const p = leggiCalendario($("cal-testo").value, chiave);
  if(!p.length){ errore("Nel testo non ho trovato partite con “" + chiave + "”."); return; }
  const n = Math.min(30, p.length);
  $("cal-quante").value = String(n);
  for(let k = 1; k <= 30; k++){
    const x = p[k - 1];
    $("cal-sq" + k).value = x ? x.avv : "";
    $("cal-dove" + k).value = x && !x.casa ? "t" : "c";
    $("cal-data" + k).value = x ? x.data : "";
  }
  $("cal-import").open = false;
  aggiornaCampiCal(); disegna(); salvaCampi();
  $("stato").textContent = n + " partite inserite" +
    (p.length > 30 ? " (le prime 30 di " + p.length + ")" : "") + ".";
};

/* ---------- dal calendario al riquadro Partita ---------- */
const GIORNI = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio",
              "agosto", "settembre", "ottobre", "novembre", "dicembre"];
function dataEstesa(iso){
  const d = new Date(iso + "T12:00:00");
  return GIORNI[d.getDay()] + " " + d.getDate() + " " + MESI[d.getMonth()];
}
function oggiIso(){
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
         String(d.getDate()).padStart(2, "0");
}

function aggiornaGiornate(){
  const s = $("p-giornata"), prima = s.value, oggi = oggiIso();
  s.innerHTML = "";
  s.add(new Option("Scegli la partita…", ""));
  let prossima = false;
  for(let k = 1; k <= quanteCal(); k++){
    const sq = val("cal-sq" + k), d = val("cal-data" + k);
    if(!sq) continue;
    let t = k + " · " + sq + ($("cal-dove" + k).value === "t" ? " (fuori)" : " (casa)");
    if(d) t += " · " + d.slice(8, 10) + "/" + d.slice(5, 7);
    if(!prossima && d && d >= oggi){ prossima = true; t += " · prossima"; }
    s.add(new Option(t, String(k)));
  }
  s.value = prima;
  if(s.value !== prima) s.value = "";
  $("giornata-box").classList.toggle("nascosto", s.options.length < 2);
}

$("p-giornata").onchange = function(){
  const k = this.value;
  if(!k) return;
  const avv = val("cal-sq" + k);
  if(normalizza(avv) !== normalizza(val("p-avv"))){ azzeraPartita(); azzeraCrono(); aggiornaCrono(); }  // un'altra partita: da 0-0
  $("p-avv").value = avv;
  $("p-dove").value = $("cal-dove" + k).value;
  const d = val("cal-data" + k);
  if(d) $("m-data").value = dataEstesa(d);
  const tipo = val("m-tipo");                 // "… Giornata 7": il numero segue il calendario
  if(!tipo) $("m-tipo").value = "Campionato · Giornata " + k;
  else if(/giornata\s*\d+$/i.test(tipo)) $("m-tipo").value = tipo.replace(/\d+$/, k);
  cercaLogoAvv(); aggiornaPartita(); disegna(); salvaPresto();
};
