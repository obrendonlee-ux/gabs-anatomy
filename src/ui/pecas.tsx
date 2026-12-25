import { ArrowLeft, ChevronDown, Heart, RotateCw, Search, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { orgaoPorId, termoPorId, sistemaPorId, type Orgao } from '../content'
import { favoritar, useEstado } from '../lib/progresso'
import { ir } from '../lib/rota'
export const Link = ({ r, className, children, ...p }: { r: string; className?: string; children: ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) => <a href={'#' + r} className={className} {...p}>{children}</a>
export function Pagina({ titulo, sub, volta, acao, children, larga }: { titulo: string; sub?: ReactNode; volta?: string; acao?: ReactNode; children: ReactNode; larga?: boolean }) {
  return <main className={`mx-auto w-full px-4 pb-28 pt-5 sm:px-6 lg:pb-14 lg:pt-9 ${larga ? 'max-w-6xl' : 'max-w-4xl'}`}>
    <header className="mb-6 flex items-start gap-3">
      {volta && <Link r={volta} className="icone -ml-1" aria-label="Voltar"><ArrowLeft size={20} /></Link>}
      <div className="min-w-0 flex-1"><h1 tabIndex={-1}>{titulo}</h1>{sub && <p className="mt-2 max-w-[62ch] text-nevoa">{sub}</p>}</div>{acao}
    </header>{children}</main>
}
export function Fav({ k, nome }: { k: string; nome: string }) {
  const on = useEstado().favoritos.includes(k)
  return <button className="icone" aria-pressed={on} aria-label={on ? `Tirar ${nome} dos favoritos` : `Salvar ${nome} nos favoritos`} onClick={() => favoritar(k)}><Heart size={19} fill={on ? 'currentColor' : 'none'} /></button>
}
export function Sanfona({ titulo, abre, children, aoAbrir, marca, id }: { titulo: ReactNode; abre?: boolean; children: ReactNode; aoAbrir?: () => void; marca?: ReactNode; id?: string }) {
  const [on, set] = useState(!!abre); const i = useId()
  useEffect(() => { if (abre) aoAbrir?.() }, [])
  return <section className="placa overflow-hidden" id={id}><h3><button className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left" aria-expanded={on} aria-controls={i} onClick={() => { if (!on) aoAbrir?.(); set(!on) }}>{marca}<span className="flex-1">{titulo}</span><ChevronDown size={20} className={`shrink-0 text-nevoa transition-transform ${on ? 'rotate-180' : ''}`} /></button></h3>{on && <div id={i} className="texto max-w-[68ch] px-4 pb-5">{children}</div>}</section>
}
export const Barra = ({ v, cor = 'var(--color-ciano)', rotulo }: { v: number; cor?: string; rotulo: string }) => <div className="h-1.5 overflow-hidden rounded-full bg-traco" role="progressbar" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={rotulo}><div className="h-full rounded-full transition-[width] duration-500" style={{ width: v * 100 + '%', background: cor }} /></div>
export const Vazio = ({ titulo, children, acao }: { titulo: string; children?: ReactNode; acao?: ReactNode }) => <div className="placa grid justify-items-start gap-3 p-6"><h2>{titulo}</h2><p className="max-w-prose text-nevoa">{children}</p>{acao}</div>
export const LinhaOrgao = ({ o, extra }: { o: Orgao; extra?: ReactNode }) => { const e = useEstado().orgaos[o.id]; return <Link r={'orgao-' + o.id} className="linha group flex min-h-16 items-center gap-3 py-3 first:border-0"><span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: sistemaPorId.get(o.sistemas[0])!.cor }} /><span className="min-w-0 flex-1"><b className="group-hover:text-ciano">{o.nome}</b><span className="block text-[.94rem] text-nevoa">{extra ?? o.funcoes[0]}</span></span>{e?.ok ? <span className="text-sm font-semibold text-certo">Concluído</span> : e && <span className="text-sm text-nevoa">{e.niveis.length}/6 níveis</span>}</Link> }
export const EstadoModelo = ({ s, tentar }: { s: 'carregando' | 'pronto' | 'erro'; tentar: () => void }) => s === 'pronto' ? null : <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 grid -translate-y-1/2 justify-items-center" role="status">{s === 'carregando'
  ? <span className="flex items-center gap-2 rounded-full bg-fundo/80 px-4 py-2 text-nevoa"><RotateCw size={16} className="animate-spin" />Carregando modelo 3D…</span>
  : <div className="pointer-events-auto placa grid max-w-xs justify-items-center gap-3 p-5 text-center"><p>O modelo 3D não carregou. Verifique a conexão.</p><button className="btn btn-p" onClick={tentar}>Tentar de novo</button></div>}</div>
