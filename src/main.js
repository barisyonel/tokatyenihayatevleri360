import './style.css'
import harita from './map.json'
import { SITE, TIPLER, TIP_SIRASI, TOPLAM, BLOK_ADI, net, m2, daire } from './data.js'
import { duvarlar } from './apartment.js'
import { Yerleske } from './site3d.js'
import { Tur } from './tour.js'
import { binaKur } from './bina.js'

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)]
const NS = 'http://www.w3.org/2000/svg', el = (n, a = {}, ic) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (ic != null) e.textContent = ic; return e }
const mobil = matchMedia('(pointer:coarse)').matches || innerWidth < 760, az = matchMedia('(prefers-reduced-motion:reduce)').matches
const cl = (v, a, b) => Math.min(b, Math.max(a, v))

/* amblem yaprakları + açılış çemberi + saat */
{ const g = $('#amblem-y'); for (let i = 0; i < 10; i++) g.append(el('path', { d: 'M-9.5 -34Q0 -56 9.5 -34Q0 -29 -9.5 -34Z', transform: `rotate(${i * 36})`, fill: 'currentColor' })) }
{ const s = $('#acilis svg'); for (let i = 0; i < TOPLAM; i++) { const l = el('line', { y1: -84, y2: i % 36 ? -94 : -100, transform: `rotate(${i})`, stroke: TIPLER[TIP_SIRASI[i % 4]].renk }); l.style.animationDelay = i * 3.2 + 'ms'; s.append(l) } }
const saatC = []; { const s = $('.gunsaati svg'); for (let i = 0; i < 90; i++) { const l = el('line', { y1: -48, y2: -56, transform: `rotate(${i * 4})` }); s.append(l); saatC.push(l) } }
$$('address').forEach((a) => (a.textContent = SITE.adres + (SITE.telefon ? `, ${SITE.telefon}` : ''))); $('#yol').href = SITE.haritaLink
{ const P = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-48 -48 96 96">' + Array.from({ length: 12 }, (_, i) => `<path d="M0 14C13 22 8 38 0 42C-8 38 -13 22 0 14Z" transform="rotate(${i * 30})" fill="${['#F0B840', '#F2B9C4'][i % 2]}"/>`).join('') + '<circle r="12" fill="#F0B840"/><circle r="6" fill="#520a21"/>' + [[-48, -48], [48, -48], [-48, 48], [48, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#7fae95"/>`).join('') + '</svg>'; $('.serit').style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(P)}")` }

/* ── 3B sahneler ── */
let site, tur
const hata3b = () => { document.body.classList.remove('yukleniyor'); document.body.classList.add('yok3b') }
const ac = () => document.body.classList.remove('yukleniyor')
try { site = new Yerleske($('#yerleske'), { mobil }); site.azHareket = az; site.onHazir = () => setTimeout(ac, az ? 0 : 1250) } catch (e) { console.error(e); hata3b() }
setTimeout(ac, 9000)

const durum = { tip: '2+1', oda: null }
let ben, bakis, turda = false
function planCiz(svg, ad, mini) {
  const t = TIPLER[ad], b = t.balkon; svg.replaceChildren(); svg.setAttribute('viewBox', `-0.3 -0.3 ${t.w + 0.6} ${t.d + b[3] + 0.6}`)
  const oda = (o) => { const [x, z, w, d] = o.r, k = el(mini ? 'g' : 'a', { class: 'o', ...(mini ? {} : { href: '#daireler', 'aria-label': `${o.ad}, ${m2(o)} metrekare. İçine gir.` }) }); k.append(el('rect', { class: 'oda', x, y: z, width: w, height: d, 'data-id': o.id })); if (!mini && w >= 1.8 && d > 1.15) { const kisa = w < 3.7 ? o.ad.replace(' odası', '').replace('Ebeveyn banyosu', w < 2.2 ? 'Banyo' : 'E. banyo').replace('Açık mutfak', 'Mutfak') : o.ad; k.append(el('text', { x: x + w / 2, y: z + d / 2 + (d > 1.6 ? -0.02 : 0.14) }, kisa)); if (d > 1.6) k.append(el('text', { x: x + w / 2, y: z + d / 2 + 0.5 }, m2(o) + ' m²')) } if (!mini) k.addEventListener('click', (e) => { e.preventDefault(); turAc(o.id) }); svg.append(k) }
  t.odalar.forEach(oda); oda({ id: 'balkon', ad: 'Balkon', r: b }); svg.append(el('path', { class: 'duvar', 'stroke-width': 0.06, fill: 'none', d: `M${b[0]} ${b[1]}v${b[3]}h${b[2]}v${-b[3]}` }))
  for (const w of duvarlar(t)) { let p = w.a; const L = (a, c, s) => { if (c - a < 0.01) return; svg.append(el('line', { class: s ? 'pn' : 'duvar', 'stroke-width': s ? 0.08 : w.dis ? 0.22 : 0.12, ...(w.y === 'h' ? { x1: a, x2: c, y1: w.c, y2: w.c } : { y1: a, y2: c, x1: w.c, x2: w.c }) })) }; for (const o of w.acik) { L(p, o.m - o.g / 2); if (o.tur === 'pencere') { svg.append(el('line', { class: 'duvar', 'stroke-width': 0.2, ...(w.y === 'h' ? { x1: o.m - o.g / 2, x2: o.m + o.g / 2, y1: w.c, y2: w.c } : { y1: o.m - o.g / 2, y2: o.m + o.g / 2, x1: w.c, x2: w.c }) })); L(o.m - o.g / 2, o.m + o.g / 2, 1) } p = o.m + o.g / 2 } L(p, w.b) }
  if (mini === true) { bakis = el('path', { class: 'bakis', d: `M0 0L${-t.w * 0.1} ${-t.w * 0.2}A${t.w * 0.22} ${t.w * 0.22} 0 0 1 ${t.w * 0.1} ${-t.w * 0.2}Z` }); ben = el('circle', { class: 'ben', r: t.w * 0.024 }); svg.append(bakis, ben) }
}
const ozet = (k, t) => { const s = (f) => t.odalar.filter(f).length, b = t.balkon; k.replaceChildren(...[['Yatak odası', s((o) => ['yatak', 'cocuk', 'genc', 'calisma'].includes(o.tip))], ['Banyo', s((o) => o.tip === 'banyo')], ['Balkon', `${(b[2] * b[3]).toFixed(1).replace('.', ',')} m²`]].map(([a, d]) => { const e = document.createElement('div'); e.innerHTML = `<dt>${a}</dt><dd>${d}</dd>`; return e })) }
function tipSec(ad) {
  durum.tip = ad; const t = TIPLER[ad]; document.documentElement.style.setProperty('--tip', t.renk)
  $$('.tipler button').forEach((b) => { const s = b.textContent === ad; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1 })
  $('#t-slogan').textContent = t.slogan; $('#t-metin').textContent = t.metin; $('#t-m2').innerHTML = `${net(t)}<small> m²</small>`; $('#tur-tip').textContent = ad
  ozet($('#t-ozet'), t); planCiz($('#plan'), ad); planCiz($('#mini'), ad, true)
  const k = $('.odalar'); k.replaceChildren(...[...t.odalar.filter((o) => o.tip !== 'hol'), { id: 'balkon', ad: 'Balkon' }].map((o) => { const b = document.createElement('button'); b.textContent = o.ad; b.dataset.id = o.id; b.onclick = () => { gezdir(false); tur.git(o.id); ipucuSil() }; return b }))
  const f = $(`#form [value="${ad}"]`); if (f) f.checked = true
  tur?.sec(ad)
}
for (const ad of TIP_SIRASI) { const b = document.createElement('button'); b.role = 'tab'; b.textContent = ad; b.onclick = () => tipSec(ad); $('.tipler').append(b); const l = document.createElement('label'); l.style.setProperty('--r', TIPLER[ad].renk); l.innerHTML = `<input type="radio" name="tip" value="${ad}"><span>${ad}</span>`; $('.secenek').append(l) }
$('.tipler').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const i = (TIP_SIRASI.indexOf(durum.tip) + d + 4) % 4; tipSec(TIP_SIRASI[i]); $$('.tipler button')[i].focus() })
tipSec(durum.tip)

