// Gruppi alimentari dai nomi degli articoli. Descrive cosa si compra, non cosa si mangia: niente calorie, niente voti.
// Fasce ispirate alle Linee guida per una sana alimentazione, CREA 2018, e alle frequenze settimanali riprese da ATS Brianza.
const Alimenti = (() => {
  const GRUPPI = {
    verdura: ['Verdura', 'b'], frutta: ['Frutta', 'b'], legumi: ['Legumi', 'b'], cereali: ['Pane, pasta, patate', 'b'], pesce: ['Pesce', 'b'], latte: ['Latte e yogurt', 'b'], secca: ['Frutta secca', 'b'],
    bianca: ['Carne bianca', 'm'], rossa: ['Carne rossa', 'm'], uova: ['Uova', 'm'], formaggi: ['Formaggi', 'm'], condimenti: ['Olio e condimenti', 'm'], pronti: ['Piatti pronti', 'm'],
    salumi: ['Salumi e insaccati', 'r'], dolci: ['Dolci e snack', 'r'], bibite: ['Bibite e succhi', 'r'], alcolici: ['Alcolici', 'r'] };
  const FASCE = { b: 'Di base', m: 'Con moderazione', r: 'Ogni tanto' };
  // 'x' = non è cibo, oppure non serve all'analisi (acqua, caffè, sale). L'ordine conta: vince la prima regola.
  const R = [
    ['x', /DETERS|DETERG|AMMORBID|CANDEGG|SAPON|SHAMPOO|BALSAMO|BAGNOSCH|DENTIFR|SPAZZOL|CARTA (IG|CUC|FORNO)|SCOTTEX|FAZZOL|TOVAGLIOL|PANNOL|ASSORB|RASOI|DEODOR|SPUGN|\bSACCHET|\bSACCHI|SHOPPER|\bBUSTA\b|\bBORSA|LAVASTOV|LAVATRIC|SGRASS|\bPILE\b|TACHIP|\bOKI\b|ASPIRIN|IBUPROF|CEROTT|CROCCHET|\bGATT[OI]\b|\bCAN[EI]\b|CREMA (MANI|VISO|CORPO)|PELLICOL|ALLUMIN|SIGARET|TABACC|ACCENDIN|RIVIST|GIORNAL|QUOTIDIAN|\bLIBRO|PADELL|PENTOL|LAMPADIN|\bFIORI\b(?! DI ZUCC)|\bCANDEL|GIOCATT|CAUZIONE|PROFUMO|BENZIN|GASOLIO/],
    ['x', /\bACQUA|\bCAFFE|\bTHE\b|\bTISAN|CAMOMIL|\bSALE\b|\bSPEZI|\bPEPE\b|NOCE MOSC|LIEVITO|BICARB|ZUCCHERO|\bDADO|\bBRODO/],
    ['latte', /YOG[UO]RT|\bKEFIR|\bSKYR|\bACTIMEL/],
    ['pronti', /TORT[AE] SALAT|TORTA RUST|PASTA SFOGLIA|\bPIZZ|LASAGN|CANNELLON|SOFFICIN|COTOLETT|CORDON|NUGGET|SPINACIN|CROCCHETT|ARANCIN|SUPPLI|\bSUSHI|INSALATA DI (RISO|POLLO|MARE)|INSALATONA|TRAMEZZIN|SANDWICH|PIATTO PRONT|4 ?SALTI|ZUPPA PRONT|POLPETT|PARMIGIANA DI/],
    ['dolci', /CACAO|MARMELL|CONFETTUR|\bMIELE|(?<!FETTE )BISCOTT|CROSTAT|BRIOCHE|CROISSANT|CORNETT|PLUMCAKE|BUDIN|\bCREMA SPALM|SAVOIARD|WAFER|PASTA FROLLA|UOV[OA] (KINDER|CIOCC|PASQ)/],
    ['salumi', /PROSC|\bSALAM|BRESAOL|MORTADEL|WURST|SALSICC|\bSPECK|\bCOPPA\b|PANCETT|GUANCIAL|LUGANEG|COTECH|\bLARDO|SOPPRESS|NDUJA|AFFETTAT|BACON|\bCRUDO\b|\bCOTTO\b|ARROSTO DI TACC/],
    ['pesce', /\bTONNO|SALMON|MERLUZ|\bPESCE|GAMBER|\bORATA|BRANZIN|SGOMBR|ACCIUG|\bALICI|SARDIN|\bCOZZE|VONGOL|CALAMAR|\bPOLPO|SEPPI|PLATESS|SOGLIOL|TROTA|SURIMI|BACCAL|SPADA|\bTOTAN/],
    ['bianca', /\bPOLLO|POL\.|PETT[OI]? ?\.? ?(DI )?POL|TACCHIN|CONIGL|\bFARAONA|GALLETT[OI]\b/],
    ['rossa', /\bMANZO|BOVIN|VITELL|\bSUIN|MAIALE|MACINATO|HAMBURG|BISTECC|SCOTTONA|COSTIN|\bAGNELL|\bCAVALLO|TARTARE|\bLONZA|ARROSTICIN|\bBRASATO|FIORENTIN/],
    ['formaggi', /FORMAGG|MOZZ|PARMIG|\bGRANA\b|RICOTT|STRACCH|ROBIOL|GORGONZ|TALEGG|SCAMORZ|PROVOL|PECORIN|EMMENT|CRESCENZ|FONTIN|\bASIAGO|\bBRIE\b|\bFETA\b|PHILADEL|SOTTILETT|MASCARP|BURRAT|\bFIOCCHI DI LATTE|FONTAL|CACIOTT/],
    ['legumi', /FAGIOL(?!IN)|\bCECI\b|LENTICCH|PISELL|\bFAVE\b|\bSOIA\b|EDAMAME|\bTOFU|HUMMUS|LEGUMI|LUPINI|BORLOTT|CANNELLIN/],
    ['cereali', /\bPAST[AE]\b|SPAG|\bPENNE\b|FUSILL|RIGATON|FARFALL|TAGLIAT|GNOCCH|TORTELL|RAVIOL|\bRISO\b|\bPANE?\b|PANINI|PANCARR|PIADIN|GRISSIN|CRACKER|FETTE BISC|CEREAL|\bFARIN|\bFARRO|\bORZO|\bAVENA|QUINOA|COUS|POLENTA|\bPATATE|GALLETTE|TARALL|FOCACC|\bBAGUETTE|MUESLI|BARILLA/],
    ['condimenti', /\bOLIO|\bBURRO|\bACETO|MAIONES|KETCHUP|\bSENAPE|\bPESTO|\bPANNA\b|BESCIAM|\bOLIVE\b|MARGARIN|SALSA (ROSA|BBQ|BARB)|\bSUGO|\bRAGU/],
    ['secca', /(?<!PESCHE )(?<!PESCA )\bNOCI\b|MANDORL|NOCCIOL|PISTACC|ANACARD|ARACHID|PINOLI|FRUTTA SECCA|SEMI DI/],
    ['bibite', /\bSUCC[OH]|SPREMUT|\bSMOOTHIE|\bNETTARE|TE FREDDO|THE FREDDO/],
    ['verdura', /VERDUR|INSALAT|LATTUG|RUCOLA|SPINAC|ZUCCHIN|\bZUCCA|MELANZAN|PEPERON(?!CIN)|POMOD|\bPOM\.|PACHINO|PASSATA|\bPELAT|CAROT|CIPOLL|\bAGLIO|BROCCOL|CAVOL|VERZA|FINOCCH|\bFUNGHI|CHAMPIGN|CARCIOF|ASPARAG|RADICCH|CETRIOL|SEDANO|FAGIOLIN|\bPORR[OI]|BIETOL|MINESTRON|VALERIANA|SONGINO|ICEBERG|BARBABIET|RAVANELL|CICORIA|CATALOGNA/],
    ['frutta', /FRUTTA|\bMEL[AE]\b|\bPER[AE]\b|BANAN|ARANC[EI]|LIMON|MANDARIN|CLEMENTIN|\bUVA\b|KIWI|FRAGOL|MIRTILL|LAMPON|PESCHE|PESCA\b|ALBICOCC|SUSIN|PRUGN|CILIEG|MELONE|ANGURIA|ANANAS|MANGO|AVOCAD|\bCACHI|MELOGRAN|POMPELM|\bFICHI/],
    ['latte', /\bLATTE\b/], ['uova', /\bUOV[AO]\b/]
  ];
  const FAM = { 'Birra e alcolici': 'alcolici', 'Bibite': 'bibite', 'Snack e dolci': 'dolci', 'Tabacco e profumi': 'x' };
  // Restituisce il gruppo e la parola riconosciuta, che serve a contare la varietà.
  function quale(nome, scelte = {}) {
    const k = Categorie.chiave(nome); if (Object.hasOwn(scelte, k)) return { g: scelte[k], p: k };
    const t = Categorie.pulisci(nome);
    for (const i of [0, 1, 2]) { const m = t.match(R[i][1]); if (m) return { g: R[i][0], p: m[0] }; }
    const f = FAM[Categorie.famiglia(nome)]; if (f && !/TORT[AE] SALAT/.test(t)) return { g: f, p: f };
    for (const [g, x] of R.slice(3)) { const m = t.match(x); if (m) return { g, p: m[0].trim() }; }
    return { g: '', p: k };
  }
  const RIST = new Set(['5812', '5814', '4215', '5811']), BAR = new Set(['5813']);
  const fuori = s => s.art && s.c !== 'o' ? '' : RIST.has(s.mcc) ? 'r' : BAR.has(s.mcc) ? 'b' : s.mcc ? '' : /RISTOR|PIZZER|TRATTOR|OSTERIA|SUSHI|KEBAB|MC ?DONALD|BURGER|POPEYES|DELIVEROO|GLOVO|JUST ?EAT|MYCHEF|AUTOGRILL|\bPUB\b/i.test(s.n || '') ? 'r' : /\bBAR\b|CAFFE|CAFFÈ|PASTICCER|GELATER/i.test(s.n || '') ? 'b' : '';
  function riassumi(spese, mese, scelte) {
    const o = { scontrini: 0, gruppi: {}, fasce: { b: 0, m: 0, r: 0 }, ignoti: {}, varieta: { verdura: new Set, frutta: new Set, proteine: new Set }, fuori: { r: { q: 0, v: 0 }, b: { q: 0, v: 0 } }, buttato: { q: 0, v: 0 }, date: {} };
    for (const s of spese) {
      if (s.m !== mese || !(s.a > 0)) continue; const f = fuori(s); if (f) { o.fuori[f].q++; o.fuori[f].v += s.a; }
      if (!s.art || s.c !== 'n') continue; const qui = new Set;
      for (const x of s.art) {
        if (!(x.a > 0)) continue; const { g, p } = quale(x.n, scelte);
        if (x.b && g !== 'x') { o.buttato.q++; o.buttato.v += x.a; }
        if (!g) { o.ignoti[Categorie.chiave(x.n)] = x.n; continue; } if (g === 'x' || !GRUPPI[g]) continue;
        const G = o.gruppi[g] ||= { q: 0, v: 0, sc: 0 }; G.q++; G.v += x.a; if (!qui.has(g)) { G.sc++; (o.date[g] ||= []).push(s.d); } qui.add(g); o.fasce[GRUPPI[g][1]]++;
        if (g === 'verdura' || g === 'frutta') o.varieta[g].add(p); if (['legumi', 'pesce', 'bianca', 'rossa', 'uova', 'formaggi'].includes(g)) o.varieta.proteine.add(g);
      }
      if (qui.size) o.scontrini++;
    }
    return o;
  }
  // Un solo suggerimento alla volta, che cambia ogni settimana tra quelli pertinenti.
  function consiglio(o, settimana, eur) {
    if (o.scontrini < 3) return ''; const sp = k => k + (k === 1 ? ' spesa' : ' spese'); const g = k => o.gruppi[k] || { q: 0, v: 0, sc: 0 }, l = [], n = o.scontrini;
    if (o.buttato.v >= 300) l.push(`Questo mese hai buttato cibo per ${eur(o.buttato.v)}: prova confezioni più piccole o congela quello che avanza.`);
    if (!g('legumi').q) l.push('Non hai comprato legumi. Ceci, fagioli e lenticchie in barattolo costano poco e si conservano a lungo: le indicazioni italiane ne consigliano circa tre porzioni a settimana.');
    if (g('verdura').sc * 2 < n) l.push(`La verdura compare in ${sp(g('verdura').sc)} su ${n}. Quella surgelata non si spreca ed è comoda da soli.`);
    if (!g('pesce').q) l.push('Non hai comprato pesce. Le indicazioni italiane ne consigliano circa due porzioni a settimana: vanno bene anche sgombro e sardine in scatola.');
    const sn = g('dolci').v + g('bibite').v; if (sn >= 1000) l.push(`Dolci, snack e bibite: ${eur(sn)} questo mese. Dimezzarli farebbe risparmiare circa ${eur(Math.round(sn * 6 / 100) * 100)} in un anno.`);
    if (g('salumi').sc * 2 >= n) l.push(`I salumi compaiono in ${sp(g('salumi').sc)} su ${n}. Le indicazioni italiane suggeriscono di tenerli a circa una volta a settimana: uova o legumi sono un’alternativa economica.`);
    if (g('pronti').sc * 2 >= n) l.push(`I piatti pronti compaiono in ${sp(g('pronti').sc)} su ${n}. Cucinare il doppio e congelare metà costa meno.`);
    if (o.varieta.verdura.size > 0 && o.varieta.verdura.size < 4) l.push('Compri quasi sempre le stesse verdure: aggiungerne una nuova a settimana aumenta la varietà.');
    return l.length ? l[settimana % l.length] : 'Nessuna segnalazione: la spesa di questo mese è varia.';
  }
  return { GRUPPI, FASCE, quale, riassumi, consiglio };
})();