export function Folha({ aberto, fechar, titulo, children }: { aberto: boolean; fechar: () => void; titulo: string; children: ReactNode }) {
  const d = useRef<HTMLDialogElement>(null)
  useEffect(() => { const x = d.current!; if (aberto && !x.open) x.showModal(); if (!aberto && x.open) x.close() }, [aberto])
  return <dialog ref={d} onClose={fechar} onClick={e => { if (e.target === d.current) fechar() }} aria-label={titulo} className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[85dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-mesa p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-tinta backdrop:bg-black/60 sm:bottom-6 sm:rounded-3xl"><div className="mb-3 flex items-center justify-between"><h2>{titulo}</h2><button className="icone" onClick={fechar} aria-label="Fechar"><X size={20} /></button></div>{children}</dialog>
}
export const CampoBusca = ({ v, set, ph, foco }: { v: string; set: (s: string) => void; ph: string; foco?: boolean }) => <label className="relative block"><span className="sr-only">{ph}</span><Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-nevoa" /><input id="busca" autoFocus={foco} className="campo pl-11" type="search" value={v} onChange={e => set(e.target.value)} placeholder={ph} /></label>
export const nomeFav = (k: string) => { const [t, id] = k.split(':'); return t === 'orgao' ? orgaoPorId.get(id)?.nome : termoPorId.get(id)?.termo }
export { ir }
export const Refs = ({ caps }: { caps: number[] }) => <ul className="grid gap-2 text-[.95rem]">
  {caps.map(c => <li key={c}><a className="text-ciano underline underline-offset-4" target="_blank" rel="noopener" href={`https://openstax.org/books/anatomy-and-physiology-2e/pages/${c}-introduction`}>OpenStax. Anatomy and Physiology 2e, capítulo {c}: {CAP[c]}</a> <span className="text-nevoa">(em inglês)</span></li>)}
  <li><a className="text-ciano underline underline-offset-4" target="_blank" rel="noopener" href="https://www.ncbi.nlm.nih.gov/books/NBK593193/">Open RN. Nursing Skills, 2ª ed. NCBI Bookshelf, NBK593193</a> <span className="text-nevoa">(avaliação de enfermagem, em inglês)</span></li>
</ul>
export const CAP: Record<number, string> = { 5: 'Sistema tegumentar', 6: 'Tecido ósseo', 7: 'Esqueleto axial', 8: 'Esqueleto apendicular', 9: 'Articulações', 10: 'Tecido muscular', 11: 'Sistema muscular', 12: 'Sistema nervoso e tecido nervoso', 13: 'Anatomia do sistema nervoso', 14: 'Sistema nervoso somático', 15: 'Sistema nervoso autônomo', 16: 'Exame neurológico', 17: 'Sistema endócrino', 18: 'Sangue', 19: 'Coração', 20: 'Vasos e circulação', 21: 'Sistemas linfático e imune', 22: 'Sistema respiratório', 23: 'Sistema digestório', 24: 'Metabolismo e nutrição', 25: 'Sistema urinário', 26: 'Líquidos, eletrólitos e equilíbrio ácido-base', 27: 'Sistema reprodutor', 28: 'Desenvolvimento e herança' }