function turKur() {
  if (tur) return tur
  try {
    tur = new Tur($('#tur'), { mobil,
      onOda: (o) => { $('#tur-oda').textContent = o.ad; $$('#mini .oda').forEach((r) => r.classList.toggle('burada', r.dataset.id === o.id)); $$('.odalar button').forEach((b) => { const s = b.dataset.id === o.id; b.setAttribute('aria-current', s); if (s && turda) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: az ? 'auto' : 'smooth' }) }) },
      onKonum: (x, z, y) => { ben.setAttribute('cx', x); ben.setAttribute('cy', z); bakis.setAttribute('transform', `translate(${x} ${z}) rotate(${(-y * 180) / Math.PI})`) },
      turBitti: () => gezdirYaz(false) })
    tur.azHareket = az; tur.sec(durum.tip)
  } catch (e) { console.error(e); hata3b() } return tur
}
const gezdirYaz = (d) => { const b = $('#gezdir'); b.setAttribute('aria-pressed', d); $('span', b).textContent = d ? 'Durdur' : 'Beni gezdir' }
const gezdir = (d) => { gezdirYaz(d); tur.gezdir(d) }
const ipucuSil = () => $('#ipucu').classList.add('sil')
let donus, bina
function turAc(oda, nereden) {
  if (!turKur()) return false; if (turda) return true; donus = document.activeElement; turda = true; document.body.classList.add('turda'); $('.tur-ui').hidden = false; tur.gorunur = true; if (site) site.gorunur = false
  tur.boyut(); tur.kipSec('ic'); if (nereden) { tur.camdan(); isik(nereden.gece) } else if (oda) tur.git(oda); $('#tur-yer').textContent = nereden ? `${nereden.blok} Blok, ${nereden.kat}. kat` : ''; document.body.classList.toggle('camdan', !!nereden); const i = $('#ipucu'); i.textContent = mobil ? 'Bakmak için sürükleyin, yürümek için zemine dokunun.' : 'Bakmak için sürükleyin, yürümek için zemine tıklayın ya da WASD tuşlarını kullanın.'; i.classList.remove('sil'); clearTimeout(turAc.z); turAc.z = setTimeout(ipucuSil, 7000); $('#cik').focus({ preventScroll: true }); return true
}
function turKapat() { if (!turda) return; turda = false; gezdir(false); document.body.classList.remove('turda'); $('.tur-ui').hidden = true; tur.boyut(); tur.kipSec('maket'); donus?.focus?.({ preventScroll: true }); if (bina?.acik) { bina.serbest(); site.geriCik() } kaydir() }
$('#gir').onclick = () => turAc(); $('#cik').onclick = turKapat; $('#gezdir').onclick = (e) => { gezdir(e.currentTarget.getAttribute('aria-pressed') !== 'true'); ipucuSil() }
addEventListener('keydown', (e) => { if (!turda) return; if (e.key === 'Escape') turKapat(); if (e.key === 'Tab') { const f = $$('.tur-ui button'), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus() } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() } } })
const isik = (a) => { a = a ? 1 : 0; tur.aksamH = a; $$('.isik-dugme').forEach((q) => { q.setAttribute('aria-pressed', !!a); $('span', q).textContent = a ? 'Gündüze dön' : 'Işıkları yak' }) }
$$('.isik-dugme').forEach((b) => (b.onclick = () => turKur() && isik(!tur.aksamH)))
$('#tur').addEventListener('pointerdown', () => setTimeout(ipucuSil, 1500))

