import '@fontsource/alegreya-sans/400.css'
import '@fontsource/alegreya-sans/700.css'
import '@fontsource/reem-kufi/500.css'
import '@fontsource/amiri/400.css'
import '@fontsource/amiri-quran/400.css'
import './gaya.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { jagaLayar } from './layar'
import { mintaPasang, siapkanPwa } from './pwa'
import { useToko } from './toko'

jagaLayar()
siapkanPwa()
if (mintaPasang) useToko.getState().buka('pasang')
createRoot(document.getElementById('akar')!).render(<App />)
