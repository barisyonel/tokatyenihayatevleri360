import * as THREE from 'three'
/* Bütün dokular kodla çizilir: dışarıdan görsel dosyası yüklenmez. */
let seed = 7
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + ((seed - 1) / 2147483646) * (b - a) }
export const reseed = (s) => { seed = s }

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h); return c
}
export function tex(w, h, draw, { rx = 1, ry = 1, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas(w, h, draw))
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()

/* 2 m × 2 m parke; planklar 12.5 cm */
export const parke = (acik, koyu) => tex(1024, 1024, (g, W, H) => {
  const n = 16, pw = W / n
  for (let i = 0; i < n; i++) {
    let y = -rnd(0, H * 0.6)
    while (y < H) {
      const L = H * 0.62
      const c = mix(acik, koyu, rnd(0, 0.75))
      for (const oy of [0, H, -H]) {
        g.fillStyle = c; g.fillRect(i * pw, y + oy, pw, L)
      }
      g.save(); g.beginPath(); g.rect(i * pw, y, pw, L); g.clip()
      for (let k = 0; k < 16; k++) {
        g.strokeStyle = koyu; g.globalAlpha = rnd(0.05, 0.2); g.lineWidth = rnd(0.5, 1.8)
        const x = i * pw + rnd(0, pw), s = rnd(-6, 6)
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s, y + L * 0.3, x - s, y + L * 0.6, x + s * 0.5, y + L); g.stroke()
      }
      g.restore(); g.globalAlpha = 0.32; g.fillStyle = '#2a170d'; g.fillRect(i * pw, y, pw, 1.6); g.globalAlpha = 1
      y += L
    }
    g.globalAlpha = 0.3; g.fillStyle = '#2a170d'; g.fillRect(i * pw, 0, 1.6, H); g.globalAlpha = 1
  }
})
export const ahsap = (acik, koyu) => tex(512, 512, (g, W, H) => {
  g.fillStyle = acik; g.fillRect(0, 0, W, H)
  for (let k = 0; k < 120; k++) {
    g.strokeStyle = koyu; g.globalAlpha = rnd(0.04, 0.2); g.lineWidth = rnd(0.5, 3)
    const y = rnd(0, H), s = rnd(-14, 14)
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + s, W * 0.6, y - s, W, y); g.stroke()
  }
})
export const seramik = (zemin, derz, n = 2) => tex(512, 512, (g, W, H) => {
  g.fillStyle = zemin; g.fillRect(0, 0, W, H)
  for (let k = 0; k < 40; k++) { g.globalAlpha = rnd(0.02, 0.06); g.fillStyle = k % 2 ? '#fff' : '#5b5248'; g.beginPath(); g.ellipse(rnd(0, W), rnd(0, H), rnd(20, 120), rnd(8, 50), rnd(0, 3), 0, 7); g.fill() }
  g.globalAlpha = 1; g.fillStyle = derz
  for (let i = 0; i < n; i++) { g.fillRect((i * W) / n, 0, 3, H); g.fillRect(0, (i * H) / n, W, 3) }
})
export const karo = (renk, derz) => tex(512, 512, (g, W, H) => { // 1 m × 1 m, metro karo
  g.fillStyle = derz; g.fillRect(0, 0, W, H)
  const r = 10, c = 5, h = H / r, w = W / c
  for (let i = 0; i < r; i++) for (let j = -1; j <= c; j++) {
    g.fillStyle = mix(renk, '#ffffff', rnd(0, 0.22)); g.fillRect(j * w + (i % 2 ? w / 2 : 0) + 2, i * h + 2, w - 4, h - 4)
  }
})
export const kumas = (renk) => tex(256, 256, (g, W, H) => {
  g.fillStyle = renk; g.fillRect(0, 0, W, H)
  for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) {
    g.globalAlpha = rnd(0.0, 0.13); g.fillStyle = (x + y) % 8 ? '#000' : '#fff'; g.fillRect(x, y, 4, 2)
    g.globalAlpha = rnd(0.0, 0.1); g.fillRect(x, y + 2, 2, 2)
  }
}, { rx: 2, ry: 2 })

