import { createRoot } from 'react-dom/client'
import App from './App'
import './estilo.css'
import { carregar } from './lib/progresso'
carregar().finally(() => createRoot(document.getElementById('root')!).render(<App />))
// O service worker só existe na versão hospedada em domínio próprio (https); em quadros isolados o app segue sem ele.
if (import.meta.env.PROD && 'serviceWorker' in navigator && self === top) navigator.serviceWorker.register('./sw.js').catch(() => {})
