import { bangunkan, konteks, saluran } from '../audio'

type Ketukan = 'angkat' | 'taruh' | 'keliru' | 'selesai' | 'gosok' | 'batu' | 'palang'
export type Bunyi = Ketukan | 'langkah' | 'api' | 'teguk' | 'embik' | 'embik-anak'
/** Ketukan kayu: [jeda detik, frekuensi, lama, kuat]. Sengaja tidak bernada seperti musik. */
const KETUK: Record<Ketukan, [number, number, number, number][]> = {
  angkat: [[0, 900, 0.05, 0.5]],
  taruh: [[0, 420, 0.11, 1]],
  keliru: [[0, 190, 0.13, 0.7], [0.13, 170, 0.13, 0.5]],
  gosok: [[0, 1500, 0.12, 0.22]],
  selesai: [[0, 520, 0.09, 0.9], [0.12, 520, 0.09, 0.9], [0.24, 640, 0.14, 1]],
  // Batu berat yang jatuh di atas batu, lalu bergeser sedikit.
  batu: [[0, 170, 0.2, 1.3], [0.008, 1150, 0.045, 0.55], [0.07, 240, 0.12, 0.6], [0.1, 2100, 0.09, 0.14]],
  // Dua daun pintu kayu yang beradu, lalu palangnya terkunci.
  palang: [[0, 260, 0.14, 1.1], [0.09, 310, 0.1, 0.8], [0.3, 560, 0.07, 0.8]],
}

/** Desis: [frekuensi awal, frekuensi akhir, lama, kuat, lama membesarnya, lebar saringannya]. */
const DESIS: Record<'langkah' | 'api' | 'teguk', [number, number, number, number, number, number]> = {
  langkah: [820, 330, 0.17, 0.2, 0.025, 0.8],
  api: [260, 1700, 0.42, 0.6, 0.1, 0.7],
  teguk: [1250, 520, 0.12, 0.34, 0.03, 3],
}
function derau(c: BaseAudioContext, lama: number) {
  const n = Math.ceil(c.sampleRate * lama), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
  return new AudioBufferSourceNode(c, { buffer: buf })
}
/** Embikan: pita suara yang bergetar cepat, lewat tiga rongga yang menyerupai mulut. Nadanya turun di ujungnya. */
function embikan(c: BaseAudioContext, ke: AudioNode, t: number, anak: boolean) {
  const lama = (anak ? 0.55 : 0.75) * (0.9 + Math.random() * 0.2), f = (anak ? 470 : 255) * (0.94 + Math.random() * 0.12)
  const pita = new OscillatorNode(c, { type: 'sawtooth', frequency: f }), getar = new OscillatorNode(c, { frequency: anak ? 10.5 : 8 }), keras = new GainNode(c, { gain: 0 }), gema = new GainNode(c, { gain: 0.62 })
  pita.frequency.setValueAtTime(f * 0.9, t)
  pita.frequency.linearRampToValueAtTime(f * 1.06, t + lama * 0.2)
  pita.frequency.linearRampToValueAtTime(f * 0.84, t + lama)
  getar.connect(new GainNode(c, { gain: f * 0.045 })).connect(pita.frequency)
  getar.connect(new GainNode(c, { gain: 0.38 })).connect(gema.gain)
  keras.gain.setValueAtTime(0, t)
  keras.gain.linearRampToValueAtTime(anak ? 0.3 : 0.36, t + 0.06)
  keras.gain.setValueAtTime(anak ? 0.3 : 0.36, t + lama * 0.6)
  keras.gain.linearRampToValueAtTime(0, t + lama)
  for (const [pusat, kuat, q] of anak ? [[820, 1, 4], [1900, 0.6, 6], [3100, 0.25, 7]] : [[620, 1, 4], [1450, 0.6, 6], [2600, 0.25, 7]]) pita.connect(new BiquadFilterNode(c, { type: 'bandpass', frequency: pusat, Q: q })).connect(new GainNode(c, { gain: kuat })).connect(gema)
  gema.connect(keras).connect(ke)
  for (const o of [pita, getar]) { o.start(t); o.stop(t + lama + 0.05) }
}
/** Membunyikan satu bunyi pada waktu t. Dipisah dari kelasnya supaya bisa diperiksa tanpa pengeras suara. */
export function bunyikan(c: BaseAudioContext, ke: AudioNode, b: Bunyi, t: number) {
  if (b === 'embik' || b === 'embik-anak') return embikan(c, ke, t, b === 'embik-anak')
  if (b === 'langkah' || b === 'api' || b === 'teguk') {
    const [awal, akhir, lama, kuat, naik, q] = DESIS[b], s = derau(c, lama), acak = 0.85 + Math.random() * 0.3, saring = new BiquadFilterNode(c, { type: 'bandpass', Q: q }), keras = new GainNode(c, { gain: 0 })
    saring.frequency.setValueAtTime(awal * acak, t)
    saring.frequency.exponentialRampToValueAtTime(akhir * acak, t + lama)
    keras.gain.setValueAtTime(0, t)
    keras.gain.linearRampToValueAtTime(kuat * acak, t + naik)
    keras.gain.exponentialRampToValueAtTime(0.001, t + lama)
    s.connect(saring).connect(keras).connect(ke)
    return s.start(t)
  }
  for (const [jeda, f, lama, kuat] of KETUK[b]) {
    const s = derau(c, lama), keras = new GainNode(c, { gain: kuat * 1.6 })
    keras.gain.setValueAtTime(kuat * 1.6, t + jeda)
    keras.gain.exponentialRampToValueAtTime(kuat * 1.6 * Math.exp(-7), t + jeda + lama)
    s.connect(keras).connect(new BiquadFilterNode(c, { type: 'bandpass', frequency: f, Q: 7 })).connect(ke)
    s.start(t + jeda)
  }
}

