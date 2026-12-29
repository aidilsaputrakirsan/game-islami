import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { campur, derau, fbm, halus, hash, pengacak } from './acak'
import { banyakPohon, batuan, cabang, diJalur, diLapang, hijau, hitam, lautan, tinggi, tinggiDanJalur, tumbuh } from './medan'

const batuTua = new T.Color('#5c4b43'), batuMuda = new T.Color('#a3856c'), batuKelabu = new T.Color('#85786f')
/** Batu hitam di kedua sisi Madinah. */
const batuHitam = new T.Color('#4a4344')
const pasir = new T.Color('#c9a67c'), tapak = new T.Color('#e0c49c'), padang = new T.Color('#a3a45c')

/** luas = panjang sisinya, dalam meter. Peta Bab 3 difoto dengan tanah yang lebih luas, supaya tepinya tidak kelihatan. */
export function buatTanah(ruas: number, luas = 330) {
  const halusGeo = new T.PlaneGeometry(luas, luas, ruas, ruas).rotateX(-Math.PI / 2)
  const p = halusGeo.attributes.position as T.BufferAttribute, /** Seberapa berbatu dan seberapa hijau tanahnya, untuk memilih teksturnya. */ g = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    // Titik digeser supaya pola segitiganya tidak seperti kisi, dan di luar jalur dibuat kasar.
    const x = p.getX(i) + (hash(i, 5) - 0.5) * 0.9, z = p.getZ(i) + (hash(i, 6) - 0.5) * 0.9
    const { y, d, lebar } = tinggiDanJalur(x, z), gunung = batuan(x, z)
    p.setXYZ(i, x, y + (hash(i, 8) - 0.5) * (0.35 + 1.15 * gunung) * halus(lebar + 0.4, lebar + 3, d), z)
    g.set([gunung, hijau(x, z)], i * 2)
  }
  halusGeo.setAttribute('lapis', new T.BufferAttribute(g, 2))
  // Tiap segitiga punya satu warna, supaya bidang batunya terbaca tegas.
  const geo = halusGeo.toNonIndexed()
  halusGeo.dispose()
  const q = geo.attributes.position as T.BufferAttribute, w = new Float32Array(q.count * 3), c = new T.Color()
  for (let i = 0; i < q.count; i += 3) {
    const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3
    const y0 = q.getY(i), curam = Math.max(Math.abs(y0 - q.getY(i + 1)), Math.abs(y0 - q.getY(i + 2)))
    const { d, lebar, kasar } = tinggiDanJalur(x, z), gunung = batuan(x, z, 1)
    c.copy(pasir).lerp(padang, hijau(x, z) * 0.75).lerp(batuMuda, gunung)
    c.lerp(batuKelabu, gunung * halus(-0.1, 0.6, derau(x * 0.07 + 20, z * 0.07)) * 0.8)
    c.lerp(batuTua, gunung * halus(0.7, 2.6, curam) * 0.8)
    c.lerp(batuHitam, hitam(x, z) * 0.85)
    // Pelataran tidak punya jalan yang rata. Tanahnya belang, bekas pijakan yang tidak beraturan.
    c.lerp(tapak, (1 - halus(lebar * 0.55, lebar + 0.9, d)) * campur(0.85, 0.12 + 0.6 * halus(-0.25, 0.45, fbm(x * 0.09 + 31, z * 0.09)), kasar))
    c.multiplyScalar(campur(0.86, 0.82, kasar) + hash(i, 7) * 0.22)
    for (let k = 0; k < 3; k++) c.toArray(w, (i + k) * 3)
  }
  geo.setAttribute('color', new T.BufferAttribute(w, 3))
  geo.computeVertexNormals()
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, userData: { tekstur: 'tanah' } }))
  m.receiveShadow = m.castShadow = true
  m.name = 'tanah'
  return m
}

