// Mengunduh teks sumber (edisi cetak di Shamela, terjemahan HadeethEnc, Islam Q&A, dan hadithprophet.com, ayat QuranEnc)
// lalu menyimpannya ke data/sumber. Kutipan di game diuji terhadap berkas-berkas ini.
import { writeFile, mkdir } from 'node:fs/promises'

const DIR = new URL('../data/sumber/', import.meta.url)
const EDISI = {
  1681: 'Shahih al-Bukhari, cetakan Sulthaniyyah (Bulaq, 1311 H)',
  1727: "Shahih Muslim, tahqiq Muhammad Fuad 'Abdul Baqi",
  1673: 'Fathul Bari, Ibnu Hajar, cetakan Salafiyyah',
  1711: "Al-Minhaj Syarh Shahih Muslim, an-Nawawi, cetakan Dar Ihya' at-Turats al-'Arabi (1392 H)",
  97932: "Ma Sya'a wa Lam Yatsbut fis Sirah an-Nabawiyyah, Muhammad al-'Awsyan",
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
  // Bab 1
  ['muslim-2276', 1727, 5872, '(٢٢٧٦)'],
  ['muslim-1162', 1727, 2671, 'ذاك يوم ولدت فيه'],
  ['bukhari-3532', 1681, 5448, '٣٥٣٢ - '],
  ['bukhari-5101', 1681, 7601, '٥١٠١ - '],
  // Nomor di halaman Shamela salah ketik menjadi 161, jadi penandanya memakai isi haditsnya.
  ['muslim-162', 1727, 361, 'يلعب مع الغلمان'],
  ['muslim-976', 1727, 2191, '(٩٧٦)'],
  ['nawawi-8-52', 1711, 1698, 'الاثنين دون الخميس'],
  ['nawawi-2-217', 1711, 461, 'المرضعة'],
  ['nawawi-7-45', 1711, 1456, 'سبب زيارته'],
  ['fath-9-144', 1673, 5233, 'كانت مولاة لأبي لهب'],
  ['awsyan-6', 97932, 5, 'لا خلاف أنه ولد بجوف مكة'],
  ['awsyan-7', 97932, 6, 'ستة أقوال'],
  // Bab 2
  ['bukhari-2262', 1681, 3586, '٢٢٦٢ - '],
  ['bukhari-7', 1681, 16, '٧ - '],
  ['bukhari-364', 1681, 618, '٣٦٤ - '],
  ['bukhari-1664', 1681, 2669, '١٦٦٤ - '],
  ['bukhari-3820', 1681, 5790, '٣٨٢٠ - '],
  ['muslim-2436', 1727, 6215, '(٢٤٣٦)'],
  ['fath-4-441', 1673, 2731, 'الحكمة في إلهام الأنبياء'],
  ['fath-1-35', 1673, 521, 'تقريرا لهم على صدقه'],
  ['fath-1-474', 1673, 960, 'لما بنوا الكعبة'],
  ['fath-1-475', 1673, 961, 'مصونا عما يستقبح'],
  ['fath-3-516', 1673, 2183, 'الحمس يعني قريشا'],
  ['fath-3-517', 1673, 2184, 'وقفة بعرفة قبل الهجرة'],
  ['fath-7-137', 1673, 3965, 'لا اختلاف فيه بين أهل العلم'],
  ['fath-7-138', 1673, 3966, 'لؤلؤة مجوفة'],
  // Bab 4
  ['bukhari-4770', 1681, 7043, '٤٧٧٠ - '],
  ['muslim-207', 1727, 453, '(٢٠٧)'],
  ['nawawi-3-82', 1711, 562, 'العين والطليعة'],
  ['bukhari-3678', 1681, 5603, '٣٦٧٨ - '],
  ['bukhari-3856', 1681, 5833, '٣٨٥٦ - '],
  ['fath-7-168', 1673, 3996, 'ولم يكن حاضرا للقصة التي وقعت بالطائف'],
  ['bukhari-3876', 1681, 5861, '٣٨٧٦ - '],
  ['bukhari-3905', 1681, 5899, '٣٩٠٥ - '],
  ['bukhari-3877', 1681, 5863, '٣٨٧٧ - '],
  ['fath-7-188', 1673, 4016, 'وكان وقوع ذلك مرتين'],
  ['fath-7-189', 1673, 4017, 'أي إلى المدينة'],
  ['bukhari-1590', 1681, 2555, '١٥٩٠ - '],
  ['fath-7-193', 1673, 4021, 'أصل القصة'],
  ['bukhari-3884', 1681, 5872, '٣٨٨٤ - '],
  ['bukhari-3883', 1681, 5871, '٣٨٨٣ - '],
  ['bukhari-3896', 1681, 5889, '٣٨٩٦ - '],
  ['awsyan-67', 97932, 66, 'لم ترد هذه التسمية'],
  ['muslim-1795', 1727, 4594, '(١٧٩٥)'],
  ['muslim-1552', 1727, 3900, '(١٥٥٢)'],
  ['fath-6-316', 1673, 3510, 'بيان شفقة النبي'],
  ['bukhari-3887', 1681, 5878, '٣٨٨٧ - '],
  ['bukhari-3886', 1681, 5876, '٣٨٨٦ - '],
  ['fath-7-197', 1673, 4025, 'وقعا في ليلة واحدة في اليقظة'],
  ['bukhari-3889', 1681, 5881, '٣٨٨٩ - '],
  ['fath-7-221', 1673, 4049, 'وقع بيننا الميثاق'],
  // Bab 5
  ['bukhari-3907', 1681, 5901, '٣٩٠٧ - '],
  ['bukhari-2979', 1681, 4718, '٢٩٧٩ - '],
  ['fath-7-11', 1673, 3839, 'ولا يقدح ذلك في التوكل'],
  ['fath-7-236', 1673, 4064, 'شقت نطاقها نصفين'],
  ['bukhari-3653', 1681, 5576, '٣٦٥٣ - '],
  ['nawawi-15-149', 1711, 3420, 'ثالثهما بالنصر والمعونة'],
  ['awsyan-81', 97932, 80, 'أما بيض حمامتين على الغار'],
  ['fath-7-238', 1673, 4066, 'إنما سمي خريتا'],
  ['bukhari-2891', 1681, 4586, '٢٨٩١ - '],
  ['bukhari-3906', 1681, 5900, '٣٩٠٦ - '],
  ['fath-7-242', 1673, 4070, 'فلم يرزآني'],
  ['awsyan-85', 97932, 84, 'وهذا مرسل الحسن'],
  ['fath-7-243', 1673, 4071, 'ومنازلهم بقباء'],
  ['bukhari-3925', 1681, 5918, '٣٩٢٥ - '],
  ['bukhari-3934', 1681, 5929, '٣٩٣٤ - '],
  ['fath-7-244', 1673, 4072, 'فعرف الناس'],
  ['bukhari-428', 1681, 720, '٤٢٨ - '],
  ['fath-7-246', 1673, 4074, 'الطوب المعمول من الطين'],
  ['bukhari-3780', 1681, 5733, '٣٧٨٠ - '],
  ['fath-7-270', 1673, 4098, 'ليذهب عنهم وحشة الغربة'],
  // Dasar gambar Ka'bah dan masjid di Bab 5.
  ['bukhari-446', 1681, 751, '٤٤٦ - '],
  ['bukhari-1592', 1681, 2559, '١٥٩٢ - '],
  ['muslim-1333', 1727, 3169, 'ولجعلت بابها بالأرض'],
  ['bukhari-1584', 1681, 2546, '١٥٨٤ - '],
  ['bukhari-1605', 1681, 2582, '١٦٠٥ - '],
  ['bukhari-3364', 1681, 5226, '٣٣٦٤ - '],
  ['fath-3-442', 1673, 2109, 'ثمانية عشر ذراعا'],
  ['fath-3-448', 1673, 2115, 'ولم يزل الحجر موجودا'],
  // Tumbuhan di daerah Makkah.
  ['bukhari-1834', 1681, 2933, '١٨٣٤ - '],
  ['bukhari-1889', 1681, 3017, '١٨٨٩ - '],
  ['fath-4-49', 1673, 2339, 'نبت معروف عند أهل مكة طيب الريح'],
  // Membantu seorang ibu membawa air di Bab 1.
  ['bukhari-5971', 1681, 8942, '٥٩٧١ - '],
  ['muslim-2548', 1727, 6435, '(٢٥٤٨)'],
  ['fath-10-402', 1673, 6163, 'والصواب الأول'],
  ['nawawi-16-102', 1711, 3593, 'كثرة تعبها عليه'],
  ['bukhari-344', 1681, 588, '٣٤٤ - '],
  ['fath-1-452', 1673, 938, 'قربة كبيرة'],
  // Mengembalikan barang temuan di Bab 2, serta pohon siwak dan unta yang bisa dilihat dari dekat.
  ['bukhari-2427', 1681, 3849, '٢٤٢٧ - '],
  ['muslim-1722', 1727, 4442, 'ولتكن وديعة عندك'],
  ['nawawi-12-21', 1711, 2589, 'عفاص'],
  ['fath-5-79', 1673, 2861, 'مالك'],
  ['bukhari-5453', 1681, 8155, '٥٤٥٣ - '],
  ['bukhari-2372', 1681, 3763, '٢٣٧٢ - '],
  // Naik bertakbir dan turun bertasbih di Bab 3, menyingkirkan gangguan dari jalan, dan Gunung Hira yang bisa dilihat dari lembah.
  ['bukhari-2992', 1681, 4739, '٢٩٩٢ - '],
  ['bukhari-2993', 1681, 4741, '٢٩٩٣ - '],
  ['fath-6-135', 1673, 3329, 'كراهية رفع الصوت بالدعاء والذكر'],
  ['fath-6-136', 1673, 3330, 'المهلب'],
  ['nawawi-2-6', 1711, 250, 'إماطة الأذى'],
  ['muslim-2417', 1727, 6182, '(٢٤١٧)'],
  // Bab 4: bercerita apa adanya, menanam, membereskan tenda di malam hari, pohon kurma, dan bintang.
  ['bukhari-6094', 1681, 9128, '٦٠٩٤ - '],
  ['nawawi-16-160', 1711, 3651, 'حث على تحري الصدق'],
  ['bukhari-2320', 1681, 3684, '٢٣٢٠ - '],
  ['burung-muslim-1552', 1727, 3903, 'من غرس هذا النخل'],
  ['nawawi-10-213', 1711, 2318, 'فضيلة الغرس'],
  ['muslim-2012', 1727, 5182, '(٢٠١٢)'],
  ['bukhari-3280', 1681, 5130, '٣٢٨٠ - '],
  ['nawawi-13-185', 1711, 2993, 'جمل من أنواع الخير'],
  ['nawawi-13-187', 1711, 2995, 'القناديل المعلقة'],
  ['fath-6-356', 1673, 3550, 'الإرشاد إلى المصلحة'],
  ['bukhari-61', 1681, 116, '٦١ - '],
  // Isra dan Mi'raj, dan waktu shalat. Muslim 162 punya beberapa riwayat, dan yang panjang ini ada di halaman lain.
  ['isra-muslim-162', 1727, 359, 'أتيت بالبراق'],
  ['nawawi-2-211', 1711, 455, 'فربطته بالحلقة'],
  ['bukhari-349', 1681, 597, 'هي خمس وهي خمسون'],
  ['muslim-612', 1727, 1329, '(٦١٢)'],
  ['muslim-613', 1727, 1332, 'حين غاب الشفق'],
  ['nawawi-5-110', 1711, 1053, 'مثله غير الظل الذي يكون عند الزوال'],
  ['bukhari-528', 1681, 886, '٥٢٨ - '],
  ['fath-2-11', 1673, 1090, 'وجه التمثيل'],
  ['fath-2-12', 1673, 1091, 'اجتنبت الكبائر'],
  // Pakaian dan adab sehari-hari, untuk orang-orang di jalan.
  ['bukhari-12', 1681, 27, '١٢ - '],
  ['bukhari-481', 1681, 811, '٤٨١ - '],
  ['bukhari-1542', 1681, 2484, '١٥٤٢ - '],
  ['bukhari-2072', 1681, 3298, '٢٠٧٢ - '],
  ['bukhari-2076', 1681, 3303, '٢٠٧٦ - '],
  ['bukhari-2363', 1681, 3751, '٢٣٦٣ - '],
  ['bukhari-2442', 1681, 3878, '٢٤٤٢ - '],
  ['bukhari-2989', 1681, 4733, '٢٩٨٩ - '],
  ['bukhari-4758', 1681, 7024, '٤٧٥٨ - '],
  ['bukhari-4759', 1681, 7025, '٤٧٥٩ - '],
  ['bukhari-5392', 1681, 8056, '٥٣٩٢ - '],
  ['bukhari-5813', 1681, 8701, '٥٨١٣ - '],
  ['bukhari-5857', 1681, 8767, '٥٨٥٧ - '],
  ['bukhari-6018', 1681, 9017, '٦٠١٨ - '],
  ['bukhari-6021', 1681, 9022, '٦٠٢١ - '],
  ['bukhari-6232', 1681, 9331, '٦٢٣٢ - '],
]
const HADEETHENC = [66303, 66304, 10975, 10859, 6077, 10862, 6219, 11176, 11159, 3410, 3447, 4182, 6048, 6206, 6207, 6468, 5504, 3911, 8925, 10596, 4968]
// Untuk hadits Muslim yang belum diterjemahkan HadeethEnc. [nomor artikel, hadits yang dikutip, awal kutipan, akhir kutipan]
const ISLAMQA = [
  [147601, 'Shahih Muslim 1162', 'Diriwayatkan dari Abu Qatadah', '(HR. Muslim, no. 1162)'],
  [11890, 'Shahih Muslim 976', '“Nabi shallallahu ‘alaihi wasallam pernah melakukan ziarah kubur', 'dan Ahmad)'],
]
// Untuk hadits Bukhari dan Muslim yang belum ada di HadeethEnc dan Islam Q&A. Situs ini tidak menyebut nama penerjemahnya,
// jadi penggalan yang dipakai dibandingkan dulu dengan teks Arabnya. [nomor halaman, nomor hadits di Shahih al-Bukhari]
// Penomoran Shahih Muslim di situs ini berbeda, jadi yang dicatat: nomor cetakan 'Abdul Baqi, nomor di situs, dan isi Arab yang wajib ada.
const HADITHPROPHET = [
  [34569, 3905], [30959, 7], [31304, 364], [32506, 1664], [35350, 4770], [34540, 3876], [32440, 1590], [34551, 3887], [34553, 3889],
  [50606, 1795, 4653, 'من أصلابهم من يعبد الله وحده'],
  [34570, 3907], [34449, 3780],
]
// Untuk Muslim 162 tentang Isra, yang belum ada di tiga situs di atas. [nomor halaman, sisa alamatnya, hadits yang dikutip, potongan teks Arab yang wajib ada, awal kutipan, akhir kutipan]
const ALMANHAJ = [
  [2329, 'isra-dan-miraj', 'Shahih Muslim 162', 'فصليت فيه ركعتين', '“Aku diberi Buraq', 'sesuai dengan fithrah'],
]
// Bukhari 3906 adalah lanjutan 3905 dari Ibnu Syihab, dan situs ini menerjemahkan keduanya dalam satu halaman bernomor 3905.
const SEKALIAN = { 34569: { nomor: 3906, isiArab: 'جاءنا رسل كفار قريش' } }
// [nomor surat, ayat pertama, ayat terakhir]
const SURAH = [[96, 1, 5], [74, 1, 5], [93, 6, 11], [26, 214, 214], [17, 1, 1], [9, 40, 40], [88, 17, 20], [6, 97, 97]]