/** Suara angin dan ketukan yang dibuat langsung di browser. Tanpa berkas audio dan tanpa musik. */
export class Angin {
  private aktif = false
  private ctx?: AudioContext
  private keluar?: GainNode
  private jalan: AudioScheduledSourceNode[] = []

  /** Bunyi pendek sebagai jawaban atas sentuhan pemain, dan bunyi hewan serta langkah di sekitarnya. */
  ketuk(b: Bunyi) {
    const c = this.ctx
    if (!c || !this.aktif) return
    bunyikan(c, saluran('alam'), b, c.currentTime)
  }
  /** Angin dipelankan saat ayat dibaca. */
  hening(ya: boolean) { if (this.ctx && this.keluar) this.keluar.gain.setTargetAtTime(ya || !this.aktif ? 0 : 0.16, this.ctx.currentTime, 1.2) }

  nyala(ya: boolean) {
    this.aktif = ya
    if (ya && !this.ctx) this.siapkan()
    if (!this.ctx || !this.keluar) return
    if (ya) bangunkan()
    this.keluar.gain.setTargetAtTime(ya ? 0.16 : 0, this.ctx.currentTime, 0.6)
  }

  private siapkan() {
    const c = (this.ctx = konteks()), n = c.sampleRate * 4, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0)
    let b = 0
    for (let i = 0; i < n; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5 }
    // Ujung dan awal rekaman dipadukan supaya pengulangannya tidak terdengar.
    for (let i = 0, m = c.sampleRate / 2; i < m; i++) d[i] = d[i] * (i / m) + d[n - m + i] * (1 - i / m)
    const sumber = new AudioBufferSourceNode(c, { buffer: buf, loop: true, loopEnd: 3.5 })
    const saring = new BiquadFilterNode(c, { type: 'bandpass', frequency: 420, Q: 0.6 })
    this.keluar = new GainNode(c, { gain: 0 })
    for (const [f, kuat] of [[0.07, 170], [0.19, 80]]) {
      const lfo = new OscillatorNode(c, { frequency: f })
      lfo.connect(new GainNode(c, { gain: kuat })).connect(saring.frequency)
      lfo.start()
      this.jalan.push(lfo)
    }
    sumber.connect(saring).connect(this.keluar).connect(saluran('alam'))
    sumber.start()
    this.jalan.push(sumber)
  }

  /** Context-nya dipakai bersama narator, jadi yang dihentikan hanya anginnya. */
  buang() { this.jalan.forEach((s) => s.stop()); this.keluar?.disconnect() }
}