/** Barisan gunung di kejauhan. */
export function buatCakrawala() {
  const n = 170, baris = [150, 164, 180, 198, 218, 240, 264, 290, 320, 360, 420], pos: number[] = [], idx: number[] = [], w: number[] = [], c = new T.Color()
  for (let j = 0; j < baris.length; j++) for (let i = 0; i <= n; i++) {
    const a = ((i % n) / n) * Math.PI * 2, r = baris[j] + 9 * derau((i % n) * 0.7, j * 5)
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    const y = [-5, 4, 11, 19, 27, 38, 47, 55, 58, 40, -10][j] * (0.5 + 0.95 * (0.5 + 0.5 * fbm(x * 0.017, z * 0.017))) + (j ? 11 * derau(x * 0.045, z * 0.045) + 5 * derau(x * 0.13, z * 0.13) : 0)
    // Di arah laut tidak ada gunung, jadi cakrawalanya terbuka. Gunungnya melandai ke laut, tidak terpotong tegak.
    const laut = [-48, -24, 0, 24, 48].reduce((n, d) => n + lautan(x + d, z), 0) / 5
    pos.push(x, campur(y, -22, laut), z)
    c.copy(batuMuda).lerp(batuTua, 0.35 + 0.5 * hash(i, j + 40)).toArray(w, w.length)
  }
  for (let j = 0; j < baris.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + n + 1
    idx.push(a, a + 1, b, b, a + 1, b + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(w, 3)).setIndex(idx)
  geo.computeVertexNormals()
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide, userData: { tekstur: 'batu' } }))
  m.name = 'cakrawala'
  return m
}

/** Mengubah bentuk dasar jadi batu. Titik yang berimpit digeser sama, jadi permukaannya tidak robek. */
export function pahat<G extends T.BufferGeometry>(geo: G, kuat: number, benih: number): G {
  const p = geo.attributes.position as T.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const kx = Math.round(x * 50) + benih * 131, ky = Math.round(y * 50) * 7 + Math.round(z * 50) * 977
    p.setXYZ(i, x + (hash(kx, ky) - 0.5) * kuat, y + (hash(kx, ky + 1) - 0.5) * kuat, z + (hash(kx, ky + 2) - 0.5) * kuat)
  }
  geo.computeVertexNormals()
  return geo
}
/** Batu yang bisa dipindahkan pemain dibuat polos, karena teksturnya menempel di tempat, tidak ikut bergerak. */
export const matBatu = (warna = '#957a66', polos = false) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, userData: polos ? {} : { tekstur: 'batu' } })

function sebar(geo: T.BufferGeometry, mat: T.Material, jumlah: number, benih: number, taruh: (r: () => number, m: T.Object3D, w: T.Color) => boolean) {
  const mesh = new T.InstancedMesh(geo, mat, jumlah), r = pengacak(benih), o = new T.Object3D(), w = new T.Color()
  let n = 0
  for (let coba = 0; coba < jumlah * 6 && n < jumlah; coba++) {
    if (!taruh(r, o, w)) continue
    o.updateMatrix()
    mesh.setMatrixAt(n, o.matrix)
    mesh.setColorAt(n++, w)
  }
  mesh.count = n
  mesh.castShadow = mesh.receiveShadow = true
  mesh.computeBoundingSphere()
  return mesh
}

/** kosong = tempat yang tidak boleh ditumpuki batu, selain jalur dan tempat lapang. */
export function buatBatu(banyak: number, kosong: (u: number) => boolean = () => false) {
  const grup = new T.Group()
  for (let v = 0; v < 3; v++) {
    const geo = pahat(new T.IcosahedronGeometry(1, 1), 0.42, v + 1)
    grup.add(sebar(geo, matBatu('#ffffff'), banyak, 90 + v, (r, o, w) => {
      const a = r() * Math.PI * 2, j = 8 + Math.pow(r(), 0.7) * 128, x = Math.cos(a) * j, z = Math.sin(a) * j
      const besar = 0.35 + Math.pow(r(), 3) * (batuan(x, z) > 0.1 ? 2.9 : 1.2)
      const t = tinggiDanJalur(x, z)
      if (t.d < t.lebar + besar * 1.3 + 0.3 || kosong(t.u) || diLapang(x, z, besar)) return false
      o.position.set(x, t.y + besar * 0.12, z)
      o.scale.set(besar * (0.8 + r() * 0.6), besar * (0.6 + r() * 0.5), besar * (0.8 + r() * 0.6))
      o.rotation.set(r() * 0.5, r() * 6.3, r() * 0.5)
      w.copy(batuKelabu).lerp(batuMuda, r()).lerp(batuHitam, hitam(x, z) * 0.85)
      return true
    }))
  }
  return grup
}

