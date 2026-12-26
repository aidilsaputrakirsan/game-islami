import { expect, type Page } from '@playwright/test'
import { bab3 } from '../../src/data/bab3'
import { ayatMenurutKunci } from '../../src/data/ayat'
import { diJalur, letakPos } from '../../src/dunia/medan'

/** Mengumpulkan galat dan permintaan ke luar. Game harus jalan tanpa mengambil apa pun dari situs lain. */
export function awasi(page: Page) {
  const masalah: string[] = []
  page.on('pageerror', (e) => masalah.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') masalah.push(m.text()) })
  page.on('request', (r) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) masalah.push('permintaan luar: ' + r.url()) })
  return masalah
}
export async function jawab(page: Page, no: number, tekan: 'click' | 'tap' = 'click') {
  const p = bab3.pos[no], t = p.tantangan, dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: p.judul, exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Jawab tantangan' })[tekan]()
  await expect(dialog.getByText(t.tanya)).toBeVisible()
  if (t.jenis === 'pilih') {
    const salah = t.opsi.findIndex((_, i) => !t.benar.includes(i))
    const opsi = (i: number) => dialog.getByRole('button', { name: t.opsi[i], exact: true })
    await opsi(salah)[tekan]()
    if (t.benar.length > 1) {
      await dialog.getByRole('button', { name: 'Periksa jawaban' })[tekan]()
      await expect(dialog.getByRole('status')).toContainText('tidak disebut')
      await opsi(salah)[tekan]()
    } else await expect(dialog.getByRole('status')).toContainText('Belum tepat')
    for (const i of t.benar) await opsi(i)[tekan]()
    if (t.benar.length > 1) await dialog.getByRole('button', { name: 'Periksa jawaban' })[tekan]()
  } else {
    const butir = (k: string) => dialog.getByRole('button').filter({ hasText: t.arab ? ayatMenurutKunci.get(k)!.arti : k })
    await butir(t.urutan[t.urutan.length - 1])[tekan]()
    await expect(dialog.getByRole('status')).toContainText(t.arab ? 'Bukan ayat berikutnya' : 'lebih dulu')
    for (const k of t.urutan) await butir(k)[tekan]()
  }
  await expect(dialog.getByRole('status')).toContainText('Benar.')
  await dialog.getByRole('button', { name: /Lanjutkan perjalanan|Selesaikan bab/ })[tekan]()
}

export const simpanan = (selesai: unknown) => ({ name: 'jejak-sirah:bab3', value: JSON.stringify({ state: { selesai, suara: false }, version: 1 }) })
export const isiSimpanan = (page: Page, selesai: unknown) =>
  page.addInitScript((x) => { if (!localStorage.getItem(x.name)) localStorage.setItem(x.name, x.value) }, simpanan(selesai))

/** Meletakkan pemain dua meter di depan rehal, dari arah jalur. */
export async function dekati(page: Page, no: number) {
  const p = letakPos[no], q = diJalur(p.u === 1 ? 0.985 : p.u), d = Math.hypot(q.x - p.x, q.z - p.z)
  await page.evaluate(([x, z, yaw]) => {
    const g = (window as any).__dunia
    g.pos.x = x; g.pos.z = z; g.kendali.yaw = yaw
  }, [p.x + ((q.x - p.x) / d) * 2, p.z + ((q.z - p.z) / d) * 2, Math.atan2(q.x - p.x, q.z - p.z)])
}
