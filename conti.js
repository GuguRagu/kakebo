// Calcoli puri: pagamenti ricorrenti, previsione, spese annuali, prodotti abituali e prezzi tra negozi. Importi in centesimi.
const Conti = (() => {
  const giorni = (a, b) => Math.round((new Date(a + 'T12:00') - new Date(b + 'T12:00')) / 864e5);
  const mediana = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const CATENE = ['ESSELUNGA', 'CARREFOUR', 'CONAD', 'COOP', 'LIDL', 'EUROSPIN', 'IL GIGANTE', 'IPERAL', 'IPER', 'PAM', 'TIGROS', 'PENNY', 'ALDI', 'UNES', 'BENNET', 'FAMILA', 'DESPAR', 'NATURASI', 'ACQUA E SAPONE', 'TIGOTA', 'IN S'];
  // "ESSELUNGA S.p.A." sullo scontrino ed "ESSELUNGA VIMERCATE" in banca sono lo stesso negozio.
  const catena = s => { const t = ' ' + Banca.chiave((s.n || '') + ' ' + (s.neg || '')) + ' '; return CATENE.find(c => t.includes(' ' + c + ' ')) || s.neg || Banca.chiave(s.n); };
  function unita(x) { const q = x.n.match(/ x([\d.,]+)( kg)?$/i), n = q ? parseFloat(q[1].replace(',', '.')) : 1; return { u: n > 0 ? x.a / n : x.a, kg: !!(q && q[2]), nome: x.n.replace(/ x[\d.,]+( kg)?$/i, '').replace(/^\d\s+(?=\D)/, '') }; }

  // Stesso negozio, importo simile, circa ogni mese, almeno tre volte e ancora attivo.
  function ricorrenti(spese, oggi) {
    const per = {}; for (const s of spese) if (s.a > 0 && s.neg && !s.rimb) (per[s.neg] ||= []).push(s);
    const out = [];
    for (const l of Object.values(per)) {
      l.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); if (l.filter(s => giorni(oggi, s.d) <= 90).length > 8) continue;
      const serie = [];
      for (const s of l) {
        const tol = s.fissa ? .35 : .03, c = serie.filter(c => { const u = c[c.length - 1]; return giorni(s.d, u.d) >= 20 && Math.abs(s.a - u.a) / u.a <= tol; }).sort((a, b) => Math.abs(a[a.length - 1].a - s.a) - Math.abs(b[b.length - 1].a - s.a) || (a[a.length - 1].d < b[b.length - 1].d ? 1 : -1))[0];
        if (c) c.push(s); else serie.push([s]);
      }
      for (const c of serie) {
        const v = c.slice(-6), g = v.slice(1).map((s, i) => giorni(s.d, v[i].d)), u = c[c.length - 1];
        if (c.length < 3 || giorni(oggi, u.d) > 45 || g.filter(x => x >= 24 && x <= 38).length < Math.max(2, g.length - 1)) continue;
        const prima = [...c].reverse().find(s => Math.abs(s.a - u.a) / s.a > .01);
        out.push({ n: u.n, a: u.a, volte: c.length, ultimo: u.d, da: prima ? prima.a : 0, quando: prima ? c[c.indexOf(prima) + 1].d : '', fissa: !!u.fissa });
      }
    }
    return out.sort((a, b) => b.a - a.a);
  }
  // Ritmo giornaliero senza le spese una tantum, che si contano una volta sola. Prima del giorno 7 non è affidabile.
  function previsione(spese, budget, oggi, ultimo) {
    const t = +oggi.slice(8); if (t < 7 || budget <= 0) return null;
    const soglia = Math.max(10000, budget * .15), tot = spese.reduce((a, s) => a + s.a, 0), una = spese.filter(s => s.a >= soglia).reduce((a, s) => a + s.a, 0);
    const fine = Math.round(tot + (tot - una) / t * (ultimo - t)); return { fine, scarto: budget - fine };
  }
  // k: mese di scadenza, 1-12. Mesi mancanti compreso quello corrente.
  function annuali(l, oggi) {
    const m = +oggi.slice(5, 7); return l.map((x, i) => { const manca = (x.k - m + 12) % 12; return { ...x, i, manca, quota: Math.ceil(x.a / 12), entro: Math.ceil(x.a / (manca + 1)) }; }).sort((a, b) => a.manca - b.manca);
  }
  // Prodotti dagli scontrini, con prezzo unitario, date e negozi.
  function prodotti(spese, da) {
    const P = {};
    for (const s of [...spese].filter(s => s.art && !s.rimb && s.c === 'n' && s.d >= da).sort((a, b) => a.d < b.d ? -1 : 1)) for (const x of s.art) {
      if (!(x.a > 0)) continue; const k = Categorie.chiave(x.n), { u, kg, nome } = unita(x); if (k.replace(/[^A-Z]/g, '').length < 4 || /SACCHET|SHOPPER|\bBUSTA|\bBORSA/.test(k)) continue;
      const p = P[k + (kg ? '|kg' : '')] ||= { k, kg, date: [], neg: {} }; p.n = nome; p.u = u; p.spesa = x.a; if (p.date[p.date.length - 1] !== s.d) p.date.push(s.d); p.neg[catena(s)] = { u, d: s.d };
    }
    return Object.values(P);
  }
  // Comprati almeno due volte; prima quelli che di solito a quest'ora sono finiti.
  const abituali = (P, oggi) => P.filter(p => p.date.length >= 2).map(p => { const ogni = Math.max(3, mediana(p.date.slice(1).map((d, i) => giorni(d, p.date[i])))), da = giorni(oggi, p.date[p.date.length - 1]); return { ...p, ogni: Math.round(ogni), da, urg: da / ogni }; }).filter(p => p.urg < 4).sort((a, b) => b.urg - a.urg);
  // Stesse parole, in qualunque ordine, e stesso formato: altrimenti il confronto ingannerebbe.
  function confronto(P) {
    const G = {}; for (const p of P) { const w = p.k.split(' '), num = w.filter(x => /\d/.test(x)).sort().join(' '), par = w.filter(x => !/\d/.test(x) && x.length > 1).sort().join(' '); if (par.length < 4) continue; const g = G[par + '|' + num + '|' + p.kg] ||= { n: p.n, kg: p.kg, neg: {} }; for (const k in p.neg) if (!g.neg[k] || g.neg[k].d < p.neg[k].d) g.neg[k] = p.neg[k]; }
    return Object.values(G).map(g => ({ ...g, l: Object.entries(g.neg).map(([n, x]) => ({ n, ...x })).sort((a, b) => a.u - b.u) })).filter(g => g.l.length > 1 && g.l[g.l.length - 1].u > g.l[0].u * 1.01).map(g => ({ ...g, diff: g.l[g.l.length - 1].u - g.l[0].u })).sort((a, b) => b.diff - a.diff);
  }
  return { giorni, catena, unita, ricorrenti, previsione, annuali, prodotti, abituali, confronto };
})();
