import * as T from 'three'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'
import { campur, derau, halus, jepit } from './acak'
import { Barang, type Butir } from './barang'
import { benda } from './benda'
import { matAus, matKayu, tumpulkan } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, diSamping, letakPos, meja } from './medan'

const NODA: [number, number, number][] = [[-0.2, 0.24, 0.19], [0.2, -0.06, 0.21], [-0.1, -0.42, 0.2]]
const TALI = 2.15, ATAS = 0.36, JANGKAU = 0.38, CELUP = 1.9
/** Ukuran baskomnya terhadap mangkuk biasa, dan tinggi airnya di dalam mangkuk itu. */
const BASKOM = 1.6, AIR = 0.25

/** Noda yang pinggirnya memudar ke kainnya. Bentuknya beberapa bulatan yang menyatu. */
let bercak: T.CanvasTexture | undefined
function gambarBercak() {
  if (bercak) return bercak
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = k.height = 96
  for (const [x, y, r] of [[48, 48, 40], [31, 40, 27], [63, 37, 26], [58, 64, 27], [36, 62, 23]]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(96, 66, 38, 0.72)')
    g.addColorStop(0.55, 'rgba(104, 72, 42, 0.5)')
    g.addColorStop(1, 'rgba(112, 80, 48, 0)')
    c.fillStyle = g
    c.fillRect(0, 0, 96, 96)
  }
  bercak = new T.CanvasTexture(k)
  bercak.colorSpace = T.SRGBColorSpace
  return bercak
}

/** Baju sederhana. Ini pakaian pemain, bukan pakaian siapa pun di dalam kisah. Kainnya berkerut waktu terbentang, dan berkibar waktu dijemur. */
function pakaian(warna: string, tepi: string) {
  const s = new T.Shape()
  s.moveTo(-0.13, 0.62)
  for (const [x, y] of [[-0.36, 0.6], [-0.88, 0.3], [-0.76, 0.04], [-0.4, 0.2], [-0.5, -0.72], [0.5, -0.72], [0.4, 0.2], [0.76, 0.04], [0.88, 0.3], [0.36, 0.6], [0.13, 0.62]]) s.lineTo(x, y)
  s.quadraticCurveTo(0, 0.46, -0.13, 0.62)
  const bahan = [warna, tepi].map((w) => new T.MeshStandardMaterial({ color: w, roughness: 1, side: T.DoubleSide })), kering = bahan.map((b) => b.color.clone())
  const pita = (l: number, x: number, y: number, r = 0) => new T.PlaneGeometry(l, 0.075, Math.round(l * 12), 1).rotateZ(r).translate(x, y, 0.007)
  const lembar = [[new TessellateModifier(0.16, 6).modify(new T.ShapeGeometry(s, 5)), 0], [pita(0.99, 0, -0.64), 1], [pita(0.27, -0.78, 0.18, 1.14), 1], [pita(0.27, 0.78, 0.18, -1.14), 1]] as const
  const g = new T.Group(), isi = lembar.map(([geo, b]) => {
    const o = new T.Mesh(geo, bahan[b])
    o.castShadow = o.receiveShadow = true
    g.add(o)
    return { letak: geo.attributes.position as T.BufferAttribute, arah: geo.attributes.normal as T.BufferAttribute, asal: (geo.attributes.position.array as Float32Array).slice() }
  })
  return {
    g,
    /** jemur = 0 terbentang di batu, 1 tergantung di tali. kerut = kusut karena diremas. basah = 0 sampai 1. */
    gerak(jam: number, jemur: number, kerut: number, basah: number) {
      const tinggi = (x: number, y: number) => {
        const bawah = (0.62 - y) / 1.34
        return 0.016 + 0.009 * Math.sin(x * 8 + y * 3) + 0.007 * Math.sin(y * 10 - x * 4) + kerut * (0.05 * Math.sin(x * 6 + y * 3) + 0.04 * Math.sin(y * 7 - x * 2))
          + jemur * bawah * (0.05 * Math.sin(x * 9 + 0.5) + 0.075 * Math.sin(jam * 1.8 + y * 2.4 + x * 1.4) + 0.03 * Math.sin(jam * 3.1 + x * 5))
      }
      for (const { letak, arah, asal } of isi) {
        for (let i = 0; i < letak.count; i++) {
          const x = asal[i * 3], y = asal[i * 3 + 1], z = tinggi(x, y), dx = (tinggi(x + 0.02, y) - z) / 0.02, dy = (tinggi(x, y + 0.02) - z) / 0.02, n = Math.hypot(dx, dy, 1)
          letak.setZ(i, asal[i * 3 + 2] + z)
          arah.setXYZ(i, -dx / n, -dy / n, 1 / n)
        }
        letak.needsUpdate = arah.needsUpdate = true
      }
      // Kain yang basah lebih gelap dan sedikit mengilap.
      bahan.forEach((b, i) => { b.color.copy(kering[i]).multiplyScalar(1 - 0.34 * basah); b.roughness = 1 - 0.5 * basah })
    },
  }
}

