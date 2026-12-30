import * as T from 'three'
import { campur, derau, halus, pengacak } from './acak'
import { Barang, kepulan, lingkaran } from './barang'
import { benda } from './benda'
import { matAus, pahat, tumpulkan } from './bentang'
import { buatKambing } from './hewan'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, diSamping, letakPos, meja } from './medan'

const LEBAR = 1.9, UJUNG = [3.1, -3.3]
const RINTANGAN = ['batu', 'ranting']
/** Kambing yang lewat setelah jalannya bersih: warna, jaraknya dari yang paling depan, geserannya ke samping, dan yang masih kecil. */
const KAWANAN: [string, number, number, boolean?][] = [['#e9dfcd', 0, 0.12], ['#7a5a44', 1.9, -0.2], ['#d6c6a8', 3.1, 0.26, true]]
const JALAN_KAMBING = 1.5

/** Menyingkirkan gangguan dari jalan setapak menuju rehal. Ini latihan, bukan adegan dari hadits. */
export function jalan({ tingkat, tegak, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', u = letakPos[1].u, p = diJalur(u), m = meja(diSamping(u, 0.6), { x: -p.ax, z: -p.az })
  const isiJalan: [string, number, number][] = kecil
    ? [['batu', -0.3, 1.7], ['ranting', 0.15, 0], ['batu', -0.25, -1.8]]
    : [['batu', 0.35, 2.2], ['ranting', -0.1, 1.1], ['batu', 0.4, 0], ['ranting', -0.15, -1.2], ['batu', 0.3, -2.4]]
  // Barang di pinggir jalan ini berguna bagi yang lewat, jadi tidak perlu disingkirkan.
  const pinggir: [string, number, number][] = kecil ? [] : [['kendi', -1.6, 1.5], ['tiang', -1.5, -1.7], ...(tingkat === 'besar' ? [['air', -1.7, 0] as [string, number, number]] : [])]
  const tumpuk = [[2.3, 0.6], [3.1, -0.2], [2.3, -0.8], [3.2, 0.9], [2.9, -1.3]].map(([x, z]) => new T.Vector3(...m.titik(x, z, 0.02)))
  const total = isiJalan.length, tengah = new T.Vector3(...m.titik(2.7, -0.1, 0.02))
  let isi = 0, sampai = 0
  const lapori = () => lapor.maju({ isi: sampai, total })
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => tengah,
    terima: (b) => {
      if (RINTANGAN.includes(b.jenis)) return tumpuk[isi++]
      lapor.bunyi('keliru')
      lapor.ucap('63-jalan-biarkan')
      return null
    },
    sampai: (b) => {
      lapor.bunyi(b.jenis === 'batu' ? 'batu' : 'taruh')
      debu.tiup(b.o.position, b.jenis === 'batu' ? 0.9 : 1.3)
      sampai++
      lapori()
      if (sampai === total) { lapor.bunyi('selesai'); cincin.visible = false; lewat = 0; lapor.selesai() }
    },
  })
  const debu = kepulan()

  // Jalan setapak: tanah yang memucat karena sering dipijak. Pinggirnya memudar ke pasir di sekitarnya, jadi tidak tampak seperti ditempel.
  const N = 26, M = 8, pos: number[] = [], w: number[] = [], muka: number[] = [], c = new T.Color(), pucat = new T.Color('#f0dcb4'), pijak = new T.Color('#dcc090')
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const t = i / N, sisi = (j / M) * 2 - 1, z = campur(UJUNG[0] + 0.5, UJUNG[1] - 0.2, t), x = sisi * (LEBAR / 2 + 0.3) + 0.14 * Math.sin(z * 1.3), kasar = derau(x * 2.3 + 4, z * 2.3)
    pos.push(...m.titik(x, z, 0.045))
    c.copy(pucat).lerp(pijak, halus(-0.3, 0.6, kasar) * 0.7).toArray(w, w.length)
    w.push(0.92 * halus(1, 0.62, Math.abs(sisi) + 0.16 * kasar) * halus(0, 0.14, t) * halus(1, 0.93, t))
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; muka.push(a, a + 1, b, a + 1, b + 1, b) }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(w, 4)).setIndex(muka)
  geo.computeVertexNormals()
  const setapak = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  setapak.receiveShadow = true
  setapak.renderOrder = -1
  const BATU = 30, r = pengacak(91), kerikil = new T.InstancedMesh(tumpulkan(pahat(new T.IcosahedronGeometry(0.16, 1), 0.07, 92)), matAus(), BATU), o = new T.Object3D()
  for (let i = 0; i < BATU; i++) {
    const s = i % 2 ? 1 : -1, z = campur(UJUNG[0], UJUNG[1], ((i >> 1) + r() * 0.9) / (BATU / 2)), besar = 0.55 + r() * r() * 1.05
    o.position.set(...m.titik(s * (LEBAR / 2 + 0.2 + r() * 0.3) + 0.14 * Math.sin(z * 1.3), z, 0.04 * besar))
    o.rotation.set(r() * 3, r() * 3, 0)
    o.scale.set(besar, besar * 0.75, besar)
    o.updateMatrix()
    kerikil.setMatrixAt(i, o.matrix)
    kerikil.setColorAt(i, c.set('#a8937d').lerp(pijak, r() * 0.5))
  }
  kerikil.castShadow = kerikil.receiveShadow = true
  const cincin = lingkaran(1.25)
  cincin.position.copy(tengah).y += 0.1
  barang.grup.add(setapak, kerikil, cincin, debu.o)
  // Tidak ada orang yang lewat, supaya tidak disangka tokoh di dalam kisah Waraqah.
  const rute = new T.CatmullRomCurve3([[-8.2, -2.5], [-4.6, -2.7], [-1.6, -2.75], [-0.1, -1.7], [0.05, 0.4], [0.1, 2.3], [1.4, 3.8], [4.6, 4.4], [9.5, 4.6]].map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal')
  const jauh = rute.getLength(), titikRute = new T.Vector3(), arahRute = new T.Vector3()
  const kawanan = KAWANAN.map(([warna, jarak, geser, anak], i) => {
    const badan = buatKambing(warna, 40 + i * 3, anak)
    if (anak) badan.grup.scale.setScalar(0.62)
    badan.sikap = 'tunggu'
    badan.grup.name = 'kambing'
    badan.grup.visible = false
    barang.grup.add(badan.grup)
    return { badan, jarak, geser }
  })
  /** Sudah berapa lama kawanannya berjalan, dalam detik. -1 = jalannya belum bersih, atau semuanya sudah lewat. */
  let lewat = -1, kini = 0
  const jalankan = (dt: number) => {
    if (lewat < 0) return
    if (!lewat) { lapor.bunyi('embik'); kawanan[0].badan.mengembik(kini) }
    lewat += dt
    kini += dt
    // Yang paling depan sudah dekat, jadi pemain tidak menunggu jalan yang kosong.
    const depan = 2.6 + lewat * JALAN_KAMBING
    for (const { badan, jarak, geser } of kawanan) {
      const s = depan - jarak
      if (!(badan.grup.visible = s > 0 && s < jauh)) continue
      rute.getPointAt(s / jauh, titikRute)
      rute.getTangentAt(s / jauh, arahRute)
      const x = titikRute.x - arahRute.z * geser, z = titikRute.z + arahRute.x * geser, a = m.letak(x, z), b = m.letak(x + arahRute.x, z + arahRute.z)
      badan.grup.position.set(...m.titik(x, z))
      badan.grup.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
      badan.laju = JALAN_KAMBING
      badan.gerak(kini)
    }
    if (depan - KAWANAN[KAWANAN.length - 1][1] > jauh) lewat = -1
  }
  for (const [i, [j, x, z]] of [...isiJalan, ...pinggir].entries()) {
    const b = benda[j as 'batu']()
    b.rotation.y = m.putar + (j === 'ranting' ? 0.5 - (i % 2) : j === 'tiang' ? 0 : i)
    if (j === 'batu') b.scale.setScalar(0.85)
    barang.tambah(b, j, new T.Vector3(...m.titik(x, z, 0.05)), 0.72)
  }
  const berikut = () => barang.semua.find((b) => b.keadaan === 'diam' && RINTANGAN.includes(b.jenis))
  const tunggu = m.letak(-3.9, 0.4), kanan = m.letak(1, 0), pusat = m.letak(0, 0)
  lapori()
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    parkir: { ...tunggu, arah: Math.atan2(kanan.x - pusat.x, kanan.z - pusat.z) },
    // Di layar lebar pandangannya lebih jauh ke depan, supaya kitab di ujung jalannya terlihat utuh.
    bingkai: () => ({ pusat: new T.Vector3(...m.titik(tegak ? 1.15 : 0.75, tegak ? -0.3 : -1, 0.3)), dari: new T.Vector3(m.dekat.x, tegak ? 0.9 : 0.82, m.dekat.z), lebar: kecil ? 6.2 : 6.8, tinggi: tegak ? 6.6 : 7.4 }),
    bantu: '62-jalan-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      cincin.scale.setScalar(1 + Math.sin(jam * 3) * 0.05)
      debu.gerak(dt)
      jalankan(dt)
    },
    // Kawanannya masih berjalan selama pesannya dibacakan. Begitu kisah Waraqah dimulai, jalannya sudah kosong.
    kisahkan(dilihat, dt) {
      if (dilihat < 0) return jalankan(dt)
      lewat = -1
      for (const { badan } of kawanan) badan.grup.visible = false
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.3), ke: tengah.clone().setY(tengah.y + 0.3) } : null },
  }
}
