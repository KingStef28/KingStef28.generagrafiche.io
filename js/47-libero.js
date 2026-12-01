/* 47-libero.js
   il guerriero (usato anche dal calendario), il fiocco del lutto
   e la grafica post libero */

/* Il guerriero arriva da assets/guerriero.webp, oppure da GUERRIERO_SRC
   nella versione a file unico. */
const imgGuerriero = new Image();
let sinistraG = null;              // per ogni riga dell'immagine, primo pixel pieno da sinistra
imgGuerriero.onload = function(){
  sinistraG = sinistraSagoma(imgGuerriero);
  if(scheda === "libero" || scheda === "cal") disegna();
};
imgGuerriero.onerror = function(){ sinistraG = null; };
imgGuerriero.src = typeof GUERRIERO_SRC === "string" ? GUERRIERO_SRC : "assets/guerriero.webp";

function sinistraSagoma(img){
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const k = c.getContext("2d"); k.drawImage(img, 0, 0);
  const p = k.getImageData(0, 0, img.width, img.height).data;
  const out = new Float32Array(img.height).fill(Infinity);
  for(let y = 0; y < img.height; y++)
    for(let x = 0; x < img.width; x++)
      if(p[(y * img.width + x) * 4 + 3] > 40){ out[y] = x; break; }
  return out;
}

/* Una figura con la sua sagoma, in (gx, gy) e alta h.
   limite(yA, yB, gap): la x più a sinistra della sagoma fra yA e yB, meno gap. */
function posaFigura(img, sin, gx, gy, h){
  const sc = sin ? h / img.height : 1, wF = sin ? img.width * sc : 0;
  return {
    limite: function(yA, yB, gap){
      let lim = Infinity;
      if(!sin) return lim;
      for(let y = Math.floor(yA - gap); y <= yB + gap; y += 2){
        const r = Math.floor((y - gy) / sc);
        if(r >= 0 && r < sin.length && sin[r] < Infinity) lim = Math.min(lim, gx + sin[r] * sc - gap);
      }
      return lim;
    },
    disegna: function(ombra, blur, ox, oy){
      if(!sin) return;
      ctx.save();
      ctx.shadowColor = ombra; ctx.shadowBlur = blur; ctx.shadowOffsetX = ox; ctx.shadowOffsetY = oy;
      ctx.drawImage(img, gx, gy, wF, h);
      ctx.restore();
    }
  };
}

/* Guerriero in basso a destra, alto hW, che esce di sp oltre il bordo destro. */
function posaGuerriero(hW, sp){
  const wW = sinistraG ? imgGuerriero.width * hW / imgGuerriero.height : 0;
  return posaFigura(imgGuerriero, sinistraG, L.W + sp - wW, L.H - hW, hW);
}

/* Fiocco nero del lutto, disegnato su una tela a parte 600x1000.
   Nastro A (dietro): coda destra -> incrocio -> lato sinistro -> cima -> metà lato destro.
   Nastro B (davanti): metà lato destro -> incrocio -> coda sinistra. */
