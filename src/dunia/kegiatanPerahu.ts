import * as T from 'three'
import { campur, jepit } from './acak'
import { lingkaran } from './barang'
import { gabung } from './benda'
import { matKayu } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'
import { PELAMPUNG, rute, terhalang } from './pelayaran'

const AKHIR = PELAMPUNG.length - 1
/** Pelampung kayu yang dililit tali, dengan secarik kain di atasnya supaya terlihat dari jauh. */
function pelampung() {
  const g = new T.Group(), kayu = matKayu('#a8703f'), tali = new T.MeshStandardMaterial({ color: '#ecdcb8', roughness: 1 }), kain = new T.MeshStandardMaterial({ color: '#d9693a', roughness: 1, side: T.DoubleSide })
  const profil = new T.SplineCurve([[0.001, -0.24], [0.15, -0.22], [0.215, 0.02], [0.205, 0.22], [0.15, 0.32], [0.001, 0.335]].map(([x, y]) => new T.Vector2(x, y))).getPoints(14).map((p) => p.set(Math.max(0.001, p.x), p.y))
  g.add(new T.Mesh(new T.LatheGeometry(profil, 20), kayu), new T.Mesh(new T.CylinderGeometry(0.017, 0.022, 0.62, 7).translate(0, 0.56, 0), kayu))
  for (const [y, r] of [[0.075, 0.218], [0.235, 0.202], [0.34, 0.035]]) g.add(new T.Mesh(new T.TorusGeometry(r, 0.021, 6, 26).rotateX(Math.PI / 2).translate(0, y, 0), tali))
  // Secarik kain yang tertiup angin, meruncing ke ujungnya.
  const panji = new T.PlaneGeometry(0.34, 0.2, 7, 1).translate(0.17, 0, 0), p = panji.attributes.position
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.34; p.setXYZ(i, p.getX(i), 0.76 + p.getY(i) * (1 - u * 0.62) - u * 0.05, Math.sin(u * 7) * 0.035 * u) }
  panji.computeVertexNormals()
  g.add(new T.Mesh(panji, kain))
  g.scale.setScalar(1.2)
  return gabung(g)
}

