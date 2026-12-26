// Mengunduh teks sumber (edisi cetak di Shamela, terjemahan HadeethEnc, ayat QuranEnc)
// lalu menyimpannya ke data/sumber. Kutipan di game diuji terhadap berkas-berkas ini.
import { writeFile, mkdir } from 'node:fs/promises'

const DIR = new URL('../data/sumber/', import.meta.url)
const EDISI = {
  1681: 'Shahih al-Bukhari, cetakan Sulthaniyyah (Bulaq, 1311 H)',
  1727: "Shahih Muslim, tahqiq Muhammad Fuad 'Abdul Baqi",
  1673: 'Fathul Bari, Ibnu Hajar, cetakan Salafiyyah',
}
// [nama berkas, id buku Shamela, halaman Shamela, penanda yang wajib ada di teks]
const SHAMELA = [
  ['bukhari-3', 1681, 12, '٣ - '],
  ['bukhari-4', 1681, 13, '٤ - '],
  ['bukhari-3902', 1681, 5896, '٣٩٠٢ - '],
  ['bukhari-4922', 1681, 7301, '٤٩٢٢ - '],
  ['bukhari-4953', 1681, 7370, '٤٩٥٣ - '],
  ['bukhari-6982', 1681, 10424, '٦٩٨٢ - '],
  ['muslim-35', 1727, 120, '(٣٥)'],
  ['muslim-160', 1727, 352, '(١٦٠)'],
  ['muslim-161', 1727, 357, 'بحراء شهرا'],
  ['muslim-2277', 1727, 5873, '(٢٢٧٧)'],
  ['fath-1-23', 1673, 509, 'فلق'],
  ['fath-1-24', 1673, 510, 'زملوني'],
  ['fath-1-26', 1673, 512, 'الناموس'],
  ['fath-1-28', 1673, 514, 'المدثر'],
  ['fath-8-679', 1673, 5026, 'وثيابك فطهر'],
]
const HADEETHENC = [66303, 66304, 10975]
const SURAH = [[96, 5], [74, 5]]

const ambil = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(25_000) })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r
}
const entitas = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', laquo: '«', raquo: '»' }
const polos = (h) =>
  h.replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&#x([\da-f]+);/gi, (_, d) => String.fromCodePoint(parseInt(d, 16)))
    .replace(/&(\w+);/g, (m, k) => entitas[k] ?? m)
    .replace(/\s+/g, ' ')
    .trim()
export const tanpaHarakat = (t) => t.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u0640\u06d6-\u06ed]/g, '')
const angka = (t) => t.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
const simpan = (nama, isi) => writeFile(new URL(nama + '.json', DIR), JSON.stringify(isi, null, 2) + '\n')

async function shamela([nama, buku, hal, penanda]) {
  const url = `https://shamela.ws/book/${buku}/${hal}`
  const h = await (await ambil(url)).text()
  const judul = angka(h.match(/<title>(.*?)<\/title>/)?.[1] ?? '')
  const [, juz, halaman] = judul.match(/ج(\d+) - ص(\d+)/) ?? []
  const teks = polos(h.match(/<div class="nass[^"]*"[^>]*>([\s\S]*)/)?.[1] ?? '').split('تحميل الصفحة')[0].trim()
  if (!juz || !tanpaHarakat(teks).includes(penanda)) throw new Error(`Isi ${nama} tidak sesuai penanda (${url})`)
  await simpan(nama, { edisi: EDISI[buku], juz: +juz, halaman: +halaman, url, teks })
}
async function hadeethenc(id) {
  const d = await (await ambil(`https://hadeethenc.com/api/v1/hadeeths/one/?id=${id}&language=id`)).json()
  await simpan(`hadeethenc-${id}`, {
    penerbit: 'HadeethEnc.com', url: `https://hadeethenc.com/id/browse/hadith/${id}`,
    takhrij: d.attribution, derajat: d.grade, teks: d.hadeeth.replace(/\s+/g, ' ').trim(),
  })
}
async function surah([nomor, sampai]) {
  const [arab, enc, daftar] = await Promise.all([
    ambil(`https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${nomor}`).then((r) => r.json()),
    ambil(`https://quranenc.com/api/v1/translation/sura/indonesian_affairs/${nomor}`).then((r) => r.json()),
    ambil('https://quranenc.com/api/v1/translations/list/id').then((r) => r.json()),
  ])
  const n = (t) => t.replace(/[^\u0621-\u064a\u0671 ]/g, '').replace(/[ىـ]/g, (c) => (c === 'ى' ? 'ي' : '')).trim()
  const ayat = arab.verses.slice(0, sampai).map((v, i) => {
    if (n(v.text_uthmani) !== n(enc.result[i].arabic_text)) throw new Error(`Teks ayat ${v.verse_key} berbeda antar sumber`)
    return { kunci: v.verse_key, arab: v.text_uthmani.trim(), arti: enc.result[i].translation }
  })
  const versi = daftar.translations.find((t) => t.key === 'indonesian_affairs').version
  await simpan(`quran-${nomor}`, {
    arab: 'Quran.com (Utsmani)', terjemah: `Kementerian Agama RI, lewat QuranEnc.com versi ${versi}`,
    url: `https://quranenc.com/id/browse/indonesian_affairs/${nomor}`, ayat,
  })
}

await mkdir(DIR, { recursive: true })
const hasil = await Promise.allSettled([...SHAMELA.map(shamela), ...HADEETHENC.map(hadeethenc), ...SURAH.map(surah)])
const gagal = hasil.filter((h) => h.status === 'rejected')
gagal.forEach((g) => console.error('GAGAL', g.reason.message))
console.log(`${hasil.length - gagal.length} dari ${hasil.length} sumber tersimpan`)
process.exit(gagal.length ? 1 : 0)
