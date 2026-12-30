import taubah from '../../data/sumber/quran-9.json' with { type: 'json' }
import alaq from '../../data/sumber/quran-96.json' with { type: 'json' }
import isra from '../../data/sumber/quran-17.json' with { type: 'json' }
import syuara from '../../data/sumber/quran-26.json' with { type: 'json' }
import dhuha from '../../data/sumber/quran-93.json' with { type: 'json' }
import muddatstsir from '../../data/sumber/quran-74.json' with { type: 'json' }
import ghasyiyah from '../../data/sumber/quran-88.json' with { type: 'json' }
import anam from '../../data/sumber/quran-6.json' with { type: 'json' }

export type Ayat = { kunci: string; arab: string; arti: string }
export type KumpulanAyat = { arab: string; terjemah: string; url: string; ayat: Ayat[] }

export const NAMA_SURAH: Record<string, string> = { 'quran-96': "al-'Alaq 1–5", 'quran-74': 'al-Muddatstsir 1–5', 'quran-93': 'adh-Dhuha 6–11', 'quran-26': "asy-Syu'ara 214", 'quran-17': 'al-Isra 1', 'quran-9': 'at-Taubah 40', 'quran-88': 'al-Ghasyiyah 17–20', 'quran-6': "al-An'am 97" }
export const AYAT: Record<string, KumpulanAyat> = { 'quran-96': alaq, 'quran-74': muddatstsir, 'quran-93': dhuha, 'quran-26': syuara, 'quran-17': isra, 'quran-9': taubah, 'quran-88': ghasyiyah, 'quran-6': anam }
export const ayatMenurutKunci = new Map(Object.values(AYAT).flatMap((k) => k.ayat.map((a) => [a.kunci, a] as const)))
