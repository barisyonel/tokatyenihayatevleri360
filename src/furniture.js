import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from './textures.js'

const S = (o) => new THREE.MeshStandardMaterial(o)
export function malzemeler() {
  T.reseed(11)
  const mese = T.ahsap('#c79c6c', '#7d5230'), ceviz = T.ahsap('#7a4f35', '#3c2216')
  return {
    parke: S({ map: T.parke('#d3a878', '#a97a4c'), roughness: 0.52 }),
    seramik: S({ map: T.seramik('#d9d3c8', '#b4ab9d'), roughness: 0.35 }),
    balkon: S({ map: T.seramik('#b9aea0', '#8e8375', 4), roughness: 0.8 }),
    duvar: S({ color: '#f1ece4', roughness: 0.95 }), kesit: S({ color: '#5a0d26', roughness: 0.9 }),
    tavan: S({ color: '#f7f5f0', roughness: 1 }), beyaz: S({ color: '#f5f3ee', roughness: 0.5 }),
    mese: S({ map: mese, roughness: 0.55 }), ceviz: S({ map: ceviz, roughness: 0.5 }),
    siyah: S({ color: '#26211f', roughness: 0.45, metalness: 0.3 }), ekran: S({ color: '#0d0e12', roughness: 0.12, metalness: 0.4 }),
    celik: S({ color: '#c9ccce', roughness: 0.25, metalness: 0.9 }), pirinc: S({ color: '#c79a4b', roughness: 0.3, metalness: 0.9 }),
    tezgah: S({ map: T.seramik('#ece9e4', '#ece9e4', 1), roughness: 0.2 }), dolap: S({ color: '#2f5a4c', roughness: 0.6 }),
    keten: S({ map: T.kumas('#ddd2c1'), roughness: 1 }), visne: S({ map: T.kumas('#7f1c3a'), roughness: 1 }),
    pembe: S({ map: T.kumas('#dc9da9'), roughness: 1 }), hardal: S({ map: T.kumas('#dda032'), roughness: 1 }),
    yesil: S({ map: T.kumas('#3e6f5c'), roughness: 1 }), mavi: S({ map: T.kumas('#7fa9bb'), roughness: 1 }), nevresim: S({ map: T.kumas('#f1ede6'), roughness: 1 }),
    tul: S({ color: '#fbf8f2', roughness: 1, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false }),
    cam: S({ color: '#dff0f2', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }),
    ayna: S({ color: '#c9d8dc', roughness: 0.12, metalness: 0.35, emissive: '#8fa5ab', emissiveIntensity: 0.28 }), porselen: S({ color: '#fbfbf9', roughness: 0.12 }),
    karoYesil: S({ map: T.karo('#4f8a78', '#dcd9d0'), roughness: 0.22 }), karoPembe: S({ map: T.karo('#cf8f98', '#efe4df'), roughness: 0.22 }), karoBeyaz: S({ map: T.karo('#eae6dd', '#c9c2b6'), roughness: 0.22 }),
    yaprak: S({ color: '#3f7a4d', roughness: 0.75, side: THREE.DoubleSide }), saksi: S({ color: '#b65d43', roughness: 0.85 }), toprak: S({ color: '#3a291f', roughness: 1 }),
    haliA: S({ map: T.hali('#ecdcd2', '#7A1233', '#d99a35', '#1F5A48'), roughness: 1 }), haliB: S({ map: T.hali('#d3e2e2', '#1F5A48', '#c9778a', '#e0a83c'), roughness: 1 }), haliC: S({ map: T.hali('#f3e2b8', '#d98c2b', '#7A1233', '#5b9bb0'), roughness: 1 }),
    tablo0: S({ map: T.tablo(0), roughness: 0.9 }), tablo1: S({ map: T.tablo(1), roughness: 0.9 }), tablo2: S({ map: T.tablo(2), roughness: 0.9 }),
    visneKapi: S({ color: '#7A1233', roughness: 0.45 }),
    kitap: S({ map: T.kitaplar(), roughness: 0.9 }),
    ampul: S({ color: '#fff3dc', emissive: '#ffd9a0', emissiveIntensity: 0.35, roughness: 0.6 }),
  }
}

