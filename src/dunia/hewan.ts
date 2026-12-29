import * as T from 'three'
import { campur, halus, jepit } from './acak'
import { gabung, kain } from './benda'
import { SENDI } from './irisKambing'
import { buatKulitKambing } from './kulitKambing'
import { alasPelana, buatKulit } from './kulitUnta'

/** Barang yang dibawa unta: membulat, tidak bersudut seperti batu. */
const lembut = (warna: string) => new T.MeshStandardMaterial({ color: warna, roughness: 0.92 })

/** Batang di antara dua titik, dipakai untuk leher dan kaki. */
function ruas(a: number[], b: number[], r1: number, r2: number, m: T.Material) {
  const p = new T.Vector3().fromArray(a), q = new T.Vector3().fromArray(b), arah = q.clone().sub(p)
  const o = new T.Mesh(new T.CylinderGeometry(r2, r1, arah.length(), 9), m)
  o.position.copy(p).addScaledVector(arah, 0.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), arah.normalize())
  return o
}
/** Kantong kulit yang menggembung, tanpa sudut tajam. */
function karung(lebar: number, tinggi: number, panjang: number) {
  const g = new T.SphereGeometry(1, 24, 16), p = g.attributes.position
  const bulat = (v: number) => Math.sign(v) * Math.abs(v) ** 0.6
  for (let i = 0; i < p.count; i++) p.setXYZ(i, (bulat(p.getX(i)) * lebar) / 2, (bulat(p.getY(i)) * tinggi) / 2, (bulat(p.getZ(i)) * panjang) / 2)
  g.computeVertexNormals()
  return g
}

/** Seberapa jauh badan unta turun saat duduk, sebelum diskalakan. */
export const TURUN = 1
const PANGKAL = 1.5, DEPAN = 0.66
/** Kaki dilihat dari samping, [y, z]: lutut dan telapak saat berdiri. Lutut depan menekuk ke depan, lutut belakang ke belakang. */
const SAMPING = { depan: { z: DEPAN, lutut: [0.77, 0.66], telapak: [0, 0.66], arah: 1 }, belakang: { z: -DEPAN, lutut: [0.77, -0.82], telapak: [0, -0.68], arah: -1 } }
/** Sudut sebuah ruas kaki terhadap kaki yang lurus ke bawah. */
const sudutRuas = (y: number, z: number) => Math.atan2(-z, -y)

/**
 * Bentuk badan saat unta duduk. t = 0 berdiri, 1 duduk.
 * Seperti unta sungguhan, kaki depan menekuk lebih dulu, baru kaki belakang. Saat berdiri urutannya terbalik, jadi pantatnya naik lebih dulu.
 */
export function sikapDuduk(t: number) {
  const depan = TURUN * (0.62 * halus(0, 0.45, t) + 0.38 * halus(0.5, 1, t)), belakang = TURUN * halus(0.3, 0.86, t)
  const condong = Math.asin((depan - belakang) / (2 * DEPAN)), turun = (depan + belakang) / 2
  const kaki = ([['depan', depan], ['belakang', belakang]] as const).map(([nama, h]) => {
    const k = SAMPING[nama], f = h / TURUN, L1 = Math.hypot(PANGKAL - k.lutut[0], k.z - k.lutut[1]), L2 = Math.hypot(...k.lutut.map((v, i) => v - k.telapak[i]) as [number, number])
    const y = PANGKAL - turun - k.z * Math.sin(condong), z = k.z * Math.cos(condong)
    // Telapaknya bergeser sedikit ke bawah badan selama badannya turun.
    const ty = k.telapak[0] + 0.09 * f, tz = k.telapak[1] - k.arah * (0.17 * f + 0.2 * Math.sin(Math.PI * f))
    const jauh = Math.hypot(ty - y, tz - z), d = Math.min(jauh, L1 + L2), uy = (ty - y) / jauh, uz = (tz - z) / jauh
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h1 = Math.sqrt(Math.max(0, L1 * L1 - a * a)) * k.arah
    const lutut = { y: y + a * uy + h1 * uz, z: z + a * uz - h1 * uy }
    const paha = sudutRuas(lutut.y - y, lutut.z - z) - sudutRuas(k.lutut[0] - PANGKAL, k.lutut[1] - k.z)
    const betis = sudutRuas(y + d * uy - lutut.y, z + d * uz - lutut.z) - sudutRuas(k.telapak[0] - k.lutut[0], k.telapak[1] - k.lutut[1]) - paha
    return { y, z, paha, betis, lutut, telapak: { y: y + d * uy, z: z + d * uz } }
  })
  return { condong, y: PANGKAL * (1 - Math.cos(condong)) - turun, z: -PANGKAL * Math.sin(condong), depan: kaki[0], belakang: kaki[1] }
}