/** Batu kecil di kedua tepi jalur sebagai penuntun, dan kerikil di atasnya. */
export function buatTepiJalur() {
  const grup = new T.Group(), n = 330, tepi = cabang.flatMap((c) => c.titik.slice(1).flatMap((q, i) => { const p = c.titik[i], d = Math.hypot(q.x - p.x, q.z - p.z); return [0, 0.5].map((t) => ({ x: campur(p.x, q.x, t), z: campur(p.z, q.z, t), ax: (q.x - p.x) / d, az: (q.z - p.z) / d, lebar: c.lebar })) }))
  let i = 0
  grup.add(sebar(pahat(new T.DodecahedronGeometry(1, 0), 0.35, 4), matBatu('#ffffff'), n + tepi.length * 2, 61, (r, o, w) => {
    const k = i++, m = k - n
    if (m >= tepi.length * 2) return false
    const p = m < 0 ? diJalur((k + r() * 0.8) / n * 0.965) : tepi[m >> 1], sisi = (k % 2 ? 1 : -1) * (p.lebar + 0.55 + r() * 0.5), s = 0.13 + r() * r() * 0.34
    const x = p.x - p.az * sisi, z = p.z + p.ax * sisi, t = tinggiDanJalur(x, z)
    // Di pertigaan dan di pelataran tidak ada batu tepi, supaya jalannya terlihat terbuka.
    if (t.d < t.lebar + 0.2) return false
    o.position.set(x, tinggi(x, z) + s * 0.3, z)
    o.scale.set(s * (1 + r() * 0.5), s * (0.7 + r() * 0.4), s)
    o.rotation.set(0, r() * 6.3, 0)
    w.set('#b59a80').multiplyScalar(0.75 + r() * 0.35)
    return true
  }))
  grup.add(sebar(new T.TetrahedronGeometry(1, 0), matBatu('#ffffff'), 520, 62, (r, o, w) => {
    const p = diJalur(r()), sisi = (r() * 2 - 1) * p.lebar, s = 0.025 + r() * 0.06, x = p.x - p.az * sisi, z = p.z + p.ax * sisi
    o.position.set(x, tinggi(x, z) + 0.01, z)
    o.scale.setScalar(s)
    o.rotation.set(r() * 6, r() * 6, 0)
    w.set('#a58c74').multiplyScalar(0.7 + r() * 0.5)
    return true
  }))
  return grup
}

