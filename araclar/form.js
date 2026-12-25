// Form puanını yeniden hesaplar (tüm kategoriler): katkı ve kalite. Ligde kalma süresi / toplam maç SAYILMAZ.
// Ölçütler: gol verimi (mevkiye göre), oynadığı sezonlarda ilk 11 düzenliliği, oyuncu kalitesi (itibar+kariyer), gol krallığı.
// Kullanım: node araclar/form.js   (oyuncular.js'i yerinde günceller)
const fs = require('fs');
const F = __dirname + '/../oyuncular.js';
const KRAL = JSON.parse(fs.readFileSync(__dirname + '/gol-krallari.json'));
const ALIAS = { 'Alex': ['Alex de Souza', 'Alex'] };
const CUR = 2026, CUR_W = 0.45;
const ERA = { '2010': [2010, 2019], '2020': [2020, 2026], elit: [2021, 2026], lej: [2010, 2026] };
global.window = {}; require(F);
const K = window.KATEGORILER;
const pct = (a) => { const s = [...a].sort((x, y) => x - y); return (v) => { let lo = 0; while (lo < s.length && s[lo] < v) lo++; let hi = lo; while (hi < s.length && s[hi] === v) hi++; return s.length < 2 ? 0.5 : ((lo + hi - 1) / 2) / (s.length - 1); }; };
const sc = (v) => Math.round(40 + 59 * v);
function seasonsOf(yil, mac) { // "2019–2023" → 4, "2022–" → 4.45, "2023" → 1
  const m = String(yil).match(/(\d{4})\s*(–)?\s*(\d{4})?/); if (!m) return 1;
  const s = Number(m[1]); if (m[2] && !m[3]) return CUR - s + (s === CUR && mac > 18 ? 0.95 : CUR_W); // yarım sezon tam sezon sayılmaz; 18'den çok maç = ocakta gelmiş
  if (!m[3]) return 1; return Math.max(1, Number(m[3]) - s);
}
function kralSay(ad, [a, b]) {
  let n = 0; for (const [sz, names] of Object.entries(KRAL)) { const y = Number(sz.slice(0, 4)); if (y < a || y > b) continue; if (names.some((x) => x === ad || (ALIAS[x] || []).includes(ad))) n++; } return n;
}
const W = { Forvet: [0.40, 0.15, 0.45], 'Orta Saha': [0.30, 0.20, 0.50], Defans: [0.10, 0.35, 0.55], Kaleci: [0, 0.40, 0.60] }; // [gol verimi, düzenlilik, kalite]
// Kalite tek ölçekte: oyuncu birden çok kategoride varsa (ör. Stancu 2020+ ve Lejyonerler) kalite sıralamalarının ortalaması alınır,
// böylece zayıf bir kategoride şişen itibar formu da şişirmez.
const QG = {};
for (const k of K) { const q = pct(k.oyuncular.map((p) => (p.itibar || 0) + (p.kariyer || 0))); for (const p of k.oyuncular) (QG[p.ad] = QG[p.ad] || []).push(q((p.itibar || 0) + (p.kariyer || 0))); }
const qual = (p) => QG[p.ad].reduce((a, b) => a + b, 0) / QG[p.ad].length;
const rapor = [];
for (const k of K) {
  const L = k.oyuncular.map((p) => {
    const t = (p.notlar || []).join(' | ');
    const era = t.match(/yaklaşık (\d+) maç(?:, (\d+) gol)?/); const A = era ? Number(era[1]) : 0, G = era && era[2] ? Number(era[2]) : 0;
    const club = t.match(/(\d+) lig maçı/); const CA = club ? Number(club[1]) : A;
    return { p, A, G, reg: CA / seasonsOf(p.yil, CA), rate: G / (A + 5), kral: kralSay(p.ad, ERA[k.id] || [2010, 2026]) };
  });
  const pq = pct(L.map((x) => qual(x.p))), pr = pct(L.map((x) => Math.min(x.reg, 38)));
  // Gol verimi sıralama değil mutlak ölçek: hedef verime ulaşan tam puan alır, kanat oyuncuları (Babel, Kuyt) santrforlara karşı ezilmesin
    const HEDEF = { Forvet: 0.55, 'Orta Saha': 0.30, Defans: 0.10, Kaleci: 1 };
    const prate = {}; for (const m of Object.keys(W)) prate[m] = (r) => Math.min(1, r / HEDEF[m]) ** 1.5;
  L.forEach((x) => { const w = W[x.p.mevki] || W['Orta Saha']; x.raw = w[0] * (prate[x.p.mevki] || (() => 0.5))(x.rate) + w[1] * pr(Math.min(x.reg, 38)) + w[2] * pq(qual(x.p)) + Math.min(0.30, 0.15 * x.kral); });
  const pf = pct(L.map((x) => x.raw));
  L.forEach((x) => { const eski = x.p.form; x.p.form = sc(pf(x.raw)); if (x.kral && !(x.p.notlar || []).some((n) => /gol kralı/.test(n))) x.p.notlar.push(`Süper Lig gol kralı (${x.kral}x)`); rapor.push({ kat: k.id, ad: x.p.ad, eski, yeni: x.p.form, A: x.A, G: x.G, reg: Math.round(x.reg), kral: x.kral }); });
}
const head = fs.readFileSync(F, 'utf8').split('\n').filter((l) => l.startsWith('//')).join('\n');
fs.writeFileSync(F, head + '\nwindow.KATEGORILER = ' + JSON.stringify(K) + ';\n');
fs.writeFileSync(__dirname + '/form-rapor.json', JSON.stringify(rapor));
const show = ['Mario Gómez', 'Dušan Tadić', 'Marc Bartra', 'Ryan Babel', 'Martin Škrtel', 'Vedat Muriqi', 'Gary Medel', 'Demba Ba', 'Lucas Torreira', 'Milan Baroš', 'Mauro Icardi', 'Victor Osimhen', 'Wesley Sneijder', 'Fernando Muslera', 'Alex de Souza', 'Burak Yılmaz'];
for (const r of rapor.filter((r) => show.includes(r.ad))) console.log(`${r.kat.padEnd(5)} ${r.ad.padEnd(18)} form ${String(r.eski).padStart(2)} → ${r.yeni}   (${r.A} maç, ${r.G} gol, sezon başı ${r.reg}${r.kral ? ', gol kralı ' + r.kral + 'x' : ''})`);