/** Rangka kayu pelana unta (rahl): tiang silang di depan dan belakang punuk, dihubungkan bilah di kedua sisinya. */
function rangkaPelana() {
  const g = new T.Group(), kayu = lembut('#6e4628'), bulat = new T.SphereGeometry(0.062, 14, 10)
  for (const [z, atas] of [[0.5, 2.88], [-0.62, 2.8]]) {
    for (const s of [-1, 1]) g.add(ruas([0.47 * s, 1.9, z], [-0.07 * s, atas, z], 0.046, 0.036, kayu))
    const knop = new T.Mesh(bulat, kayu)
    knop.position.set(0, atas - 0.02, z)
    g.add(knop)
  }
  for (const s of [-1, 1]) g.add(ruas([0.43 * s, 2.02, 0.56], [0.43 * s, 2.02, -0.68], 0.042, 0.042, kayu))
  return g
}

/** Tali yang melengkung di antara dua titik. Bentuknya dihitung ulang setiap kali kepala unta bergerak. */
function buatTali(tebal: number, warna: string) {
  const N = 12, S = 5, pos = new T.Float32BufferAttribute(new Float32Array((N + 1) * S * 3), 3), geo = new T.BufferGeometry(), muka: number[] = []
  for (let i = 0; i < N; i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + ((k + 1) % S); muka.push(a, b, a + S, b, b + S, a + S) }
  geo.setAttribute('position', pos)
  geo.setIndex(muka)
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, side: T.DoubleSide }))
  mesh.frustumCulled = false
  const p = new T.Vector3(), q = new T.Vector3(), sisi = new T.Vector3(), tegak = new T.Vector3()
  /** kendur = seberapa jauh tengahnya melorot. samping = tengahnya menjauh dari leher. */
  const rentang = (a: T.Vector3, b: T.Vector3, kendur: number, samping: number) => {
    const di = (t: number, o: T.Vector3) => { const l = 4 * t * (1 - t); o.lerpVectors(a, b, t); o.y -= l * kendur; o.x += l * samping; return o }
    for (let i = 0; i <= N; i++) {
      di(i / N, p)
      di(Math.min(1, i / N + 0.02), q).sub(di(Math.max(0, i / N - 0.02), tegak)).normalize()
      sisi.set(1, 0, 0).cross(q).normalize()
      tegak.copy(q).cross(sisi)
      for (let k = 0; k < S; k++) { const s = (k / S) * Math.PI * 2, c = Math.cos(s) * tebal, d = Math.sin(s) * tebal; pos.setXYZ(i * S + k, p.x + sisi.x * c + tegak.x * d, p.y + sisi.y * c + tegak.y * d, p.z + sisi.z * c + tegak.z * d) }
    }
    pos.needsUpdate = true
  }
  return { mesh, rentang }
}