/* ── kaydırma ── */
const hik = $('.hikaye'), kes = $('.kesif'), kad = $('.kadran'), perde = $$('.perde'), ust = $('.ust'), md = $('.menu-dugme'), menuAcik = () => md.getAttribute('aria-expanded') === 'true', bolum = ['daireler', 'kadran', 'gorseller', 'surec', 'konum', 'sorular', 'bilgi'].map((a) => [a, document.getElementById(a)]); let sonY = 0
const gruplar = $$('.grup>button'), grup = (b) => { gruplar.forEach((q) => q.setAttribute('aria-expanded', q === b)); ust.classList.toggle('genis', !!b) }
const menu = (d) => { md.setAttribute('aria-expanded', d); ust.classList.toggle('acik', d); grup(null) }
gruplar.forEach((b) => { b.onclick = () => (innerWidth <= 900 ? null : grup(b.getAttribute('aria-expanded') === 'true' ? null : b)); if (matchMedia('(hover:hover)').matches) { b.parentElement.onpointerenter = () => innerWidth > 900 && grup(b); b.parentElement.onpointerleave = () => innerWidth > 900 && grup(null) } })
addEventListener('keydown', (e) => { if (e.key === 'Escape' && ust.classList.contains('genis')) { const b = gruplar.find((q) => q.getAttribute('aria-expanded') === 'true'); grup(null); b?.focus() } }); addEventListener('pointerdown', (e) => { if (!ust.contains(e.target)) grup(null) }); ust.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('.grup')) grup(null) })
md.onclick = () => menu(!menuAcik()); $$('.ust nav a').forEach((a) => a.addEventListener('click', () => menu(false))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuAcik()) { menu(false); md.focus() } }); addEventListener('pointerdown', (e) => { if (menuAcik() && !ust.contains(e.target)) menu(false) })
function kaydir() {
  const y = scrollY, H = innerHeight, p = cl(y / (hik.offsetHeight - H), 0, 1), kr = kes.getBoundingClientRect(), dr = kad.getBoundingClientRect(), kadranda = kr.bottom < H * 0.9 && dr.bottom > 0
  if (site) { site.ph = p; site.kip = kadranda ? 'kadran' : 'hikaye'; if (kr.top <= 0 && kr.bottom >= H) { site.k = kadranda || dr.top < H * 1.5 ? 1 : site.k } site.gorunur = !turda && (kr.top > 0 || kadranda || !!bina?.acik) }
  if (kr.top < H * 1.6) turKur(); if (tur) tur.gorunur = turda || (!bina?.acik && kr.top < H && kr.bottom > 0)
  for (const q of perde) q.classList.toggle('acik', p >= +q.dataset.a && p < +q.dataset.b)
  const dk = Math.round(400 + cl(p / 0.95, 0, 1) * 860), n = Math.floor((dk / 1440) * 90); $('#saat').textContent = `${String(Math.floor(dk / 60)).padStart(2, '0')}:${String(dk % 60).padStart(2, '0')}`; saatC.forEach((l, i) => l.classList.toggle('g', i <= n))
  const acikRenk = (p > 0.62 && kr.top > 60) || (kadranda && dr.bottom > 60 && kr.bottom < 60); document.documentElement.style.setProperty('--ust', acikRenk ? '#fff' : ''); ust.style.setProperty('--ust-z', acikRenk ? 'rgba(30,10,30,.6)' : kr.top < 60 ? 'transparent' : ''); ust.style.setProperty('--amblem', acikRenk ? '#fff' : ''); ust.style.setProperty('--amblem-ic', acikRenk ? '#2b3562' : '')
  const sonra = dr.bottom < 70, fark = y - sonY; ust.classList.toggle('dolu', sonra); ust.classList.toggle('koyu-ust', acikRenk && !sonra); ust.classList.toggle('kaydi', y > 40); if (!sonra) ust.classList.remove('gizli'); else if (fark > 4 && !menuAcik()) ust.classList.add('gizli'); else if (fark < -4) ust.classList.remove('gizli'); sonY = y
  let su = ''; for (const [a, k] of bolum) if (k.getBoundingClientRect().top < H * 0.45) su = a; if (su !== kaydir.su) { kaydir.su = su; $$('.ust nav>a,.grup>button').forEach((a) => ((a.dataset.hedef || a.hash.slice(1)) === su ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))) }
}
addEventListener('scroll', kaydir, { passive: true }); addEventListener('resize', kaydir); kaydir()
;(function sayacYaz() { if (site?.yananSayi != null) $('#sayac').textContent = site.yananSayi; requestAnimationFrame(sayacYaz) })()

