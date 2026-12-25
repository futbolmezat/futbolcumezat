// Elitler'e 2025-26 sonrası gelen yıldızları ekler (en çok oynayan 11 kuralının dışında kalanlar). Sonra: node araclar/form.js
// Maç/gol/milli maç: Wikipedia, 2026-12-25. [q1,q2] = itibar/kariyer, Lejyonerler ölçeğinde: LEJ'de olanlar oradan okunur,
// diğerleri benzer oyunculara bakılarak elle verildi. Sonra Elitler ölçeğine çevrilip 167 oyuncu birlikte yeniden sıralanır.
const fs = require('fs'), F = __dirname + '/../oyuncular.js';
global.window = {}; require(F);
const K = window.KATEGORILER, E = K.find((k) => k.id === 'elit'), LEJ = K.find((k) => k.id === 'lej');
const AD = { GS: 'Galatasaray', FB: 'Fenerbahçe', BJK: 'Beşiktaş', TS: 'Trabzonspor' };
const Y = [ // ad, mevki, takım, yıl, uyruk, doğum, maç, gol, milli maç, [itibar, kariyer]
  ['Dušan Vlahović', 'Forvet', 'BJK', '2026–', 'Sırbistan', 2000, 14, 15, 41, [88, 84]],
  ['Leandro Trossard', 'Orta Saha', 'BJK', '2026–', 'Belçika', 1994, 13, 3, 61, [84, 84]],
  ['Emmanuel Agbadou', 'Defans', 'BJK', '2026–', 'Fildişi Sahili', 1997, 13, 1, 20, [62, 58]],
  ['Alexander Nübel', 'Kaleci', 'BJK', '2026–', 'Almanya', 1996, 16, 0, 4, [68, 62]],
  ['Mohamed Salah', 'Forvet', 'TS', '2026–', 'Mısır', 1992, 15, 11, 124, [99, 99]],
  ['Fabinho', 'Orta Saha', 'TS', '2026–', 'Brezilya', 1993, 18, 1, 36, [88, 92]],
  ['Mason Greenwood', 'Forvet', 'FB', '2026–', 'İngiltere', 2001, 15, 10, 1, [84, 76]],
  ['Vedat Muriqi', 'Forvet', 'FB', '2026–', 'Kosova', 1994, 16, 8, 73],
  ['Romelu Lukaku', 'Forvet', 'FB', '2026–', 'Belçika', 1993, 14, 1, 135, [94, 96]],
  ['Nathan Aké', 'Defans', 'FB', '2026–', 'Hollanda', 1995, 11, 0, 62, [84, 87]],
  ['Rafael Leão', 'Forvet', 'GS', '2026–', 'Portekiz', 1999, 8, 2, 51, [90, 87]],
  ['Aleksey Batrakov', 'Orta Saha', 'GS', '2026–', 'Rusya', 2005, 13, 3, 17, [66, 48]],
  ['Leroy Sané', 'Orta Saha', 'GS', '2025–', 'Almanya', 1996, 44, 7, 80],
  ['İlkay Gündoğan', 'Orta Saha', 'GS', '2025–', 'Almanya', 1990, 30, 2, 82],
  ['Ederson', 'Kaleci', 'FB', '2025–', 'Brezilya', 1993, 39, 0, 32, [93, 95]],
  ['Milan Škriniar', 'Defans', 'FB', '2025–', 'Slovakya', 1995, 56, 9, 92],
  ['Nélson Semedo', 'Defans', 'FB', '2025–', 'Portekiz', 1993, 41, 1, 54, [80, 88]],
  ["N'Golo Kanté", 'Orta Saha', 'FB', '2026–', 'Fransa', 1991, 30, 2, 69],
  ['Mattéo Guendouzi', 'Orta Saha', 'FB', '2026–', 'Fransa', 1999, 31, 3, 14, [79, 80]],
  ['Marco Asensio', 'Orta Saha', 'FB', '2025–', 'İspanya', 1996, 28, 13, 38, [88, 88]],
  ['Kerem Aktürkoğlu', 'Orta Saha', 'FB', '2025–', 'Türkiye', 1998, 43, 9, 58, [78, 72]],
  ['Orkun Kökçü', 'Orta Saha', 'BJK', '2025–', 'Türkiye', 2000, 42, 10, 56, [78, 75]],
  ['Wilfred Ndidi', 'Orta Saha', 'BJK', '2025–', 'Nijerya', 1996, 37, 2, 83],
  ['André Onana', 'Kaleci', 'TS', '2025–', 'Kamerun', 1996, 45, 0, 53],
];
const OZEL = { 'Kerem Aktürkoğlu': "2020'den beri Süper Lig'de yaklaşık 181 maç, 48 gol (2 kulüp)" };
if (Y.some((y) => E.oyuncular.some((p) => p.ad === y[0]))) { console.log('Zaten ekli, çıkılıyor.'); process.exit(1); }
// Lejyonerler → Elitler ölçeği (iki listede de olan oyunculardan)
const M = { itibar: [[40, 60], [55, 74], [62, 87], [66, 90], [75, 94], [80, 97], [90, 98], [95, 99], [100, 100]], kariyer: [[40, 80], [48, 84], [54, 88], [60, 92], [68, 93.5], [74, 95], [85, 97.5], [97, 99], [100, 100]] };
const cevir = (pts, v) => { for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + (d - b) * (v - a) / (c - a); } return 100; };
// Eski Elitler oyuncuları da aynı ölçekte: iki listede de olan (Osimhen, Icardi...) Lejyonerler karşılığının altında kalmasın
for (const p of E.oyuncular) { const l = LEJ.oyuncular.find((x) => x.ad === p.ad); if (l) for (const a of ['itibar', 'kariyer']) p[a] = Math.max(p[a], cevir(M[a], l[a])); }
for (const [ad, mevki, takim, yil, uyruk, dogum, mac, gol, milli, q] of Y) {
  const l = LEJ.oyuncular.find((p) => p.ad === ad); if (!q && !l) throw ad;
  const [i, k] = q || [l.itibar, l.kariyer];
  E.oyuncular.push({ ad, mevki, takim, takimAd: AD[takim], yil, uyruk, dogum, seviye: 'iyi', itibar: cevir(M.itibar, i), kariyer: cevir(M.kariyer, k), form: 60,
    notlar: [`${AD[takim]}: ${yil} · ${mac} lig maçı`, OZEL[ad] || `Elit sezonlarda yaklaşık ${mac} maç${gol ? `, ${gol} gol` : ''}`, `${uyruk}: ${milli} milli maç`] });
}
for (const a of ['itibar', 'kariyer']) { // birlikte yeniden sırala, 40-99
  const s = E.oyuncular.map((p) => p[a]).sort((x, y) => x - y);
  const v = E.oyuncular.map((p) => Math.round(40 + 59 * ((s.indexOf(p[a]) + s.lastIndexOf(p[a])) / 2) / (s.length - 1)));
  E.oyuncular.forEach((p, i) => { p[a] = v[i]; });
}
E.aciklama = "2021-22'den bu sezona Süper Lig'i ilk 6'da bitiren takımların en çok oynayan 11'leri ve son dönemin yıldız transferleri.";
const head = fs.readFileSync(F, 'utf8').split('\n').filter((l) => l.startsWith('//')).join('\n').replace(/güncelleme: [\d-]+/, 'güncelleme: 2026-12-25');
fs.writeFileSync(F, head + '\nwindow.KATEGORILER = ' + JSON.stringify(K) + ';\n');
