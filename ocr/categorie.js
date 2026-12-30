// Categoria di un articolo dal nome: n necessità, o optional, c cultura, e extra.
// Le regole valgono per la spesa in negozio (categoria principale "n"); al ristorante o in libreria tutto segue la categoria principale.
const Categorie = (() => {
  const pulisci = s => String(s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/0(?=[A-Z])|(?<=[A-Z])0/g, 'O').replace(/(?<=[A-Z])[1|](?=[A-Z])/g, 'I');
  // Nome senza quantità, pesi e segni: serve a riconoscere lo stesso articolo la volta dopo.
  const chiave = s => pulisci(String(s).replace(/ x[\d.,]+( kg)?$/i, '')).replace(/[^A-Z0-9]+/g, ' ').replace(/^(\d+ )+/, '').trim();
  const R = [
    ['n', /\bLIEVITO|\bACETO|\bSENZA ALCOL PER|\bALCO(OL|L) (DENAT|ETIL)|\bTORTA (SALATA|RUSTICA)|\bTORTE SALATE|\bCACAO AMARO|\bBICARB/],
    ['o', /\bBIRR|\bBEER\b|HEINEKEN|\bMORETTI\b|\bPERONI\b|ICHNUSA|\bCORONA\b|MENABREA|TENNENT|\bCERES\b|\bBECK'?S?\b|TUBORG|PORETTI|NASTRO AZZ|PAULANER|\bIPA\b|\bVINO\b|\bVINI\b|PROSECC|SPUMANTE|CHAMPAGNE|FRANCIACORTA|LAMBRUSCO|CHIANTI|BARBERA|BONARDA|NEBBIOLO|MONTEPULCIANO|PRIMITIVO|VERMENTINO|CHARDONNAY|PINOT|SAUVIGNON|MOSCATO|\bAMARO\b|LIMONCELLO|\bVODKA|\bGIN\b|\bRUM\b|WHISK|\bGRAPPA|LIQUOR|APEROL|CAMPARI|SPRITZ|VERMOUTH|MARTINI\b|SAMBUCA/],
    ['o', /COCA ?-?COLA|\bCOLA\b|PEPSI|\bFANTA\b|\bSPRITE\b|ESTATHE|SCHWEPPES|RED ?BULL|\bMONSTER\b|ENERGY|\bBIBIT|ARANCIATA|CHINOTTO|GASSOSA|TONICA|\bCRODINO|SANBITTER/],
    ['o', /PATATIN|\bCHIPS|PRINGLES|FONZIES|DORITOS|\bPOP ?CORN|\bSNACK|CIOCCOL|NUTELLA|\bKINDER|\bLINDT|FERRERO|\bMILKA|\bTOBLERONE|\bCARAMELL|\bHARIBO|GOMM[AE] DA MAST|CHEWING|VIGORSOL|\bGELAT|\bMAGNUM\b|\bSORBETT|MERENDIN|\bTORTA\b|\bTORTE\b|PASTICC|PANETTON|PANDOR|\bCOLOMBA\b|TORRONE|\bDOLCI\b|\bTIRAMISU|PROFITEROL|\bCIALDE GELATO|\bSALATINI/],
    ['o', /SIGARET|SIGARI|\bTABACC|\bHEETS|\bTEREA|MARLBORO|ACCENDIN|PROFUMO\b|EAU DE|ROSSETTO|SMALTO UNGH|MASCARA|\bCANDEL[AE] PROF|GRATTA ?E? ?VINC|LOTTO\b/],
    ['c', /\bLIBR[OI]\b|\bRIVIST|\bGIORNAL|QUOTIDIAN|\bFUMETT|\bDVD\b|\bROMANZO|\bBIGLIETTO (MOSTRA|MUSEO|CINEMA)/],
    ['e', /\bREGALO|\bGIOCATTOL|\bGIOCO\b|\bLEGO\b|\bPELUCHE|\bADDOBB|\bDECORAZ|\bFIORI\b|\bBOUQUET|\bORCHIDEA|\bPADELL|\bPENTOL|\bLAMPADIN|\bUTENSIL|\bBIGLIETTO AUG/]
  ];
  const trova = (nome, apprese = {}) => { const k = chiave(nome); if (Object.hasOwn(apprese, k)) return apprese[k]; const t = pulisci(nome), r = R.find(r => r[1].test(t)); return r ? r[0] : ''; };
  const sconto = x => x.a < 0;
  // Categoria di ogni articolo: quella scelta, altrimenti dalle regole. Lo sconto segue l'articolo che lo precede.
  const assegna = (art, base, apprese) => { let prima = base; return art.map(x => { const c = x.c || (base !== 'n' ? base : sconto(x) ? prima : trova(x.n, apprese) || base); if (!sconto(x)) prima = c; return c; }); };
  // Quanto di una spesa va in ogni categoria. La parte non spiegata dagli articoli resta nella categoria principale.
  const dividi = (s, apprese) => {
    const q = { n: 0, o: 0, c: 0, e: 0 }, art = Array.isArray(s.art) ? s.art : [];
    if (art.length) { const cc = assegna(art, s.c, apprese); let t = 0; art.forEach((x, i) => { q[cc[i]] += x.a; t += x.a; }); q[s.c] += s.a - t; if (Object.values(q).every(v => v >= 0)) return q; }
    return { n: 0, o: 0, c: 0, e: 0, [s.c]: s.a };
  };
  return { chiave, trova, assegna, dividi };
})();