/* ── kadran ── */
let sec = 0
function kadranSec(i, atla) {
  sec = ((i % TOPLAM) + TOPLAM) % TOPLAM; const d = daire(sec), t = TIPLER[d.tip]; site?.sec(sec, atla || az)
  $('#k-blok').textContent = `${d.blok} Blok`; $('#k-kat').textContent = `${d.kat}. kat`; $('#k-tip').textContent = `${d.tip}, net ${net(t)} m²`; $('#k-renk').style.setProperty('--r', t.renk); if (kadranSec.tip !== d.tip) { kadranSec.tip = d.tip; ozet($('#k-ozet'), t); planCiz($('#k-plan'), d.tip, 'kart') } $('#k-aralik').value = sec; $('#k-aralik').setAttribute('aria-valuetext', `${d.blok} Blok, ${d.kat}. kat, ${d.tip}`); $('#k-derece').textContent = `${sec + 1}°`
}
const filtreli = (i, y) => { const f = site?.filtre; let n = i; do n = (n + y + TOPLAM) % TOPLAM; while (f && daire(n).tip !== f); return n }
$('#k-aralik').oninput = (e) => { let i = +e.target.value; if (site?.filtre && daire(i).tip !== site.filtre) i = filtreli(i, 1); kadranSec(i) }
$('#k-geri').onclick = () => kadranSec(filtreli(sec, -1)); $('#k-ileri').onclick = () => kadranSec(filtreli(sec, 1))
for (const ad of [null, ...TIP_SIRASI]) { const b = document.createElement('button'); b.innerHTML = ad ? `<i style="--r:${TIPLER[ad].renk}"></i>${ad}` : 'Hepsi'; b.setAttribute('aria-pressed', !ad); b.onclick = () => { if (site) site.filtre = ad; $$('.suzgec button').forEach((q) => q.setAttribute('aria-pressed', q === b)); if (ad && daire(sec).tip !== ad) kadranSec(filtreli(sec, 1)) }; $('.suzgec').append(b) }
{ let b = null; kad.addEventListener('pointerdown', (e) => { if (e.target.closest('button,input,.kart,a')) return; b = { x: e.clientX, s: sec } }); addEventListener('pointermove', (e) => { if (!b) return; let i = b.s - Math.round((e.clientX - b.x) / (mobil ? 5 : 8)); i = ((i % TOPLAM) + TOPLAM) % TOPLAM; if (site?.filtre && daire(i).tip !== site.filtre) return; if (i !== sec) kadranSec(i) }); const u = () => (b = null); addEventListener('pointerup', u); addEventListener('pointercancel', u) }
$('#k-gez').onclick = () => { if (!bina) { tipSec(daire(sec).tip); return turAc() } blokAc(daire(sec).b, sec); setTimeout(() => bina.gir(sec), az ? 0 : 1100) }
$('#k-sor').onclick = () => daireSor(sec)
kadranSec(110, true)
$$('.surec li').forEach((l, i) => l.style.setProperty('--n', i + 1))