function disegnaFiocco(){
  const c = document.createElement("canvas"); c.width = 600; c.height = 1000;
  const k = c.getContext("2d");
  const w = 104;                                         // larghezza del nastro
  const C = [300, 560], T = [300, 74], Ls = [118, 930], Rs = [482, 930];
  const u = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy); return [dx / m, dy / m]; };
  const uA = u(Rs, C), uB = u(C, Ls);                    // direzioni dei due nastri all'incrocio
  const sx1 = [C[0] + uA[0] * 300, C[1] + uA[1] * 300];  // lato sinistro dell'asola
  const sx2 = [T[0] - 210, T[1]];
  const dx1 = [T[0] + 210, T[1]];                        // lato destro, simmetrico
  const dx2 = [C[0] - uB[0] * 300, C[1] - uB[1] * 300];
  // spezza la curva destra (T -> C) a metà: A finisce poco dopo, B parte poco prima
  function punto(p0, p1, p2, p3, t){
    const m = 1 - t;
    return [0, 1].map(i => m*m*m*p0[i] + 3*m*m*t*p1[i] + 3*m*t*t*p2[i] + t*t*t*p3[i]);
  }
  function sotto(p0, p1, p2, p3, t0, t1){                // tratto della cubica fra t0 e t1
    const q = [t0, t0 + (t1 - t0) / 3, t0 + 2 * (t1 - t0) / 3, t1].map(t => punto(p0, p1, p2, p3, t));
    // controlli che fanno passare la cubica per i 4 punti campionati
    const c1 = [0, 1].map(i => (-5 * q[0][i] + 18 * q[1][i] - 9 * q[2][i] + 2 * q[3][i]) / 6);
    const c2 = [0, 1].map(i => (2 * q[0][i] - 9 * q[1][i] + 18 * q[2][i] - 5 * q[3][i]) / 6);
    return [q[0], c1, c2, q[3]];
  }
  const destraA = sotto(T, dx1, dx2, C, 0, 0.62);

  function nastroA(){
    k.beginPath(); k.moveTo(Rs[0] + uA[0] * -60, Rs[1] + uA[1] * -60); k.lineTo(C[0], C[1]);
    k.bezierCurveTo(sx1[0], sx1[1], sx2[0], sx2[1], T[0], T[1]);
    k.bezierCurveTo(destraA[1][0], destraA[1][1], destraA[2][0], destraA[2][1], destraA[3][0], destraA[3][1]);
  }
  function nastroB(t0){                                  // parte da t0 sul lato destro dell'asola
    const destraB = sotto(T, dx1, dx2, C, t0 || 0.5, 1);
    k.beginPath(); k.moveTo(destraB[0][0], destraB[0][1]);
    k.bezierCurveTo(destraB[1][0], destraB[1][1], destraB[2][0], destraB[2][1], C[0], C[1]);
    k.lineTo(Ls[0] + uB[0] * 60, Ls[1] + uB[1] * 60);
  }
  // raso nero: nastro piatto con i bordi appena più chiari, luce dall'alto a sinistra
  const bordo = k.createLinearGradient(80, 60, 520, 960);
  bordo.addColorStop(0, "#6a6a6a"); bordo.addColorStop(0.45, "#3a3a3a"); bordo.addColorStop(1, "#1e1e1e");
  const base = k.createLinearGradient(80, 60, 520, 960);
  base.addColorStop(0, "#2c2c2c"); base.addColorStop(0.4, "#161616"); base.addColorStop(1, "#070707");
  function stendi(traccia){
    k.lineCap = "butt"; k.lineJoin = "round";
    // il bordo parte un po' dopo il fondo, così l'attacco fra i due nastri non si vede
    traccia(0.56); k.lineWidth = w; k.strokeStyle = bordo; k.stroke();
    traccia(0.5); k.lineWidth = w - 6; k.strokeStyle = base; k.stroke();
  }
  function riflesso(x, y, r, a){                       // lucentezza del raso, solo sul nastro già steso
    k.save(); k.globalCompositeOperation = "source-atop";
    const g = k.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255," + a + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
    k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); k.restore();
  }
  stendi(nastroA);
  // ombra del nastro davanti su quello dietro, solo attorno all'incrocio
  k.save();
  k.beginPath(); k.arc(C[0], C[1], w * 1.6, 0, Math.PI * 2); k.clip();
  k.globalCompositeOperation = "source-atop";
  k.shadowColor = "rgba(0,0,0,0.85)"; k.shadowBlur = 22; k.shadowOffsetX = 8; k.shadowOffsetY = 10;
  nastroB(); k.lineWidth = w; k.lineCap = "butt"; k.strokeStyle = "#000"; k.stroke();
  k.restore();
  stendi(nastroB);
  riflesso(170, 230, 230, 0.16);
  riflesso(250, 640, 190, 0.10);
  riflesso(440, 820, 170, 0.06);

  // code tagliate a coda di rondine
  k.globalCompositeOperation = "destination-out"; k.fillStyle = "#000";
  [[Ls, uB], [Rs, [-uA[0], -uA[1]]]].forEach(function(e){
    const E = e[0], d = e[1], n = [d[1], -d[0]], h = w / 2 + 6;
    k.beginPath();
    k.moveTo(E[0] + n[0] * h + d[0] * 200, E[1] + n[1] * h + d[1] * 200);
    k.lineTo(E[0] + n[0] * h, E[1] + n[1] * h);
    k.lineTo(E[0] - d[0] * w * 0.42, E[1] - d[1] * w * 0.42);
    k.lineTo(E[0] - n[0] * h, E[1] - n[1] * h);
    k.lineTo(E[0] - n[0] * h + d[0] * 200, E[1] - n[1] * h + d[1] * 200);
    k.closePath(); k.fill();
  });
  k.globalCompositeOperation = "source-over";
  return c;
}

