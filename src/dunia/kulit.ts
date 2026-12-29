import * as T from 'three'

// Kulit hewan yang sudah dipahat oleh scripts/pahat-*.mjs: satu permukaan yang menyatu, dengan bayangan lekukannya.
// Yang disimpan hanya separuh badan kiri. Separuh kanannya dicerminkan di sini.

/** Satuan letaknya di berkas: 1/8000. */
export const SATUAN = 1 / 8000
/** Awal berkasnya empat angka: banyaknya titik, banyaknya sudut, lalu ukuran alas pelana. adaAlas = berkas unta, yang menyimpan alas pelananya juga. */
export function bacaPahatan(pahatan: string, adaAlas = false) {
  const isi = Uint8Array.from(atob(pahatan), (c) => c.charCodeAt(0)), [titiknya, sudut, baris, kolom] = new Uint16Array(isi.buffer, 0, 4)
  let di = 8
  const ambil = <A>(Jenis: { new (b: ArrayBuffer, di: number, n: number): A; BYTES_PER_ELEMENT: number }, n: number) => { const a = new Jenis(isi.buffer, di, n); di += n * Jenis.BYTES_PER_ELEMENT; return a }
  return { titiknya, baris, kolom, letak: ambil(Int16Array, titiknya * 3), alas: ambil(Int16Array, adaAlas ? (baris + 1) * (kolom + 1) * 3 : 0), muka: ambil(Uint16Array, sudut), arah: ambil(Int8Array, titiknya * 3), tulang: ambil(Uint8Array, titiknya * 2), rupa: ambil(Uint8Array, titiknya * 3) }
}
export type Pahatan = ReturnType<typeof bacaPahatan>

/**
 * Menyusun kulit dari separuh badan, lalu menerima bulu panjang dan bagian lain di mesh yang sama.
 * tengah = nomor tulang terakhir yang berada di garis tengah. Sesudahnya tulang kaki kanan dan kiri berselang-seling, dua tulang tiap kaki.
 * rona(g, terang, x, y, z) = warna di sebuah titik. g: 0 = warna badan, 1 = lebih gelap, 2 = paling gelap, misalnya surai unta dan kuku kambing.
 */
export function susunKulit({ titiknya, letak, muka, arah, tulang: ikut, rupa }: Pahatan, tengah: number, rona: (g: number, terang: number, x: number, y: number, z: number) => T.Color) {
  const pos: number[] = [], normal: number[] = [], warna: number[] = [], nomor: number[] = [], bobot: number[] = [], segi: number[] = []
  const tambah = (p: number[], n: number[], a: number, b: number, bagi: number, g: number | T.Color, bayang: number) => {
    pos.push(...p)
    normal.push(...n)
    const c = typeof g === 'number' ? rona(g, bayang, p[0], p[1], p[2]) : g
    warna.push(c.r, c.g, c.b)
    nomor.push(a, b, 0, 0)
    bobot.push(1 - bagi, bagi, 0, 0)
    return pos.length / 3 - 1
  }
  /** Tulang kaki kiri berpasangan dengan tulang kaki kanan yang dibuat tepat sebelumnya. */
  const pasangannya = (t: number) => (t > tengah ? t - 2 : t)
  const sisi = [1, -1].map((s) => Array.from({ length: titiknya }, (_, i) => {
    const x = letak[i * 3]
    // Titik di garis tengah dipakai bersama, supaya kedua belahannya menyambung.
    if (s < 0 && !x) return i
    const [a, b] = [ikut[i * 2], ikut[i * 2 + 1]].map(s < 0 ? pasangannya : (t) => t)
    return tambah([x * s * SATUAN, letak[i * 3 + 1] * SATUAN, letak[i * 3 + 2] * SATUAN], [(arah[i * 3] * s) / 127, arah[i * 3 + 1] / 127, arah[i * 3 + 2] / 127], a, b, rupa[i * 3] / 255, (rupa[i * 3 + 1] / 255) * 2, (rupa[i * 3 + 2] / 255) * 1.25)
  }))
  for (let i = 0; i < muka.length; i += 3) for (const [k, s] of sisi.entries()) segi.push(s[muka[i]], s[muka[i + 1 + k]], s[muka[i + 2 - k]])
  return {
    tambah, segi,
    /** Seikat bulu yang melengkung dan meruncing. luar = arah menjauh dari kulit, arus = arah juntaiannya sampai ke ujung, t = nomor tulangnya, boleh pecahan. */
    ikal(p: T.Vector3, luar: T.Vector3, arus: T.Vector3, tebal: number, t: number, g: number, angkat = 0.3, akhir = 3) {
      const i = Math.min(Math.floor(t), akhir), j = Math.min(i + 1, akhir), n = arus.length(), samping = arus.clone().cross(luar).normalize()
      const cincin = [[0, 1, 0.62], [0.5, 0.8, 0.9]].map(([f, w, bayang]) => {
        const q = p.clone().addScaledVector(arus, f).addScaledVector(luar, n * angkat * Math.sin(f * Math.PI))
        return [-1, 0, 1].map((k) => tambah(q.clone().addScaledVector(samping, k * tebal * w).addScaledVector(luar, k ? -tebal * 0.25 : tebal * w * 0.6).toArray(), luar.clone().addScaledVector(samping, k * 0.7).normalize().toArray(), i, j, t - i, g, bayang))
      })
      const ujung = tambah(p.clone().add(arus).toArray(), luar.toArray(), i, j, t - i, g - 0.5, 1), [a, b] = cincin
      for (const k of [0, 1]) segi.push(a[k], a[k + 1], b[k], a[k + 1], b[k + 1], b[k], b[k], b[k + 1], ujung)
    },
    /** bola = batas yang cukup untuk semua gerakannya, supaya tidak dihitung ulang. */
    jadi(tulang: T.Bone[], bola: T.Sphere) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      geo.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(warna, 3))
      geo.setAttribute('skinIndex', new T.Uint8BufferAttribute(nomor, 4))
      geo.setAttribute('skinWeight', new T.Float32BufferAttribute(bobot, 4))
      geo.setIndex(segi)
      const mesh = new T.SkinnedMesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, userData: { tekstur: 'bulu' } }))
      mesh.bind(new T.Skeleton(tulang))
      mesh.boundingSphere = bola
      return mesh
    },
  }
}
