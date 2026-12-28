type Terima = {
  tekan(x: number, y: number): void
  /** naik dan kanan = pergeseran sejak panggilan terakhir, dibagi tinggi layar. */
  geser(x: number, y: number, naik: number, kanan: number): void
  /** ketuk = jari hampir tidak bergeser sejak menyentuh layar. */
  lepas(ketuk: boolean): void
  /** Enter atau spasi. */
  langkah(spasi: boolean): void
  aksi(a: AksiUnta): void
  lari(ya: boolean): void
  /** Berganti antara melihat unta dari belakang dan dari punggungnya. */
  pandangan(): void
  peta(): void
}
export type AksiUnta = 'duduk' | 'makan' | 'elus' | 'lari'
const TOMBOL: Record<string, [number, number]> = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }

/** Semua bisa dimainkan dengan satu jari. Papan tombol hanya jalan tambahan. */
export class Kendali {
  aktif = false
  private tombol = new Set<string>()
  private jari: { id: number; x: number; y: number; x0: number; y0: number; jauh: boolean; sejak: number } | null = null
  private henti = new AbortController()

  constructor(kanvas: HTMLElement, private terima: Terima) {
    const o = { signal: this.henti.signal }
    addEventListener('keydown', (e) => {
      if (!this.aktif || e.ctrlKey || e.metaKey || e.altKey) return
      if (TOMBOL[e.code]) { e.preventDefault(); this.tombol.add(e.code) }
      // Enter dan spasi milik tombol HTML yang sedang difokuskan, bukan milik dunia 3D.
      else if ((e.code === 'Enter' || e.code === 'Space') && !e.repeat && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); terima.langkah(e.code === 'Space') }
      else if (!e.repeat && (e.code === 'KeyE' || e.code === 'KeyQ')) terima.aksi(e.code === 'KeyE' ? 'makan' : 'elus')
      else if (!e.repeat && e.code === 'KeyV') terima.pandangan()
      else if (!e.repeat && e.code === 'KeyM') terima.peta()
      else if (!e.repeat && e.key === 'Shift') terima.lari(true)
    }, o)
    addEventListener('keyup', (e) => { this.tombol.delete(e.code); if (e.key === 'Shift') terima.lari(false) }, o)
    addEventListener('blur', () => this.lepas(), o)
    kanvas.addEventListener('pointerdown', (e) => {
      // Jari kedua diabaikan, karena anak kecil sering tidak sengaja menempelkan telapak tangan.
      if (!this.aktif || this.jari) return
      kanvas.setPointerCapture(e.pointerId)
      this.jari = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, jauh: false, sejak: performance.now() }
      terima.tekan(e.clientX, e.clientY)
    }, o)
    kanvas.addEventListener('pointermove', (e) => {
      const j = this.jari
      if (j?.id !== e.pointerId) return
      const naik = (j.y - e.clientY) / kanvas.clientHeight, kanan = (e.clientX - j.x) / kanvas.clientHeight
      j.x = e.clientX
      j.y = e.clientY
      j.jauh ||= Math.hypot(j.x - j.x0, j.y - j.y0) > 14
      if (j.jauh) terima.geser(j.x, j.y, naik, kanan)
    }, o)
    const usai = (e: PointerEvent) => {
      if (this.jari?.id !== e.pointerId) return
      const ketuk = !this.jari.jauh && e.type === 'pointerup'
      this.jari = null
      terima.lepas(ketuk)
    }
    kanvas.addEventListener('pointerup', usai, o)
    kanvas.addEventListener('pointercancel', usai, o)
  }

  lepas() {
    this.tombol.clear()
    if (!this.jari) return
    this.jari = null
    this.terima.lepas(false)
  }
  /** Letak jari yang sedang menahan layar. */
  get tahan() { return this.jari }
  /** Arah dari papan tombol: x ke kanan, y ke depan. */
  arah() {
    let x = 0, y = 0
    for (const k of this.tombol) { x += TOMBOL[k][0]; y += TOMBOL[k][1] }
    return { x: Math.sign(x), y: Math.sign(y) }
  }
  buang() { this.henti.abort() }
}