/* Parçalar +z yönüne bakar; merkez zemindedir. */
export function takim(M) {
  const box = (w, h, d, m, x = 0, y = 0, z = 0, r = 0.02) => {
    const k = Math.min(w, h, d) / 2.05
    const g = r <= 0 || k < 0.006 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(r, k))
    const o = new THREE.Mesh(g, M[m]); o.position.set(x, y + h / 2, z); return o
  }
  const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, s = 24) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), M[m]); o.position.set(x, y + h / 2, z); return o }
  const sph = (r, m, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M[m]); o.position.set(x, y, z); return o }
  const G = (w, d, ...a) => { const g = new THREE.Group(); if (a.length) g.add(...a.flat(Infinity)); g.userData.iz = [w, d]; return g }
  const ayak = (w, d, h, m = 'mese', r = 0.022) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(r, r * 0.7, h, m, a * w / 2, 0, b * d / 2, 10))
  const yastik = (x, y, z, m, ry = 0, s = 0.44) => { const o = new THREE.Mesh(new RoundedBoxGeometry(s, s, 0.15, 4, 0.07), M[m]); o.position.set(x, y, z); o.rotation.set(-0.3, ry, 0); return o }

  return {
    box, cyl, G,
    koltuk(w = 2.3, m = 'keten', y1 = 'visne', y2 = 'hardal') {
      const n = w > 1.8 ? 3 : w > 1.2 ? 2 : 1, iw = (w - 0.36) / n
      return G(w, 0.95, box(w, 0.2, 0.92, m, 0, 0.12, 0, 0.06), box(w, 0.5, 0.24, m, 0, 0.3, -0.34, 0.1),
        box(0.18, 0.36, 0.92, m, -w / 2 + 0.09, 0.26, 0, 0.08), box(0.18, 0.36, 0.92, m, w / 2 - 0.09, 0.26, 0, 0.08),
        Array.from({ length: n }, (_, i) => box(iw - 0.01, 0.17, 0.66, m, -w / 2 + 0.18 + iw * (i + 0.5), 0.3, 0.12, 0.06)),
        ayak(w - 0.2, 0.7, 0.12), yastik(-w / 2 + 0.46, 0.68, -0.1, y1, 0.25), n > 1 ? yastik(w / 2 - 0.46, 0.68, -0.1, y2, -0.25) : [])
    },
    berjer(m = 'visne') {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.5, 32, 1, true, Math.PI * 0.42, Math.PI * 1.16), M[m]); M[m].side = THREE.DoubleSide; s.position.set(0, 0.56, 0)
      const s2 = s.clone(); s2.scale.set(0.86, 1, 0.86)
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.392, 0.033, 10, 40, Math.PI * 1.16), M[m]); t.rotation.set(-Math.PI / 2, 0, 0); t.rotation.z = Math.PI * 0.92 - Math.PI; t.position.y = 0.81
      t.rotation.z = -Math.PI * 0.08; 
      return G(0.85, 0.85, cyl(0.37, 0.33, 0.2, m, 0, 0.2, 0, 32), cyl(0.34, 0.35, 0.09, 'keten', 0, 0.39, 0.03, 32), s, s2, t, ayak(0.42, 0.42, 0.2))
    },
    sehpa: () => G(0.9, 0.9, cyl(0.45, 0.45, 0.035, 'ceviz', 0, 0.36, 0, 48), cyl(0.06, 0.06, 0.36, 'ceviz'), cyl(0.26, 0.28, 0.03, 'ceviz', 0, 0, 0, 40), box(0.24, 0.03, 0.18, 'visne', -0.12, 0.395, 0.05, 0), box(0.2, 0.025, 0.15, 'beyaz', -0.11, 0.425, 0.05, 0), cyl(0.055, 0.075, 0.15, 'saksi', 0.17, 0.395, -0.08)),
    tv: (w = 2) => G(w, 0.42, box(w, 0.34, 0.4, 'mese', 0, 0.16, 0, 0.01), [-1, 0, 1].map((i) => box(w / 3 - 0.02, 0.3, 0.02, 'beyaz', i * w / 3, 0.18, 0.2, 0)), box(w * 0.72, w * 0.41, 0.04, 'ekran', 0, 0.78, -0.17, 0.01), cyl(0.07, 0.1, 0.2, 'pirinc', w / 2 - 0.2, 0.5, 0), cyl(0.05, 0.05, 0.12, 'visne', w / 2 - 0.4, 0.5, 0.05)),
    hali: (w, d, m = 'haliA') => { const g = G(0, 0, box(w, 0.016, d, m, 0, 0.002, 0, 0)); return g },
    lambader: () => G(0.4, 0.4, cyl(0.15, 0.16, 0.025, 'siyah'), cyl(0.011, 0.011, 1.42, 'siyah', 0, 0.02), cyl(0.15, 0.22, 0.27, 'ampul', 0, 1.36, 0, 32)),
    sarkit: (h = 0.55, m = 'pirinc') => { const y = 2.68; return G(0, 0, cyl(0.006, 0.006, h, 'siyah', 0, y - h), cyl(0.05, 0.24, 0.17, m, 0, y - h - 0.15, 0, 36), sphA(sph(0.065, 'ampul', 0, y - h - 0.13, 0))) },
    kure: () => G(0, 0, cyl(0.07, 0.07, 0.03, 'pirinc', 0, 2.67), cyl(0.012, 0.012, 0.12, 'pirinc', 0, 2.55), sph(0.16, 'ampul', 0, 2.42, 0)),
    bitki(h = 1.3) {
      const g = G(0.5, 0.5, cyl(0.19, 0.14, 0.34, 'saksi', 0, 0, 0, 28), cyl(0.17, 0.17, 0.01, 'toprak', 0, 0.33))
      for (let i = 0; i < 15; i++) {
        const l = new THREE.Mesh(yaprakGeo, M.yaprak), a = i * 2.4, u = (i + 3) / 18
        l.scale.setScalar(h * (0.62 + (i % 4) * 0.11)); l.position.set(0, 0.33, 0); l.rotation.set(0, a, 0); l.rotateX(0.95 - u * 0.75); g.add(l)
      }
      return g
    },
    masa(n = 4, yuvarlak) {
      const w = yuvarlak ? 1 : n > 4 ? 1.9 : 1.35, d = yuvarlak ? 1 : 0.88
      const g = G(w + (yuvarlak ? 0.7 : 0.1), d + 0.8, yuvarlak ? [cyl(0.5, 0.5, 0.035, 'mese', 0, 0.71, 0, 48), cyl(0.05, 0.05, 0.71, 'siyah'), cyl(0.26, 0.28, 0.02, 'siyah')] : [box(w, 0.04, d, 'mese', 0, 0.71, 0, 0.015), ayak(w - 0.16, d - 0.16, 0.71, 'mese', 0.03)],
        cyl(0.15, 0.08, 0.075, 'porselen', 0, 0.75), sph(0.045, 'hardal', 0.03, 0.83, 0.02), sph(0.045, 'visne', -0.05, 0.83, 0), sph(0.045, 'hardal', 0, 0.83, -0.06))
      const k = n / 2
      for (let i = 0; i < k; i++) for (const s of [-1, 1]) { const c = this.sandalye(); c.position.set(yuvarlak ? 0 : (i - (k - 1) / 2) * (w / k), 0, s * (d / 2 + 0.14)); c.rotation.y = s > 0 ? Math.PI : 0; g.add(c) }
      return g
    },
    sandalye: (m = 'yesil') => G(0.45, 0.48, box(0.43, 0.05, 0.42, m, 0, 0.43, 0, 0.02), ayak(0.36, 0.34, 0.43, 'mese', 0.017), [-0.17, 0.17].map((x) => cyl(0.014, 0.014, 0.4, 'mese', x, 0.46, -0.19, 8)), box(0.42, 0.16, 0.03, 'mese', 0, 0.68, -0.19, 0.012)),
    bar: () => G(1.5, 0.5, box(1.5, 0.9, 0.42, 'dolap', 0, 0, 0, 0.01), box(1.58, 0.04, 0.56, 'tezgah', 0, 0.9, 0.04, 0.01), cyl(0.12, 0.07, 0.07, 'porselen', 0.4, 0.94)),
    tabure: () => G(0.36, 0.36, cyl(0.17, 0.17, 0.05, 'mese', 0, 0.62), ayak(0.24, 0.24, 0.62, 'siyah', 0.012)),
    tezgahDuz(w, { buz = true, ust = true, ocak = true, evye = true } = {}) { // arkası -z
      const g = G(w, 0.64), bw = buz ? 0.72 : 0, tw = w - bw, x0 = -w / 2
      g.add(box(tw, 0.1, 0.52, 'siyah', x0 + tw / 2, 0, -0.03, 0), box(tw, 0.76, 0.58, 'dolap', x0 + tw / 2, 0.1, -0.02, 0), box(tw + 0.01, 0.04, 0.64, 'tezgah', x0 + tw / 2, 0.86, 0, 0.008))
      const n = Math.max(1, Math.round(tw / 0.6))
      for (let i = 0; i < n; i++) { const u = tw / n; g.add(box(u - 0.012, 0.73, 0.02, 'dolap', x0 + u * (i + 0.5), 0.115, 0.275, 0), box(0.14, 0.012, 0.022, 'pirinc', x0 + u * (i + 0.5), 0.78, 0.292, 0)) }
      const p = new THREE.Mesh(new THREE.PlaneGeometry(tw, ust ? 0.58 : 0.5), M.karoPembe); uvM(p.geometry, tw, 0.58); p.position.set(x0 + tw / 2, 0.9 + (ust ? 0.29 : 0.25), -0.311); g.add(p)
      if (ust) { g.add(box(tw, 0.72, 0.34, 'beyaz', x0 + tw / 2, 1.48, -0.15, 0)); for (let i = 1; i < n; i++) g.add(box(0.006, 0.7, 0.005, 'siyah', x0 + (tw / n) * i, 1.49, 0.022, 0)) }
      if (buz) g.add(box(0.7, 1.95, 0.66, 'celik', w / 2 - 0.36, 0.02, 0, 0.015), box(0.02, 0.6, 0.03, 'siyah', w / 2 - 0.64, 1.05, 0.345, 0), box(0.7, 0.008, 0.01, 'siyah', w / 2 - 0.36, 0.8, 0.33, 0))
      if (ocak) { const ox = x0 + tw * 0.7; g.add(box(0.56, 0.012, 0.48, 'ekran', ox, 0.9, 0, 0), box(0.56, 0.5, 0.02, 'ekran', ox, 0.22, 0.29, 0), cyl(0.1, 0.1, 0.13, 'visne', ox - 0.13, 0.912, -0.08), cyl(0.105, 0.105, 0.012, 'celik', ox - 0.13, 1.04, -0.08)) }
      if (evye) { const ex = x0 + Math.min(0.55, tw * 0.25); g.add(box(0.5, 0.006, 0.38, 'celik', ex, 0.9, 0.02, 0), box(0.42, 0.004, 0.3, 'siyah', ex, 0.905, 0.02, 0), cyl(0.013, 0.013, 0.26, 'pirinc', ex, 0.9, -0.2, 10), box(0.022, 0.022, 0.18, 'pirinc', ex, 1.14, -0.12, 0.008)) }
      return g
    },
    yatak(w = 1.6, m = 'visne', b = 'yesil') {
      return G(w + 0.1, 2.12, box(w + 0.12, 0.26, 2.08, 'mese', 0, 0.06, 0, 0.03), box(w, 0.22, 2, 'nevresim', 0, 0.3, 0.01, 0.08), box(w + 0.14, 1.02, 0.1, b, 0, 0.1, -1.05, 0.05),
        box(w + 0.05, 0.1, 1.38, 'nevresim', 0, 0.46, 0.33, 0.05), box(w + 0.09, 0.05, 0.62, m, 0, 0.535, 0.62, 0.022),
        (w > 1.3 ? [-1, 1] : [0]).flatMap((s) => [box(w > 1.3 ? 0.66 : 0.6, 0.15, 0.42, 'nevresim', s * w * 0.24, 0.52, -0.72, 0.07)]), yastik(w > 1.3 ? 0.12 : 0, 0.74, -0.46, 'hardal', 0.1, 0.4))
    },
    komodin: () => G(0.46, 0.4, box(0.46, 0.4, 0.38, 'mese', 0, 0.1, 0, 0.015), box(0.42, 0.16, 0.015, 'beyaz', 0, 0.3, 0.19, 0), box(0.42, 0.16, 0.015, 'beyaz', 0, 0.12, 0.19, 0), cyl(0.05, 0.07, 0.16, 'pirinc', 0, 0.5), cyl(0.09, 0.13, 0.16, 'ampul', 0, 0.66)),
    dolap(w = 1.8, h = 2.3, m = 'beyaz') {
      const n = Math.max(2, Math.round(w / 0.55)), g = G(w, 0.6, box(w, h, 0.56, m, 0, 0.02, 0, 0))
      for (let i = 0; i < n; i++) g.add(box(w / n - 0.012, h - 0.06, 0.02, m, -w / 2 + (w / n) * (i + 0.5), 0.05, 0.285, 0.004), box(0.014, 0.34, 0.02, 'pirinc', -w / 2 + (w / n) * (i + (i % 2 ? 0.12 : 0.88)), 1, 0.302, 0))
      return g
    },
    acikDolap(w = 1.6) {
      const g = G(w, 0.55, box(w, 0.04, 0.52, 'mese', 0, 0.02, 0, 0), box(w, 0.04, 0.52, 'mese', 0, 2.25, 0, 0), box(w, 2.24, 0.02, 'mese', 0, 0.02, -0.25, 0), [-1, 0, 1].map((s) => box(0.03, 2.24, 0.52, 'mese', s * (w / 2 - 0.015), 0.02, 0, 0)), box(w, 0.03, 0.5, 'mese', 0, 0.55, 0, 0), box(w - 0.06, 0.02, 0.02, 'pirinc', 0, 2.02, 0, 0))
      const C = ['visne', 'keten', 'yesil', 'mavi', 'nevresim', 'hardal', 'pembe']
      for (let i = 0; i < Math.floor(w / 0.095); i++) { const x = -w / 2 + 0.1 + i * 0.095; if (Math.abs(x) < 0.06 || x > w / 2 - 0.08) continue; g.add(box(0.05, 0.7 + (i % 3) * 0.16, 0.4, C[(i * 3) % 7], x, 1.98 - 0.7 - (i % 3) * 0.16, 0, 0.02)) }
      for (let i = 0; i < Math.floor(w / 0.4); i++) g.add(box(0.3, 0.2, 0.34, i % 2 ? 'keten' : 'pembe', -w / 2 + 0.24 + i * 0.4, 0.06, 0, 0.02))
      return g
    },
    kitaplik(w = 1.4, h = 2) {
      const n = Math.floor(h / 0.36), g = G(w, 0.34, [-1, 1].map((s) => box(0.03, h, 0.32, 'mese', s * (w / 2 - 0.015), 0, 0, 0)), box(w, h, 0.015, 'mese', 0, 0, -0.15, 0))
      for (let i = 0; i <= n; i++) { const y = i * (h / n) - (i === n ? 0.03 : 0); g.add(box(w, 0.028, 0.32, 'mese', 0, y, 0, 0)); if (i < n) { const k = i % 2 ? 0.55 : 0.82; const b = box((w - 0.1) * k, 0.26, 0.2, 'kitap', (i % 2 ? 1 : -1) * (w - 0.1) * (1 - k) / 2, y + 0.028, -0.02, 0); g.add(b); if (i % 2) g.add(cyl(0.05, 0.07, 0.17, i % 4 === 1 ? 'saksi' : 'porselen', -w / 2 + 0.2, y + 0.028, 0)) } }
      return g
    },
    calismaMasasi(w = 1.3) { const c = this.sandalye('hardal'); c.position.z = 0.46; c.rotation.y = Math.PI; return G(w, 1, box(w, 0.035, 0.6, 'mese', 0, 0.72, 0, 0.01), ayak(w - 0.12, 0.48, 0.72, 'siyah', 0.018), box(0.34, 0.012, 0.23, 'celik', 0, 0.755, 0.04, 0), box(0.34, 0.22, 0.01, 'ekran', 0, 0.765, -0.09, 0), cyl(0.07, 0.07, 0.02, 'siyah', w / 2 - 0.2, 0.755, -0.12), cyl(0.008, 0.008, 0.34, 'siyah', w / 2 - 0.2, 0.77, -0.12, 8), cyl(0.04, 0.1, 0.1, 'ampul', w / 2 - 0.2, 1.08, -0.1), box(0.22, 0.1, 0.16, 'kitap', -w / 2 + 0.2, 0.755, -0.1, 0), c) },
    lavabo(w = 0.9, m = 'karoYesil') { const p = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.3, 1.2), M[m]); uvM(p.geometry, w + 0.3, 1.2); p.position.set(0, 1.4, -0.243); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.02, 48), M.ayna); a.rotation.x = Math.PI / 2; a.position.set(0, 1.55, -0.225); return G(w, 0.5, box(w, 0.42, 0.46, 'mese', 0, 0.36, 0, 0.01), box(w + 0.02, 0.03, 0.48, 'tezgah', 0, 0.78, 0, 0.005), cyl(0.2, 0.15, 0.12, 'porselen', 0, 0.81, 0.02, 40), cyl(0.17, 0.17, 0.004, 'celik', 0, 0.928, 0.02, 40), cyl(0.012, 0.012, 0.26, 'pirinc', 0, 0.81, -0.19, 10), box(0.02, 0.02, 0.14, 'pirinc', 0, 1.06, -0.13, 0.006), p, a) },
    klozet: () => G(0.4, 0.6, box(0.38, 1.1, 0.12, 'beyaz', 0, 0, -0.24, 0.01), box(0.36, 0.32, 0.5, 'porselen', 0, 0.08, 0.04, 0.14), box(0.37, 0.04, 0.5, 'porselen', 0, 0.4, 0.04, 0.018), box(0.2, 0.13, 0.01, 'celik', 0, 0.88, -0.178, 0.004)),
    dus(w = 1, d = 0.9, m = 'karoYesil') { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.3), M[m]); uvM(p.geometry, w, 2.3); p.position.set(0, 1.15, -d / 2 + 0.006); return G(w, d, p, box(w, 0.04, d, 'porselen', 0, 0, 0, 0.01), box(w, 2, 0.012, 'cam', 0, 0.04, d / 2 - 0.01, 0), [-1, 1].map((s) => box(0.02, 2, 0.02, 'pirinc', s * (w / 2 - 0.01), 0.04, d / 2 - 0.01, 0)), cyl(0.011, 0.011, 1.1, 'pirinc', 0, 1, -d / 2 + 0.05, 10), cyl(0.12, 0.12, 0.015, 'pirinc', 0, 2.08, -d / 2 + 0.24, 32), box(0.018, 0.018, 0.22, 'pirinc', 0, 2.1, -d / 2 + 0.14, 0)) },
    camasir: () => { const k = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 12, 36), M.celik); k.position.set(0, 0.42, 0.29); const c = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), M.ekran); c.position.set(0, 0.42, 0.292); return G(0.6, 0.6, box(0.59, 0.84, 0.57, 'porselen', 0, 0.01, 0, 0.02), k, c, box(0.3, 0.16, 0.24, 'keten', 0, 0.85, 0, 0.03)) },
    tablo: (i, w = 0.62, h = 0.82, y = 1.2) => G(0, 0, box(w, h, 0.03, 'siyah', 0, y, 0.015, 0), box(w - 0.05, h - 0.05, 0.012, 'tablo' + i, 0, y + 0.025, 0.03, 0)),
    boyAynasi: () => G(0, 0, box(0.62, 1.8, 0.03, 'pirinc', 0, 0.25, 0.015, 0.01), box(0.58, 1.76, 0.012, 'ayna', 0, 0.27, 0.03, 0)),
    puf: (m = 'pembe') => G(0.5, 0.5, cyl(0.24, 0.26, 0.36, m, 0, 0, 0, 36)),
    bank: (w = 0.9) => G(w, 0.38, box(w, 0.07, 0.36, 'pembe', 0, 0.4, 0, 0.03), ayak(w - 0.12, 0.26, 0.4), box(0.12, 0.09, 0.26, 'visne', -0.1, 0.02, 0, 0.03), box(0.12, 0.09, 0.26, 'visne', 0.05, 0.02, 0, 0.03)),
    oyuncak: () => G(0.6, 0.4, box(0.6, 0.36, 0.38, 'mese', 0, 0, 0, 0.01), sph(0.12, 'visne', -0.12, 0.42, 0), box(0.14, 0.14, 0.14, 'mavi', 0.14, 0.36, 0.02, 0.02), box(0.1, 0.1, 0.1, 'hardal', 0.14, 0.5, 0.02, 0.02)),
    perde(w, h = 2.4) { // iki yanda toplanmış tül
      const g = G(0, 0, cyl(0.012, 0.012, w + 0.5, 'pirinc', 0, 0, 0, 10)); const r = g.children[0]; r.rotation.z = Math.PI / 2; r.position.set(0, h + 0.04, 0)
      const pw = Math.min(0.62, w * 0.24)
      for (const s of [-1, 1]) { const p = new THREE.PlaneGeometry(pw, h, 60, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) / pw) * Math.PI * 13) * 0.032); p.computeVertexNormals(); const o = new THREE.Mesh(p, M.tul); o.position.set(s * (w / 2 + 0.18 - pw / 2), h / 2 + 0.02, 0); g.add(o) }
      return g
    },
  }
}
const sphA = (o) => o
export function uvM(g, w, h) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h); return g }
const yaprakGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.02, 0.3, 0.13, 0.45, 0.11, 0.7); s.bezierCurveTo(0.09, 0.88, 0.02, 0.96, 0, 1); s.bezierCurveTo(-0.02, 0.96, -0.09, 0.88, -0.11, 0.7); s.bezierCurveTo(-0.13, 0.45, -0.02, 0.3, 0, 0)
  const g = new THREE.ShapeGeometry(s, 10), a = g.attributes.position
  for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setZ(i, y * y * 0.32 + Math.abs(a.getX(i)) * 0.5) }
  g.computeVertexNormals(); return g
})()