/** Rumbai: simpul dengan juntaian benang berlapis warna, hiasan unta yang lazim di Arab. */
function rumbai(p: number[], panjang: number, warna: string[]) {
  const g = new T.Group()
  warna.forEach((w, i) => {
    const o = new T.Mesh(new T.ConeGeometry(0.036 + 0.008 * i, panjang * 0.5, 9), lembut(w))
    o.position.set(0, -panjang * (0.25 + 0.27 * i), 0)
    g.add(o)
  })
  g.position.fromArray(p)
  return g
}
const cincinTali = (y: number, z: number, lebar: number, tinggi: number, miring: number, tebal: number, m: T.Material, busur = Math.PI * 2) => {
  const kecil = Math.min(lebar, tinggi), o = new T.Mesh(new T.TorusGeometry(1, tebal / kecil, 6, 24, busur), m)
  o.scale.set(lebar, tinggi, kecil)
  o.position.set(0, y, z)
  o.rotation.x = miring
  return o
}
const MERAH = '#b23c2c', KREM = '#f0dfb6', BIRU = '#3f7f9a'
/** Halter di kepala: tali di moncong, di dahi, dan di belakang telinga, dengan rumbai di kedua pipi. Letaknya terhadap tulang kepala. */
function hiasanKepala() {
  const g = new T.Group(), merah = lembut(MERAH), biru = lembut(BIRU)
  g.add(cincinTali(-0.018, 0.38, 0.122, 0.128, 0.12, 0.017, merah), cincinTali(0.075, -0.045, 0.165, 0.19, 0.1, 0.017, merah))
  // Tali dahi melengkung di atas kulit dari pipi ke pipi, di depan telinga.
  const dahi = cincinTali(0.07, -0.035, 0.17, 0.235, 0.72, 0.02, biru, Math.PI)
  g.add(dahi)
  for (const s of [-1, 1]) {
    g.add(ruas([0.125 * s, -0.005, 0.38], [0.165 * s, 0.07, -0.04], 0.016, 0.016, merah))
    const knop = new T.Mesh(new T.SphereGeometry(0.036, 12, 8), lembut(KREM))
    knop.position.set(0.17 * s, 0.075, -0.035)
    g.add(knop, rumbai([0.18 * s, 0.05, -0.035], 0.2, [KREM, MERAH, BIRU]))
  }
  return gabung(g)
}
/** Kalung di pertengahan leher. Letaknya terhadap tulang tengkuk. */
function hiasanLeher() {
  const g = new T.Group(), y = 0.42, z = 0.265
  g.add(cincinTali(y, z, 0.125, 0.16, Math.PI / 2 - 0.12, 0.026, lembut(MERAH)), cincinTali(y + 0.045, z, 0.12, 0.155, Math.PI / 2 - 0.12, 0.018, lembut(KREM)))
  for (let i = 0; i < 7; i++) { const a = -0.5 + (i / 6) * (Math.PI + 1); g.add(rumbai([Math.cos(a) * 0.135, y - 0.01, z + Math.sin(a) * 0.165], i % 2 ? 0.17 : 0.23, i % 2 ? [KREM, BIRU] : [MERAH, KREM, MERAH])) }
  return gabung(g)
}