/** Batu cuci: lempeng yang atasnya rata dan pinggirnya membulat karena lama terkena air. */
function lempeng() {
  const g = new T.IcosahedronGeometry(1, 7), p = g.attributes.position as T.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = (Math.abs(x) ** 3.4 + Math.abs(y) ** 3.4 + Math.abs(z) ** 3.4) ** (1 / 3.4), a = Math.atan2(z, x)
    const tepi = 1 + 0.045 * Math.sin(a * 3 + 0.6) + 0.03 * Math.sin(a * 5 + 2.1), kasar = derau((x / n) * 3 + 7, (z / n) * 3 + y)
    // Hanya pinggirnya yang bergerigi. Atasnya tetap rata, supaya bajunya tidak tertembus.
    const gerigi = tepi + 0.07 * derau(Math.cos(a) * 3 + 3, Math.sin(a) * 3 + y * 3) * halus(0.7, 1, Math.hypot(x, z) / n)
    p.setXYZ(i, (x / n) * 1.22 * gerigi, (y / n) * 0.28 + 0.012 * kasar, (z / n) * 0.93 * gerigi)
  }
  g.computeVertexNormals()
  return tumpulkan(g, 0.72)
}

type Baju = { b: Butir; kain: ReturnType<typeof pakaian>; noda: { o: T.Mesh; bahan: T.MeshStandardMaterial; pos: T.Vector3; bersih: number }[]; sabun: T.InstancedMesh; tegak: number; kerut: number; basah: number; dibilas: boolean }