const ambil = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(25_000), headers: { 'user-agent': 'Mozilla/5.0' } })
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

// Salah ketik di teks digital Shamela. Bentuk yang benar dipastikan dari sumber lain yang disebut di alasannya.
const RALAT = {
  'muslim-976': { salah: 'صلى النَّبِيُّ ', benar: '', alasan: 'Kata terulang di Shamela. Teks yang benar ada di Syarh an-Nawawi 7/45.' },
  'bukhari-3820': { salah: '﵍', benar: 'عَلَيْهَا السَّلَامَ', alasan: 'Shamela mengganti kata ini dengan satu simbol yang tidak ada di huruf game. Teks lengkapnya ada di Shahih Muslim, juz 4 hlm. 1887.' },
}
async function shamela([nama, buku, hal, penanda]) {
  const url = `https://shamela.ws/book/${buku}/${hal}`
  const h = await (await ambil(url)).text()
  const judul = angka(h.match(/<title>(.*?)<\/title>/)?.[1] ?? '')
  const [, juz, halaman] = judul.match(/(?:ج(\d+) - )?ص(\d+)/) ?? []
  let teks = polos(h.match(/<div class="nass[^"]*"[^>]*>([\s\S]*)/)?.[1] ?? '').split('تحميل الصفحة')[0].trim()
  if (!halaman || !tanpaHarakat(teks).includes(penanda)) throw new Error(`Isi ${nama} tidak sesuai penanda (${url})`)
  const ralat = RALAT[nama]
  if (ralat && !teks.includes(ralat.salah)) throw new Error(`Ralat ${nama} sudah tidak cocok, periksa lagi (${url})`)
  if (ralat) teks = teks.replace(ralat.salah, ralat.benar)
  // Kitab satu jilid tidak punya nomor juz.
  await simpan(nama, { edisi: EDISI[buku], juz: juz ? +juz : undefined, halaman: +halaman, url, ralat, teks })
}
async function hadeethenc(id) {
  const d = await (await ambil(`https://hadeethenc.com/api/v1/hadeeths/one/?id=${id}&language=id`)).json()
  await simpan(`hadeethenc-${id}`, {
    penerbit: 'HadeethEnc.com', url: `https://hadeethenc.com/id/browse/hadith/${id}`,
    takhrij: d.attribution, derajat: d.grade, teks: d.hadeeth.replace(/\s+/g, ' ').trim(),
  })
}
async function islamqa([id, hadits, awal, akhir]) {
  const url = `https://islamqa.info/id/answers/${id}`
  const t = polos((await (await ambil(url)).text()).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
  const a = t.indexOf(awal), b = t.indexOf(akhir, a)
  if (a < 0 || b < 0) throw new Error(`Kutipan ${hadits} tidak ditemukan (${url})`)
  await simpan(`islamqa-${id}`, { penerbit: 'Islam Q&A (islamqa.info)', url, takhrij: hadits, teks: t.slice(a, b + akhir.length) })
}
async function almanhaj([id, sisa, hadits, isiArab, awal, akhir]) {
  const url = `https://almanhaj.or.id/${id}-${sisa}.html`
  const t = polos((await (await ambil(url)).text()).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
  const a = t.indexOf(awal), b = t.indexOf(akhir, a)
  if (a < 0 || b < 0 || !tanpaHarakat(t).includes(isiArab)) throw new Error(`Kutipan ${hadits} tidak ditemukan (${url})`)
  await simpan(`almanhaj-${id}`, { penerbit: 'almanhaj.or.id', url, takhrij: hadits, teks: t.slice(a, b + akhir.length) })
}
async function hadithprophet([id, nomor, diSitus, isiArab]) {
  const url = `https://hadithprophet.com/Hadith-translation-${id}.html`
  const t = polos((await (await ambil(url)).text()).replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '))
  const isi = t.split('ترجمة الحديث باللغة الإندونيسية')[1]?.split('ترجمة الحديث باللغة')[0].trim()
  const kitab = isiArab ? 'Shahih Muslim' : 'Shahih al-Bukhari'
  const cocok = isiArab ? t.includes(`صحيح مسلم › حديث رقم ${diSitus} مترجم`) && tanpaHarakat(t).includes(isiArab) : t.includes(`صحيح البخاري › حديث رقم ${nomor} مترجم`)
  if (!isi || !cocok) throw new Error(`Bukan ${kitab} ${nomor} (${url})`)
  const lagi = SEKALIAN[id]
  if (lagi && !tanpaHarakat(t).includes(lagi.isiArab)) throw new Error(`Isi ${kitab} ${lagi.nomor} tidak ada (${url})`)
  await simpan(`hadithprophet-${id}`, { penerbit: 'hadithprophet.com', url, takhrij: `${kitab} ${nomor}${lagi ? ` dan ${lagi.nomor}` : ''}`, teks: isi })
}
async function surah([nomor, dari, sampai]) {
  const [arab, enc, daftar] = await Promise.all([
    ambil(`https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${nomor}`).then((r) => r.json()),
    ambil(`https://quranenc.com/api/v1/translation/sura/indonesian_affairs/${nomor}`).then((r) => r.json()),
    ambil('https://quranenc.com/api/v1/translations/list/id').then((r) => r.json()),
  ])
  // Tanda waqaf di satu sumber diapit spasi, jadi spasi gandanya dirapatkan dulu. Hamzah panjang di kata seperti al-aayaat ditulis dengan dua kode yang berbeda, padahal hurufnya sama.
  const n = (t) => t.replace(/\u0623\u0653/g, '\u0627').replace(/[^\u0621-\u064a\u0671 ]/g, '').replace(/[ىـ]/g, (c) => (c === 'ى' ? 'ي' : '')).replace(/ +/g, ' ').trim()
  const ayat = arab.verses.slice(dari - 1, sampai).map((v, i) => {
    const e = enc.result[dari - 1 + i]
    if (n(v.text_uthmani) !== n(e.arabic_text)) throw new Error(`Teks ayat ${v.verse_key} berbeda antar sumber`)
    return { kunci: v.verse_key, arab: v.text_uthmani.trim(), arti: e.translation.replace(/\s*\[\d+\]/g, '').trim() }
  })
  const versi = daftar.translations.find((t) => t.key === 'indonesian_affairs').version
  await simpan(`quran-${nomor}`, {
    arab: 'Quran.com (Utsmani)', terjemah: `Kementerian Agama RI, lewat QuranEnc.com versi ${versi}`,
    url: `https://quranenc.com/id/browse/indonesian_affairs/${nomor}`, ayat,
  })
}

// Dijalankan empat sekaligus, supaya situs sumbernya tidak kewalahan. Yang gagal dicoba sampai tiga kali.
// `npm run sumber -- muslim-976 quran-93` hanya mengambil berkas yang disebut.
const minta = process.argv.slice(2)
const tugas = [
  ...SHAMELA.map((t) => [t[0], () => shamela(t)]),
  ...HADEETHENC.map((id) => [`hadeethenc-${id}`, () => hadeethenc(id)]),
  ...ISLAMQA.map((t) => [`islamqa-${t[0]}`, () => islamqa(t)]),
  ...ALMANHAJ.map((t) => [`almanhaj-${t[0]}`, () => almanhaj(t)]),
  ...HADITHPROPHET.map((t) => [`hadithprophet-${t[0]}`, () => hadithprophet(t)]),
  ...SURAH.map((t) => [`quran-${t[0]}`, () => surah(t)]),
].filter(([nama]) => !minta.length || minta.includes(nama))
const antrean = [...tugas]
let gagal = 0
await mkdir(DIR, { recursive: true })
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let t; (t = antrean.shift()); ) for (let coba = 1; ; coba++) {
    try { await t[1](); break } catch (e) {
      if (coba < 3) { await new Promise((r) => setTimeout(r, coba * 1500)); continue }
      gagal++
      console.error('GAGAL', t[0], e.message)
      break
    }
  }
}))
console.log(`${tugas.length - gagal} dari ${tugas.length} sumber tersimpan`)
process.exit(gagal ? 1 : 0)