/* Il fiocco si disegna una volta sola, la prima volta che serve. */
let telaFiocco = null, sinistraF = null;
function posaFiocco(h, margine){
  if(!telaFiocco){ telaFiocco = disegnaFiocco(); sinistraF = sinistraSagoma(telaFiocco); }
  const w = telaFiocco.width * h / telaFiocco.height;
  return posaFigura(telaFiocco, sinistraF, L.W - L.bordo - margine - w, L.H - L.bordo - margine - h, h);
}

/* Va a capo girando attorno alla sagoma: ogni riga è larga quanto lo spazio
   libero a quell'altezza. Restituisce null se il testo non entra entro yMax. */
function impagina(testo, x0, y, fs, lh, font, yMax, limite, scriviDavvero){
  ctx.font = font(fs);
  const paragrafi = testo.split("\n");
  const righe = [];
  for(let pi = 0; pi < paragrafi.length; pi++){
    const parole = paragrafi[pi].split(/\s+/).filter(Boolean);
    let i = 0;
    while(i < parole.length){
      const maxW = limite(y - fs * 0.80, y + fs * 0.25) - x0;
      if(maxW < fs * 5){ y += lh; if(y > yMax) return null; continue; }   // troppo stretto: scende
      let riga = parole[i], j = i + 1;
      while(j < parole.length && ctx.measureText(riga + " " + parole[j]).width <= maxW){
        riga += " " + parole[j]; j++;
      }
      if(ctx.measureText(riga).width > maxW) return null;                 // una parola non entra
      righe.push({t: riga, y: y});
      i = j; y += lh;
      if(i < parole.length && y > yMax) return null;
    }
    if(pi < paragrafi.length - 1) y += lh * 0.45;                         // stacco fra paragrafi
  }
  if(scriviDavvero) righe.forEach(function(r){ ctx.fillText(r.t, x0, r.y); });
  return {fine: y - lh, righe: righe.length};
}

