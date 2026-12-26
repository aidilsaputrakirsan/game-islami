import * as T from 'three'
import { pengacak } from './acak'
import { Barang, lingkaran } from './barang'
import { benda } from './benda'
import { matBatu, pahat } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, diSamping, letakPos, meja } from './medan'

const LEBAR = 1.9, UJUNG = [3.1, -3.3]
const RINTANGAN = ['batu', 'ranting']

/** Menyingkirkan gangguan dari jalan setapak menuju rehal. Ini latihan, bukan adegan dari hadits. */
export function jalan({ tingkat, tegak, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', u = letakPos[5].u, p = diJalur(u), m = meja(diSamping(u, 0.6), { x: -p.ax, z: -p.az })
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
    sampai: () => {
      lapor.bunyi('taruh')
      sampai++
      lapori()
      if (sampai === total) { lapor.bunyi('selesai'); cincin.visible = false; lapor.selesai() }
    },
  })

  // Jalan setapak mengikuti tinggi tanah, dengan batu kecil di kedua tepinya.
  const n = 14, pos: number[] = [], muka: number[] = []
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) pos.push(...m.titik(s * (LEBAR / 2 + 0.12 * Math.sin(i * 2.3 + s)), UJUNG[0] + ((UJUNG[1] - UJUNG[0]) * i) / n, 0.05))
  for (let i = 0; i < n; i++) { const a = i * 2; muka.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(muka)
  geo.computeVertexNormals()
  const setapak = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#f2e0ba', roughness: 1, flatShading: true, polygonOffset: true, polygonOffsetFactor: -2 }))
  setapak.receiveShadow = true
  const r = pengacak(91), kerikil = new T.InstancedMesh(pahat(new T.IcosahedronGeometry(0.15, 1), 0.06, 92), matBatu('#a08d7b'), 22), o = new T.Object3D()
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? 1 : -1
    o.position.set(...m.titik(s * (LEBAR / 2 + 0.16 + r() * 0.12), UJUNG[0] + ((UJUNG[1] - UJUNG[0]) * (i >> 1)) / 10 + r() * 0.3, 0.05))
    o.rotation.set(r() * 3, r() * 3, 0)
    o.scale.setScalar(0.7 + r() * 0.6)
    o.updateMatrix()
    kerikil.setMatrixAt(i, o.matrix)
  }
  kerikil.castShadow = kerikil.receiveShadow = true
  const cincin = lingkaran(1.25)
  cincin.position.copy(tengah).y += 0.1
  barang.grup.add(setapak, kerikil, cincin)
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
    bingkai: () => ({ pusat: new T.Vector3(...m.titik(tegak ? 1.15 : 0.75, -0.3, 0.3)), dari: new T.Vector3(m.dekat.x, 0.9, m.dekat.z), lebar: kecil ? 6.2 : 6.8, tinggi: 6.6 }),
    bantu: '62-jalan-bantu',
    perbarui(dt, jam) {
      const b = berikut()
      barang.perbarui(dt, jam, (x) => kecil && x === b)
      cincin.scale.setScalar(1 + Math.sin(jam * 3) * 0.05)
    },
    tekan: (s) => barang.tekan(s), geser: (s) => barang.geser(s), lepas: (k) => barang.lepas(k),
    langkah: () => { const b = berikut(); if (b) barang.coba(b) },
    isyarat: () => { const b = berikut(); return b ? { dari: b.o.position.clone().setY(b.rumah.y + 0.3), ke: tengah.clone().setY(tengah.y + 0.3) } : null },
  }
}
