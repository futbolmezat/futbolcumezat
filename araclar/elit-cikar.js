// Kullanıcının 2026-12-25'te Elitler'den çıkardığı 58 futbolcu. form.js'ten SONRA çalıştırılır (puanlar 167'lik listeye göre kalsın).
const fs = require('fs'), F = __dirname + '/../oyuncular.js';
const CIKAR = `Henry Onyekuru, Ahmed Hasan, Daniel Candeias, Cristian Borja, Amar Rahmanović, Vitor Hugo, Mert Hakan Yandaş, Yasin Özcan, Kingsley Schindler, Melih Kabasakal, Mahmut Tekdemir, David Bates, Ermal Krasniqi, Murtaza bin Yunus, Ömer Ali Şahiner, Ercan Kara, Andreas Yanniotis, Okan Kocuk, Serkan Kırıntılı, Zeki Yavru, Prince Ampem, Olivier Kemen, Youssef Aït Bennasser, Wilson Eduardo, Marc Bola, Nemanja Milunović, Semih Güler, Simon Deli, Gianni Bruno, Soner Dikmen, David Akintola, Konrad Michalak, João Novais, Rúben Vezo, Can Aktav, Malcom Bokele, Landry Dimata, Robin Yalçın, Sadık Çiftpınar, Mehmet Yeşil, Adil Demirbağ, Ali Yavuz Kol, Fatih Aksoy, Amin Cherni, Furkan Soyalp, Taşkın İlter, Julien Ngoy, Rhaldney, Philippe Kény, Ahmed Ildız, Cem Üstündağ, Ertaç Özbir, Kahraman Demirtaş, Taha Altıkardeş, Çetin Güngör, Oleksandr Sirota, İsmail Çokçalış, Ali Karakaya`.split(', ');
global.window = {}; require(F); const K = window.KATEGORILER, E = K.find((k) => k.id === 'elit');
const yok = CIKAR.filter((a) => !E.oyuncular.some((p) => p.ad === a)); if (yok.length) console.log('bulunamadı:', yok);
E.oyuncular = E.oyuncular.filter((p) => !CIKAR.includes(p.ad));
for (const t of Object.keys(E.takimlar)) if (!E.oyuncular.some((p) => p.takim === t)) delete E.takimlar[t];
// Zayıf grupta 10 kişi kalıyordu; gruplar toplam puana göre yeniden kuruldu: alt %25 zayıf, sonraki %25 orta, kalanı iyi
const T0 = (p) => .35 * p.itibar + .3 * p.kariyer + .35 * p.form, sira = [...E.oyuncular].sort((x, y) => T0(x) - T0(y)), q = Math.round(sira.length / 4);
sira.forEach((p, i) => { p.seviye = i < q ? 'kotu' : i < 2 * q ? 'orta' : 'iyi'; });
if (!process.argv.includes('--dene')) { const head = fs.readFileSync(F, 'utf8').split('\n').filter((l) => l.startsWith('//')).join('\n'); fs.writeFileSync(F, head + '\nwindow.KATEGORILER = ' + JSON.stringify(K) + ';\n'); }
const T = (p) => Math.round(.35 * p.itibar + .3 * p.kariyer + .35 * p.form), say = (f) => E.oyuncular.reduce((c, p) => (c[p[f]] = (c[p[f]] || 0) + 1, c), {});
console.log(CIKAR.length, 'çıktı, kalan', E.oyuncular.length, say('seviye'), say('mevki'), say('takim'));
for (const s of ['orta', 'kotu']) console.log(s, E.oyuncular.filter((p) => p.seviye === s).map((p) => p.ad + ' ' + T(p)).join(', '));
console.log('iyi, en düşük', E.oyuncular.filter((p) => p.seviye === 'iyi').sort((a, b) => T(a) - T(b)).slice(0, 22).map((p) => p.ad + ' ' + T(p)).join(', '));
