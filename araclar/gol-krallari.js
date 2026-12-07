// Wikipedia "List of Süper Lig top scorers" sayfasından 2010-11 ve sonrası gol krallarını çıkarır → gol-krallari.json
const fs = require('fs');
const w = JSON.parse(fs.readFileSync(__dirname + '/ts.json')).parse.wikitext;
const out = {};
const rows = w.split(/\n\|-/);
for (const r of rows) {
  const m = r.match(/\[\[(\d{4})–(\d{2}) Süper Lig/); if (!m || Number(m[1]) < 2010) continue;
  const names = [...r.matchAll(/\{\{\s*Sortname\s*\|([^|}]*)\|([^|}]*)(?:\|[^}]*)?\}\}/gi)].map((x) => (x[1] ? x[1] + ' ' + x[2] : x[2]).trim());
  r.replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, (a, t) => { if (!/Süper Lig|S\.K\.|J\.K\.|spor|F\.K\.|^Galatasaray|^Fenerbah|^Be[şs]ikta/.test(t) && /^[A-ZÀ-Ž]/.test(t) && !names.length) names.push(t.replace(/ \(.*\)$/, '')); return a; });
  out[m[1] + '–' + m[2]] = names;
}
fs.writeFileSync(__dirname + '/gol-krallari.json', JSON.stringify(out, null, 1));
console.log(Object.entries(out).map(([s, n]) => s + ': ' + n.join(' & ')).join('\n'));
