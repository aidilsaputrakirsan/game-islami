import { jepit } from './acak'

const TOMBOL: Record<string, [number, number, number]> = {
  KeyW: [0, 1, 0], ArrowUp: [0, 1, 0], KeyS: [0, -1, 0], ArrowDown: [0, -1, 0],
  KeyA: [-1, 0, 0], KeyD: [1, 0, 0], ArrowLeft: [0, 0, 1], ArrowRight: [0, 0, -1],
}

/** Papan tombol, seret tetikus, dan layar sentuh. Sentuhan di kiri untuk berjalan, di kanan untuk melihat. */
export class Kendali {
  yaw = 0
  pitch = 0
  aktif = false
  private tekan = new Set<string>()
  private lihat: { id: number; x: number; y: number } | null = null
  private tuas: { id: number; x: number; y: number; dx: number; dy: number } | null = null
  private henti = new AbortController()

  constructor(kanvas: HTMLElement, private onTuas: (t: { x: number; y: number; dx: number; dy: number } | null) => void) {
    const o = { signal: this.henti.signal }
    addEventListener('keydown', (e) => {
      if (!this.aktif || e.ctrlKey || e.metaKey || e.altKey) return
      if (TOMBOL[e.code]) e.preventDefault()
      if (TOMBOL[e.code] || e.key === 'Shift') this.tekan.add(e.key === 'Shift' ? 'Shift' : e.code)
    }, o)
    addEventListener('keyup', (e) => this.tekan.delete(e.key === 'Shift' ? 'Shift' : e.code), o)
    addEventListener('blur', () => this.lepas(), o)
    kanvas.addEventListener('pointerdown', (e) => {
      if (!this.aktif) return
      kanvas.setPointerCapture(e.pointerId)
      if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45 && !this.tuas) {
        this.tuas = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }
        this.onTuas(this.tuas)
      } else if (!this.lihat) this.lihat = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }, o)
    kanvas.addEventListener('pointermove', (e) => {
      if (this.tuas?.id === e.pointerId) {
        const x = e.clientX - this.tuas.x, y = e.clientY - this.tuas.y, k = Math.min(1, 52 / (Math.hypot(x, y) || 1))
        this.tuas.dx = (x * k) / 52
        this.tuas.dy = (y * k) / 52
        this.onTuas({ ...this.tuas })
      } else if (this.lihat?.id === e.pointerId) {
        const peka = e.pointerType === 'mouse' ? 0.0042 : 0.006
        this.yaw -= (e.clientX - this.lihat.x) * peka
        this.pitch = jepit(this.pitch - (e.clientY - this.lihat.y) * peka, -1.1, 1.2)
        this.lihat.x = e.clientX
        this.lihat.y = e.clientY
      }
    }, o)
    const selesai = (e: PointerEvent) => {
      if (this.tuas?.id === e.pointerId) { this.tuas = null; this.onTuas(null) }
      if (this.lihat?.id === e.pointerId) this.lihat = null
    }
    kanvas.addEventListener('pointerup', selesai, o)
    kanvas.addEventListener('pointercancel', selesai, o)
  }

  lepas() {
    this.tekan.clear()
    this.lihat = this.tuas = null
    this.onTuas(null)
  }

  /** Arah gerak setempat: x ke kanan, maju ke depan. Nilainya paling besar 1. */
  baca(dt: number) {
    let x = this.tuas?.dx ?? 0, maju = -(this.tuas?.dy ?? 0), putar = 0
    for (const k of this.tekan) { const t = TOMBOL[k]; if (t) { x += t[0]; maju += t[1]; putar += t[2] } }
    this.yaw += putar * 2.3 * dt
    const p = Math.hypot(x, maju)
    if (p > 1) { x /= p; maju /= p }
    return { x, maju, lari: this.tekan.has('Shift') || Math.hypot(this.tuas?.dx ?? 0, this.tuas?.dy ?? 0) > 0.95 }
  }

  buang() { this.henti.abort() }
}
