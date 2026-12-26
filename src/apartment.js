import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { takim, uvM } from './furniture.js'
import { TIPLER } from './data.js'

export const H = 2.7
const E = 1e-3

/* Oda dikdörtgenlerinden duvar parçalarını çıkarır (3B model ve plan çizimi aynı veriyi kullanır). */
export function duvarlar(t) {
  const hat = new Map()
  const ekle = (y, c, a, b) => { const k = y + c.toFixed(3); if (!hat.has(k)) hat.set(k, { y, c, ar: [] }); hat.get(k).ar.push([a, b]) }
  for (const { r: [x, z, w, d] } of t.odalar) { ekle('h', z, x, x + w); ekle('h', z + d, x, x + w); ekle('v', x, z, z + d); ekle('v', x + w, z, z + d) }
  const out = []
  for (const { y, c, ar } of hat.values()) {
    const kes = [...new Set(ar.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b); let son = null
    for (let i = 0; i < kes.length - 1; i++) {
      const [a, b] = [kes[i], kes[i + 1]], n = ar.filter((s) => s[0] < a + E && s[1] > b - E).length
      if (!n) { son = null; continue }
      const dis = n === 1
      if (son && son.dis === dis) son.b = b; else out.push((son = { y, c, a, b, dis }))
    }
  }
  // açık geçişleri çıkar
  let s = out
  for (const [y, c, m, g] of t.acik) s = s.flatMap((w) => {
    if (w.y !== y || Math.abs(w.c - c) > E) return [w]
    const p = m - g / 2, q = m + g / 2; if (q <= w.a || p >= w.b) return [w]
    return [{ ...w, b: Math.max(w.a, p) }, { ...w, a: Math.min(w.b, q) }].filter((k) => k.b - k.a > 0.03)
  })
  return s.map((w) => ({ ...w, acik: [...t.kapi.map((k) => ({ tur: 'kapi', k })), ...t.pencere.map((k) => ({ tur: 'pencere', k }))].filter(({ k }) => k[0] === w.y && Math.abs(k[1] - w.c) < E && k[2] > w.a && k[2] < w.b).map(({ tur, k }) => ({ tur, m: k[2], g: k[3], cins: k[4] })).sort((a, b) => a.m - b.m) }))
}

export function daireKur(ad, M) {
  const t = TIPLER[ad], K = takim(M), { box } = K
  const kok = new THREE.Group(), yapi = new THREE.Group(), esya = new THREE.Group(), tavan = new THREE.Group()
  const engel = [], kanatlar = [], isiklar = [], zemin = []
  const koy = (g, x, z, r = 0, dolu = true) => {
    g.position.x = x; g.position.z = z; g.rotation.y = r; esya.add(g)
    const [w, d] = g.userData.iz || [0, 0]
    if (dolu && w) { const s = Math.abs(Math.sin(r)) > 0.7; const a = s ? d : w, b = s ? w : d; engel.push([x - a / 2, z - b / 2, x + a / 2, z + b / 2]) }
    return g
  }
  const G = Math.PI / 2, D = G, B = -G, KZ = Math.PI // D: doğuya, B: batıya, KZ: kuzeye bakar

  /* zemin + tavan */
  const duz = (r, m, y) => { const g = uvM(new THREE.PlaneGeometry(r[2], r[3]), r[2] / 2, r[3] / 2); const o = new THREE.Mesh(g, M[m]); o.rotation.x = -G; o.position.set(r[0] + r[2] / 2, y, r[1] + r[3] / 2); return o }
  for (const o of t.odalar) { const f = duz(o.r, o.tip === 'banyo' || (o.tip === 'mutfak' && !o.kucuk) ? 'seramik' : 'parke', 0.001); yapi.add(f); zemin.push(o) }
  const b = t.balkon; yapi.add(duz(b, 'balkon', -0.03)); zemin.push({ id: 'balkon', ad: 'Balkon', r: b })
  yapi.add(box(t.w + 0.3, 0.26, t.d + 0.3, 'kesit', t.w / 2, -0.265, t.d / 2, 0), box(b[2] + 0.1, 0.2, b[3], 'kesit', b[0] + b[2] / 2, -0.24, b[1] + b[3] / 2 + 0.1, 0))
  { const c = box(t.w + 0.3, 0.1, t.d + 0.3, 'tavan', t.w / 2, H, t.d / 2, 0); tavan.add(c); tavan.add(box(b[2] + 0.1, 0.1, b[3], 'tavan', b[0] + b[2] / 2, H, b[1] + b[3] / 2 + 0.1, 0)) }

  /* duvarlar */
  for (const w of duvarlar(t)) {
    const kal = w.dis ? 0.24 : 0.12, yatay = w.y === 'h'
    const off = !w.dis ? 0 : (w.c < E ? -0.06 : (Math.abs(w.c - (yatay ? t.d : t.w)) < E ? 0.06 : 0))
    const parca = (a, b2, y0, y1, m = 'duvar', kk = kal, o2 = off) => { if (b2 - a < 0.004) return; const L = b2 - a, o = yatay ? box(L, y1 - y0, kk, m, (a + b2) / 2, y0, w.c + o2, 0) : box(kk, y1 - y0, L, m, w.c + o2, y0, (a + b2) / 2, 0); yapi.add(o); return o }
    let x = w.a - (w.dis ? 0.12 : 0.0)
    const son = w.b + (w.dis ? 0.12 : 0.0)
    const dolu = (a, b2) => { parca(a, b2, 0, H); parca(a, b2, H, H + 0.012, 'kesit'); parca(a, b2, 0, 0.09, 'beyaz', 0.144, 0); engel.push(yatay ? [a, w.c - 0.06, b2, w.c + 0.06, 1] : [w.c - 0.06, a, w.c + 0.06, b2, 1]) }
    for (const o of w.acik) {
      const p = o.m - o.g / 2, q = o.m + o.g / 2; dolu(x, p); x = q
      parca(p, q, H, H + 0.012, 'kesit')
      if (o.tur === 'kapi') {
        parca(p, q, 2.12, H)
        const f = 0.05, fk = kal + 0.03; parca(p, p + f, 0, 2.12, 'mese', fk); parca(q - f, q, 0, 2.12, 'mese', fk); parca(p, q, 2.07, 2.13, 'mese', fk)
        const dis = o.cins === 'dis'
        // kanat: özel odaya doğru, en yakın köşeye açılır
        const yan = (s) => t.odalar.find(({ r }) => yatay ? o.m > r[0] && o.m < r[0] + r[2] && w.c + s * 0.2 > r[1] && w.c + s * 0.2 < r[1] + r[3] : o.m > r[1] && o.m < r[1] + r[3] && w.c + s * 0.2 > r[0] && w.c + s * 0.2 < r[0] + r[2])
        const gecis = (r) => !r || ['hol', 'antre', 'salon'].includes(r.tip)
        const s = gecis(yan(1)) ? -1 : 1, od = yan(s) || yan(-s)
        const bas = yatay ? od.r[0] : od.r[1], uz = yatay ? od.r[2] : od.r[3], sol = o.m - bas < bas + uz - o.m
        const g = new THREE.Group(), kw = o.g - 0.11
        const kanat = box(kw, 2.04, 0.04, dis ? 'visneKapi' : 'beyaz', kw / 2, 0.01, 0, 0.004)
        g.add(kanat, box(0.1, 0.02, 0.09, 'pirinc', kw - 0.09, 1, 0, 0.006))
        const aci = dis ? 0 : 1.48; const h = sol ? p + 0.055 : q - 0.055
        if (yatay) { g.position.set(h, 0, w.c); g.rotation.y = sol ? -s * aci : Math.PI + s * aci }
        else { g.position.set(w.c, 0, h); g.rotation.y = sol ? -G + s * aci : G - s * aci }
        if (!dis) { const u = s * kw, k = 0.05; kanatlar.push(yatay ? [h - k, Math.min(w.c, w.c + u), h + k, Math.max(w.c, w.c + u)] : [Math.min(w.c, w.c + u), h - k, Math.max(w.c, w.c + u), h + k]) }
        yapi.add(g); if (dis) engel.push(yatay ? [p, w.c - 0.1, q, w.c + 0.1, 1] : [w.c - 0.1, p, w.c + 0.1, q, 1])
      } else {
        const bal = o.cins === 'balkon', y0 = bal ? 0.02 : o.cins === 'ust' ? 1.65 : 0.62, y1 = 2.38
        if (y0 > 0.05) { parca(p, q, 0, y0); parca(p - 0.03, q + 0.03, y0, y0 + 0.03, 'tezgah', kal + 0.1); parca(p, q, 0, 0.09, 'beyaz', 0.144, 0); }
        parca(p, q, y1, H)
        const n = Math.max(1, Math.round(o.g / (bal ? 1.2 : 1))), f = 0.05
        parca(p, q, y0, y0 + f, 'siyah', 0.07); parca(p, q, y1 - f, y1, 'siyah', 0.07)
        for (let i = 0; i <= n; i++) { const c = p + (o.g / n) * i; if (bal && i === 1) continue; parca(Math.max(p, c - f / 2), Math.min(q, c + f / 2), y0, y1, 'siyah', 0.07) }
        parca(bal ? p + o.g / n : p, q, y0, y1, 'cam', 0.012)
        engel.push(bal ? [p + o.g / n, w.c - 0.08, q, w.c + 0.08, 1] : yatay ? [p, w.c - 0.06, q, w.c + 0.06, 1] : [w.c - 0.06, p, w.c + 0.06, q, 1])
        if (o.cins !== 'ust') { // perde
          const ic = w.c < E ? 1 : -1, od = t.odalar.find(({ r, tip }) => (tip !== 'mutfak') && (yatay ? o.m > r[0] && o.m < r[0] + r[2] && Math.abs(w.c + ic * 0.3 - r[1] - r[3] / 2) < r[3] / 2 : o.m > r[1] && o.m < r[1] + r[3] && Math.abs(w.c + ic * 0.3 - r[0] - r[2] / 2) < r[2] / 2))
          if (od) { const pr = K.perde(Math.min(o.g, (yatay ? od.r[2] : od.r[3]) - 0.5)); pr.position.set(yatay ? o.m : w.c + ic * 0.17, 0, yatay ? w.c + ic * 0.17 : o.m); if (!yatay) pr.rotation.y = G; esya.add(pr) }
        }
      }
    }
    dolu(x, son)
  }
  /* balkon korkuluğu */
  { const [x, z, w, d] = b, z1 = z + d; yapi.add(box(w, 0.95, 0.014, 'cam', x + w / 2, 0.02, z1 - 0.04, 0), box(0.014, 0.95, d - 0.2, 'cam', x + 0.03, 0.02, z + d / 2 + 0.08, 0), box(0.014, 0.95, d - 0.2, 'cam', x + w - 0.03, 0.02, z + d / 2 + 0.08, 0), box(w, 0.04, 0.07, 'mese', x + w / 2, 0.97, z1 - 0.04, 0.01), box(0.07, 0.04, d - 0.2, 'mese', x + 0.03, 0.97, z + d / 2 + 0.08, 0.01), box(0.07, 0.04, d - 0.2, 'mese', x + w - 0.03, 0.97, z + d / 2 + 0.08, 0.01))
    engel.push([x - 0.2, z1 - 0.1, x + w + 0.2, z1 + 0.5, 1], [x - 0.5, z + 0.13, x + 0.08, z1, 1], [x + w - 0.08, z + 0.13, x + w + 0.5, z1, 1])
    const ks = K.berjer('yesil'); koy(ks, x + 0.65, z + d / 2 + 0.1, D); const mz = koy(K.puf('hardal'), x + 1.4, z + d / 2 + 0.2); mz.scale.y = 1.1
    koy(K.bitki(1.0), x + w - 0.4, z + d - 0.45); koy(K.bitki(0.7), x + w - 0.9, z + d - 0.4) }

  /* mobilya */
  const isik = (x, z, y = 2.2, g = 1) => isiklar.push([x, y, z, g])
  for (const o of t.odalar) {
    const [x, z, w, d] = o.r, cx = x + w / 2, cz = z + d / 2, x1 = x + w, z1 = z + d
    if (o.tip === 'salon') {
      const sz = z + d * (o.bar ? 0.62 : 0.56), kw = Math.min(2.5, d - 1.9)
      if (o.genis) {
        // batı yarısı: ana oturma; doğu yarısı: okuma köşesi
        koy(K.hali(3.2, 2.3), x + 2.3, sz); koy(K.koltuk(2.6), x + 0.62, sz, D); koy(K.sehpa(), x + 1.95, sz); koy(K.berjer(), x + 2.2, sz - 1.4, 0.35); koy(K.tv(2.2), x + 4.1, sz, B)
        koy(K.kitaplik(1.8, 2.1), x1 - 0.24, sz + 0.6, B); koy(K.berjer('yesil'), x1 - 1.35, sz + 1.05, D - 0.5); koy(K.berjer('hardal'), x1 - 1.35, sz - 0.4, D + 0.5); koy(K.lambader(), x1 - 0.4, sz - 0.75)
        engel.push([x + 4.2, sz - 1.1, x + 4.4, sz + 1.1]); const pn = box(0.06, 1.75, 2.4, 'mese', x + 4.36, 0, sz, 0.01); esya.add(pn)
        isik(x + 2.2, sz); isik(x1 - 1.4, sz)
        const s1 = K.sarkit(0.5); s1.position.set(x + 2, 0, sz); esya.add(s1)
      } else {
        koy(K.hali(Math.min(3, w - 1.9), 2.1), x + w * 0.47, sz); koy(K.koltuk(kw), x + 0.62, sz, D); koy(K.sehpa(), x + w * 0.44, sz)
        koy(K.tv(Math.min(2, d * 0.42)), x1 - 0.3, o.bar ? sz + 0.45 : sz + 0.1, B)
        if (w > 5) { koy(K.berjer(), x + w * 0.56, sz - 1.35, 0.2) }
        koy(K.lambader(), x + 0.36, sz - kw / 2 - 0.3)
        isik(cx, sz, 2.1, 1.2); const s1 = K.sarkit(0.45); s1.position.set(cx - 0.1, 0, sz); esya.add(s1)
      }
      koy(K.bitki(1.35), x1 - 0.42, z1 - 0.5)
      for (let i = 0; i < 3; i++) koy(K.tablo(i, 0.56, 0.74, 1.25), x + 0.065, sz + (i - 1) * 0.72, D, false)
      if (o.bar) { koy(K.bar(), x + 1.0, z + 0.05, 0); koy(K.tabure(), x + 0.65, z + 0.58); koy(K.tabure(), x + 1.35, z + 0.58) }
    }
    if (o.tip === 'mutfak') {
      if (o.kucuk) { koy(K.tezgahDuz(w - 0.12, { ocak: true }), cx, z + 0.39, 0); isik(cx, cz, 2.2, 0.7); const s = K.kure(); s.position.set(cx, 0, cz); esya.add(s) }
      else {
        koy(K.tezgahDuz(w - 0.12), cx, z + 0.39, 0)
        const u = Math.min(2, d - 2.6); koy(K.tezgahDuz(u, { buz: false, ust: false, ocak: false, evye: false }), x + 0.39, z + 0.7 + u / 2, D)
        const my = z1 - (d > 4.6 ? 1.35 : 1.15), n = w >= 4 ? 6 : 4
        koy(K.masa(n), x + (w > 3.8 ? w * 0.46 : 1.35), my); const mx = x + (w > 3.8 ? w * 0.46 : 1.35)
        for (const s of n > 4 ? [-0.5, 0.5] : [0]) { const l = K.sarkit(0.85, 'visneKapi'); l.position.set(mx + s, 0, my); esya.add(l) }
        isik(mx, my, 1.75); isik(cx, z + 1.3, 2.3, 0.6)
      }
    }
    if (o.tip === 'antre') {
      const L = Math.min(1.8, d - 1.6); koy(K.dolap(L, 2.4, 'mese'), x1 - 0.37, z + 0.25 + L / 2, B)
      koy(K.boyAynasi(), x + 0.065, z + 0.75, D, false); if (w > 1.7 && !(d < 3)) koy(K.bank(0.8), x + 0.27, z + 1.7, D)
      const mat = K.hali(0.9, 0.55, 'visne'); koy(mat, (t.kapi[0][2]), z + 0.45, 0, false)
      const s = K.kure(); s.position.set(cx, 0, cz); esya.add(s); isik(cx, cz, 2.2, 0.8)
    }
    if (o.tip === 'hol') { for (let i = 0; i < 2; i++) { const s = K.kure(); s.position.set(x + w * (0.27 + i * 0.46), 0, cz); esya.add(s) } isik(cx, cz, 2.2, 0.8); koy(K.tablo(2, 0.7, 0.9, 1.15), x1 - 0.065, cz, B, false); koy(K.hali(Math.min(3, w - 2), 0.7, 'haliB'), cx + 0.2, cz, 0, false) }
    if (o.tip === 'yatak') {
      const s = o.yatakDuvar === 'e' ? -1 : 1, bx = s > 0 ? x + 1.2 : x1 - 1.2, bz = o.yatakDuvar === 'e' ? z + 2.05 : cz + 0.25, r = s > 0 ? D : B
      const yw = w > 4.5 ? 1.8 : 1.6
      koy(K.hali(2.2, 2.6, 'haliB'), bx + s * 0.55, bz, 0, false); koy(K.yatak(yw), bx, bz, r)
      for (const q of [-1, 1]) koy(K.komodin(), s > 0 ? x + 0.3 : x1 - 0.3, bz + q * (yw / 2 + 0.36), r)
      koy(K.tablo(0, 0.9, 0.66, 1.42), s > 0 ? x + 0.065 : x1 - 0.065, bz, r, false)
      if (w > 4.5) { koy(K.berjer('pembe'), x1 - 1.9, z1 - 0.65, -2.6) } else if (o.yatakDuvar === 'w') koy(K.puf(), x1 - 1.45, z1 - 0.45)
      if (o.yatakDuvar !== 'e' ) koy(K.dolap(Math.min(1.9, w - 2.2), 2.35), x + 0.1 + Math.min(1.9, w - 2.2) / 2, z + 0.37, 0)
      const k = K.sarkit(0.4, 'beyaz'); k.position.set(bx + s * 0.6, 0, bz); esya.add(k); isik(bx + s * 0.6, bz, 2.1, 0.9)
    }
    if (o.tip === 'cocuk') {
      koy(K.hali(1.7, 1.25, 'haliC'), cx + 0.2, cz + 0.1, 0, false); koy(K.yatak(0.95, 'mavi', 'hardal'), x + 0.6, z + 1.2, 0)
      koy(K.calismaMasasi(1.1), x1 - 0.38, z + 1, B); koy(K.oyuncak(), x1 - 0.3, z + 2.15, B)
      if (w > 3.5 || d > 3.5) koy(K.dolap(1.1, 1.9), x1 - 0.66, z1 - 0.37, KZ)
      koy(K.tablo(1, 0.5, 0.66), x + 0.065, z + 1.9, D, false)
      const k = K.kure(); k.position.set(cx, 0, cz); esya.add(k); isik(cx, cz, 2.2, 0.8)
    }
    if (o.tip === 'genc') {
      koy(K.hali(1.6, 1.2, 'haliA'), cx, cz + 0.1, 0, false); koy(K.yatak(1.0, 'yesil', 'pembe'), x1 - 0.62, z + 1.2, 0); koy(K.calismaMasasi(1.2), x + 0.38, z + 1.05, D); koy(K.kitaplik(0.9, 1.8), x1 - 0.55, z1 - 0.24, KZ)
      koy(K.tablo(2, 0.5, 0.66), x + 0.065, z + 1.05, D, false)
      const k = K.kure(); k.position.set(cx, 0, cz); esya.add(k); isik(cx, cz, 2.2, 0.8)
    }
    if (o.tip === 'calisma') {
      koy(K.hali(1.8, 1.5, 'haliA'), cx, cz + 0.2, 0, false); koy(K.calismaMasasi(1.6), x1 - 0.4, cz + 0.5, B); koy(K.kitaplik(1.9, 2.2), x + 0.24, cz + 0.4, D); koy(K.berjer('hardal'), x + 0.75, z1 - 0.75, 2.5); koy(K.bitki(1.1), x1 - 0.4, z1 - 0.45)
      koy(K.tablo(0, 0.7, 0.92), x1 - 0.065, cz - 1, B, false); const k = K.sarkit(0.5); k.position.set(cx, 0, cz); esya.add(k); isik(cx, cz, 2, 0.9)
    }
    if (o.tip === 'giyinme') {
      if (d > w) koy(K.acikDolap(d - 1.0), x1 - 0.34, z + 0.1 + (d - 1.0) / 2, B); else koy(K.acikDolap(w - 0.14), cx, z + 0.34, 0)
      if (w > 3) koy(K.puf(), x1 - 0.5, z1 - 0.45); isik(cx, cz, 2.2, 0.6); const k = K.kure(); k.position.set(cx, 0, cz + 0.2); esya.add(k)
    }
    if (o.tip === 'banyo') {
      const kr = o.id === 'ebanyo' ? 'karoPembe' : 'karoYesil'
      if (o.yatay) { koy(K.dus(1.0, 1.0, kr), x1 - 0.57, z1 - 0.57, KZ); koy(K.lavabo(1.0, kr), x + w - 0.75, z + 0.31, 0); if (w > 3) koy(K.klozet(), x + 1.35, z + 0.37, 0); else koy(K.klozet(), x + 0.7, z + 0.37, 0) }
      else if (o.ters) { koy(K.dus(w - 0.14, 1.0, kr), cx, z + 0.57, 0); koy(K.lavabo(0.8, kr), x1 - 0.31, z + 2, B); koy(K.klozet(), x1 - 0.37, z + 3.1, B) }
      else { koy(K.dus(w - 0.14, 0.95, kr), cx, z + 0.55, 0); const s = d > 3.5 ? 0.25 : 0; koy(K.lavabo(0.8, kr), x1 - 0.31, z + 1.62 + s, B); koy(K.klozet(), x1 - 0.37, z + 2.45 + s * 1.6, B); if (d > 3.5) koy(K.camasir(), x + 0.4, z + 1.5, D) }
      const k = K.kure(); k.position.set(cx, 0, cz); esya.add(k); isik(cx, cz, 2.2, 0.7)
    }
  }
  kok.add(birlestir(yapi, M), birlestir(esya, M)); const tv = birlestir(tavan, M); kok.add(tv)
  kok.position.set(-t.w / 2, 0, -(t.d + b[3]) / 2)
  return { t, kok, tavan: tv, engel, kanatlar, isiklar, zemin, ofset: kok.position }
}

/* Aynı malzemeyi kullanan parçaları tek geometriye indirir: çizim çağrısı ~600 → ~40 */
function birlestir(g, M) {
  g.updateMatrixWorld(true); const m = new Map()
  g.traverse((o) => { if (!o.isMesh) return; let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrixWorld); for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); if (!m.has(o.material)) m.set(o.material, []); m.get(o.material).push(q) })
  const out = new THREE.Group()
  for (const [mat, l] of m) { const o = new THREE.Mesh(mergeGeometries(l), mat); const saydam = mat === M.cam || mat === M.tul || mat === M.ampul; o.castShadow = !saydam; o.receiveShadow = !saydam; if (mat === M.cam) o.renderOrder = 3; out.add(o); l.forEach((q) => q.dispose()) }
  return out
}