/** Tempat duduk penunggang dan tinggi matanya dari sana, sebelum diskalakan. */
const DUDUK = new T.Vector3(0, 2.7, -0.5), MATA = 0.88
export type Unta = ReturnType<typeof buatUnta>
/** Unta menghadap ke +z. Kulitnya satu mesh utuh yang digerakkan tulang. Wajahnya sengaja tidak dirinci. */
export function buatUnta({ skala = 1, warna = '#c89b62', pelana = true }: { skala?: number; warna?: string; pelana?: boolean } = {}) {
  const grup = new T.Group()
  // Urutannya sama dengan nomor tulang di kulit yang dipahat.
  const tulang: T.Bone[] = []
  grup.rotation.order = 'YXZ'
  const sendi = (induk: T.Object3D, x: number, y: number, z: number) => {
    const t = new T.Bone(), asal = induk.getWorldPosition(new T.Vector3())
    t.position.set(x, y, z).sub(asal)
    induk.add(t)
    tulang.push(t)
    return t
  }
  const badan = sendi(grup, 0, 0, 0), leher = sendi(badan, 0, 1.62, 1), tengkuk = sendi(leher, 0, 1.8, 1.55), kepala = sendi(tengkuk, 0, 2.8, 1.86), ekor = sendi(badan, 0, 1.92, -1.08)
  // Unta melangkah dengan dua kaki di sisi yang sama secara bersamaan.
  const kaki = ([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const).map(([s, d]) => {
    const paha = sendi(grup, 0.28 * s, 1.5, 0.66 * d), betis = sendi(paha, 0.28 * s, 0.77, d > 0 ? 0.66 : -0.82)
    return { paha, betis, s, d }
  })
  grup.updateMatrixWorld(true)
  grup.add(buatKulit(warna, tulang))
  grup.scale.setScalar(skala)

  /** Tas di sisi kiri unta (x positif), tempat bekal masuk. */
  const tas = new T.Group()
  if (pelana) {
    badan.add(new T.Mesh(alasPelana(), kain('#a8402f', '#e7c487')))
    for (const s of [-1, 1]) {
      const kantong = new T.Mesh(karung(0.3, 0.62, 0.84), lembut('#7c4f2e')), tutup = new T.Mesh(karung(0.32, 0.17, 0.76), lembut('#a8402f'))
      kantong.position.set(0.64 * s, 1.6, -0.04)
      tutup.position.set(0.63 * s, 1.88, -0.04)
      ;(s > 0 ? tas : badan).add(kantong, tutup)
    }
    badan.add(tas, rangkaPelana())
  }
  /** Barang yang digantungkan pemain di pelananya. Ikut bergoyang bersama badannya. */
  const beban = new T.Group()
  badan.add(beban)
  /** Tali kekang dari moncong ke tiang pelana. */
  const kekang = pelana ? buatTali(0.02, '#e0c38c') : null, moncong = new T.Vector3(0.1, 2.785, 2.24).sub(new T.Vector3(0, 2.8, 1.86)), ikat = new T.Vector3(0.05, 2.82, 0.52), ujung = new T.Vector3()
  if (kekang) {
    badan.add(kekang.mesh)
    kepala.add(hiasanKepala())
    tengkuk.add(hiasanLeher())
  }
  grup.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })

  let sikap = sikapDuduk(0)
  const m = new T.Matrix4(), putar = new T.Quaternion(), miringnya = new T.Euler(), satu = new T.Vector3(1, 1, 1), geser = new T.Vector3()
  let fase = 0, tunduk = 0, turun = 0, cepat = 0, merumput = 0, menoleh = 0, sisaMakan = 0, sisaElus = 0, arahElus = 1, sebelah = 0
  return {
    grup, tas, beban,
    /** Beban yang berat sebelah: 1 = condong ke kirinya (x positif), -1 = ke kanannya, 0 = seimbang. */
    berat: 0,
    /** Yang diminta: duduk atau berdiri. Gerakannya mengikuti pelan-pelan. */
    duduk: false,
    /** 0 = berdiri, 1 = duduk. */
    get turun() { return turun },
    /** Seberapa jauh kepalanya menunduk ke rumput (0–1) dan menoleh ke pemain (-1 sampai 1). */
    get merumput() { return merumput },
    get menoleh() { return menoleh },
    /** Letak kepalanya di dunia. */
    letakKepala: (ke: T.Vector3) => kepala.localToWorld(ke.set(0, 0.05, 0.15)),
    /**
     * Letak mata orang yang menunggang unta ini, di dunia. goyang = 0 tanpa ayunan langkah, 1 dengan ayunannya.
     * Punggung penunggang tetap tegak walaupun untanya condong, jadi hanya tempat duduknya yang ikut miring penuh.
     */
    mata(ke: T.Vector3, goyang: number) {
      geser.set(0, campur(sikap.y, badan.position.y, goyang), sikap.z)
      m.compose(geser, putar.setFromEuler(miringnya.set(sikap.condong, 0, badan.rotation.z * goyang)), satu)
      ke.copy(DUDUK).applyMatrix4(m)
      // Selama untanya makan, penunggangnya melongok ke samping. Lurus ke depan kepalanya tertutup leher.
      ke.x += 0.85 * merumput
      ke.y += MATA * Math.cos(sikap.condong * 0.3)
      ke.z += MATA * Math.sin(sikap.condong * 0.3)
      return grup.localToWorld(ke)
    },
    /** Kemiringan badannya: condong ke depan saat duduk dan berdiri, dan oleng ke samping saat melangkah. */
    get condong() { return sikap.condong },
    get oleng() { return badan.rotation.z },
    /** Sedang melakukan sesuatu selain berdiri atau berjalan. */
    get sibuk() { return this.duduk || turun > 0 || sisaMakan > 0 || sisaElus > 0 },
    /** Berdiri tegak tanpa peralihan, misalnya saat untanya dipindahkan ke tempat lain. */
    tegakkan() { this.duduk = false; turun = cepat = sisaMakan = sisaElus = 0 },
    /** Menunduk dan merumput sebentar. */
    rumput() { sisaMakan = sisaMakan > 0 ? 0 : 4.2; sisaElus = 0 },
    /** Menoleh ke pemain dan mengangguk karena dielus. arah = 1 ke kiri unta, -1 ke kanannya. */
    elus(arah: number) { if (sisaElus <= 0.8) arahElus = arah; sisaElus = 2.6; sisaMakan = 0 },
    henti() { sisaMakan = 0 },
    /** 0 = tegak, 1 = menunduk lelah. */
    lelah: 0,
    /** Dipanggil saat sebuah kaki menapak, dengan letaknya di dunia. Dipakai untuk jejaknya. */
    pijak: null as ((x: number, z: number, kaki: number) => void) | null,
    /** laju negatif = melangkah mundur. tergesa = pengali kecepatan duduk dan berdiri. miring = kemiringan tanah ke arah hadapnya, dalam radian. */
    gerak(dt: number, laju: number, jam: number, tergesa = 1, miring = 0) {
      const k = Math.min(1, Math.abs(laju) / 2.2), lari = jepit((laju - 7.5) / 4, 0, 1)
      // Kecepatannya sendiri ikut dihaluskan, supaya tidak menyentak kalau pemain berubah pikiran di tengah jalan.
      cepat += ((this.duduk ? 1 / 2.3 : -1 / 1.8) * tergesa - cepat) * (1 - Math.exp(-dt * 9 * tergesa))
      turun = jepit(turun + cepat * dt, 0, 1)
      if (turun === (cepat > 0 ? 1 : 0)) cepat = 0
      sikap = sikapDuduk(turun)
      const maju = (dt * laju * 1.55) / skala / (1 + lari * 0.45)
      fase += maju
      for (const [i, { paha, betis, s, d }] of kaki.entries()) {
        const f = fase + (s > 0 ? Math.PI : 0) + (d > 0 ? 0 : 0.5), p = d > 0 ? sikap.depan : sikap.belakang
        // Di tengah pijakannya, telapaknya tepat di bawah pangkal kakinya.
        if (this.pijak && !turun && Math.floor((f - Math.PI) / (Math.PI * 2)) !== Math.floor((f - maju - Math.PI) / (Math.PI * 2))) {
          const x = 0.28 * s * skala, z = SAMPING[d > 0 ? 'depan' : 'belakang'].telapak[1] * skala, a = grup.rotation.y
          this.pijak(grup.position.x + x * Math.cos(a) + z * Math.sin(a), grup.position.z - x * Math.sin(a) + z * Math.cos(a), i)
        }
        paha.position.y = p.y
        paha.position.z = p.z
        paha.rotation.x = p.paha - Math.sin(f) * (0.46 + 0.12 * lari) * k
        betis.rotation.x = p.betis + Math.max(0, Math.cos(f)) * (d > 0 ? 0.75 : 0.6) * (1 + 0.25 * lari) * k
      }
      badan.position.y = sikap.y + Math.abs(Math.sin(fase)) * (0.05 + 0.05 * lari) * k + Math.sin(jam * 1.5) * 0.012
      badan.position.z = sikap.z
      badan.rotation.x = sikap.condong
      sebelah += (this.berat - sebelah) * (1 - Math.exp(-dt * 5))
      badan.rotation.z = Math.sin(fase) * 0.035 * k - sebelah * 0.085
      // Di lereng, badan yang duduk ikut miring supaya dadanya tidak menembus tanah.
      grup.rotation.x = -miring * turun
      tunduk += (this.lelah - tunduk) * (1 - Math.exp(-dt * 2.5))
      // Lekukan dibagi ke dua tulang supaya lehernya melengkung, tidak patah di pangkal.
      const angguk = Math.sin(fase * 2) * 0.05 * k + Math.sin(jam * 0.7) * 0.035
      sisaMakan = Math.max(0, sisaMakan - dt)
      sisaElus = Math.max(0, sisaElus - dt)
      merumput += ((sisaMakan > 0.9 ? 1 : 0) - merumput) * (1 - Math.exp(-dt * 3.4))
      menoleh += ((sisaElus > 0.8 ? arahElus : 0) - menoleh) * (1 - Math.exp(-dt * 4.2))
      const kunyah = Math.sin(jam * 7) * 0.07 * merumput, manggut = Math.sin(jam * 6) * 0.12 * Math.abs(menoleh)
      // Saat duduk kepalanya sudah lebih dekat ke tanah, jadi lehernya menunduk lebih sedikit. Selama badannya condong, kepalanya tetap terangkat.
      leher.rotation.x = tunduk * 0.5 + angguk * 0.5 + merumput * campur(0.9, 0.35, turun) - sikap.condong * 0.8
      tengkuk.rotation.x = tunduk * 0.6 + angguk * 0.5 + merumput * campur(1.05, 0.9, turun) - Math.abs(menoleh) * 0.1
      kepala.rotation.x = -tunduk * 0.45 + Math.sin(jam * 0.9 + 1) * 0.06 - merumput * campur(0.75, 0.15, turun) + kunyah + manggut
      leher.rotation.y = menoleh * 0.75
      tengkuk.rotation.y = menoleh * 0.75
      kepala.rotation.y = menoleh * 0.6 + Math.sin(jam * 0.43) * 0.12 * turun
      ekor.rotation.z = Math.sin(jam * 2.1) * 0.22 * (1 - turun * 0.6)
      ekor.rotation.x = turun * 1.05
      if (!kekang) return
      kepala.updateWorldMatrix(true, false)
      badan.worldToLocal(kepala.localToWorld(ujung.copy(moncong)))
      const rentang = jepit((ujung.distanceTo(ikat) - 1.9) / 1.1, 0, 1)
      kekang.rentang(ujung, ikat, campur(0.3, 0.02, rentang), campur(0.2, 0.05, rentang))
    },
  }
}

