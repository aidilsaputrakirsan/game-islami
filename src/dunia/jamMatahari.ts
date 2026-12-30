import * as T from 'three'
import { hash } from './acak'
import { matAus, matKayu, pahat, tumpulkan } from './bentang'
import type { setempat } from './kampung'

type Tempat = ReturnType<typeof setempat>
/** Tinggi meja batunya, jari-jarinya, tinggi tongkatnya, dan jari-jari garis yang dilalui matahari. */
export const JAM = { naik: 0.92, jari: 1.55, tongkat: 1, busur: 2.15 }

/**
 * Meja batu bundar dengan tongkat di tengahnya, untuk belajar melihat waktu dari bayangan. Bukan benda dari hadits.
 * Lengkung kecil di sebelah kiri menandai bayangan yang sudah sepanjang tongkatnya.
 */
export function tempatWaktu(tempat: Tempat, diam: T.Group) {
  const alas = Math.max(...Array.from({ length: 12 }, (_, i) => tempat.titik(Math.cos(i * 0.52) * JAM.jari, Math.sin(i * 0.52) * JAM.jari).y)) + JAM.naik
  const pusat = tempat.titik(0, 0).setY(alas), pasang = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, putar = 0) => { const o = new T.Mesh(geo, m); o.position.copy(tempat.titik(x, z)).setY(alas + y); o.rotation.y = tempat.putar + putar; diam.add(o) }
  const BATU = ['#c9b092', '#bda385', '#d2bb9f'].map((w) => matAus(w))
  // Dua lapis batu yang disusun melingkar, dengan lempeng lebar di atasnya.
  const N = 15
  for (let b = 0; b < 3; b++) for (let i = 0; i < N; i++) {
    const a = ((i + (b % 2) / 2) / N) * Math.PI * 2, j = JAM.jari - 0.2, t = 0.42
    pasang(tumpulkan(pahat(new T.BoxGeometry(((2 * Math.PI * JAM.jari) / N) * 0.97, t, 0.42, 2, 2, 1), 0.05, 300 + b * N + i), 0.55), BATU[Math.floor(hash(i, b + 40) * 3)], Math.sin(a) * j, -0.3 - b * (t - 0.02), Math.cos(a) * j, a)
  }
  pasang(new T.CylinderGeometry(JAM.jari + 0.06, JAM.jari + 0.02, 0.12, 40), matAus('#dcc8ab'), 0, -0.06, 0)
  pasang(new T.CylinderGeometry(0.036, 0.046, JAM.tongkat, 10), matKayu('#7a5030'), 0, JAM.tongkat / 2, 0)
  const garis = new T.MeshStandardMaterial({ color: '#8c5a34', roughness: 1 })
  pasang(new T.RingGeometry(JAM.tongkat - 0.025, JAM.tongkat + 0.025, 22, 1, Math.PI - 0.42, 0.84).rotateX(-Math.PI / 2), garis, 0, 0.006, 0)
  return { tempat, pusat }
}