const batangDuri = () => pahat(new T.CylinderGeometry(0.1, 0.22, 3, 5, 3).translate(0, 1.5, 0), 0.16, 8)
const tajukDuri = () => pahat(new T.IcosahedronGeometry(1, 1).scale(2.3, 0.5, 2.3), 0.34, 9)
const HIJAU_GERSANG = '#7d7c4c'
/** Satu pohon berduri yang berdiri sendiri. Alasnya di titik nol. */
export function pohonBerduri() {
  const g = new T.Group(), hijau = new T.MeshStandardMaterial({ color: HIJAU_GERSANG, flatShading: true, roughness: 1 })
  g.add(new T.Mesh(batangDuri(), matBatu('#5d4634')), new T.Mesh(tajukDuri().translate(0.2, 3.05, 0), hijau), new T.Mesh(tajukDuri().scale(0.6, 0.6, 0.6).translate(1.3, 2.6, 0), hijau))
  g.children.forEach((m) => { m.castShadow = m.receiveShadow = true })
  return g
}
/** Pohon berduri, semak, dan rumput di lembah. */
export function buatTumbuhan() {
  const grup = new T.Group()
  const batang = batangDuri(), tajuk = tajukDuri()
  const letak: { x: number; y: number; z: number; s: number; a: number }[] = []
  const r = pengacak(77)
  // Di daerah Makkah pohonnya jarang dan kecil. Yang disebut haditsnya tumbuhan berduri (al-Bukhari 1834) dan rumput idzkhir (al-Bukhari 1889).
  const banyak = banyakPohon(), gersang = banyak < 20
  for (let i = 0; i < 160 && letak.length < banyak; i++) {
    const { x, z } = tumbuh(r, false), t = tinggiDanJalur(x, z)
    if (t.d > t.lebar + 3 && !diLapang(x, z, 3) && letak.every((l) => Math.hypot(l.x - x, l.z - z) > 9)) letak.push({ x, z, y: t.y, s: (0.8 + r() * 0.7) * (gersang ? 0.72 : 1), a: r() * 6 })
  }
  const pasang = (geo: T.BufferGeometry, mat: T.Material, dy: number, dx: number, k: number) => {
    let i = 0
    return sebar(geo, mat, letak.length, 5, (acak, o, w) => {
      const l = letak[i++]
      if (!l) return false
      o.position.set(l.x + Math.cos(l.a) * dx * l.s, l.y + dy * l.s, l.z + Math.sin(l.a) * dx * l.s)
      o.scale.setScalar(l.s * k)
      o.rotation.set(0, l.a, 0)
      w.setHSL(0, 0, 0.85 + acak() * 0.15)
      return true
    })
  }
  const hijau = new T.MeshStandardMaterial({ color: gersang ? HIJAU_GERSANG : '#6f7a45', flatShading: true, roughness: 1 })
  grup.add(pasang(batang, matBatu('#5d4634'), -0.1, 0, 1), pasang(tajuk, hijau, 3.05, 0.2, 1), pasang(tajuk, hijau, 2.6, 1.3, 0.6))
  const semak = pahat(new T.IcosahedronGeometry(0.5, 0), 0.3, 12)
  grup.add(sebar(semak, new T.MeshStandardMaterial({ color: gersang ? '#928563' : '#8c8a58', flatShading: true, roughness: 1 }), gersang ? 60 : 150, 33, (acak, o, w) => {
    const { x, z } = tumbuh(acak, true), t = tinggiDanJalur(x, z)
    if (t.d < t.lebar * 0.8 + 0.8 || diLapang(x, z)) return false
    o.position.set(x, t.y + 0.1, z)
    o.scale.set(0.6 + acak(), 0.5 + acak() * 0.5, 0.6 + acak())
    o.rotation.y = acak() * 6
    w.setHSL(0, 0, 0.75 + acak() * 0.25)
    return true
  }))
  if (gersang) {
    const idzkhir = sebar(rumpun(1.5), new T.MeshStandardMaterial({ color: '#b3a468', flatShading: true, roughness: 1 }), 110, 35, (acak, o, w) => {
      const { x, z } = tumbuh(acak, true), t = tinggiDanJalur(x, z)
      if (t.d < t.lebar + 0.3 || diLapang(x, z, -1)) return false
      o.position.set(x, t.y - 0.03, z)
      o.scale.setScalar(0.8 + acak() * 0.8)
      o.rotation.set(0, acak() * 6, 0)
      w.setHSL(0.13, 0.2, 0.75 + acak() * 0.25)
      return true
    })
    idzkhir.castShadow = false
    grup.add(idzkhir)
  }
  return grup
}
/** Serumpun rumput. mekar = seberapa lebar helainya merebah. */
const rumpun = (mekar = 1) => mergeGeometries(Array.from({ length: 7 }, (_, i) => {
  const a = i * 2.4, r = 0.05 * Math.sqrt(i)
  return new T.ConeGeometry(0.045, 0.42 + (i % 3) * 0.12, 3).translate(0, 0.24, 0).rotateX(Math.sin(a) * r * 3.4 * mekar).rotateZ(-Math.cos(a) * r * 3.4 * mekar).translate(Math.cos(a) * r, 0, Math.sin(a) * r)
}))

/** Rumpun rumput di padang. Di bentang yang tandus tidak ada yang tumbuh. */
export function buatRumput(banyak: number, warna = '#8f9c4a') {
  const mesh = sebar(rumpun(), new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1 }), banyak, 71, (r, o, w) => {
    const { x, z } = tumbuh(r, true), t = tinggiDanJalur(x, z)
    if (t.d < t.lebar + 0.4 || hijau(x, z) < 0.25 + r() * 0.5 || diLapang(x, z, -1.2)) return false
    o.position.set(x, t.y - 0.02, z)
    o.scale.setScalar(0.6 + r() * 0.6)
    o.rotation.y = r() * 6
    w.setHSL(0.17 + r() * 0.06, 0.35, 0.72 + r() * 0.2)
    return true
  })
  // Bayangan rumput terlalu kecil untuk terlihat, tetapi berat untuk HP.
  mesh.castShadow = false
  return mesh
}