/** Melayarkan perahu mainan ke seberang kolam. Bukan gambaran perahu di dalam hadits. */
export function perahu({ tingkat, tegak, makkah: ada, lapor }: Ctx): Kegiatan {
  const { tempat: { titik, putar }, perahu: kapal, muka, diAir, labuh } = ada!.kolam!, kecil = tingkat === 'kecil', jalur = rute(0)
  labuh(0)
  let di = 0, tuju = -1, sudah = 0, jeda = 0, usai = false, kandas = 0
  const letak = PELAMPUNG.map(diAir), dari = new T.Vector3(), grup = new T.Group(), v = new T.Vector3(), bidang = new T.Plane(new T.Vector3(0, 1, 0), -muka), akhir = new T.Ray()
  let maju = 0
  const apung = letak.map((p, i) => { const o = i && i < AKHIR ? pelampung() : new T.Group(); o.position.copy(p); grup.add(o); return o })
  const cincin = lingkaran(0.62), riak = lingkaran(0.5)
  riak.material = cincin.material.clone()
  riak.material.color.set('#e6f6f8')
  grup.add(cincin, riak)
  const lapori = () => lapor.maju({ isi: kecil ? sudah : 0, total: kecil ? jalur.length : 9 })
  /** Anak kecil ditunjukkan pelampung berikutnya. Yang lebih besar memilih sendiri. */
  const berikut = () => (tuju < 0 && !jeda && !usai ? rute(di)[0] : undefined)
  const berlayar = (n: number) => {
    if (tuju >= 0 || kandas > 0 || jeda || usai || n === di) return
    if (kecil && n !== berikut()) return
    dari.copy(letak[di])
    if (terhalang(PELAMPUNG[di], PELAMPUNG[n])) { kandas = 0.7; v.copy(letak[n]).sub(dari).normalize(); arahHadang = Math.atan2(v.x, v.z); lapor.bunyi('keliru'); lapor.ucap('b4-33-perahu-batu'); return }
    tuju = n
    maju = 0
    lapor.bunyi('angkat')
  }
  let arahHadang = 0
  const putarKe = (a: number, k: number) => { kapal.rotation.y += Math.atan2(Math.sin(a - kapal.rotation.y), Math.cos(a - kapal.rotation.y)) * k }
  lapori()
  const pusat = titik(0, -0.1).setY(muka), arah = titik(0, 6).sub(titik(0, 0)).setY(0).normalize().setY(tegak ? 1.15 : 0.95), tunggu = titik(-7, 7.8)
  return {
    grup,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2.2 },
    bingkai: () => ({ pusat, dari: arah, lebar: tegak ? 9 : 10, tinggi: 8.4 }),
    bantu: 'b4-32-perahu-bantu',
    perbarui(dt, jam) {
      if (kandas > 0) { kandas -= dt; putarKe(arahHadang, 1 - Math.exp(-dt * 4)); const m = Math.sin(jepit(kandas / 0.7, 0, 1) * Math.PI) * 0.3; kapal.position.x = letak[di].x + Math.sin(kapal.rotation.y) * m; kapal.position.z = letak[di].z + Math.cos(kapal.rotation.y) * m }
      if (tuju >= 0) {
        const ke = letak[tuju], jauh = dari.distanceTo(ke), a = Math.atan2(ke.x - dari.x, ke.z - dari.z)
        putarKe(a, 1 - Math.exp(-dt * 5))
        // Haluannya berputar dulu, baru perahunya melaju.
        if (Math.cos(a - kapal.rotation.y) > 0.85) maju = Math.min(1, maju + (dt * 2.3) / jauh)
        const m = maju * maju * (3 - 2 * maju)
        kapal.position.x = campur(dari.x, ke.x, m)
        kapal.position.z = campur(dari.z, ke.z, m)
        if (maju === 1) {
          di = tuju
          tuju = -1
          sudah++
          lapori()
          lapor.bunyi(di === AKHIR ? 'selesai' : 'taruh')
          if (di === AKHIR) jeda = 1.1
        }
      }
      const b = berikut()
      apung.forEach((o, i) => {
        o.visible = i !== di && (!kecil || i === b || i === tuju)
        o.position.y = muka + 0.06 + Math.sin(jam * 2 + i * 1.7) * 0.035
        o.rotation.z = Math.sin(jam * 1.6 + i) * 0.12
      })
      cincin.visible = kecil ? b !== undefined : !jeda && !usai && tuju < 0
      if (cincin.visible) { cincin.position.copy(letak[kecil ? b! : AKHIR]).y += 0.04; cincin.scale.setScalar(1 + Math.sin(jam * 3.4) * 0.1) }
      // Riak kecil di sekitar perahu yang sedang berlayar.
      riak.visible = tuju >= 0
      riak.position.copy(kapal.position).setY(muka + 0.03)
      riak.scale.setScalar(0.9 + ((jam * 1.4) % 1) * 1.1)
      riak.material.opacity = 0.5 * (1 - ((jam * 1.4) % 1))
      if (jeda > 0 && (jeda -= dt) <= 0 && !usai) { usai = true; lapor.selesai() }
    },
    tekan: (s) => { akhir.copy(s) },
    geser: (s) => { akhir.copy(s) },
    lepas() {
      if (!akhir.intersectPlane(bidang, v)) return
      let n = -1, min = kecil ? 1.7 : 1.15
      letak.forEach((p, i) => { const d = Math.hypot(p.x - v.x, p.z - v.z); if (i !== di && apung[i].visible && d < min) { min = d; n = i } })
      if (n >= 0) berlayar(n)
    },
    langkah: () => { const b = berikut(); if (b !== undefined) berlayar(b) },
    isyarat: () => { const b = berikut(); return b === undefined ? null : { dari: letak[b].clone().setY(muka + 0.1) } },
  }
}
