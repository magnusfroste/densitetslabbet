#!/usr/bin/env node
/* verify.cjs – kontrollerar Densitetslabbets data, fysiken och röstdäckningen.
   Kör: node verify.cjs  */
const fs = require('fs');
const path = require('path');

global.window = {};
require('./public/data.js');
const DL = global.window.DL;
const app = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));

const fel = [];
const ok = (v, m) => { if (!v) fel.push(m); };
const nara = (a, b) => Math.abs(a - b) < 1e-9;

/* ---------- 1. OBEROENDE fysik: densitet = massa / volym, flyter om rho < 1 ----------
   Tabellen är handskriven och räknar INTE med appens svarFor. */
const VATTEN = 1.0;

DL.UPPGIFTER.forEach((u, idx) => {
  ok(u.niva >= 1 && u.niva <= 3, `uppgift ${idx}: nivå utanför 1–3`);
  ok(u.typ === 'densitet' || u.typ === 'volym' || u.typ === 'flyt', `uppgift ${idx}: okänd typ ${u.typ}`);

  if (u.typ === 'densitet') {
    ok(u.m > 0 && u.V > 0, `uppgift ${idx}: massa/volym måste vara positiva`);
    ok(DL.svarFor(u) === DL.fmt(u.m / u.V), `uppgift ${idx}: densiteten stämmer inte med massa/volym`);
    ok(!nara(u.m / u.V, u.m) && !nara(u.m / u.V, u.V), `uppgift ${idx}: svaret är samma som ett givet tal`);
  } else if (u.typ === 'volym') {
    ok(u.rho > 0 && u.m > 0, `uppgift ${idx}: densitet/massa måste vara positiva`);
    ok(DL.svarFor(u) === DL.fmt(u.m / u.rho), `uppgift ${idx}: volymen stämmer inte med massa/densitet`);
    ok(!nara(u.m / u.rho, u.m) && !nara(u.m / u.rho, u.rho), `uppgift ${idx}: svaret är samma som ett givet tal`);
  } else {
    ok(u.m > 0 && u.V > 0, `uppgift ${idx}: massa/volym måste vara positiva`);
    const d = u.m / u.V;
    const vantat = d < VATTEN ? 'flyter' : 'sjunker';
    ok(DL.svarFor(u) === vantat, `uppgift ${idx}: flyter/sjunker stämmer inte med densiteten ${d}`);
  }
});

/* varje nivå har minst fyra uppgifter */
[1, 2, 3].forEach((n) => {
  const antal = DL.UPPGIFTER.filter((u) => u.niva === n).length;
  ok(antal >= 4, `nivå ${n} har bara ${antal} uppgifter`);
});
/* nivå 3 ska blanda båda svaren */
const flyt = new Set(DL.UPPGIFTER.filter((u) => u.typ === 'flyt').map((u) => DL.svarFor(u)));
ok(flyt.has('flyter') && flyt.has('sjunker'), 'nivå 3 saknar något av svaren flyter / sjunker');

/* ---------- 2. ratten: rätt svar är nåbart, på 0,5-stegen, och aldrig startvärdet ---------- */
const START = 2.5;
DL.UPPGIFTER.filter((u) => u.typ !== 'flyt').forEach((u, idx) => {
  const ratt = DL.rattSvar(u);
  const max = u.typ === 'densitet' ? 5 : 8;
  ok(ratt != null, `ratt-uppgift ${idx}: rattSvar gav inget`);
  ok(ratt >= 0.5 && ratt <= max, `ratt-uppgift ${idx}: svaret ${ratt} ligger utanför ratten (0,5–${max})`);
  ok(nara(Math.round(ratt * 2) / 2, ratt), `ratt-uppgift ${idx}: svaret ${ratt} ligger inte på 0,5-stegen`);
  ok(!nara(START, ratt), `ratt-uppgift ${idx}: startvärdet är rätt svar`);
});

/* ---------- 3. frågan avslöjar inte svaret (ratt-uppgifter) ---------- */
DL.UPPGIFTER.filter((u) => u.typ !== 'flyt').forEach((u, idx) => {
  const fraga = DL.fragaText(u);
  const svar = DL.svarFor(u);
  /* svaret får inte stå som ett eget givet värde i frågan */
  const givna = [u.m, u.V, u.rho].filter((x) => typeof x === 'number').map((x) => DL.fmt(x));
  ok(!givna.includes(svar), `ratt-uppgift ${idx}: frågan innehåller rätt svar (${svar})`);
});

/* ---------- 4. rösttäckning ---------- */
const behov = [...new Set(DL.allaMeningar())];
behov.forEach((s) => ok(typeof s === 'string' && s.length > 0, 'tom mening i meningslistan'));
stemmer.forEach((s) => ok(behov.includes(s), `stemmer.json har en mening appen inte säger: ${s.slice(0, 40)}`));
behov.forEach((s) => ok(stemmer.includes(s), `meningen saknas i stemmer.json: ${s.slice(0, 40)}`));
ok(stemmer.length === behov.length, `stemmer.json har ${stemmer.length} rader, väntat ${behov.length}`);
const fragor = stemmer.filter((s) => s.endsWith('?')).length;
ok(fragor >= 5, `för få frågor i röstlistan: ${fragor}`);

const lines = fs.readFileSync(path.join(__dirname, 'public', 'ljud', 'lines.js'), 'utf8');
const map = JSON.parse(lines.replace(/^window\.__ROST\s*=\s*/, '').replace(/;\s*$/, ''));
stemmer.forEach((s) => ok(!!map[s], `mening saknar mp3-fil: ${s.slice(0, 40)}`));
ok(Object.keys(map).length === stemmer.length, `lines.js har ${Object.keys(map).length} nycklar, stemmer.json ${stemmer.length}`);

/* ---------- 5. ingen talsyntes, kodsnutten med, svenska ---------- */
['app.js', 'data.js', 'index.html', path.join('ljud', 'rosten.js')].forEach((f) => {
  const p = path.join(__dirname, 'public', f);
  ok(!/speechSynthesis/.test(fs.readFileSync(p, 'utf8')), `${f} innehåller speechSynthesis`);
});
ok(html.includes('skolappar.org/kotten.js'), 'kodsnutten kotten.js saknas');
ok(/lang="sv"/.test(html), 'html lang="sv" saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'favicon.svg')), 'favicon.svg saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'site.webmanifest')), 'site.webmanifest saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'kort.png')), 'kort.png (kortbilden) saknas');

/* ---------- 6. app.js ritar lådan, ratten och brickorna ---------- */
ok(/function tankSvg/.test(app), 'app.js saknar vattenlådan');
ok(/function ritaScen/.test(app) && /function ritaSvar/.test(app), 'app.js saknar scenen eller svarsdelen');
ok(/data-kort/.test(app), 'app.js gör inte brickorna tryckbara');
ok(/#kolla/.test(app) && /#upp/.test(app) && /#ner/.test(app), 'app.js kopplar inte ratten eller Kolla-knappen');
ok(/__rost/.test(app) && !/speechSynthesis/.test(app), 'app.js ska tala med __rost och aldrig talsyntes');

console.log(`${DL.UPPGIFTER.length} uppgifter (${[1,2,3].map((n)=>DL.UPPGIFTER.filter((u)=>u.niva===n).length).join('/')}), ${stemmer.length} meningar, ${fragor} frågor`);
if (fel.length) {
  console.log(fel.map((f) => '  FEL ' + f).join('\n'));
  console.log(`\n${fel.length} fel`);
  process.exit(1);
}
console.log('0 fel');
