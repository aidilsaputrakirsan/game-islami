import { beforeAll, describe, expect, it } from 'vitest'
import { awalBabak, BAB, babakKe, DAFTAR_BAB, jumlahBabak } from '../src/data/bab'
import { SINGGAH } from '../src/data/singgah'
import { MUKA_LAUT } from '../src/dunia/laut'
import { banyakPohon, batasi, bebas, cabang, diJalur, jalur, lapang, lautan, letakPos, letakSinggah, luar, pakaiMedan, PANJANG, pelataran, terdekat, tinggi } from '../src/dunia/medan'
import { arahJalan, diKotak, keluarKotak, Peta, SELA, terhalang } from '../src/dunia/peta'

/** Satu baris untuk tiap dunia: bab tanpa babak punya satu. */
const DUNIA = DAFTAR_BAB.flatMap((nomor) => Array.from({ length: jumlahBabak(nomor) }, (_, babak) => ({ nomor, babak, awal: awalBabak(nomor, babak), nama: `Bab ${nomor}${jumlahBabak(nomor) > 1 ? `, babak ${babak + 1}` : ''}` })))
for (const { nomor, babak, awal, nama } of DUNIA) describe(`medan ${nama}`, () => {
  beforeAll(() => pakaiMedan(nomor, babak))
  it('jalur bisa didaki: tidak ada tanjakan lebih dari 45%', () => {
    for (let i = 1; i < jalur.length; i++) {
      const a = jalur[i - 1], b = jalur[i]
      expect(Math.abs(b.y - a.y) / Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.45)
    }
  })
  it('panjang jalur masuk akal untuk dijalani', () => {
    expect(PANJANG).toBeGreaterThan(150)
    expect(PANJANG).toBeLessThan(420)
  })
  it('jalur tidak saling berimpit', () => {
    for (let i = 0; i < jalur.length; i += 6) for (let j = i + 60; j < jalur.length; j += 6) {
      expect(Math.hypot(jalur[i].x - jalur[j].x, jalur[i].z - jalur[j].z)).toBeGreaterThan(jalur[i].lebar + jalur[j].lebar)
    }
  })
  it('tanah di jalur rata dengan ketinggian jalur', () => {
    for (let u = 0; u <= 1; u += 0.02) { const p = diJalur(u); expect(tinggi(p.x, p.z)).toBeCloseTo(p.y, 1) }
  })
  it('setiap pos di data punya letak yang bisa didatangi', () => {
    expect(letakPos).toHaveLength((babak + 1 < jumlahBabak(nomor) ? awalBabak(nomor, babak + 1) : BAB[nomor].pos.length) - awal)
    for (const p of letakPos) { const n = terdekat(p.x, p.z); expect(n.d).toBeLessThanOrEqual(n.lebar) }
  })
  it('pos yang bersinggah punya tempatnya di jalan, sebelum kitabnya, dan jauh dari kitab itu', () => {
    const singgah = BAB[nomor].pos.slice(awal, awal + letakPos.length).flatMap((p, i) => (p.singgah ? [i] : [])), diantar = singgah.some((i) => SINGGAH[BAB[nomor].pos[awal + i].kegiatan!]?.lanjut)
    expect(letakSinggah).toHaveLength(singgah.length * (diantar ? 2 : 1))
    for (const i of singgah) {
      expect(i, 'baru didukung untuk kitab pertama di babaknya').toBe(0)
      const [ambil, antar] = letakSinggah, kitab = letakPos[i]
      for (const p of letakSinggah) { const n = terdekat(p.x, p.z); expect(n.d).toBeLessThanOrEqual(n.lebar); expect(Math.hypot(p.x - kitab.x, p.z - kitab.z)).toBeGreaterThan(20) }
      if (!antar) { expect(ambil.u).toBeLessThan(kitab.u); expect(Math.hypot(...(['x', 'z'] as const).map((s) => lapang.find((l) => l.nama === 'tenda')![s] - ambil[s])), 'tendanya di samping tempat singgahnya').toBeLessThan(12); continue }
      expect(ambil.u).toBeLessThan(antar.u)
      expect(antar.u).toBeLessThan(kitab.u)
      expect((antar.u - ambil.u) * PANJANG, 'mengantarnya terasa, tetapi tidak lama').toBeGreaterThan(15)
      expect((antar.u - ambil.u) * PANJANG).toBeLessThan(35)
      // Rumah atau tempat istirahat yang dituju memang ada di dekat tempat mengantarnya.
      expect(Math.min(...lapang.filter((l) => l.rumah || l.nama === 'rehat').map((l) => Math.hypot(l.x - antar.x, l.z - antar.z)))).toBeLessThan(18)
    }
  })
  it('pemain tidak bisa keluar jalur, sejauh apa pun didorong', () => {
    for (let i = 0; i < 400; i++) {
      const x = Math.sin(i * 12.9) * 200, z = Math.cos(i * 78.2) * 200
      const b = batasi(x, z)
      expect(luar(b.x, b.z)).toBeLessThanOrEqual(1.5)
    }
  })
  it('rehal tidak berdesakan dan tidak berada di tempat lapang', () => {
    letakPos.forEach((p, i) => {
      for (const l of lapang) expect(Math.hypot(p.x - l.x, p.z - l.z), BAB[nomor].pos[awal + i].judul).toBeGreaterThan(l.jari + 1)
      for (const q of letakPos.slice(i + 1)) expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeGreaterThan(5)
    })
  })
  it('perkemahan, rumah, dan kandang menyisakan jalan untuk unta', () => {
    for (const l of lapang) {
      const n = terdekat(l.x, l.z)
      expect(n.lebar + Math.min(n.lebar, n.d - l.jari)).toBeGreaterThan(4)
    }
  })
})
describe('babak', () => {
  it('babaknya berurutan, dan tiap pos milik tepat satu babak', () => {
    for (const nomor of DAFTAR_BAB) {
      const babak = BAB[nomor].pos.map((_, i) => babakKe(nomor, i))
      expect(babak[0]).toBe(0)
      expect(babak.at(-1)).toBe(jumlahBabak(nomor) - 1)
      babak.forEach((b, i) => { if (i) expect([0, 1]).toContain(b - babak[i - 1]) })
      expect(babakKe(nomor, BAB[nomor].pos.length), 'setelah tamat, pemain tetap di babak terakhir').toBe(jumlahBabak(nomor) - 1)
    }
    expect(BAB[1].pos.map((_, i) => babakKe(1, i))).toEqual([0, 0, 1, 1, 2])
    expect(BAB[2].pos.map((_, i) => babakKe(2, i))).toEqual([0, 0, 1, 2, 2])
    expect(BAB[3].pos.map((_, i) => babakKe(3, i))).toEqual([0, 0, 0, 0, 1, 1, 1])
    expect(BAB[4].pos.map((_, i) => babakKe(4, i))).toEqual([0, 0, 1, 1, 1, 2, 3, 3, 3, 4])
    expect(BAB[5].pos.map((_, i) => babakKe(5, i))).toEqual([0, 1, 2, 2, 3, 3, 3])
  })
  it('perjalanan dari satu kitab ke kitab berikutnya terasa seperti perjalanan', () => {
    for (const { nomor, babak, nama } of DUNIA) {
      pakaiMedan(nomor, babak)
      // Unta berjalan 7 meter per detik. Pendakian terakhir ke Gua Hira memang lebih panjang.
      letakPos.forEach((p, i) => { const detik = ((p.u - (letakPos[i - 1]?.u ?? 0)) * PANJANG) / 7; expect(detik, `${nama}, kitab ${i + 1}`).toBeGreaterThan(12); expect(detik).toBeLessThan(p.u === 1 ? 20 : 15) })
    }
  })
  it('pemandangan rumah dan tengara di dalam kisah hanya dipakai di babak yang punya tempatnya', () => {
    for (const { nomor, babak, awal } of DUNIA) {
      pakaiMedan(nomor, babak)
      const adegan = BAB[nomor].pos.slice(awal, awal + letakPos.length).flatMap((p) => p.adegan)
      if (adegan.includes('kampung') || adegan.includes('warga')) expect(lapang.some((l) => l.rumah), `Bab ${nomor} babak ${babak + 1}`).toBe(true)
      if (adegan.includes('tengara')) expect(lapang.some((l) => l.nama === 'tengara'), `Bab ${nomor} babak ${babak + 1}`).toBe(true)
      // Kisah di Bab 4 tidak menyorot Ka'bah, supaya kejadiannya tidak tergambar.
      if (nomor === 4) expect(adegan).not.toContain('tengara')
    }
  })
})
for (const { nomor, babak, nama } of DUNIA.filter((d) => { pakaiMedan(d.nomor, d.babak); return bebas() })) describe(`area yang bisa dikelilingi di ${nama}`, () => {
  let peta: Peta
  /** Yang bisa dikelilingi: Ka'bah, masjid, kolam, atau kebun di tengah pelatarannya. */
  const tengah = () => lapang.find((l) => l.x === pelataran[0].x && l.z === pelataran[0].z)!
  beforeAll(() => { pakaiMedan(nomor, babak); peta = new Peta() })
  it('ada jalan memutar yang lapang di sekeliling bangunannya', () => {
    const { x, z, kotak, jari: r } = tengah(), jari = pelataran[0].jari - 4
    expect((kotak ? Math.hypot(kotak.p, kotak.l) / 2 : r) + SELA).toBeLessThan(jari)
    for (let a = 0; a < 360; a += 5) {
      const p = { x: x + Math.sin((a * Math.PI) / 180) * jari, z: z + Math.cos((a * Math.PI) / 180) * jari }
      expect(luar(p.x, p.z), `sudut ${a}`).toBeLessThan(-1)
      expect(terhalang(p.x, p.z), `sudut ${a}`).toBe(false)
    }
  })
  it('unta tidak bisa masuk ke bangunannya, dari arah mana pun', () => {
    const l = tengah()
    if (!l.kotak) return expect(terhalang(l.x + l.jari - 0.5, l.z)).toBe(true)
    for (let i = 0; i < 300; i++) {
      const p = { x: l.x + Math.sin(i * 12.9) * 11, z: l.z + Math.cos(i * 78.2) * 11 }, q = keluarKotak(l, p) ?? p, k = diKotak(l, q)
      expect(Math.hypot(Math.max(0, Math.abs(k.x) - l.kotak!.p / 2), Math.max(0, Math.abs(k.z) - l.kotak!.l / 2))).toBeGreaterThan(SELA - 0.01)
    }
  })
  it('di pertigaannya ada dua jalan ke arah yang berbeda, dan cabangnya tidak buntu', () => {
    for (const c of cabang) for (const t of [c.titik[0], c.titik.at(-1)!]) expect(luar(t.x, t.z)).toBeLessThan(-2)
    // Di suatu tempat, jalan utama dan cabangnya sama-sama bisa dipilih, dan arahnya jelas berbeda.
    const beda = cabang.flatMap((c) => c.titik.map(arahJalan)).filter((n) => n.length > 1 && n[0].utama).map((n) => Math.abs(n[0].ax * n[1].ax + n[0].az * n[1].az))
    expect(beda.length).toBeGreaterThan(0)
    expect(Math.min(...beda)).toBeLessThan(0.9)
  })
  it('semua tempat yang bisa dilalui tersambung ke tiap kitab, tanpa petak yang terlewat', () => {
    for (const p of letakPos) {
      const semua = peta.semua(peta.ke(p.x, p.z)), putus = semua.filter((t) => !Number.isFinite(t.jauh))
      expect(putus.length / semua.length, `${putus.length} dari ${semua.length} petak`).toBeLessThan(0.01)
    }
  })
  it('petunjuk arahnya mengikuti jalan utama ke tiap kitab, dan bisa ditemukan dari sekeliling bangunannya', () => {
    letakPos.forEach((p, i) => {
      const alir = peta.ke(p.x, p.z), awal = diJalur(letakPos[i - 1]?.u ?? 0), lurus = (p.u - (letakPos[i - 1]?.u ?? 0)) * PANJANG
      expect(peta.jarak(alir, awal), `kitab ${i + 1}`).toBeGreaterThan(lurus * 0.8)
      expect(peta.jarak(alir, awal), `kitab ${i + 1}`).toBeLessThan(lurus * 1.25)
      for (let a = 0; a < 360; a += 30) {
        // Diikuti selangkah demi selangkah, seperti unta yang berjalan sendiri.
        let q = { x: tengah().x + Math.sin((a * Math.PI) / 180) * (pelataran[0].jari - 4), z: tengah().z + Math.cos((a * Math.PI) / 180) * (pelataran[0].jari - 4) }, n = 0
        for (; n < 200 && Math.hypot(q.x - p.x, q.z - p.z) > 3; n++) { q = peta.langkah(alir, q, 7); expect(terhalang(q.x, q.z, 0)).toBe(false) }
        expect(n, `kitab ${i + 1} dari sudut ${a}`).toBeLessThan(200)
      }
    })
  })
})
describe('tumbuhan', () => {
  it('di daerah Makkah pohonnya jarang', () => {
    for (const { nomor, babak, nama } of DUNIA) { pakaiMedan(nomor, babak); if (!(nomor === 5 && babak === 2)) expect(banyakPohon(), nama).toBeLessThanOrEqual(8) }
  })
})
describe('laut di Bab 5', () => {
  beforeAll(() => pakaiMedan(5, 2))
  it('tidak ada tanah yang terendam, dan tidak ada dasar laut yang menyembul', () => {
    for (let x = -160; x <= 160; x += 2) for (let z = -160; z <= 160; z += 2) {
      const l = lautan(x, z), y = tinggi(x, z)
      if (l < 0.02) expect(y, `darat ${x}, ${z}`).toBeGreaterThan(MUKA_LAUT + 0.2)
      if (l > 0.98) expect(y, `laut ${x}, ${z}`).toBeLessThan(MUKA_LAUT - 0.2)
    }
  })
  it('jalan, kitab, tempat kegiatan, dan rumah semuanya di darat', () => {
    for (const p of [...jalur, ...letakPos, ...lapang]) expect(lautan(p.x, p.z)).toBeLessThan(0.05)
  })
})
