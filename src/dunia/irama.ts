/** Banyaknya gambar yang dilewati saat menguji. Yang pertama masih menunggu pekerjaan sebelumnya, jadi tidak dihitung. */
const BUANG = 3, CONTOH = 4
/**
 * Jeda antargambar yang ditetapkan perangkatnya sendiri, dalam milidetik. 0 = tidak dibatasi.
 * Disimpan di luar dunianya, supaya tidak perlu diuji lagi di setiap babak.
 */
let batas = 0

/**
 * Menjaga kelancaran, dan membedakan dua hal yang dari luar tampak sama: perangkat yang kewalahan, dan perangkat yang membatasi diri.
 * iPhone dalam Mode Daya Rendah hanya memberi 30 gambar per detik, seringan apa pun gamenya. Mengurangi kualitas gambar di sana tidak ada gunanya.
 * Cara membedakannya: berhenti menggambar sebentar. Kalau jedanya tetap panjang, bukan gambarnya yang berat.
 */
export function buatIrama() {
  let lambat = batas || 16, hitung = 0, uji: number[] | null = null
  return {
    get batas() { return batas },
    /** Mulai menilai dari awal, misalnya setelah pemain mengubah pengaturannya. */
    ulang() { lambat = batas || 16; uji = null },
    /** Dipanggil tiap gambar dengan jeda sejak gambar sebelumnya. bisaTurun = masih ada yang bisa diringankan. 'lewati' = jangan menggambar dulu, sedang diuji. */
    catat(ms: number, bisaTurun: boolean): 'gambar' | 'lewati' | 'turunkan' {
      // Jeda panjang berarti layarnya sempat ditinggal, bukan tersendat.
      if (ms > 400) { uji = null; return 'gambar' }
      if (uji) {
        if (uji.push(ms) < BUANG + CONTOH) return 'lewati'
        const kosong = uji.slice(BUANG).sort((a, b) => a - b)[CONTOH / 2], berat = lambat > kosong * 1.25
        batas = kosong > 25 ? kosong : 0
        this.ulang()
        return berat ? 'turunkan' : 'gambar'
      }
      if (++hitung < 60) return 'gambar'
      lambat = lambat * 0.96 + ms * 0.04
      // Batasnya sudah dicabut, misalnya karena HP-nya diisi daya.
      if (lambat < batas * 0.7) batas = 0
      if (!bisaTurun || hitung % 90 || lambat < Math.max(30, batas * 1.25)) return 'gambar'
      uji = []
      return 'lewati'
    },
  }
}