/** Gua dari bongkah batu yang saling bersandar. Bagian dalamnya sengaja kosong. */
export function buatGua() {
  const g = diJalur(1), r = Math.hypot(g.x, g.z), grup = new T.Group()
  const kx = -g.x / r, kz = -g.z / r
  grup.position.set(g.x + kx * 7.4, g.y, g.z + kz * 7.4)
  grup.rotation.y = Math.atan2(-kx, -kz)
  const taruh = (geo: T.BufferGeometry, mat: T.Material, p: number[], rot: number[]) => {
    const m = new T.Mesh(geo, mat)
    m.position.fromArray(p)
    m.rotation.set(rot[0], rot[1], rot[2])
    m.castShadow = m.receiveShadow = true
    grup.add(m)
  }
  const a = matBatu('#9c806a'), b = matBatu('#8a6f5c'), c = matBatu('#ab8e76')
  const papan = (x: number, y: number, z: number, benih: number) => pahat(new T.BoxGeometry(x, y, z, 3, 3, 3), 0.55, benih)
  taruh(papan(2.6, 6, 6.6, 21), a, [-2.75, 2, -0.6], [0.04, 0.12, -0.3])
  taruh(papan(2.9, 5.6, 6.8, 22), b, [2.9, 1.8, -0.8], [-0.03, -0.14, 0.34])
  taruh(papan(7.6, 1.9, 7.2, 23), c, [0.25, 4.75, -1], [0.07, 0.08, 0.13])
  taruh(papan(5.4, 5, 1.6, 24), new T.MeshStandardMaterial({ color: '#2a2226', flatShading: true, roughness: 1 }), [0, 1.8, -3.4], [0, 0, 0])
  const bongkah = (s: number, benih: number) => pahat(new T.IcosahedronGeometry(s, 1), s * 0.4, benih)
  taruh(bongkah(2.9, 31), b, [-5.6, 1, -0.4], [0.3, 0.4, 0])
  taruh(bongkah(3.3, 32), a, [6, 1.1, -1.2], [0, 1.2, 0.2])
  taruh(bongkah(2.6, 33), a, [-2.6, 6.2, -2.8], [0.2, 0, 0.4])
  taruh(bongkah(3, 34), b, [2.8, 6.2, -3.4], [0.5, 0.8, 0])
  taruh(bongkah(1, 35), c, [-3.1, 0.2, 3.3], [0, 0, 0.3])
  taruh(bongkah(0.8, 36), c, [3.5, 0.15, 3.5], [0.4, 0, 0])
  return grup
}

/** Penanda pos: rehal (penyangga kitab) di atas batu datar, dengan lingkaran di tanah untuk pos yang aktif. */
export function buatPenanda(x: number, z: number, hadap: number) {
  const grup = new T.Group()
  grup.position.set(x, tinggi(x, z), z)
  // Kitab terbuka ke kiri dan kanan pembaca yang datang dari jalur.
  grup.rotation.y = hadap + Math.PI / 2
  const kayu = new T.MeshStandardMaterial({ color: '#6b4428', flatShading: true, roughness: 0.8 })
  const kertas = new T.MeshStandardMaterial({ color: '#f1e6cc', emissive: '#f1c98a', emissiveIntensity: 0.25, flatShading: true, roughness: 0.9 })
  const tambah = (geo: T.BufferGeometry, mat: T.Material, y: number, zz: number, rx: number) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(0, y, zz)
    m.rotation.x = rx
    m.castShadow = true
    m.receiveShadow = true
    grup.add(m)
  }
  tambah(pahat(new T.CylinderGeometry(0.72, 0.85, 0.7, 7, 1), 0.14, 51), matBatu('#a58a73'), 0.3, 0, 0)
  tambah(new T.BoxGeometry(0.74, 0.62, 0.05), kayu, 0.9, 0, 0.62)
  tambah(new T.BoxGeometry(0.74, 0.62, 0.05), kayu, 0.9, 0, -0.62)
  tambah(new T.BoxGeometry(0.64, 0.05, 0.36), kertas, 1.15, 0.17, 0.42 - 0.95)
  tambah(new T.BoxGeometry(0.64, 0.05, 0.36), kertas, 1.15, -0.17, 0.95 - 0.42)
  const cincin = new T.Mesh(
    new T.RingGeometry(1.25, 1.42, 40).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
  )
  cincin.position.y = 0.09
  grup.add(cincin)
  return { grup, cincin }
}
