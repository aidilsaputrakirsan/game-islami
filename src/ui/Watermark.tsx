/**
 * Tanda pemilik game. Letaknya di jalur tepi kiri yang selalu kosong (lihat --tepi di tepi.ts), jadi tidak pernah menutupi tombol dan teks.
 * Tulisan nama beliau ﷺ juga sudah memudar sebelum sampai ke jalur ini. Di HP berponi, tandanya digeser ke sebelah dalam poninya.
 */
export const Watermark = () => (
  <p aria-hidden translate="no" className="pointer-events-none absolute top-1/2 left-[max(0px,calc(env(safe-area-inset-left)-0.75rem))] w-3 -translate-y-1/2 rotate-180 text-[0.6875rem] leading-3 font-bold tracking-wider whitespace-nowrap text-white/85 select-none [text-shadow:0_0_2px_#0b1030b3] [writing-mode:vertical-rl] md:w-5 md:text-[0.9375rem] md:leading-5 pendek:w-2.5 pendek:text-[0.625rem] pendek:leading-2.5">myst-tech.com</p>
)
