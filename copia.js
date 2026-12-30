// Controlla una copia di sicurezza prima di scriverla. Tiene solo voci e campi validi; il resto viene contato in "saltate".
const Copia = (() => {
  const CAT = ['n', 'o', 'c', 'e'], DEST = [...CAT, 'fissa', 'rimb', 'no'], CIBO = [...Object.keys(Alimenti.GRUPPI), 'x'];
  const ogg = x => !!x && typeof x === 'object' && !Array.isArray(x), num = Number.isFinite, txt = x => typeof x === 'string';
  const data = d => { if (!txt(d) || !/^\d{4}-\d\d-\d\d$/.test(d)) return false; const [y, m, g] = d.split('-').map(Number), t = new Date(y, m - 1, g, 12); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === g; };
  const campi = (x, regole) => { const o = {}; for (const k in regole) if (Object.hasOwn(x, k) && regole[k](x[k])) o[k] = x[k]; return o; };
  const vero = x => x === true, pos = x => num(x) && x >= 0;
  function controlla(j) {
    if (!ogg(j) || j.app !== 'kakebo' || !ogg(j.dati)) return null;
    let saltate = 0; const dati = {}, filtra = (l, ok, fa = x => x) => { if (l === undefined) return []; if (!Array.isArray(l)) { saltate++; return []; } return l.filter(x => { const v = ogg(x) && ok(x); if (!v) saltate++; return v; }).map(fa); };
    const mappa = (k, amm) => { if (k === undefined) return {}; if (!ogg(k)) { saltate++; return {}; } return Object.fromEntries(Object.entries(k).filter(([, v]) => { const ok = amm.includes(v); if (!ok) saltate++; return ok; })); };
    const REGOLE = {
      apprese: x => ({ k: mappa(x.k, CAT) }), negozi: x => ({ k: mappa(x.k, DEST) }), cibo: x => ({ k: mappa(x.k, CIBO) }),
      obiettivo: x => ({ g: Alimenti.GRUPPI[x.g] ? x.g : '' }),
      banca: x => ({ ids: Array.isArray(x.ids) ? x.ids.filter(txt) : [], entrate: filtra(x.entrate, e => txt(e.id) && data(e.d) && num(e.a), e => campi(e, { id: txt, d: data, a: num })), fino: data(x.fino) ? x.fino : '' }),
      lista: x => ({ l: filtra(x.l, e => txt(e.n), e => ({ k: '', ...campi(e, { n: txt, k: txt, ok: v => typeof v === 'boolean' }) })) }),
      annuali: x => ({ l: filtra(x.l, e => txt(e.n) && pos(e.a) && Number.isInteger(e.k) && e.k >= 1 && e.k <= 12, e => campi(e, { n: txt, a: pos, k: num })) }),
      ridurre: x => {
        const o = {}; for (const v of ['f', 'a']) if (ogg(x[v]) && data(x[v].da)) o[v] = campi(x[v], { da: data, s: n => Number.isInteger(n) && n >= 0, m: pos }); else if (x[v] !== undefined) saltate++;
        if (ogg(x.g)) { o.g = {}; for (const [d, q] of Object.entries(x.g)) { const c = data(d) && ogg(q) ? campi(q, { f: n => Number.isInteger(n) && n > 0, a: n => Number.isInteger(n) && n > 0 }) : {}; if (Object.keys(c).length) o.g[d] = c; else saltate++; } }
        return o;
      },
      fondo: x => campi(x, { t: pos, h: pos, d: data })
    };
    for (const [chiave, x] of Object.entries(j.dati)) {
      const m = chiave.match(/^(mesi|spese|regole|prelievi)\/([\w-]+)$/); if (!m || !ogg(x)) { saltate++; continue; } const [, tipo, id] = m;
      if (tipo === 'spese') {
        if (!num(x.a) || !data(x.d) || !CAT.includes(x.c)) { saltate++; continue; }
        const o = { ...campi(x, { a: num, c: txt, n: txt, d: data, t: num, tx: txt, neg: txt, ric: txt, mcc: txt, tot: num, unita: vero, sec: vero, cont: vero, fissa: vero, rimb: v => v === 1 || v === 2 }), m: x.d.slice(0, 7) };
        if (x.art !== undefined) { const l = filtra(x.art, e => txt(e.n) && num(e.a), e => campi(e, { n: txt, a: num, c: v => CAT.includes(v), b: v => v === 1 })); if (l.length) o.art = l; }
        dati[chiave] = o;
      } else if (tipo === 'mesi') {
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(id)) { saltate++; continue; }
        const o = { ...campi(x, { entrate: pos, obiettivo: pos, r1: txt, r2: txt }), fisse: filtra(x.fisse, e => txt(e.n) && num(e.a), e => campi(e, { n: txt, a: num })) };
        if (x.entrate !== undefined && o.entrate === undefined) saltate++;
        if (ogg(x.tetti)) o.tetti = campi(x.tetti, { n: pos, o: pos, c: pos, e: pos }); if (ogg(x.chiuso)) o.chiuso = campi(x.chiuso, { r: num }); dati[chiave] = o;
      } else if (tipo === 'prelievi') { if (!num(x.a) || !data(x.d)) { saltate++; continue; } dati[chiave] = { ...campi(x, { a: num, d: data, tx: txt }), m: x.d.slice(0, 7) }; }
      else if (Object.hasOwn(REGOLE, id)) dati[chiave] = REGOLE[id](x); else saltate++;
    }
    const spese = Object.keys(dati).filter(k => k.startsWith('spese/')).length;
    return Object.keys(dati).length || !saltate ? { dati, saltate, spese } : null;
  }
  return { controlla };
})();