type SikapKambing = 'santai' | 'tunggu' | 'makan' | 'kenyang' | 'manja'
/** Kepala kambing di tiap sikap: putaran leher, putaran kepala, dan seberapa jauh lehernya terulur. */
const POSE_KAMBING: Record<SikapKambing | 'rumput', [number, number, number]> = { rumput: [1.98, -0.55, 1.4], santai: [0.25, 0.05, 1], tunggu: [-0.2, 0.1, 1], makan: [1.6, -0.35, 1.16], kenyang: [0.05, 0.12, 1], manja: [0.12, 0.18, 1.04] }
/** Kambing menghadap ke +z. Kulitnya satu mesh yang digerakkan tulang, dan wajahnya sengaja tidak dirinci. anak = belum bertanduk, dengan kepala yang lebih besar terhadap badannya. */
export function buatKambing(warna: string, benih: number, anak = false) {
  const grup = new T.Group(), tulang: T.Bone[] = []
  const sendi = (induk: T.Object3D, [x, y, z]: readonly number[], s = 1) => {
    const t = new T.Bone(), asal = induk.getWorldPosition(new T.Vector3())
    t.position.set(x * s, y, z).sub(asal)
    induk.add(t)
    t.updateWorldMatrix(true, false)
    tulang.push(t)
    return t
  }
  const badan = sendi(grup, [0, 0, 0]), leher = sendi(badan, SENDI.leher), kepala = sendi(leher, SENDI.kepala), ekor = sendi(badan, SENDI.ekor), telinga = sendi(kepala, SENDI.telinga)
  // Kaki yang bersilangan melangkah bersama.
  const kaki = ([[-1, 'depan'], [1, 'depan'], [-1, 'belakang'], [1, 'belakang']] as const).map(([s, d]) => {
    const paha = sendi(badan, SENDI[d].paha, s), betis = sendi(paha, SENDI[d].betis, s)
    return { paha, betis, belakang: d === 'belakang', beda: (s > 0) === (d === 'depan') ? 0 : Math.PI }
  })
  const kulit = buatKulitKambing(warna, benih, tulang, anak), pangkal = kepala.position.clone()
  kulit.castShadow = kulit.receiveShadow = true
  grup.add(kulit)
  if (anak) kepala.scale.set(1.2, 1.2, 1.02)
  let lalu: number | null = null, fase = benih, ayun = 0, merumput = false, ganti = 0, embik = -9
  const kini = [...POSE_KAMBING.santai], v = new T.Vector3()
  return {
    grup,
    /** santai = merumput sambil sesekali melihat sekeliling, tunggu = mendongak menunggu makanan, makan = menunduk ke mangkuk, kenyang = berdiri tenang dan tidak merumput, manja = dielus. */
    sikap: 'santai' as SikapKambing,
    /** Kecepatan jalan dalam meter per detik. */
    laju: 0,
    /** Mendongak sebentar, dipakai bersama suara embikannya. */
    mengembik(jam: number) { embik = jam },
    /** Letak moncongnya di dunia. */
    moncong: (ke = new T.Vector3()) => kepala.localToWorld(ke.copy(MONCONG_KAMBING)),
    gerak(jam: number) {
      const dt = lalu === null ? 0 : jepit(jam - lalu, 0, 0.1), k = lalu === null ? 1 : 1 - Math.exp(-dt * 5.5)
      lalu = jam
      // Merumput beberapa detik, lalu mengangkat kepala. Lamanya berbeda-beda tiap kambing.
      if (jam > ganti) { merumput = !merumput; ganti = jam + (merumput ? 5 : 2) + ((benih * 1.7 + jam) % 3.1) }
      const jalan = this.laju > 0.15, pose = POSE_KAMBING[this.sikap === 'santai' && merumput && !jalan ? 'rumput' : this.sikap]
      for (let i = 0; i < 3; i++) kini[i] += (pose[i] - kini[i]) * k
      ayun += ((jalan ? jepit(this.laju / 1.6, 0.45, 1) : 0) - ayun) * k
      fase += (this.laju * dt * 5.2) / grup.scale.x
      const bersuara = Math.max(0, 1 - Math.abs(jam - embik - 0.4) / 0.55), kunyah = kini[0] > 1.2 ? Math.sin(jam * 8 + benih) * 0.045 : 0, napas = Math.sin(jam * 1.7 + benih)
      leher.rotation.x = kini[0] + napas * 0.025 + Math.sin(fase * 2) * 0.07 * ayun - bersuara * 0.25
      leher.rotation.y = Math.sin(jam * 0.5 + benih * 2.3) * 0.3 * (this.sikap === 'santai' && !merumput ? 1 : 0.18)
      kepala.rotation.x = kini[1] + kunyah - bersuara * 0.3
      kepala.rotation.z = this.sikap === 'manja' ? Math.sin(jam * 2.6 + benih) * 0.2 : 0
      kepala.position.copy(pangkal).multiplyScalar(kini[2])
      // Telinganya tetap menjuntai ke bawah walau kepalanya menunduk.
      telinga.rotation.x = -(leher.rotation.x + kepala.rotation.x) * 0.85 + napas * 0.03
      // Ekornya mengibas cepat sesekali, dan terus-menerus saat ia senang.
      ekor.rotation.z = Math.sin(jam * 17) * 0.5 * (this.sikap === 'makan' || this.sikap === 'manja' || this.sikap === 'kenyang' ? 1 : halus(0.75, 0.95, Math.sin(jam * 0.8 + benih)))
      badan.position.y = Math.abs(Math.sin(fase)) * 0.025 * ayun
      for (const { paha, betis, belakang, beda } of kaki) {
        const a = fase + beda, angkat = Math.max(0, Math.cos(a)) * ayun
        paha.rotation.x = -Math.sin(a) * 0.46 * ayun + angkat * (belakang ? 0.22 : -0.3)
        betis.rotation.x = angkat * (belakang ? -0.55 : 1.05)
      }
    },
    /** Titik untuk memeriksa apakah moncongnya sampai ke suatu tempat. */
    get tinggiMoncong() { return this.moncong(v).y },
  }
}
export type Kambing = ReturnType<typeof buatKambing>
/** Jarak dari pusat kambing ke moncongnya saat makan, sebelum diskalakan. Dipakai untuk menentukan tempat ia berhenti di depan mangkuk. */
export const JANGKAU_KAMBING = 0.8
const MONCONG_KAMBING = new T.Vector3(0, 1.1, 0.95).sub(new T.Vector3(...SENDI.kepala))
