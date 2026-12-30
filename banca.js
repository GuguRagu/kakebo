// Legge l'esportazione CSV di Trade Republic. Tutto avviene sul telefono: il file non viene inviato né conservato.
const Banca = (() => {
  function tabella(t) {
    const out = []; let r = [], c = '', q = false; t = t.replace(/^\uFEFF/, '');
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
      else if (x === '"') q = true; else if (x === ',') { r.push(c); c = ''; }
      else if (x === '\n') { r.push(c.replace(/\r$/, '')); out.push(r); r = []; c = ''; } else c += x;
    }
    if (c || r.length) { r.push(c); out.push(r); } return out;
  }
  // Nome del negozio senza codici: "WWW.AMAZON.* 9U95" e "PAYPAL *GOOGLE" diventano confrontabili.
  function chiave(n) {
    let s = String(n || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const m = s.match(/^\s*(PAYPAL|SUMUP|SQ|ZETTLE|NEXI|SATISPAY|MYPOS)\s*\*\s*(.+)$/); if (m) s = m[2]; else if (s.indexOf('*') > 3) s = s.split('*')[0];
    return s.replace(/[^A-Z0-9 ]+/g, ' ').split(/\s+/).filter(w => w && !/\d{3,}/.test(w)).join(' ').slice(0, 40).trim();
  }
  const TIPI = { CARD_TRANSACTION: 'carta', CARD_TRANSACTION_INTERNATIONAL: 'carta', TRANSFER_INSTANT_OUTBOUND: 'bonifico', TRANSFER_OUTBOUND: 'bonifico', TRANSFER_DIRECT_DEBIT_INBOUND: 'addebito', TRANSFER_DIRECT_DEBIT: 'addebito', TRANSFER_INSTANT_INBOUND: 'entrata', TRANSFER_INBOUND: 'entrata' };
  // Negli addebiti la controparte è l'intestatario: il creditore sta nella descrizione.
  const creditore = s => (s.match(/transfer to (.+?)\s*\(/i) || [])[1] || '';
  function leggi(testo) {
    const t = tabella(testo), h = (t.shift() || []).map(x => x.trim()), i = k => h.indexOf(k), io = new Set;
    if (['date', 'type', 'amount', 'transaction_id', 'mcc_code'].some(k => i(k) < 0)) throw new Error('formato');
    const g = (r, k) => (i(k) < 0 ? '' : r[i(k)] || '').trim(), num = s => Math.round((parseFloat(s) || 0) * 100), out = [];
    for (const r of t) {
      const id = g(r, 'transaction_id'), d = g(r, 'date'); let tipo = TIPI[g(r, 'type')];
      if (!tipo || !id || !/^\d{4}-\d\d-\d\d$/.test(d) || (g(r, 'currency') || 'EUR') !== 'EUR') continue;
      const a = -(num(g(r, 'amount')) + num(g(r, 'fee')) + num(g(r, 'tax'))), mcc = g(r, 'mcc_code').padStart(4, '0'); if (!a) continue;
      if (mcc === '6011' && a > 0) tipo = 'prelievo';
      const n = (tipo === 'carta' || tipo === 'prelievo' ? g(r, 'name') || g(r, 'description') : (tipo === 'addebito' && creditore(g(r, 'description'))) || g(r, 'counterparty_name') || g(r, 'name') || 'Bonifico').replace(/\s+/g, ' ').slice(0, 60);
      if (tipo === 'addebito') io.add(chiave(g(r, 'counterparty_name')));
      out.push({ id, d, n: n || 'Pagamento', a, mcc, tipo, k: chiave(n), nota: tipo === 'bonifico' ? g(r, 'payment_reference').slice(0, 60) : '' });
    }
    // Bonifici tra conti propri: non sono spese né rimborsi.
    io.delete(''); return out.filter(x => !((x.tipo === 'bonifico' || x.tipo === 'entrata') && io.has(x.k))).sort((x, y) => x.d < y.d ? 1 : x.d > y.d ? -1 : 0);
  }
  const S = s => new Set(s.split(' '));
  const N = S('5411 5422 5451 5462 5499 5912 8011 8021 8042 8043 8062 8071 8099 0742 5541 5542 5552 5983 4784 4111 4112 4131 4789 7523 7210 7211 7216 7217 7538 7542 5533'),
    O = S('5812 5813 5814 5993 5921 5441 5611 5621 5631 5641 5651 5655 5661 5691 5699 5941 5977 7011 7230 7298 7299 7995 7997 7999 4121 5816'),
    C = S('5942 5192 5994 2741 5735 7832 7922 7929 7991 8299 8220'), E = S('5992 5947 5944 5945 5251 5949 5111 5697 7622 7629 0763 5943'),
    F = S('4814 4816 4899 5815 5817 5818 5968 7372 7375 5960 6300 8641 8699'), DUBBI_F = S('4900 9311 9399 6012 6513');
  // Dove va un movimento: categoria, 'fissa' (già nel piano), 'rimb' (da rimborsare) o 'no'. dubbio: chiedere conferma.
  function dove(x, scelte = {}) {
    if (Object.hasOwn(scelte, x.k)) return { v: scelte[x.k], dubbio: false };
    const t = x.n.toUpperCase();
    if (x.tipo === 'addebito') return { v: 'fissa', dubbio: false };
    if (x.tipo === 'bonifico') return /ASSICURA|ALLIANZ|GENERALI|UNIPOL/.test(t + x.nota.toUpperCase()) ? { v: 'fissa', dubbio: false } : { v: 'e', dubbio: true };
    if (/ANTHROPIC|CLAUDE\.?AI|YOUTUBE|APPLE\.COM|PRIME VIDEO|AMAZON PRIME|AMZN PRIME|HETZNER|DROPBOX|PADDLE|CLOUDFLARE|NETFLIX|SPOTIFY|PRIMA IT|ASSICUR/.test(t)) return { v: 'fissa', dubbio: false };
    if (N.has(x.mcc)) return { v: 'n', dubbio: false }; if (O.has(x.mcc)) return { v: 'o', dubbio: false };
    if (C.has(x.mcc)) return { v: 'c', dubbio: false }; if (E.has(x.mcc)) return { v: 'e', dubbio: false };
    if (F.has(x.mcc)) return { v: 'fissa', dubbio: false }; if (DUBBI_F.has(x.mcc)) return { v: 'fissa', dubbio: true };
    return { v: 'e', dubbio: true };
  }
  return { leggi, dove, chiave };
})();
