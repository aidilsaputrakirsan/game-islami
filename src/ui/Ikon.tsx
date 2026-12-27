export const GAMBAR = {
  menu: 'M5 7h14M5 12h14M5 17h14',
  pengeras: 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11',
  buku: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
  peta: 'M9 4 3 6.5v13.5l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20',
  tanya: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  gerigi: 'M12 14.9a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM10.3 3.2h3.4l.6 2.5 1.7 1 2.5-.7 1.7 2.9-1.9 1.8v2l1.9 1.8-1.7 2.9-2.5-.7-1.7 1-.6 2.5h-3.4l-.6-2.5-1.7-1-2.5.7-1.7-2.9 1.9-1.8v-2L3.8 8.9 5.5 6l2.5.7 1.7-1z',
  tangan: 'M8.5 13V5.2a1.5 1.5 0 0 1 3 0V11M11.5 10.5a1.5 1.5 0 0 1 3 0V12M14.5 11.5a1.5 1.5 0 0 1 3 0v1M17.5 12.5a1.5 1.5 0 0 1 3 0V16c0 3-2 5-5 5h-2c-1.8 0-3-.7-4-2.2L5.8 14.6c-.5-.8-.3-1.7.4-2.2s1.5-.3 2.1.4l.2.2',
  tutup: 'M6 6l12 12M18 6 6 18',
  lanjut: 'M5 12h13M12.5 6l6 6-6 6',
  putarHp: 'M5 2.5h7A1.5 1.5 0 0 1 13.5 4v12.5A1.5 1.5 0 0 1 12 18H5a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 5 2.5zM17 6.5a7 7 0 0 1 3.5 6v6M23 16l-2.5 2.5L18 16',
}
export const Ikon = ({ g }: { g: keyof typeof GAMBAR }) => <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={GAMBAR[g]} /></svg>