/* ── bina görünümü, menü ve alt bilgi bağlantıları ── */
const daireSor = (i) => { const d = daire(i); tipSec(d.tip); $('#form [name=not]').value = `${d.blok} Blok, ${d.kat}. kattaki ${d.tip} daireyi merak ediyorum.`; $('#bilgi').scrollIntoView(); $('#form [name=ad]').focus({ preventScroll: true }) }
if (site) bina = binaKur({ site, mobil, sor: daireSor, degisti: (a) => { kaydir(); if (a) setTimeout(turKur, 1600) }, iceri: (d, gece) => { tipSec(d.tip); return turAc(null, { ...d, gece }) } })
const sahneAcik = () => { const k = kes.getBoundingClientRect(), d = kad.getBoundingClientRect(); return k.top > innerHeight * 0.4 || (k.bottom < innerHeight * 0.6 && d.bottom > innerHeight * 0.6) }
const blokAc = (b, d) => { menu(false); bina?.ac(b, { y: 1, d: d ?? null, uzak: !sahneAcik() }) }
const tipAc = (ad) => { menu(false); tipSec(ad); kes.scrollIntoView() }
{ const kutu = (ad) => { const b = document.createElement('button'); b.className = 'tip-kart'; b.style.setProperty('--r', TIPLER[ad].renk); b.innerHTML = `<svg aria-hidden="true"></svg><b>${ad}</b><span>Net ${net(TIPLER[ad])} m²</span>`; planCiz($('svg', b), ad, 'kart'); b.onclick = () => tipAc(ad); return b }
  $('#m-daire').append(...TIP_SIRASI.map(kutu)); const harf = () => [...BLOK_ADI].slice(0, 10).map((h, i) => { const b = document.createElement('button'); b.textContent = h; b.setAttribute('aria-label', `${h} Blok`); b.onclick = () => blokAc(i); return b })
  const k = document.createElement('div'); k.className = 'blok-harf'; k.append(...harf()); const p = document.createElement('p'); p.textContent = 'Bir blok seçin, binaya uçun. Katlarını gezin, camından içeri girin.'; const a = document.createElement('a'); a.href = '#kadran'; a.className = 'dugme cizgi'; a.textContent = 'Daireni çemberden seç'; $('#m-blok').append(p, k, a); $('#alt-blok').append(...harf())
  $('#alt-daire').append(...TIP_SIRASI.map((ad) => { const l = document.createElement('li'), b = document.createElement('button'); b.style.setProperty('--r', TIPLER[ad].renk); b.innerHTML = `<i></i>${ad}<span>${net(TIPLER[ad])} m²</span>`; b.onclick = () => { tipSec(ad); kes.scrollIntoView({ behavior: 'instant' }); turAc() }; l.append(b); return l }))
  const u = $('#ufuk'); for (let i = 0; i <= 180; i++) u.append(el('line', { y1: -210, y2: i % 18 ? -236 : -256, transform: `rotate(${i - 90})`, stroke: TIPLER[TIP_SIRASI[i % 4]].renk })) ; $$('[data-blok]').forEach((b) => (b.onclick = () => blokAc(+b.dataset.blok))); $('#k-bina').onclick = () => blokAc(daire(sec).b, sec); $$('.acilir a').forEach((a) => a.addEventListener('click', () => menu(false))) }

