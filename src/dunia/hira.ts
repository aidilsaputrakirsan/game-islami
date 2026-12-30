import * as T from 'three'
import type { IdLihat } from '../data/lihat'
import { derau, halus, jepit, pengacak } from './acak'
import { gabung } from './benda'
import { matAus, pahat, tumpulkan } from './bentang'
import { setempat } from './kampung'
import { bentukJabalNur, diJalur, diSamping, lapang } from './medan'
import type { Lihat } from './tengara'

/** Tengah Jabal Nur kalau dilihat dari babak lembah. Jalannya mulai dari kaki gunung ini. */
const PUNCAK = { x: -16, z: 236 }, TEGAK = 1.55

/** Jabal Nur yang baru saja didaki, dilihat dari lembah. Bentuknya diambil dari gunung di babak pertama, dengan titik yang jauh lebih jarang. */
function gunungHira() {
  const RUAS = 104, BARIS = 30, pos: number[] = [], w: number[] = [], idx: number[] = [], terang = new T.Color('#a98a70'), gelap = new T.Color('#64524a'), c = new T.Color()
  for (let j = 0; j <= BARIS; j++) for (let i = 0; i <= RUAS; i++) {
    const a = ((i % RUAS) / RUAS) * Math.PI * 2, r = 96 * (j / BARIS), x = Math.cos(a) * r, z = Math.sin(a) * r
    pos.push(PUNCAK.x + x, bentukJabalNur(x, z) * TEGAK - 2 - 14 * halus(80, 96, r), PUNCAK.z + z)
    c.copy(terang).lerp(gelap, 0.25 + 0.5 * jepit(derau(x * 0.09, z * 0.09) + 0.5, 0, 1)).toArray(w, w.length)
  }
  for (let j = 0; j < BARIS; j++) for (let i = 0; i < RUAS; i++) { const a = j * (RUAS + 1) + i, b = a + RUAS + 1; idx.push(a, a + 1, b, a + 1, b + 1, b) }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('color', new T.Float32BufferAttribute(w, 3)).setIndex(idx)
  geo.computeVertexNormals()
  const o = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, userData: { tekstur: 'gunung' } }))
  o.name = 'hira'
  return o
}

/** Batu gunung biasa di tepi jalan. Sengaja tidak diberi tanda apa pun, supaya tidak disangka batu yang ada di dalam hadits. */
function batuBiasa(l: (typeof lapang)[number]) {
  const { titik } = setempat(l), g = new T.Group(), bahan = matAus('#a08973'), r = pengacak(277)
  const taruh = (x: number, z: number, besar: number, benih: number, gepeng: number) => {
    const o = new T.Mesh(tumpulkan(pahat(new T.IcosahedronGeometry(1, besar > 0.6 ? 3 : 2).scale(1.12, gepeng, 0.95), besar > 0.6 ? 0.16 : 0.24, benih), 0.8), bahan)
    o.position.copy(titik(x, z, besar * gepeng * 0.62))
    o.scale.setScalar(besar)
    o.rotation.y = r() * 6
    g.add(o)
  }
  taruh(0, 0, 0.95, 31, 0.86)
  for (const [x, z, s] of [[1.35, 0.35, 0.3], [-1.2, 0.55, 0.36], [0.75, 0.95, 0.17], [-0.6, 1.05, 0.13], [-1.6, -0.3, 0.2]]) taruh(x, z, s, Math.round(x * 40 + 90), 0.75)
  const depan = titik(0, 4).sub(titik(0, 0)).setY(0).normalize(), lihat: Lihat = {
    tempat: l, jangkau: 9.2,
    bingkai: { pusat: titik(0, 0.1, 0.65), dari: new T.Vector3(depan.x + depan.z * 0.4, 0.3, depan.z - depan.x * 0.4), lebar: 3.7, tinggi: 3 },
  }
  return { grup: gabung(g), lihat }
}

/** Yang bisa dilihat dari dekat di Bab 3: sebuah batu di kaki gunung, dan Gunung Hira dari lembah. tuntas = banyaknya bacaan yang sudah tuntas di babak ini. */
export function buatPandanganHira(babak: number, tuntas: () => number) {
  const grup = new T.Group(), lihat: Partial<Record<IdLihat, Lihat>> = {}
  if (babak === 0) {
    const { grup: g, lihat: l } = batuBiasa(lapang.find((x) => x.nama === 'batu')!)
    grup.add(g)
    // Baru ditawarkan setelah kisah mimpi yang benar, supaya urutan ceritanya tetap runtut.
    lihat.batu = { ...l, ada: () => tuntas() > 0 }
  } else {
    grup.add(gunungHira())
    const { x, z } = diJalur(0.2), ke = new T.Vector3(PUNCAK.x - x, 0, PUNCAK.z - z).normalize(), sisi = diSamping(0.2, 1)
    // Kameranya rendah di sisi lain unta, jadi untanya di depan dan gunungnya menjulang di belakangnya.
    const samping = new T.Vector3(sisi.x - x, 0, sisi.z - z).normalize()
    lihat.hira = { tempat: { x, z }, jangkau: 8.5, unta: true, bingkai: (u, tegak) => ({ pusat: new T.Vector3(u.x + samping.x * (tegak ? 0 : 1.2), u.y + (tegak ? 4.3 : 3.1), u.z + samping.z * (tegak ? 0 : 1.2)), dari: ke.clone().negate().setY(0.01), lebar: tegak ? 6.6 : 8, tinggi: 7.6 }) }
  }
  return { grup, lihat }
}