function disegnaLibero(){
  T = TEMI.giallo; mutoAtt = T.muto;       // solo giallo: sul nero pennacchio e gonnellino spariscono
  sfondo();
  const storia = L.H === 1920;
  const b = L.bordo, S = L.angolo;
  const x0 = storia ? 112 : 104;
  const destraMax = L.W - b - 64;

  // guerriero in basso a destra: esce dalla cornice, lo scudo tagliato dal bordo;
  // per il lutto, al suo posto un fiocco nero dentro la cornice
  const lutto = val("l-figura") === "fiocco";
  const G = lutto ? posaFiocco(storia ? 700 : 500, storia ? 110 : 76)
                  : posaGuerriero(storia ? 1000 : 820, storia ? 96 : 30);
  const gap = storia ? 30 : 26;
  function limite(yA, yB){ return Math.min(destraMax, G.limite(yA, yB, gap)); }

  // carta intestata: stemma annidato nell'angolo, accanto riga e piede
  // in storia scende sotto il nome del profilo che Instagram mostra in alto
  const cx = b + S, cy = b + S + (storia ? 96 : 0), rS = storia ? 72 : 58;
  if(stemmaVDL) logoSopraCerchio(stemmaVDL, cx, cy, rS);
  else {
    ctx.strokeStyle = "rgba(200,155,60,0.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rS, 0, Math.PI * 2); ctx.stroke();
  }
  const xR = cx + rS + (storia ? 28 : 22), larR = destraMax - xR;
  const riga = val("l-riga").toUpperCase();
  if(riga) scrivi(riga, xR, cy - rS * 0.12, adattaTesto(riga, L.tipoS, larR, SERIF, L.tipoLS),
                  T.inch, SERIF, L.tipoLS, "left");
  const piedeTxt = [CFG_handle(), CFG_tag()].filter(Boolean).join("  ·  ");
  if(piedeTxt) scrivi(piedeTxt, xR, cy + rS * 0.46,
                      adattaTesto(piedeTxt, Math.round(L.piedeS * 0.9), larR, SERIF, 3),
                      mutoAtt, SERIF, 3, "left");

  // titolo: al massimo due righe, il corpo si adatta
  let y = cy + rS + (storia ? 150 : 118);
  const tit = val("l-titolo").toUpperCase();
  const fTit = function(v){ return v + "px Anton"; };
  let st = storia ? 150 : 112;
  while(st > 40){
    const e = impagina(tit, x0, y, st, st * 0.98, fTit, y + st * 1.2, limite, false);
    if(e && e.righe <= 2) break;
    st -= 4;
  }
  if(tit){
    ctx.fillStyle = T.inch; ctx.textAlign = "left";
    if("letterSpacing" in ctx) ctx.letterSpacing = "1px";
    const e = impagina(tit, x0, y, st, st * 0.98, fTit, 99999, limite, true);
    if("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    y = e.fine + st * 0.30;
  }

  // sottotitolo corsivo in oro, anche lui attorno alla sagoma
  const sotto = val("l-sotto");
  if(sotto){
    const fC = function(v){ return "italic bold " + v + "px " + SERIF; };
    let ss = storia ? 96 : 74;
    while(ss > 24){
      ctx.font = fC(ss);
      const yb = y + ss * 0.95;
      if(ctx.measureText(sotto).width <= limite(yb - ss * 0.8, yb + ss * 0.25) - x0) break;
      ss -= 2;
    }
    ctx.font = fC(ss);
    const w = ctx.measureText(sotto).width;
    y += ss * 0.95;
    testoOro(sotto, x0 + w / 2, y, ss, 1, "italic bold SIZEpx " + SERIF);
    y += ss * 0.30;
  }

  // corpo: il carattere più grande che fa entrare tutto
  const testo = val("l-testo");
  const yMax = L.H - b - (storia ? 280 : 110);
  const fB = function(v){ return v + "px " + SERIF; };
  y += storia ? 70 : 52;
  let fb = storia ? 44 : 38;
  if(testo){
    while(fb > 20 && !impagina(testo, x0, y, fb, fb * 1.42, fB, yMax, limite, false)) fb -= 1;
    ctx.fillStyle = "#141414"; ctx.textAlign = "left";
    const e = impagina(testo, x0, y, fb, fb * 1.42, fB, 99999, limite, true);
    if(e) y = e.fine;
  }

  // firma, staccata da un filetto
  const firma = val("l-firma").toUpperCase();
  if(firma){
    const fs2 = Math.round(fb * 0.95);
    ctx.fillStyle = ORO_SCURO; ctx.fillRect(x0, y + fb * 0.85, 70, 3);
    y += fb * 0.85 + 14 + fs2 * 0.78;
    scrivi(firma, x0, y + fs2 * 0.2, fs2, "rgba(13,13,13,0.82)", "Anton", 2, "left");
  }

  // figura per ultima, con ombra: il guerriero rompe la cornice in basso e a destra
  G.disegna("rgba(0,0,0," + (lutto ? 0.32 : 0.42) + ")", storia ? 38 : 30, storia ? -12 : -9, storia ? 10 : 8);
  ctx.textAlign = "center";
}
