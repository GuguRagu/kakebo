// Legge uno scontrino sul telefono, senza inviare la foto. leggi(testo, oggi) estrae i dati dal testo.
const Scontrino = (() => {
  const num = t => [...t.matchAll(/(?<![\d,.])(\d{1,3}(?:\.\d{3})+|\d{1,5})\s?[,.]\s?(\d{2})(?![\d%])/g)].map(m => +(m[1].replace(/\./g, '') + m[2])).filter(n => n > 0);
  const NEG = ['esselunga','carrefour','conad','coop','lidl','eurospin','gigante','iper','pam','tigros','penny','aldi','unes','superstore','supermercato','alimentari','farmacia','parafarmacia','eni','esso','tamoil','carburante','q8'];
  const CAT = { n: NEG, o: ['ristorante','trattoria','pizzeria','bar','caffe','caffè','mcdonald','burger','popeyes','kebab','gelateria','tabacchi','tabaccheria','sephora','zara','ovs','decathlon'], c: ['libreria','feltrinelli','mondadori','cinema','museo','teatro'], e: ['fioreria','floricoltura','ferramenta','giocattoli'] };
  // Righe degli articoli: nome, eventuale aliquota IVA, prezzo in fondo. Gli sconti restano come righe negative.
  function articoli(L, up) {
    const PREZZO = /(-\s?)?(\d{1,3}(?:\.\d{3})+|\d{1,4})\s?[,.]\s?(\d{2})(\s?-)?(?![\d%])\s*[^\d\s]{0,2}\s*[A-Z*]?$/i, QTA = /^(?:[^\p{L}\d]*|\S\s+)(\d{1,3}(?:[,.]\d{1,3})?)\s*(KG|PZ|N[R.]?)?\s*[X×*]\s*(?:€\s*)?(\d+)\s?[,.]\s?(\d{2})(?!\d)/iu;
    let fine = up.findIndex(s => /SUB\s?-?TOT|COMPLESSIV|^\W*T[O]?T[AE4]?[LI]E|^\W*TOT\b|IMPORTO PAG/.test(s)); if (fine < 0) return [];
    const testa = up.slice(0, fine).reduce((k, s, i) => /DESCRIZ|PREZZO|DOCUMENTO|COMMERCIALE|PRESTAZION|P\.?\s?IVA|PARTITA|\bTEL\b/.test(s) ? i : k, -1);
    const out = []; let sospeso = '', qta = '';
    for (let i = testa + 1; i < fine; i++) {
      const riga = L[i], m = riga.match(PREZZO), q = riga.match(QTA);
      const centesimi = m ? +(m[2].replace(/\./g, '') + m[3]) * (m[1] || m[4] ? -1 : 1) : 0;
      if (q) { // "2 X 8,50": sta sopra l'articolo oppure sotto, a volte con il totale della riga
        const tot = riga.slice(q[0].length).match(PREZZO), n = q[1] + (/kg/i.test(q[2] || '') ? ' kg' : ''), prima = out[out.length - 1];
        const valore = Math.round(parseFloat(q[1].replace(',', '.')) * +(q[3] + q[4]));
        if (tot) { if (sospeso) out.push({ n: sospeso + ' x' + n, a: +(tot[2].replace(/\./g, '') + tot[3]) }); sospeso = ''; }
        else if (!sospeso && prima && Math.abs(prima.a - valore) <= 1 && !/ x[\d,.]+( kg)?$/.test(prima.n)) prima.n += ' x' + n;
        else qta = n;
        continue;
      }
      let nome = (m ? riga.slice(0, m.index) : riga).replace(/\b(?:\d{1,2}(?:[,.]\d{1,2})?\s?%|VI\*?)\s*$/i, '').replace(/[^\p{L}\d&'%.,/ -]/gu, ' ').replace(/\s+/g, ' ').replace(/^[^\p{L}\d]+|[^\p{L}\d%.]+$/gu, '').trim();
      const lettere = (nome.match(/\p{L}/gu) || []).length;
      if (!m) { sospeso = lettere >= 3 ? nome : ''; continue; }
      if (lettere < 2) { if (!sospeso) continue; nome = sospeso; }
      if (centesimi) out.push({ n: (nome + (qta && qta !== '1' ? ' x' + qta : '')).slice(0, 60), a: /SCONT|BUONO|ABBUONO/.test(up[i]) ? -Math.abs(centesimi) : centesimi });
      sospeso = qta = '';
    }
    return out.slice(0, 150);
  }
  function leggi(testo, oggi) {
    const L = testo.split('\n').map(s => s.trim()).filter(Boolean), up = L.map(s => s.toUpperCase().replace(/0(?=[A-Z])/g, 'O').replace(/(?<=[A-Z])0/g, 'O').replace(/(?<=[A-Z])[1|](?=[A-Z])/g, 'I'));
    const cerca = (si, no) => { for (let i = 0; i < L.length; i++) if (si.test(up[i]) && !no.test(up[i])) { const a = num(L[i]); if (a.length) return a[a.length - 1]; const b = L[i + 1] && !/IVA|RESTO|SCONT|CONTANT/.test(up[i + 1]) ? num(L[i + 1]) : []; if (b.length === 1) return b[0]; } return 0; };
    const no = /IVA|SUB|SCONT|RESTO|PARZ|PUNTI|PEZZI|ARTICOL|RISPARM/;
    const tot = cerca(/COMPLESSIV/, no) || cerca(/T[O]?T[AE4]?[LI]E|^TOT\b/, no), pag = cerca(/IMPORTO PAG|PAGAMENTO ELETT|PAGAMENTO CARTA|BANCOMAT|^IMPORTO/, /RESTO|SCONT|NON RISC/);
    const sicuro = !tot || !pag || tot === pag, totale = tot || pag;
    let data = '';
    for (const m of testo.matchAll(/(?<!\d)(\d{1,2})\s?[\/.\-]\s?(\d{1,2})\s?[\/.\-]\s?(20\d{2}|\d{2})(?!\d)/g)) {
      const d = +m[1], k = +m[2], y = +(m[3].length === 2 ? '20' + m[3] : m[3]), t = new Date(y, k - 1, d, 12), s = `${y}-${String(k).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (t.getMonth() === k - 1 && t.getDate() === d && s <= oggi && +oggi.slice(0, 4) - y <= 1) { data = s; break; }
    }
    const testa = L.slice(0, 8), parole = testa.join(' ').toLowerCase().split(/[^a-zà-ù0-9]+/);
    let categoria = '', marchio = '';
    for (const k of ['n', 'c', 'e', 'o']) { const w = CAT[k].find(w => parole.includes(w)); if (w) { categoria = k; marchio = w; break; } }
    const riga = (marchio && testa.find(s => s.toLowerCase().includes(marchio))) || testa.find(s => (s.match(/[a-zà-ù]/gi) || []).length >= 4 && !/DOCUMENTO|COMMERCIALE|VIA |P\.?\s?IVA|SCONTRINO/i.test(s)) || '';
    return { totale, sicuro, data, negozio: riga.replace(/[^\p{L}\d&'. -]/gu, '').replace(/\s+/g, ' ').replace(/^[^\p{L}\d]+/u, '').trim().slice(0, 40), categoria, articoli: articoli(L, up) };
  }
  async function prepara(file) {
    const u = URL.createObjectURL(file), im = new Image();
    try { im.src = u; await im.decode(); } finally { setTimeout(() => URL.revokeObjectURL(u)); }
    const k = Math.min(2, 1400 / im.naturalWidth, 3600 / im.naturalHeight), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k), c = document.createElement('canvas');
    c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
    // Bianco e nero con soglia locale: toglie ombre e pieghe.
    const d = x.getImageData(0, 0, w, h), p = d.data, g = new Uint8Array(w * h), S = new Float64Array((w + 1) * (h + 1)), r = Math.max(12, Math.round(w / 45));
    for (let i = 0; i < g.length; i++) g[i] = (p[i * 4] * 77 + p[i * 4 + 1] * 151 + p[i * 4 + 2] * 28) >> 8;
    for (let y = 0; y < h; y++) { let s = 0; for (let q = 0; q < w; q++) { s += g[y * w + q]; S[(y + 1) * (w + 1) + q + 1] = S[y * (w + 1) + q + 1] + s; } }
    for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) {
      const a = Math.max(0, q - r), b = Math.min(w, q + r + 1), t = Math.max(0, y - r), e = Math.min(h, y + r + 1), m = (S[e * (w + 1) + b] - S[t * (w + 1) + b] - S[e * (w + 1) + a] + S[t * (w + 1) + a]) / ((b - a) * (e - t)), i = (y * w + q) * 4;
      p[i] = p[i + 1] = p[i + 2] = Math.max(0, Math.min(255, 255 - (m - 6 - g[y * w + q]) * 6)); p[i + 3] = 255;
    }
    x.putImageData(d, 0, 0); return c;
  }
  let motore;
  const carica = () => motore ||= (async () => {
    if (!self.Tesseract) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'ocr/tesseract.min.js'; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error('rete')); }; document.head.append(s); });
    const b = new URL('ocr/', location.href).href;
    const w = await Tesseract.createWorker('ita', 1, { workerPath: b + 'worker.min.js', corePath: b.replace(/\/$/, ''), langPath: b.replace(/\/$/, ''), workerBlobURL: false });
    await w.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' }); return w;
  })().catch(e => { motore = null; throw e; });
  return { leggi, async foto(file, oggi) { const c = await prepara(file), w = await carica(), r = await w.recognize(c); c.width = c.height = 0; return leggi(r.data.text, oggi); } };
})();
