// Siteyi yayınlamak için gereken dosyaları "web" klasörüne kopyalar.
// Çalıştırmak için: npm run web
const fs = require('fs');
const path = require('path');

const root = __dirname;
const out = path.join(root, 'web');
const files = ['index.html', 'oyuncular.js', 'vendor/peerjs.min.js'];

fs.rmSync(out, { recursive: true, force: true });
for (const f of files) {
  const dest = path.join(out, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, f), dest);
}
console.log('web klasörü hazır: ' + out);
console.log('Bu klasörü https://app.netlify.com/drop adresine sürükleyip bırakabilirsin.');
