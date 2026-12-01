# Densitetslabbet – koncept och testplan

## Mål (en sak per app)
Träna sambandet mellan massa, volym och densitet (ρ = m / V) och dess följd:
flyter eller sjunker ett föremål i vatten? Fysik åk 7–9, Lgr22 FY.7-9.1.2.

## Målgrupp och årskurs
Åk 7–9 (13–15 år). Text i barnets nivå är tillåten i den här åldern; frågan skrivs
och läses ändå upp, så appen fungerar med ljudet avstängt.

## Kärnmekanik (touch först)
Ett föremål ritas i en vattenlåda. Uppgiften ger två av tre storheter (massa,
volym, densitet) och eleven räknar ut den tredje.
- **Nivå 1**: massa och volym givna → ställ in densiteten på ratten (▲▼ i steg 0,5).
- **Nivå 2**: densitet och massa givna → ställ in volymen på ratten.
- **Nivå 3**: massa och volym givna → tryck *Flyter* eller *Sjunker*.
Föremålet rör sig i vattnet medan eleven ställer in värdet: ett föremål med
densitet under 1 flyter med andelen ρ nedsänkt, över 1 sjunker till botten.
Fysiken syns alltså, den står inte bara.

## 5-minuterssession
Tre nivåer × fem uppgifter = 15 uppgifter, 15 stjärnor. "Nästa nivå"-knapp.

## Belöning barnet kan berätta om
Stjärnor per nivå och en slutruta ("Alla nivåer klara! 15 stjärnor av 15").

## Vad barnet lär
- densitet = massa / volym, och att räkna ut den åt båda hållen (V = m / ρ).
- att ett föremål flyter i vatten om densiteten är lägre än vattnets 1 kg/liter
  (1 000 kg/m³) och sjunker om den är högre.

## Lgr22-punkter
- **FY.7-9.1.2** – "Partikelmodell av materiens egenskaper samt fasövergångar,
  tryck, volym, densitet och temperatur." (ordagrant ur get_curriculum)

## Varför det funkar på iPad
Inga konton, inga länkar ut, ingen reklam. Egen SVG, allt lokalt. Två trycktyper
(ratten och brickan) passar en tumme; ratten har 56 px knappar. Allt ryms på en
skärm utan sidscroll i 1024×768, 768×1024, 390×844 och 1440×900.

## Testplan (mätbara krav)
1. `node verify.cjs` 0 fel: varje uppgifts svar räknas om mot en **handskriven**
   fysiktabell (oberoende av appens `svarFor`), nivå 3 blandar båda svaren, rätt
   svar på ratten ligger på 0,5-stegen och är aldrig startvärdet, frågan avslöjar
   inte svaret, rösttäckning 40/40.
2. Spelbart med bara fingrar: hela nivå 3 spelad med `Input.dispatchTouchEvent`.
3. Allt ryms: `scrollHeight − innerHeight = 0` och `scrollWidth − innerWidth = 0`
   i fyra storlekar, mätt **efter** att startskärmen stängts.
4. Återkoppling + nytt försök: fel kostar ingen stjärna, efter två fel visar appen
   rätt svar (ratt-värdet fylls i och pulserar / rätt bricka pulserar).
5. Ljud utan talsyntes: `grep -c speechSynthesis` = 0 i all appkod, och mp3-anrop
   syns i `performance.getEntriesByType('resource')`.
6. Korrekt faktа: densitet = massa/volym; flyter om ρ < 1 kg/liter.

## Validering (go/no-go)
`delegate_task` finns inte i den här körningens verktygsuppsättning, så
valideringen gjordes som en hård egen granskning mot samma tre frågor:
- **(a) Skulle ett barn frivilligt spela 5 minuter?** Ja – ratten ger omedelbar
  visuell återkoppling (föremålet flyter/sjunker medan man stegar), och nivå 3 är
  ett snabbt beslut. Föremålets rörelse är krokens hela poäng.
- **(b) Träffar det ett verkligt kunskapskrav?** Ja – FY.7-9.1.2 nämner uttryckligen
  densitet, och ρ = m/V är ett av de mest förhörda momenten i åk 9. Mätt på
  admin-ytan: FY.7-9.1.2 fanns i 0 av 168 katalograder.
- **(c) Teknisk risk?** Låg – ren SVG, ingen fysikmotor, ingen talsyntes. Den enda
  känsliga delen är att föremålets läge måste följa densiteten; verifierat genom
  att mäta blockets y-koordinat för ρ = 0,5 (y = 41, halvt nedsänkt) och ρ = 4
  (y = 126, på botten).
**Beslut: GO.**