/* Tokat yazması: tahta kalıp baskısından esinlenen çiçek göbeği */
export function yazma(g, x, y, r, c1, c2, c3) {
  g.save(); g.translate(x, y)
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6); g.fillStyle = i % 2 ? c1 : c2
    g.beginPath(); g.moveTo(0, r * 0.34); g.bezierCurveTo(r * 0.3, r * 0.55, r * 0.16, r * 0.9, 0, r); g.bezierCurveTo(-r * 0.16, r * 0.9, -r * 0.3, r * 0.55, 0, r * 0.34); g.fill()
  }
  g.fillStyle = c1; g.beginPath(); g.arc(0, 0, r * 0.33, 0, 7); g.fill()
  g.fillStyle = c3; g.beginPath(); g.arc(0, 0, r * 0.22, 0, 7); g.fill()
  g.fillStyle = c1; g.beginPath(); g.arc(0, 0, r * 0.09, 0, 7); g.fill()
  g.restore()
}
export const hali = (zemin, a, b, c) => tex(1024, 720, (g, W, H) => {
  g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = zemin; g.fillRect(34, 34, W - 68, H - 68)
  g.fillStyle = b; for (let i = 0; i < 36; i++) { const t = i / 35; for (const y of [58, H - 58]) { g.beginPath(); g.arc(58 + t * (W - 116), y, 7, 0, 7); g.fill() } }
  for (let i = 0; i < 25; i++) { const t = i / 24; for (const x of [58, W - 58]) { g.beginPath(); g.arc(x, 58 + t * (H - 116), 7, 0, 7); g.fill() } }
  yazma(g, W / 2, H / 2, 210, a, b, c)
  for (const [x, y] of [[190, 190], [W - 190, 190], [190, H - 190], [W - 190, H - 190]]) yazma(g, x, y, 92, b, a, c)
  g.globalAlpha = 0.08; for (let y = 0; y < H; y += 3) { g.fillStyle = y % 2 ? '#000' : '#fff'; g.fillRect(0, y, W, 1.5) }
})
export const tablo = (i) => tex(384, 512, (g, W, H) => {
  const P = [['#F3E9E2', '#7A1233', '#E3A93B', '#1F5A48'], ['#7A1233', '#F2B9C4', '#F0B840', '#F3E9E2'], ['#DDEBEE', '#1F5A48', '#7A1233', '#F0B840']][i % 3]
  g.fillStyle = P[0]; g.fillRect(0, 0, W, H)
  if (i % 3 === 0) yazma(g, W / 2, H / 2, 150, P[1], P[2], P[3])
  if (i % 3 === 1) for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) yazma(g, 48 + x * 96, 64 + y * 96, 40, P[1], P[2], P[3])
  if (i % 3 === 2) { g.fillStyle = P[3]; g.beginPath(); g.arc(W * 0.62, 160, 62, 0, 7); g.fill(); g.fillStyle = P[1]; g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(120, 190, 250, 310); g.quadraticCurveTo(320, 260, W, 330); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.fillStyle = P[2]; g.beginPath(); g.moveTo(0, 420); g.quadraticCurveTo(200, 340, W, 440); g.lineTo(W, H); g.lineTo(0, H); g.fill() }
})
export const kitaplar = () => tex(512, 160, (g, W, H) => {
  g.fillStyle = '#2b1d16'; g.fillRect(0, 0, W, H)
  const C = ['#7A1233', '#E3A93B', '#1F5A48', '#EDE3DA', '#38597A', '#C98A95', '#D9D2C4', '#22383a']
  let x = 4; while (x < W - 8) { const w = rnd(9, 26), h = rnd(0.6, 0.94) * H; if (rnd() > 0.1) { g.fillStyle = C[Math.floor(rnd(0, C.length))]; g.fillRect(x, H - h, w - 1.5, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, H - h * 0.8, w - 5.5, 3) } x += w }
})

