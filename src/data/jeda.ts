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
  'b4-70-isra-kisah': [6.89, 10.35, 13.67],
  'b4-80-aqabah-kisah': [6.14, 8.84, 11.92],
}
