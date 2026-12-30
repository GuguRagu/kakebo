// "Voglio ridurre": quanto va in fumo e alcolici, e quanti pacchetti o bicchieri in una settimana. Importi in centesimi.
const Ridurre = (() => {
  const TAB = /SIGARET|\bSIGAR[IO]\b|SIGARILL|\bTABAC|\bHEETS|\bTEREA|\bIQOS|MARLBORO|\bCAMEL\b|\bWINSTON\b|CHESTERFIELD|PHILIP MORRIS|LUCKY STRIKE|ROTHMANS|PALL MALL/;
  const eFumo = n => TAB.test(Categorie.pulisci(n || '')), eAlcol = n => Categorie.famiglia(n || '') === 'Birra e alcolici';
  const VOCI = { f: { n: 'Fumo', uno: 'pacchetto', tanti: 'pacchetti', e: eFumo, mcc: '5993' }, a: { n: 'Alcol', uno: 'bicchiere', tanti: 'bicchieri', e: eAlcol, mcc: '5921' } };
  // Con lo scontrino contano solo gli articoli giusti. Dalla banca conta il tipo di negozio, finché la spesa resta in Optional. A mano conta la nota.
  function quota(s, v) {
    if (s.rimb) return 0; const V = VOCI[v];
    if (Array.isArray(s.art) && s.art.length) return s.art.reduce((t, x) => t + (x.a > 0 && V.e(x.n) ? x.a : 0), 0);
    return s.mcc ? (s.mcc === V.mcc && s.c === 'o' ? s.a : 0) : V.e(s.n) ? s.a : 0;
  }
  const nelMese = (spese, v, m) => spese.reduce((t, s) => t + (s.m === m ? quota(s, v) : 0), 0);
  const piu = (m, n) => { const [y, k] = m.split('-').map(Number), d = new Date(y, k - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  // Media dei tre mesi prima di m, solo tra quelli in cui c'è almeno una spesa.
  function media(spese, v, m) { const l = [1, 2, 3].map(i => piu(m, -i)).filter(x => spese.some(s => s.m === x)); return l.length ? Math.round(l.reduce((t, x) => t + nelMese(spese, v, x), 0) / l.length) : null; }
  // Speso in meno rispetto a prima di cominciare, sui mesi conclusi. Chi comincia dopo il 3 conta dal mese dopo.
  function risparmio(spese, v, da, oggi) {
    if (!da) return null; const primo = +da.slice(8) <= 3 ? da.slice(0, 7) : piu(da.slice(0, 7), 1), b = media(spese, v, primo); if (!b) return null;
    let n = 0, t = 0; for (let m = primo; m < oggi.slice(0, 7); m = piu(m, 1)) if (spese.some(s => s.m === m)) { n++; t += b - nelMese(spese, v, m); }
    return n ? { mesi: n, tot: t } : null;
  }
  const giorno = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const settimana = (g, v, lun) => { let t = 0; for (let i = 0; i < 7; i++) t += g?.[giorno(lun, i)]?.[v] || 0; return t; };
  return { VOCI, quota, nelMese, media, risparmio, settimana, giorno };
})();
