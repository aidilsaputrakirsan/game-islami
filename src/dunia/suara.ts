/** Suara angin yang dibuat langsung di browser. Tanpa berkas audio dan tanpa musik. */
export class Angin {
  private ctx?: AudioContext
  private keluar?: GainNode

  nyala(ya: boolean) {
    if (ya && !this.ctx) this.siapkan()
    if (!this.ctx || !this.keluar) return
    if (ya) void this.ctx.resume()
    this.keluar.gain.setTargetAtTime(ya ? 0.16 : 0, this.ctx.currentTime, 0.6)
  }

  private siapkan() {
    const c = (this.ctx = new AudioContext()), n = c.sampleRate * 4, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0)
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
    }
    sumber.connect(saring).connect(this.keluar).connect(c.destination)
    sumber.start()
  }

  buang() { void this.ctx?.close() }
}
