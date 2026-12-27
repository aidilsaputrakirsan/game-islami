import { bangunkan, konteks, saluran } from '../audio'

export type Bunyi = 'angkat' | 'taruh' | 'keliru' | 'selesai' | 'gosok'
/** Ketukan kayu: [jeda detik, frekuensi, lama, kuat]. Sengaja tidak bernada seperti musik. */
const KETUK: Record<Bunyi, [number, number, number, number][]> = {
  angkat: [[0, 900, 0.05, 0.5]],
  taruh: [[0, 420, 0.11, 1]],
  keliru: [[0, 190, 0.13, 0.7], [0.13, 170, 0.13, 0.5]],
  gosok: [[0, 1500, 0.12, 0.22]],
  selesai: [[0, 520, 0.09, 0.9], [0.12, 520, 0.09, 0.9], [0.24, 640, 0.14, 1]],
}

/** Suara angin dan ketukan yang dibuat langsung di browser. Tanpa berkas audio dan tanpa musik. */
export class Angin {
  private aktif = false
  private ctx?: AudioContext
  private keluar?: GainNode
  private jalan: AudioScheduledSourceNode[] = []

  /** Bunyi pendek sebagai jawaban atas sentuhan pemain. */
  ketuk(b: Bunyi) {
    const c = this.ctx
    if (!c || !this.aktif) return
    for (const [jeda, f, lama, kuat] of KETUK[b]) {
      const t = c.currentTime + jeda, n = Math.ceil(c.sampleRate * lama), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0)
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-7 * i) / n)
      const s = new AudioBufferSourceNode(c, { buffer: buf })
      s.connect(new BiquadFilterNode(c, { type: 'bandpass', frequency: f, Q: 7 })).connect(new GainNode(c, { gain: kuat * 1.6 })).connect(saluran('alam'))
      s.start(t)
    }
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
