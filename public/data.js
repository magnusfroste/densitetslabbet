/* data.js – Densitetslabbet. Densitet, massa och volym, fysik åk 7–9 (FY.7-9.1.2).
   Verifieras av verify.cjs mot en handskriven fysiktabell (oberoende av appens logik). */
(function () {
  'use strict';

  /* vattnets densitet i kilogram per liter – jämförelsen som avgör flyter/sjunker */
  const VATTEN = 1.0;

  /* svensk decimalformatering: 2 -> "2", 2.5 -> "2,5", 0.5 -> "0,5" */
  function fmt(n) {
    const s = (Math.round(n * 10) / 10).toString();
    return s.replace('.', ',');
  }

  /* ---------- uppgifterna ----------
     Nivå 1 (typ 'densitet'): massa m (kg) och volym V (liter) givna -> räkna ut densiteten m/V.
     Nivå 2 (typ 'volym'):   densitet rho (kg/liter) och massa m (kg) givna -> räkna ut volymen m/rho.
     Nivå 3 (typ 'flyt'):    massa m och volym V givna -> flyter eller sjunker i vatten? */
  const UPPGIFTER = [
    /* Nivå 1 – räkna ut densiteten */
    { niva:1, typ:'densitet', m:2,   V:4 },
    { niva:1, typ:'densitet', m:3,   V:2 },
    { niva:1, typ:'densitet', m:6,   V:3 },
    { niva:1, typ:'densitet', m:9,   V:2 },
    { niva:1, typ:'densitet', m:1.5, V:3 },

    /* Nivå 2 – räkna ut volymen */
    { niva:2, typ:'volym', rho:2,   m:6 },
    { niva:2, typ:'volym', rho:0.5, m:3 },
    { niva:2, typ:'volym', rho:3,   m:6 },
    { niva:2, typ:'volym', rho:1.5, m:6 },
    { niva:2, typ:'volym', rho:2.5, m:5 },

    /* Nivå 3 – flyter eller sjunker? */
    { niva:3, typ:'flyt', m:0.8, V:1 },
    { niva:3, typ:'flyt', m:2.7, V:1 },
    { niva:3, typ:'flyt', m:1.5, V:3 },
    { niva:3, typ:'flyt', m:5,   V:2 },
    { niva:3, typ:'flyt', m:1.2, V:1.5 }
  ];

  /* densiteten för en uppgift, oavsett typ */
  function densitet(u) {
    if (u.typ === 'volym') return u.rho;
    return u.m / u.V;
  }

  /* ---------- rätt svar per uppgift ----------
     nivå 1 och 2: ett tal (sträng i svensk form). nivå 3: 'flyter' eller 'sjunker'. */
  function svarFor(u) {
    if (u.typ === 'densitet') return fmt(u.m / u.V);
    if (u.typ === 'volym') return fmt(u.m / u.rho);
    return densitet(u) < VATTEN ? 'flyter' : 'sjunker';
  }

  /* ---------- det tal eleven ställer in på ratten (nivå 1 och 2) ---------- */
  function rattSvar(u) {
    if (u.typ === 'densitet') return u.m / u.V;
    if (u.typ === 'volym') return u.m / u.rho;
    return null;
  }

  /* ---------- frågan som skrivs och läses upp ---------- */
  function fragaText(u) {
    if (u.typ === 'densitet') {
      return 'Föremålet väger ' + fmt(u.m) + ' kilogram och har volymen ' + fmt(u.V) + ' liter. Vad är densiteten?';
    }
    if (u.typ === 'volym') {
      return 'Densiteten är ' + fmt(u.rho) + ' kilogram per liter och föremålet väger ' + fmt(u.m) + ' kilogram. Vad är volymen?';
    }
    return 'Föremålet väger ' + fmt(u.m) + ' kilogram och har volymen ' + fmt(u.V) + ' liter. Flyter det eller sjunker det i vatten?';
  }

  /* ---------- förklaringen efter ett rätt svar ---------- */
  /* densitetens följd: flyter eller sjunker jämfört med vattnets 1 kilogram per liter */
  function konsekvens(d) {
    return d < VATTEN
      ? ' Det är mindre än vattnets 1 kilogram per liter, så föremålet flyter.'
      : ' Det är mer än vattnets 1 kilogram per liter, så föremålet sjunker.';
  }
  function forklaringText(u) {
    if (u.typ === 'densitet') {
      return 'Rätt! Densiteten är massan delad med volymen: ' + fmt(u.m) + ' kilogram delat med ' + fmt(u.V) +
        ' liter är ' + fmt(u.m / u.V) + ' kilogram per liter.' + konsekvens(u.m / u.V);
    }
    if (u.typ === 'volym') {
      return 'Rätt! Volymen är massan delad med densiteten: ' + fmt(u.m) + ' kilogram delat med ' + fmt(u.rho) +
        ' kilogram per liter är ' + fmt(u.m / u.rho) + ' liter. Föremålets densitet är ' + fmt(u.rho) +
        ' kilogram per liter.' + konsekvens(u.rho);
    }
    const d = densitet(u);
    if (d < VATTEN) {
      return 'Rätt! Densiteten är ' + fmt(d) + ' kilogram per liter, mindre än vattnets ' + fmt(VATTEN) +
        ' kilogram per liter. Då flyter föremålet.';
    }
    return 'Rätt! Densiteten är ' + fmt(d) + ' kilogram per liter, större än vattnets ' + fmt(VATTEN) +
      ' kilogram per liter. Då sjunker föremålet.';
  }

  /* ---------- ledtrådarna vid fel svar ---------- */
  function fel1Text(u) {
    if (u.typ === 'densitet') return 'Nästan. Densiteten är massan delad med volymen. Dela antalet kilogram med antalet liter.';
    if (u.typ === 'volym') return 'Nästan. Volymen är massan delad med densiteten. Dela antalet kilogram med densiteten.';
    return 'Nästan. Räkna först ut densiteten: massa delat med volym. Jämför den sedan med vattnets densitet, 1 kilogram per liter.';
  }
  function fel2Text(u) {
    if (u.typ === 'flyt') return 'Titta på den bricka som pulserar – det är rätt svar.';
    return 'Rätt svar står nu på ratten och pulserar.';
  }

  /* ---------- etiketten på ett svarskort (nivå 3) ---------- */
  function kortNamn(key) {
    return key === 'flyter' ? 'Flyter' : 'Sjunker';
  }

  const FRASER = {
    start: 'Densitetslabbet. Densiteten talar om hur tungt något är för sin storlek. Man räknar ut den genom att dela massan med volymen. Är densiteten mindre än vattnets 1 kilogram per liter flyter föremålet, annars sjunker det. Ställ in rätt värde på ratten och tryck Kolla. Rätt svar ger en stjärna, och fel kostar inget – prova igen.',
    niva: ['Nivå 1. Räkna ut densiteten.',
           'Nivå 2. Räkna ut volymen.',
           'Nivå 3. Flyter eller sjunker föremålet?'],
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer klara!'
  };

  /* ---------- varje mening appen kan säga, i den ordning generate.py läser dem ---------- */
  function allaMeningar() {
    const ut = [FRASER.start];
    FRASER.niva.forEach((s) => ut.push(s));
    ut.push(FRASER.klarniva, FRASER.klar);
    UPPGIFTER.forEach((u) => {
      ut.push(fragaText(u));
      ut.push(forklaringText(u));
      ut.push(fel1Text(u));
    });
    ut.push(fel2Text({ typ: 'flyt' }));
    ut.push(fel2Text({ typ: 'densitet' }));
    return ut;
  }

  window.DL = {
    VATTEN, UPPGIFTER, FRASER, fmt,
    densitet, svarFor, rattSvar, fragaText, forklaringText, fel1Text, fel2Text, kortNamn, allaMeningar
  };
})();