/** Pemain menggosok noda di pakaiannya sampai bersih, membilas sabunnya di baskom, lalu menjemurnya. */
export function cuci({ tingkat, tegak, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', u = letakPos[2].u, p = diJalur(u), m = meja(diSamping(u, 0.6), { x: -p.az, z: p.ax })
  const banyak = kecil ? 1 : 2, gantungan = (kecil ? [0] : [-0.98, 0.98]).map((x) => { const [a, , c] = m.titik(x, -1.5); return new T.Vector3(a, m.titik(0, -1.5)[1] + TALI - 0.68, c) })
  const alas = new T.Vector3(...m.titik(0, 0.75, ATAS)), letakBaskom = m.titik(2.06, 0.95, 0.02), permukaan = new T.Vector3(...letakBaskom).add(new T.Vector3(0, AIR * BASKOM, 0))
  let ke = 0, bunyi = 0, usai = false, gosok: T.Vector3 | null = null, celup = -1
  const lapori = () => {
    const x = baju[Math.min(ke, banyak - 1)], dicuci = baju.filter((b) => b.dibilas).length
    lapor.maju(kecil ? { isi: x.noda.filter((n) => n.bersih >= 1).length + dicuci + ke, total: NODA.length + 2 } : { isi: dicuci + ke, total: banyak * 2, rincian: [{ nama: 'Cuci', isi: dicuci, butuh: banyak }, { nama: 'Jemur', isi: ke, butuh: banyak }] })
  }
  const tujuan = () => (baju[ke]?.dibilas ? gantungan[ke] : permukaan)
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: tujuan,
    terima: tujuan,
    sampai: () => {
      // Sampai di baskom, bajunya dicelup dulu. Setelah itu kembali ke batu, dan baru bisa dijemur.
      if (!baju[ke].dibilas) { celup = 0; bunyi = 0; return }
      lapor.bunyi('taruh')
      ke++
      lapori()
      if (ke < banyak) { baju[ke].b.o.visible = true; return }
      if (!usai) { usai = true; lapor.bunyi('selesai'); lapor.selesai() }
    },
  })
  const alat = new T.Object3D(), putih = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 })
  const baju: Baju[] = Array.from({ length: banyak }, (_, i) => {
    const o = new T.Group(), kain = pakaian(['#5f8f8a', '#b9704a'][i], ['#f0e2c0', '#f0d9a4'][i]), miring = kain.g
    miring.rotation.x = -Math.PI / 2
    kain.gerak(0, 0, 0, 0)
    o.rotation.y = m.putar
    o.visible = i === 0
    const b = barang.tambah(o.add(miring), 'baju', alas, 0.95)
    o.updateMatrixWorld(true)
    const noda = NODA.map(([x, y, r], j) => {
      const bahan = new T.MeshStandardMaterial({ map: gambarBercak(), roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 }), n = new T.Mesh(new T.PlaneGeometry(r * 2.3, r * 2), bahan)
      n.position.set(i ? -x : x, y, 0.036)
      n.rotation.z = j * 2.1 + i
      n.receiveShadow = true
      miring.add(n)
      return { o: n, bahan, pos: miring.localToWorld(n.position.clone()), bersih: 0 }
    })
    // Busa yang tertinggal di tempat yang sudah digosok. Hilangnya nanti waktu dibilas.
    const sabun = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), putih, NODA.length * 5)
    sabun.frustumCulled = false
    miring.add(sabun)
    return { b, kain, noda, sabun, tegak: 0, kerut: 0, basah: 0, dibilas: false }
  })
  const berbusaDi = (x: Baju, kadar: number) => {
    x.noda.forEach((n, j) => {
      for (let i = 0; i < 5; i++) {
        const a = i * 2.5 + j, r = 0.05 + 0.028 * i, s = Math.max(0.0001, (0.034 + ((i * 3 + j) % 4) * 0.009) * jepit(n.bersih * 1.3 - i * 0.07, 0, 1) * kadar)
        alat.position.set(n.o.position.x + Math.cos(a) * r, n.o.position.y + Math.sin(a) * r, 0.034)
        alat.rotation.set(0, 0, 0)
        alat.scale.set(s, s, s * 0.7)
        alat.updateMatrix()
        x.sabun.setMatrixAt(j * 5 + i, alat.matrix)
      }
    })
    x.sabun.instanceMatrix.needsUpdate = true
  }
  baju.forEach((x) => berbusaDi(x, 1))

  // Batu cuci, baskom, dan tali jemuran.
  const taruh = <O extends T.Object3D>(o: O, x: number, z: number, naik = 0) => { o.position.set(...m.titik(x, z, naik)); o.rotation.y += m.putar; barang.grup.add(o); return o }
  const mesh = (g: T.BufferGeometry, bahan: T.Material) => { const o = new T.Mesh(g, bahan); o.castShadow = o.receiveShadow = true; return o }
  taruh(mesh(lempeng(), matAus('#a8937c')), 0, 0.75, ATAS - 0.3)
  const baskom = taruh(benda.mangkuk(), 2.06, 0.95, 0.02)
  baskom.scale.setScalar(BASKOM)
  const air = new T.Mesh(new T.CircleGeometry(0.445, 30).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#7fc0d2', roughness: 0.12, transparent: true, opacity: 0.88 }))
  air.position.y = AIR
  air.receiveShadow = true
  baskom.add(air)
  // Riak kecil yang melebar dari tengah. Waktu bajunya dicelup, riaknya lebih cepat dan lebih jelas.
  const riak = [0, 1, 2].map((i) => {
    const o = new T.Mesh(new T.RingGeometry(0.93, 1, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#eaf8fb', transparent: true, opacity: 0, depthWrite: false }))
    o.position.y = AIR + 0.004
    baskom.add(o)
    return { o, t: i / 3 }
  })
  const tanda = new T.Mesh(new T.RingGeometry(1.02, 1.14, 44).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.9, depthWrite: false }))
  tanda.renderOrder = 2
  taruh(tanda, 2.06, 0.95, 0.09)
  const dasar = m.titik(0, -1.5)[1], kayu = matKayu('#7a5436')
  for (const x of [-2.1, 2.1]) taruh(mesh(new T.CylinderGeometry(0.05, 0.08, TALI + 0.42, 8), kayu), x, -1.5).position.y = dasar + TALI / 2 - 0.05
  // Talinya sedikit kendur di tengah.
  const kendur = new T.QuadraticBezierCurve3(new T.Vector3(-2.1, 0.06, 0), new T.Vector3(0, -0.13, 0), new T.Vector3(2.1, 0.06, 0))
  taruh(mesh(new T.TubeGeometry(kendur, 16, 0.016, 5), new T.MeshStandardMaterial({ color: '#e3d3b0', roughness: 1 })), 0, -1.5).position.y = dasar + TALI
  // Dipakai kamera kisah, supaya talinya tidak melintang di depan kitab.
  barang.grup.userData.tali = Array.from({ length: 15 }, (_, i) => { const [x, , z] = m.titik(i * 0.3 - 2.1, -1.5); return { x, z } })

  // Busa kecil di tempat yang digosok, dan cipratan waktu bajunya dicelup.
  const BUIH = 24, busa = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), putih, BUIH), butir = Array.from({ length: BUIH }, () => ({ p: new T.Vector3(), v: new T.Vector3(), t: 1 }))
  busa.frustumCulled = false
  let giliran = 0
  barang.grup.add(busa)
  const berbusa = (q: T.Vector3) => { for (let i = 0; i < 2; i++) { const b = butir[giliran++ % BUIH]; b.t = 0; b.v.set(0, 0.12, 0); b.p.set(q.x + (Math.random() - 0.5) * 0.34, alas.y + 0.03, q.z + (Math.random() - 0.5) * 0.34) } }
  const menciprat = () => { for (let i = 0; i < 6; i++) { const b = butir[giliran++ % BUIH], a = i * 1.05 + giliran; b.t = 0; b.v.set(Math.cos(a) * 0.5, 0.55, Math.sin(a) * 0.5); b.p.copy(permukaan).add(new T.Vector3(Math.cos(a) * 0.5, 0.02, Math.sin(a) * 0.5)) } }

  const bidang = new T.Plane(new T.Vector3(0, 1, 0), -alas.y), v = new T.Vector3()
  const kini = () => (ke < banyak ? baju[ke] : undefined)
  const kotor = () => kini()?.noda.find((n) => n.bersih < 1)
  const bersihkan = (n: Baju['noda'][number], kuat: number) => {
    if (n.bersih >= 1) return
    n.bersih = jepit(n.bersih + kuat, 0, 1)
    n.bahan.opacity = 1 - n.bersih
    n.o.visible = n.bersih < 1
    berbusaDi(kini()!, 1)
    if (bunyi <= 0) { lapor.bunyi('gosok'); bunyi = 0.16 }
    berbusa(n.pos)
    if (n.bersih < 1) return
    lapori()
    if (!kotor()) lapor.bunyi('taruh')
  }
  /** Titik di permukaan pakaian yang ditunjuk jari. */
  const tunjuk = (s: T.Ray) => s.intersectPlane(bidang, v)
  const datar = (a: T.Vector3, b: T.Vector3) => Math.hypot(a.x - b.x, a.z - b.z)
  lapori()
  const kanan = m.letak(1, 0), pusat = m.letak(0, 0), arah = new T.Vector3(kanan.x - pusat.x, 0, kanan.z - pusat.z)
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    parkir: { ...m.letak(4.3, -0.9), arah: Math.atan2(-arah.x, -arah.z) },
    bingkai: () => (kotor() || !kini()?.dibilas && kini()
      ? { pusat: new T.Vector3(...m.titik(tegak ? 0.86 : 0.95, 0.55, 0.5)), dari: new T.Vector3(m.dekat.x, 1.05, m.dekat.z), lebar: 5, tinggi: 3.7 }
      : { pusat: new T.Vector3(...m.titik(0.1, 0.1, 0.75)), dari: new T.Vector3(m.dekat.x, 0.5, m.dekat.z), lebar: 5.2, tinggi: 5.9 }),
    // Langkah membilas cukup ditunjukkan tangannya, karena masih bagian dari ajakan mencuci.
    get bantu() { return kotor() ? '72-cuci-bantu' as const : kini()?.dibilas ? '73-cuci-jemur' as const : null },
    get segera() { return !kotor() && !kini()?.dibilas },
    perbarui(dt, jam) {
      bunyi -= dt
      const x = kini(), bilas = !!x && !kotor() && !x.dibilas
      barang.perbarui(dt, jam, (b) => kecil && b === x?.b && !kotor())
      if (celup >= 0 && x) {
        celup += dt
        if (bunyi <= 0) { lapor.bunyi('teguk'); menciprat(); bunyi = 0.42 }
        // Dicelup tiga kali sambil sabunnya habis.
        x.b.o.position.y = permukaan.y + 0.13 + 0.15 * Math.cos((celup / CELUP) * Math.PI * 6)
        berbusaDi(x, 1 - jepit(celup / (CELUP * 0.75), 0, 1))
        if (celup >= CELUP) {
          celup = -1
          x.dibilas = true
          x.sabun.visible = false
          Object.assign(x.b, { keadaan: 'pulang', t: 0 })
          x.b.dari.copy(x.b.o.position)
          lapori()
          lapor.ucap('73-cuci-jemur')
        }
      }
      for (const j of baju) {
        const { keadaan, t } = j.b, k = 1 - Math.exp(-dt * 12), diair = j === x && celup >= 0, menuju = bilas && j === x && (keadaan === 'terbang' || diair)
        j.tegak = campur(j.tegak, keadaan === 'jadi' && !diair ? 1 : menuju ? 0 : keadaan === 'terbang' ? t : keadaan === 'bawa' ? 0.4 : 0, k)
        j.kerut = campur(j.kerut, menuju ? 1 : 0, 1 - Math.exp(-dt * 7))
        // Setelah digantung, bajunya pelan-pelan mengering.
        j.basah = campur(j.basah, diair ? 1 : keadaan === 'jadi' ? 0 : j.basah, 1 - Math.exp(-dt * (diair ? 4 : 0.28)))
        j.kain.g.rotation.x = (-Math.PI / 2) * (1 - j.tegak)
        // Diremas supaya masuk ke baskom.
        const kecilkan = campur(1, 0.46, j.kerut)
        j.kain.g.scale.set(kecilkan, kecilkan, 1)
        j.kain.gerak(jam, j.tegak, j.kerut, j.basah)
      }
      tanda.visible = bilas && celup < 0
      tanda.scale.setScalar(1 + Math.sin(jam * 3) * 0.04)
      for (const r of riak) {
        r.t = (r.t + dt * (celup >= 0 ? 1.1 : 0.22)) % 1
        r.o.scale.setScalar(campur(0.06, 0.43, r.t))
        ;(r.o.material as T.MeshBasicMaterial).opacity = (celup >= 0 ? 0.75 : 0.3) * Math.sin(r.t * Math.PI)
      }
      butir.forEach((b, i) => {
        b.t = Math.min(1, b.t + dt * 1.3)
        alat.position.copy(b.p).addScaledVector(b.v, b.t)
        if (b.v.x) alat.position.y -= b.t * b.t * 0.7
        alat.rotation.set(0, 0, 0)
        alat.scale.setScalar(b.t < 1 ? 0.07 * Math.sin(b.t * Math.PI) + 0.0001 : 0.0001)
        alat.updateMatrix()
        busa.setMatrixAt(i, alat.matrix)
      })
      busa.instanceMatrix.needsUpdate = true
    },
    tekan(s) {
      if (!kotor()) return barang.tekan(s)
      gosok = tunjuk(s)?.clone() ?? null
    },
    geser(s) {
      if (!gosok) return barang.geser(s)
      const q = tunjuk(s)
      if (!q) return
      const jauh = datar(q, gosok)
      gosok.copy(q)
      for (const n of kini()?.noda ?? []) if (datar(q, n.pos) < JANGKAU) bersihkan(n, jauh * 1.7)
    },
    lepas(ketuk) {
      if (!gosok) return barang.lepas(ketuk)
      const q = gosok
      gosok = null
      if (!ketuk) return
      const n = kini()?.noda.filter((x) => x.bersih < 1).sort((a, b) => datar(a.pos, q) - datar(b.pos, q))[0]
      if (n && datar(n.pos, q) < 0.65) bersihkan(n, 0.5)
    },
    langkah() { const n = kotor(), x = kini(); if (n) bersihkan(n, 0.5); else if (x) barang.coba(x.b) },
    isyarat() {
      const n = kotor(), x = kini()
      if (n) return { dari: n.pos.clone().addScaledVector(arah, -0.27), ke: n.pos.clone().addScaledVector(arah, 0.27) }
      return x?.b.keadaan === 'diam' ? { dari: x.b.o.position.clone().setY(x.b.rumah.y + 0.1), ke: tujuan().clone() } : null
    },
  }
}