/* ── görseller ── */
{ const D = $('#buyut'), B = $$('.izgara button'), im = new Image(); D.prepend(im); let n = 0; const ac = (i) => { n = (i + B.length) % B.length; const k = $('img', B[n]); im.src = `/gorsel/${B[n].dataset.g}.webp`; im.alt = k.alt; im.width = k.width; $('p', D).innerHTML = $('span', B[n]).innerHTML }
  B.forEach((b, i) => (b.onclick = () => { ac(i); D.showModal() })); $('.g-geri', D).onclick = () => ac(n - 1); $('.g-ileri', D).onclick = () => ac(n + 1); $('.g-kapat', D).onclick = () => D.close()
  D.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') ac(n - 1); if (e.key === 'ArrowRight') ac(n + 1) }); D.addEventListener('click', (e) => { if (e.target === D) D.close() }) }

/* ── konum ── */
{ const s = $('#harita'), { W, H, lines: L, pins } = harita; s.setAttribute('viewBox', `60 0 ${W - 160} ${H}`); s.setAttribute('preserveAspectRatio', 'xMidYMid slice')
  for (const [k, c] of [['park', 'h-park'], ['minor', 'h-min'], ['mid', 'h-mid'], ['river', 'h-su'], ['water', 'h-gol'], ['major', 'h-maj']]) s.append(el('path', { d: L[k], class: c }))
  const sol = { stad: 1, novada: 1 }, dy = { kopru: -12, stad: 14, otogar: 6 }
  for (const p of pins) { const g = el('g', { class: 'pin' + (p.id === 'proje' ? ' proje' : ''), 'data-id': p.id, transform: `translate(${p.x} ${p.y})` })
    if (p.id === 'proje') { g.append(el('path', { d: 'M-74 0a74 74 0 1 0 148 0a74 74 0 1 0 -148 0Z', style: 'fill:#fff;fill-opacity:.72' })); for (let i = 0; i < 120; i++) g.append(el('line', { y1: -74, y2: i % 12 ? -84 : -94, transform: `rotate(${i * 3})` })); g.append(el('text', { 'text-anchor': 'middle', y: 12 }, p.name)) }
    else g.append(el('circle', { r: 9 }), el('text', { x: sol[p.id] ? -18 : 18, y: 6 + (dy[p.id] || 0), 'text-anchor': sol[p.id] ? 'end' : 'start' }, p.name)); s.append(g)
    if (p.id !== 'proje') { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = p.name; b.setAttribute('aria-pressed', false); const sc = () => { $$('.pin').forEach((q) => q.classList.toggle('sec', q.dataset.id === p.id)); $$('#yerler button').forEach((q) => q.setAttribute('aria-pressed', q === b)) }; b.onclick = b.onmouseenter = sc; li.append(b); $('#yerler').append(li) } }
}

/* ── form: sunucu yok; mesaj hazırlanır, kullanıcı kendisi gönderir ── */
$('#form').addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target, v = Object.fromEntries(new FormData(f)), ad = v.ad.trim(), tel = v.tel.replace(/\D/g, ''), h = $('.hata', f); const ha = ad.length < 3, ht = tel.length < 10 || tel.length > 12
  f.ad.setAttribute('aria-invalid', ha); f.tel.setAttribute('aria-invalid', ht); h.hidden = !(ha || ht); h.textContent = ha && ht ? 'Adınızı ve telefon numaranızı yazın.' : ha ? 'Adınızı ve soyadınızı yazın.' : ht ? 'Telefon numarası 10 ya da 11 haneli olmalı, ör. 0532 000 00 00.' : ''
  if (ha || ht) { (ha ? f.ad : f.tel).focus(); return }
  const m = `Merhaba, ben ${ad}. Yeni Hayat Evleri'ndeki ${v.tip} daireler hakkında bilgi almak istiyorum.${v.not.trim() ? `\n${v.not.trim()}` : ''}\nTelefonum: ${v.tel.trim()}`
  const s = $('.sonuc', f), k = $('.dugmeler', s); $('pre', s).textContent = m; k.replaceChildren()
  if (SITE.whatsapp) { const a = document.createElement('a'); a.className = 'dugme visne'; a.target = '_blank'; a.rel = 'noopener'; a.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(m)}`; a.textContent = 'WhatsApp’tan gönder'; k.append(a) }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'dugme koyu'; b.textContent = 'Mesajı kopyala'; b.onclick = async () => { try { await navigator.clipboard.writeText(m); b.textContent = 'Kopyalandı' } catch { const r = document.createRange(); r.selectNodeContents($('pre', s)); getSelection().removeAllRanges(); getSelection().addRange(r); b.textContent = 'Metin seçildi, kopyalayın' } }; k.append(b); s.hidden = false; s.focus()
})
if (import.meta.env.DEV) Object.assign(window, { __site: () => site, __tur: () => tur, __ac: turAc, __bina: () => bina, __tip: tipSec })
