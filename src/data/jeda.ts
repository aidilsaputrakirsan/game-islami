import type { IdNarasi } from './narasi'

/**
 * Detik pergantian kalimat di dalam rekaman kisah, diukur dari tengah jeda bicaranya.
 * Dipakai supaya teks dan pandangan berganti bersama suara narator. Kalau rekamannya diganti, angkanya diukur lagi.
 */
export const JEDA: Partial<Record<IdNarasi, number[]>> = {
  // Kalimat terakhir pembuka tidak dibacakan kalau pemainnya memakai analog.
  '01-mulai': [1.29, 4.3],
  'b1-01-mulai': [1.38, 4.58, 9.75],
  'b2-01-mulai': [1.37, 4.63, 9.73],
  'b4-01-mulai': [1.36, 5.34, 11.54],
  'b5-01-mulai': [1.42, 8.06, 13.9],
  '12-fajar-kisah': [2.5, 8.37],
  '25-bekal-kisah': [6.56, 8.29],
  '30-usia-kisah': [],
  '41-iqra-kisah': [6.13, 11.22],
  '58-kebaikan-kisah': [7.13],
  '60-waraqah-kisah': [5.33, 11.74],
  '70-bangkit-kisah': [2.72, 5.6],
  'b1-18-nasab-kisah': [3.64, 6.54, 9.51],
  'b1-26-lentera-kisah': [4.9],
  'b1-34-kambing-kisah': [5.58, 8.14],
  'b1-40-dada-kisah': [6.48, 8.95],
  'b1-50-ziarah-kisah': [6.4, 9.74],
  'b2-14-giring-kisah': [5.97, 7.44],
  'b2-24-timbang-kisah': [5.28, 10.2, 13.32],
  'b2-34-dinding-kisah': [5.66, 8.07],
  'b2-40-arafah-kisah': [4.5, 8.53],
  'b2-50-khadijah-kisah': [4.05, 8.11],
  'b4-14-bukit-kisah': [6.73, 12.77, 16.4],
  'b4-20-dibela-kisah': [6.34, 10.29],
  'b4-34-perahu-kisah': [3.52, 7.18, 9.57],
  'b4-44-air-kisah': [5.94, 10.37],
  'b4-50-wafat-kisah': [5.61, 11.06, 13.16],
  'b4-65-tanam-kisah': [7.76, 11.28, 13.24],
  'b4-70-isra-kisah': [9.05, 15.49, 19.83],
  'b4-78-miraj-kisah': [3.71, 7.88, 14.25],
  'b4-89-shalat-kisah': [4.29, 7.74, 14.23],
  'b4-80-aqabah-kisah': [6.14, 8.84, 11.92],
  'b5-13-ikat-kisah': [6.79, 10.9, 14.14],
  'b5-20-gua-kisah': [6.37, 9.66, 12.43],
  'b5-33-penanda-kisah': [6.35, 10.51],
  'b5-40-suraqah-kisah': [5.34, 9.35, 13],
  'b5-52-teduh-kisah': [6.05, 9.37, 13.06],
  'b5-63-bata-kisah': [4.21, 7.45, 11.81],
  'b5-73-bagi-kisah': [6.08, 9.79, 13.83],
}
