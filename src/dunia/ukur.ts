/**
 * Pencatat kelancaran untuk mencoba game di HP. Hanya tampil kalau alamatnya diakhiri `?ukur`.
 * HP yang kepanasan memperlambat dirinya sendiri, jadi yang penting perbandingan sekarang dengan menit pertama.
 */
export function buatPencatat() {
  if (!new URLSearchParams(location.search).has('ukur')) return null
  const o = document.createElement('output')
  o.style.cssText = 'position:fixed;top:76px;left:12px;z-index:60;pointer-events:none;font:12px/1.5 monospace;white-space:pre;padding:2px 8px;border-radius:6px;background:#000a;color:#fff'
  document.body.append(o)
  const mulai = performance.now(), awal = { n: 0, ms: 0 }, kini = { n: 0, ms: 0 }
  return {
    /** batas = jeda antargambar yang ditetapkan perangkatnya, atau 0. */
    catat(ms: number, rasio: number, halus: boolean, batas: number) {
      // Jeda panjang berarti layarnya sempat ditinggal, bukan tersendat.
      if (ms > 1000) return
      const lama = performance.now() - mulai
      if (lama > 5000 && lama < 65_000) { awal.n++; awal.ms += ms }
      kini.n++; kini.ms += ms
      if (kini.ms < 2000) return
      const laju = (h: typeof kini) => (h.n ? Math.round((h.n * 1000) / h.ms) : '-')
      o.textContent = `${laju(kini)} gambar/detik (menit pertama ${laju(awal)})\nketajaman ${rasio.toFixed(2)} · halus ${halus ? 'nyala' : 'mati'} · ${Math.floor(lama / 60_000)} menit${batas ? `\nHP membatasi ke ${Math.round(1000 / batas)} gambar/detik` : ''}`
      kini.n = kini.ms = 0
    },
    buang() { o.remove() },
  }
}
