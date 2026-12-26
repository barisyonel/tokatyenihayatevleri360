// OpenStreetMap (Overpass "out geom") çıktısından sade harita çizimi üretir.
// Kullanım: node scripts/harita.mjs overpass.json src/map.json
import fs from 'node:fs'
const [, , src, out] = process.argv
const { elements } = JSON.parse(fs.readFileSync(src))
const B = { w: 36.536, e: 36.586, s: 40.3155, n: 40.3485 }
const W = 1200, kx = W / (B.e - B.w), ky = kx / Math.cos((40.33 * Math.PI) / 180)
const H = Math.round((B.n - B.s) * ky)
const P = (g) => [+((g.lon - B.w) * kx).toFixed(1), +((B.n - g.lat) * ky).toFixed(1)]
const inside = ([x, y]) => x > -80 && x < W + 80 && y > -80 && y < H + 80
const lines = { major: '', mid: '', minor: '', river: '', park: '', water: '' }
for (const e of elements) {
  const t = e.tags || {}
  if (e.type !== 'way' || !e.geometry) continue
  const key = t.highway ? (/trunk|primary/.test(t.highway) ? 'major' : /secondary|tertiary/.test(t.highway) ? 'mid' : 'minor')
    : t.waterway ? 'river' : t.natural === 'water' ? 'water' : t.leisure ? 'park' : null
  if (!key) continue
  let run = [], last = null
  const flush = () => { if (run.length > 1) lines[key] += 'M' + run.map((p) => p.join(' ')).join('L') + (key === 'park' || key === 'water' ? 'Z' : ''); run = [] }
  for (const g of e.geometry) {
    const p = P(g)
    if (!inside(p) && key !== 'water' && key !== 'park') { flush(); last = null; continue }
    if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 2.5) continue
    run.push(p); last = p
  }
  flush()
}
const pin = (id, name, lat, lon) => { const [x, y] = P({ lat, lon }); return { id, name, x, y } }
const pins = [
  pin('proje', 'Topçam', 40.3388, 36.5602),
  pin('okul', 'Vali Recep Yazıcıoğlu İlkokulu', 40.3442, 36.56053),
  pin('novada', 'Novada AVM', 40.33084, 36.55144),
  pin('kopru', 'Tarihi Hıdırlık Köprüsü', 40.33, 36.55563),
  pin('stad', 'Gazi Osman Paşa Stadyumu', 40.32917, 36.55543),
  pin('otogar', 'Tokat Otogarı', 40.32885, 36.55858),
  pin('hastane', 'Tokat Devlet Hastanesi', 40.327, 36.56066),
  pin('kale', 'Tokat Kalesi', 40.31763, 36.54765),
]
fs.writeFileSync(out, JSON.stringify({ W, H, lines, pins }))
console.log(W, H, Object.fromEntries(Object.entries(lines).map(([k, v]) => [k, v.length])), pins.map((p) => [p.id, p.x, p.y]))
