# Yeni Hayat Evleri tanıtım sitesi

- Çalıştırma: `npm install`, sonra `npm run dev` (http://localhost:5190)
- Yayın çıktısı: `npm run build` → `dist/` klasörü, herhangi bir statik sunucuya yüklenebilir.

## Güncellenecek bilgiler
Hepsi `src/data.js` içinde:
- `SITE`: adres, telefon, WhatsApp (boşken sitede görünmez)
- `YERLESIM`: blok, kat ve kattaki daire sayısı
- `TIPLER`: oda ölçüleri, kapılar, pencereler, metinler. 3B daire, kat planı ve metrekare bu veriden üretilir.

`YERLESIM` değişirse 3B yerleşke, 360 daire sayacı ve "On blok" metni (`index.html`) birlikte kontrol edilmelidir.
Harita: © OpenStreetMap katkıcıları (`scripts/harita.mjs` ile üretildi).
three.js 0.187.0 sürümüne sabitlidir; 0.188 sürümünde kullanılan `GTAOPass` yok.

## 3B sahne ve görseller
- `src/site3d.js` yerleşke, `src/mimari.js` bina, `src/doga.js` ağaç/araba/çevre, `src/tour.js` daire içi, `src/bina.js` binaya tıklama, bina paneli ve camdan içeri geçiş.
- Bina paneli metinleri `src/bina.js` başındaki `BOLUM` listesindedir (temsili, onaylı projeye göre güncellenmeli).
- `public/gorsel/`: `hava, avlu, sokak, cephe, aksam, gece` sitenin 3B modelinden alındı. `salon, mutfak, pano-*` yapay zekâ ile üretildi. Gerçek fotoğraflar aynı adla konursa sitede kendiliğinden değişir (`-k` ekli olanlar 960 px küçük sürüm).

## Vercel
Ayarlar `vercel.json` içinde: Vite derlemesi, `dist` çıktısı, güvenlik başlıkları ve önbellek süreleri. Node sürümü `package.json` içinde 24.x. Ortam değişkeni gerekmez.
Siteye dış kaynak (Google Analytics, harita, form servisi gibi) eklenirse `vercel.json` içindeki `Content-Security-Policy` satırına o adres de eklenmelidir.
