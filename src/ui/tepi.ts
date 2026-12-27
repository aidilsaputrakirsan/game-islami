/** Jarak dari tepi layar, termasuk poni dan sudut melengkung HP. Besarnya diatur lewat --tepi. */
export const TEPI = 'pt-[max(var(--tepi),env(safe-area-inset-top))] pr-[max(var(--tepi),env(safe-area-inset-right))] pb-[max(var(--tepi),env(safe-area-inset-bottom))] pl-[max(var(--tepi),env(safe-area-inset-left))]'
/** Jarak tepi untuk tombol dan teks di atas dunia 3D. */
export const TEPI_MAIN = `[--tepi:0.75rem] md:[--tepi:1.25rem] pendek:[--tepi:0.625rem] ${TEPI}`
