/* app.js – Densitetslabbet. Densitet, massa och volym, fysik åk 7–9 (FY.7-9.1.2). */
(function () {
'use strict';
const DL = window.DL;
const UPPGIFTER = DL.UPPGIFTER;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 1,
  upp: [], i: 0,
  ratt: 2.5,           // värdet eleven ställt in på ratten (nivå 1 och 2)
  vald: null,          // brickan eleven tryckte på (nivå 3)
  stjarnor: [0, 0, 0],
  fel: 0,
  lage: 'spel',        // 'spel' | 'ruta'
  ljud: true,
  klar: false,
  puls: [],
  last: 0
};

/* ---------- röst: bara färdiga mp3-filer, ingen talsyntes ---------- */
function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

/* ---------- Kotten (egen SVG, fem uttryck) ---------- */
function kotten(uttryck) {
  const mun = { glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2', hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0', nyfiken: 'M46 64 a10 10 0 0 0 20 0' }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- vattenlådan: blocket flyter eller sjunker efter sin densitet ---------- */
const YTA = 70;      // vattenytan
const BOTTEN = 184;  // lådans innerbotten
function blockStorlek(vol) {
  return Math.max(40, Math.min(86, 34 + vol * 6));
}
/* rho = föremålets densitet (kg/liter), vol = volym (liter), lage = 'luft' | 'i' */
function tankSvg(rho, vol, lage) {
  const s = blockStorlek(vol);
  const x = 110 - s / 2;
  let topp;
  if (lage === 'luft') {
    topp = 58 - s;                 // svävar ovanför ytan (nivå 3 innan svar)
  } else if (rho >= DL.VATTEN) {
    topp = BOTTEN - s;             // sjunker till botten
  } else {
    const nere = Math.max(0, rho) * s; // nedsänkt andel = densiteten
    topp = YTA + nere - s;
  }
  return `<svg viewBox="0 0 220 200" role="img" aria-label="Vattenlåda med ett föremål">
    <rect x="18" y="28" width="184" height="164" rx="12" fill="#fff" stroke="#C9BFAE" stroke-width="3"/>
    <rect x="22" y="${YTA}" width="176" height="${BOTTEN - YTA}" fill="#CDE6F5"/>
    <line x1="22" y1="${YTA}" x2="198" y2="${YTA}" stroke="#7FB2E5" stroke-width="2"/>
    <rect x="${x}" y="${topp}" width="${s}" height="${s}" rx="7" fill="#B45309" stroke="#7A3806" stroke-width="3"/>
    <rect x="${x + 6}" y="${topp + 6}" width="${s - 24}" height="${s - 24}" rx="4" fill="#D08A3A" opacity=".55"/>
  </svg>`;
}

/* ---------- vilka värden som är givna i uppgiften ---------- */
function givnaKort(u) {
  const k = [];
  if (u.typ === 'densitet') {
    k.push(['Massa', DL.fmt(u.m) + ' kg']);
    k.push(['Volym', DL.fmt(u.V) + ' L']);
  } else if (u.typ === 'volym') {
    k.push(['Densitet', DL.fmt(u.rho) + ' kg/L']);
    k.push(['Massa', DL.fmt(u.m) + ' kg']);
  } else {
    k.push(['Massa', DL.fmt(u.m) + ' kg']);
    k.push(['Volym', DL.fmt(u.V) + ' L']);
  }
  return k.map(([namn, v]) => `<div class="varde"><span class="varde-namn">${namn}</span><span class="varde-tal">${v}</span></div>`).join('');
}

/* ---------- HUD ---------- */
function ritaHud() {
  $('#nivaKnapp').textContent = 'Nivå ' + S.niva;
  $('#stjarnText').textContent = S.stjarnor[S.niva - 1];
  const n = S.upp.length;
  let html = '';
  for (let k = 0; k < n; k++) {
    const cls = k < S.i ? 'gjord' : (k === S.i ? 'nu' : '');
    html += `<i class="${cls}"></i>`;
  }
  $('#prickar').innerHTML = html;
}

/* ---------- scenen ---------- */
function ritaScen() {
  const u = S.upp[S.i];
  let rhoVis, vol, lage = 'i';
  if (u.typ === 'densitet') { rhoVis = S.ratt; vol = u.V; }          // eleven ställer in densiteten
  else if (u.typ === 'volym') { rhoVis = u.rho; vol = S.ratt; }      // eleven ställer in volymen
  else { rhoVis = DL.densitet(u); vol = u.V; lage = (S.klar || S.puls.length) ? 'i' : 'luft'; }
  $('#scen').innerHTML =
    `<div class="givet">${givnaKort(u)}</div>
     <div class="tank">${tankSvg(rhoVis, vol, lage)}</div>`;
}

/* ---------- svarsdelen: ratt (nivå 1–2) eller brickor (nivå 3) ---------- */
function ritaSvar() {
  const u = S.upp[S.i];
  const ratt = DL.rattSvar(u);
  const arRatt = u.typ !== 'flyt';
  $('#rattRad').hidden = !arRatt;
  $('#bricka').hidden = arRatt;

  if (arRatt) {
    const enhet = u.typ === 'densitet' ? 'kilogram per liter' : 'liter';
    $('#rattEtikett').textContent = u.typ === 'densitet' ? 'Densitet' : 'Volym';
    $('#rattEnhet').textContent = enhet;
    $('#rattVarde').textContent = DL.fmt(S.ratt);
    $('#rattVarde').className = (S.klar && Math.abs(S.ratt - ratt) < 1e-6) ? 'ratt-varde ratt' : (S.puls.indexOf('ratt') >= 0 ? 'ratt-varde puls' : 'ratt-varde');
    $('#kolla').hidden = S.klar;
  } else {
    const puls = new Set(S.puls);
    $('#bricka').innerHTML = ['flyter', 'sjunker'].map((key) => {
      const cls = ['bricka'];
      if (puls.has(key)) cls.push('puls');
      if (S.klar && key === ratt) cls.push('ratt');
      if (S.klar && key === S.vald && key !== ratt) cls.push('felkort');
      const art = key === 'flyter'
        ? `<svg viewBox="0 0 100 60" aria-hidden="true"><rect x="14" y="26" width="72" height="26" rx="4" fill="#CDE6F5"/><line x1="14" y1="26" x2="86" y2="26" stroke="#7FB2E5" stroke-width="2"/><rect x="34" y="8" width="32" height="30" rx="4" fill="#B45309"/><rect x="40" y="14" width="20" height="18" rx="3" fill="#D08A3A" opacity=".5"/></svg>`
        : `<svg viewBox="0 0 100 60" aria-hidden="true"><rect x="14" y="18" width="72" height="36" rx="4" fill="#CDE6F5"/><line x1="14" y1="18" x2="86" y2="18" stroke="#7FB2E5" stroke-width="2"/><rect x="34" y="24" width="32" height="28" rx="4" fill="#B45309"/><rect x="40" y="30" width="20" height="16" rx="3" fill="#D08A3A" opacity=".5"/></svg>`;
      return `<button class="${cls.join(' ')}" data-kort="${key}" type="button" aria-label="${DL.kortNamn(key)}">${art}<span class="namn">${DL.kortNamn(key)}</span></button>`;
    }).join('');
  }
}

function ritaAllt() { ritaHud(); ritaScen(); ritaSvar(); }

/* ---------- spel ---------- */
function startaNivå(n) {
  S.niva = n;
  S.upp = UPPGIFTER.filter((u) => u.niva === n);
  S.i = 0;
  S.stjarnor[n - 1] = 0;
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  $('#ruta').hidden = true;
  window.skolappar?.event('level', n);
  window.skolappar?.event('round_start');
  tala(DL.FRASER.niva[n - 1]);
  visaUppgift();
}

function visaUppgift() {
  const u = S.upp[S.i];
  S.lage = 'spel';
  S.fel = 0;
  S.klar = false;
  S.vald = null;
  S.puls = [];
  /* startvärdet på ratten är aldrig rätt svar */
  const ratt = DL.rattSvar(u);
  S.ratt = 2.5;
  if (ratt != null && Math.abs(S.ratt - ratt) < 1e-6) S.ratt = ratt + 0.5;
  $('#fragText').textContent = DL.fragaText(u);
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  $('#nasta').hidden = true;
  tala(DL.fragaText(u));
  ritaAllt();
  S.last = performance.now();
}

function rattaSvar() {
  const u = S.upp[S.i];
  if (u.typ === 'flyt') return;
  const ratt = DL.rattSvar(u);
  if (Math.abs(S.ratt - ratt) < 1e-6) {
    S.klar = true;
    if (S.fel === 0) S.stjarnor[S.niva - 1]++;
    $('#svarText').textContent = DL.forklaringText(u);
    $('#svarText').className = 'ratt';
    tala(DL.forklaringText(u));
    $('#nasta').hidden = false;
  } else {
    S.fel++;
    let text;
    if (S.fel === 1) { text = DL.fel1Text(u); }
    else { text = DL.fel2Text(u); S.ratt = ratt; S.puls = ['ratt']; window.skolappar?.event('hint'); }
    $('#svarText').textContent = text;
    $('#svarText').className = 'fel';
    tala(text);
  }
  ritaAllt();
  S.last = performance.now();
}

function svara(key) {
  if (S.lage !== 'spel' || S.klar) return;
  const u = S.upp[S.i];
  const ratt = DL.svarFor(u);
  if (key === ratt) {
    S.klar = true;
    S.vald = key;
    if (S.fel === 0) S.stjarnor[S.niva - 1]++;
    $('#svarText').textContent = DL.forklaringText(u);
    $('#svarText').className = 'ratt';
    tala(DL.forklaringText(u));
    $('#nasta').hidden = false;
    ritaAllt();
  } else {
    S.fel++;
    let text;
    if (S.fel === 1) { text = DL.fel1Text(u); }
    else { text = DL.fel2Text(u); S.puls = [ratt]; window.skolappar?.event('hint'); }
    $('#svarText').textContent = text;
    $('#svarText').className = 'fel';
    tala(text);
    ritaAllt();
  }
  S.last = performance.now();
}

function nästa() {
  $('#nasta').hidden = true;
  if (S.i + 1 < S.upp.length) { S.i++; visaUppgift(); return; }
  klarniva();
}

function klarniva() {
  const st = S.stjarnor[S.niva - 1];
  const sista = S.niva >= 3;
  const tot = S.stjarnor.reduce((a, b) => a + b, 0);
  window.skolappar?.event('round_done', Math.round(100 * st / S.upp.length));
  S.lage = 'ruta';
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? DL.FRASER.klar : DL.FRASER.klarniva;
  $('#rutaSiffra').textContent = sista
    ? 'Du klarade alla nivåer med ' + tot + ' stjärnor av ' + UPPGIFTER.length + '.'
    : 'Nivå ' + S.niva + ': ' + st + ' av ' + S.upp.length + ' stjärnor.';
  $('#rutaKnapp').textContent = sista ? '↻' : 'Nivå ' + (S.niva + 1);
  $('#rutaKnapp').onclick = () => {
    $('#ruta').hidden = true;
    if (sista) { S.stjarnor = [0, 0, 0]; startaNivå(1); }
    else startaNivå(S.niva + 1);
  };
  tala(sista ? DL.FRASER.klar : DL.FRASER.klarniva);
}

/* ---------- ratten ---------- */
function andra(delta) {
  if (S.lage !== 'spel' || S.klar) return;
  const u = S.upp[S.i];
  const max = u.typ === 'densitet' ? 5 : 8;
  let v = Math.round((S.ratt + delta) * 10) / 10;
  if (v < 0.5) v = 0.5;
  if (v > max) v = max;
  S.ratt = v;
  S.last = performance.now();
  ritaScen();
  ritaSvar();
}

/* ---------- start ---------- */
function init() {
  $('#startkotte').innerHTML = kotten('glad');
  $('#spela').addEventListener('click', () => startaNivå(1));
  $('#nasta').addEventListener('click', nästa);
  $('#nivaKnapp').addEventListener('click', () => startaNivå(S.niva % 3 + 1));
  $('#upp').addEventListener('click', () => andra(0.5));
  $('#ner').addEventListener('click', () => andra(-0.5));
  $('#kolla').addEventListener('click', rattaSvar);
  $('#bricka').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-kort]');
    if (b) svara(b.dataset.kort);
  });
  $('#ljud').addEventListener('click', () => {
    S.ljud = !S.ljud;
    $('#ljud').textContent = S.ljud ? '🔊' : '🔇';
    $('#ljud').setAttribute('aria-pressed', String(S.ljud));
    if (!S.ljud) { window.__rostStopp && window.__rostStopp(); window.skolappar?.event('sound_off'); }
  });
  /* tangentbord: piltangenter stegar ratten, 1/2 väljer bricka, Enter går vidare */
  document.addEventListener('keydown', (e) => {
    if ($('#spel').hidden) return;
    if (e.key === 'Enter') { if (S.klar) nästa(); e.preventDefault(); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { andra(0.5); e.preventDefault(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { andra(-0.5); e.preventDefault(); return; }
    const n = parseInt(e.key, 10);
    if (n === 1) svara('flyter');
    if (n === 2) svara('sjunker');
  });
  /* vägledning: visa rätt svar efter 9 s stillhet */
  setInterval(() => {
    if (document.hidden || S.klar || S.lage !== 'spel') return;
    if (S.puls.length) return;
    if (performance.now() - S.last < 9000) return;
    const u = S.upp[S.i];
    if (u.typ === 'flyt') { S.puls = [DL.svarFor(u)]; ritaSvar(); }
    else { S.ratt = DL.rattSvar(u); S.puls = ['ratt']; ritaScen(); ritaSvar(); }
    window.skolappar?.event('hint');
    S.last = performance.now();
  }, 1000);
}

/* tyst startpunkt för spelkontroll */
window.__dl = { S, startaNivå, visaUppgift, svara, rattaSvar, andra, nästa, ritaAllt, UPPGIFTER, svarFor: DL.svarFor, rattSvar: DL.rattSvar, fragaText: DL.fragaText };
document.addEventListener('DOMContentLoaded', init);
})();
