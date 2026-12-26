/* ─────────────────────────────────────────────────────────────
   GÜNCELLENECEK BİLGİLER
   Sitedeki bütün metrekareler, blok düzeni ve iletişim bilgileri buradan gelir.
   "GEÇİCİ" yazan değerler gerçek projeye göre değiştirilmelidir.
   ───────────────────────────────────────────────────────────── */
export const SITE = {
  ad: 'Yeni Hayat Evleri',
  adres: 'Topçam, Topçam Cd. No:15, 60200 Tokat Merkez/Tokat', // GEÇİCİ
  haritaLink: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Topçam Cd. No:15, 60200 Tokat Merkez/Tokat'),
  telefon: '',   // GEÇİCİ: ör. '0356 000 00 00'. Boşken sitede gösterilmez.
  whatsapp: '',  // GEÇİCİ: ör. '905320000000'. Boşken form WhatsApp yerine kopyalama sunar.
}

export const YERLESIM = { blok: 10, kat: 9, katDaire: 4 } // GEÇİCİ: 10 × 9 × 4 = 360
export const TOPLAM = YERLESIM.blok * YERLESIM.kat * YERLESIM.katDaire
export const BLOK_ADI = 'ABCDEFGHIJ'

/* Kat planları. Ölçüler metredir: r = [x, z, genişlik, derinlik]
   kapi / pencere: h = yatay duvarda (z sabit), v = dikey duvarda (x sabit)
   [yön, sabit koordinat, merkez, genişlik]                                   */
