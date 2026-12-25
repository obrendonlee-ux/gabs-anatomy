import { useSyncExternalStore } from 'react'
// Rotas são nomes simples no hash (#orgao-coracao), o que funciona em qualquer hospedagem estática.
const ler = () => { try { return decodeURIComponent(location.hash.slice(1)) } catch { return '' } }
const ouvir = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }
export const useRota = () => useSyncExternalStore(ouvir, ler)
export const ir = (r: string) => { if (ler() === r) return; location.hash = r }
const PREF = ['orgao', 'sistema', 'processo', 'caso', 'termo', 'estrutura', 'quiz'] as const
export function partes(r: string): { pag: string; id: string } {
  for (const p of PREF) if (r.startsWith(p + '-')) return { pag: p, id: r.slice(p.length + 1) }
  return { pag: r || 'inicio', id: '' }
}