export const TIPLER = {
  '1+1': {
    renk: '#F0B840', isik: '#FFE3A0', slogan: 'Küçük ama eksiksiz.',
    metin: 'Yeni evlenenler, öğrenciler ve tek başına yaşayanlar için. Açık mutfak salona katılıyor, yatak odasının arkasında ayrı bir giyinme alanı var.',
    w: 8.6, d: 7,
    odalar: [
      { id: 'salon', ad: 'Salon', tip: 'salon', r: [0, 2.6, 4.8, 4.4], bar: true },
      { id: 'mutfak', ad: 'Açık mutfak', tip: 'mutfak', r: [0, 0, 2.6, 2.6], kucuk: true },
      { id: 'antre', ad: 'Antre', tip: 'antre', r: [2.6, 0, 2.2, 2.6] },
      { id: 'banyo', ad: 'Banyo', tip: 'banyo', r: [4.8, 0, 2.2, 3.2] },
      { id: 'giyinme', ad: 'Giyinme odası', tip: 'giyinme', r: [7, 0, 1.6, 3.2] },
      { id: 'yatak', ad: 'Yatak odası', tip: 'yatak', r: [4.8, 3.2, 3.8, 3.8], yatakDuvar: 'e' },
    ],
    balkon: [0, 7, 4.8, 1.6],
    kapi: [['h', 0, 3.7, 1, 'dis'], ['v', 4.8, 2.1, 0.85], ['v', 4.8, 3.85, 0.9], ['h', 3.2, 7.75, 0.8]],
    acik: [['h', 2.6, 1.3, 2.45], ['h', 2.6, 3.7, 2.05]],
    pencere: [['h', 7, 2.4, 3.6, 'balkon'], ['h', 7, 6.7, 2.2], ['v', 0, 1.3, 1.2], ['h', 0, 5.9, 0.7, 'ust']],
  },
  '2+1': {
    renk: '#F2B9C4', isik: '#FFE0E4', slogan: 'Bir oda daha, bir hayat daha.',
    metin: 'Bir çocuk odası, ebeveyn banyosu ve masanın kurulu kaldığı bir mutfak. Mutfaktan salona, salondan balkona kesintisiz geçiliyor.',
    w: 11, d: 8.8,
    odalar: [
      { id: 'salon', ad: 'Salon', tip: 'salon', r: [0, 4.4, 5.2, 4.4] },
      { id: 'mutfak', ad: 'Mutfak', tip: 'mutfak', r: [0, 0, 3.4, 4.4] },
      { id: 'antre', ad: 'Antre', tip: 'antre', r: [3.4, 0, 1.8, 4.4] },
      { id: 'hol', ad: 'Hol', tip: 'hol', r: [5.2, 3.2, 5.8, 1.2] },
      { id: 'cocuk', ad: 'Çocuk odası', tip: 'cocuk', r: [7.6, 0, 3.4, 3.2] },
      { id: 'banyo', ad: 'Banyo', tip: 'banyo', r: [5.2, 0, 2.4, 3.2] },
      { id: 'yatak', ad: 'Yatak odası', tip: 'yatak', r: [5.2, 4.4, 4, 4.4], yatakDuvar: 'w' },
      { id: 'ebanyo', ad: 'Ebeveyn banyosu', tip: 'banyo', r: [9.2, 4.4, 1.8, 4.4], ters: true },
    ],
    balkon: [0, 8.8, 5.2, 1.6],
    kapi: [['h', 0, 4.3, 1, 'dis'], ['v', 3.4, 3.6, 0.9], ['h', 3.2, 6.6, 0.85], ['h', 3.2, 8.3, 0.9], ['h', 4.4, 8.5, 0.9], ['v', 9.2, 7.9, 0.8]],
    acik: [['h', 4.4, 1.7, 2.6], ['h', 4.4, 4.3, 1.5], ['v', 5.2, 3.8, 1.1]],
    pencere: [['h', 8.8, 2.6, 4, 'balkon'], ['h', 8.8, 7.2, 2.4], ['v', 0, 1.7, 1.6], ['h', 0, 9.7, 1.7], ['h', 0, 6.4, 0.7, 'ust'], ['h', 8.8, 10.1, 0.7, 'ust']],
  },
  '3+1': {
    renk: '#A9D3E0', isik: '#DCF1F7', slogan: 'Herkesin kendi kapısı var.',
    metin: 'İki çocuk odası, giyinme odalı ebeveyn bölümü ve altı kişilik mutfak masası. Yatak odaları hole, yaşam alanı balkona bakıyor.',
    w: 14.4, d: 9.6,
    odalar: [
      { id: 'salon', ad: 'Salon', tip: 'salon', r: [0, 5, 6, 4.6] },
      { id: 'mutfak', ad: 'Mutfak', tip: 'mutfak', r: [0, 0, 4, 5] },
      { id: 'antre', ad: 'Antre', tip: 'antre', r: [4, 0, 2, 5] },
      { id: 'hol', ad: 'Hol', tip: 'hol', r: [6, 3.7, 8.4, 1.3] },
      { id: 'banyo', ad: 'Banyo', tip: 'banyo', r: [6, 0, 2.2, 3.7] },
      { id: 'cocuk', ad: 'Çocuk odası', tip: 'cocuk', r: [8.2, 0, 3.1, 3.7] },
      { id: 'genc', ad: 'Genç odası', tip: 'genc', r: [11.3, 0, 3.1, 3.7] },
      { id: 'yatak', ad: 'Yatak odası', tip: 'yatak', r: [6, 5, 5, 4.6], yatakDuvar: 'w' },
      { id: 'giyinme', ad: 'Giyinme odası', tip: 'giyinme', r: [11, 5, 3.4, 2.1] },
      { id: 'ebanyo', ad: 'Ebeveyn banyosu', tip: 'banyo', r: [11, 7.1, 3.4, 2.5], yatay: true },
    ],
    balkon: [0, 9.6, 6, 1.8],
    kapi: [['h', 0, 5, 1, 'dis'], ['v', 4, 4.2, 0.9], ['h', 3.7, 7.4, 0.85], ['h', 3.7, 8.8, 0.9], ['h', 3.7, 11.9, 0.9], ['h', 5, 10.3, 0.9], ['v', 11, 6.35, 0.85], ['v', 11, 8.9, 0.85]],
    acik: [['h', 5, 2, 3], ['h', 5, 5, 1.7], ['v', 6, 4.35, 1.2]],
    pencere: [['h', 9.6, 3, 4.8, 'balkon'], ['h', 9.6, 8.4, 3], ['v', 0, 1.9, 1.8], ['h', 0, 9.9, 1.7], ['h', 0, 13, 1.7], ['h', 0, 7.1, 0.7, 'ust'], ['h', 9.6, 12.7, 0.9, 'ust']],
  },
  '4+1': {
    renk: '#B4D2A0', isik: '#E2F2D4', slogan: 'Büyük sofralar için.',
    metin: 'Geniş aileye göre. Salonda ayrı bir oturma köşesi, çalışma odası ya da büyükanne odası olabilecek dördüncü bir oda, boydan boya balkon.',
    w: 17, d: 10,
    odalar: [
      { id: 'salon', ad: 'Salon', tip: 'salon', r: [0, 5.2, 7.2, 4.8], genis: true },
      { id: 'mutfak', ad: 'Mutfak', tip: 'mutfak', r: [0, 0, 4.6, 5.2] },
      { id: 'antre', ad: 'Antre', tip: 'antre', r: [4.6, 0, 2.6, 5.2] },
      { id: 'hol', ad: 'Hol', tip: 'hol', r: [7.2, 3.9, 9.8, 1.3] },
      { id: 'banyo', ad: 'Banyo', tip: 'banyo', r: [7.2, 0, 2.3, 3.9] },
      { id: 'cocuk', ad: 'Çocuk odası', tip: 'cocuk', r: [9.5, 0, 3.75, 3.9] },
      { id: 'genc', ad: 'Genç odası', tip: 'genc', r: [13.25, 0, 3.75, 3.9] },
      { id: 'calisma', ad: 'Çalışma odası', tip: 'calisma', r: [7.2, 5.2, 3.2, 4.8] },
      { id: 'yatak', ad: 'Yatak odası', tip: 'yatak', r: [10.4, 5.2, 4.2, 4.8], yatakDuvar: 'w' },
      { id: 'giyinme', ad: 'Giyinme odası', tip: 'giyinme', r: [14.6, 5.2, 2.4, 2.2] },
      { id: 'ebanyo', ad: 'Ebeveyn banyosu', tip: 'banyo', r: [14.6, 7.4, 2.4, 2.6], yatay: true },
    ],
    balkon: [0, 10, 7.2, 1.9],
    kapi: [['h', 0, 5.9, 1.1, 'dis'], ['v', 4.6, 4.4, 0.9], ['h', 3.9, 8.7, 0.85], ['h', 3.9, 10.1, 0.9], ['h', 3.9, 13.85, 0.9], ['h', 5.2, 9.7, 0.9], ['h', 5.2, 13.9, 0.9], ['v', 14.6, 6.6, 0.85], ['v', 14.6, 9.4, 0.8]],
    acik: [['h', 5.2, 2.3, 3.6], ['h', 5.2, 5.9, 2.2], ['v', 7.2, 4.55, 1.2]],
    pencere: [['h', 10, 3.6, 6, 'balkon'], ['h', 10, 8.8, 1.8], ['h', 10, 12.5, 2.6], ['v', 0, 2, 2], ['h', 0, 11.5, 1.9], ['h', 0, 15.2, 1.9], ['h', 0, 8.3, 0.7, 'ust'], ['h', 10, 15.8, 0.9, 'ust']],
  },
}
export const TIP_SIRASI = Object.keys(TIPLER)
export const net = (t) => Math.round(t.w * t.d)
export const m2 = (o) => (o.r[2] * o.r[3]).toLocaleString('tr-TR', { maximumFractionDigits: 1 })

/* 0..359 arası daire sırasını blok/kat/tipe çevirir */
export function daire(i) {
  const pb = YERLESIM.kat * YERLESIM.katDaire
  const b = Math.floor(i / pb), k = i % pb
  return { i, blok: BLOK_ADI[b], b, kat: Math.floor(k / YERLESIM.katDaire) + 1, yon: k % YERLESIM.katDaire, tip: TIP_SIRASI[k % 4] }
}
