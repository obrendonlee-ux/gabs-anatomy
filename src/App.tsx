import { Activity, Boxes, BookOpen, BrainCircuit, GraduationCap, Heart, House, Info, LineChart, Menu, PersonStanding, Search } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { aoConquistar, useEstado } from './lib/progresso'
import { partes, useRota } from './lib/rota'
import { Folha, Link, Vazio } from './ui/pecas'
import { orgaoPorId, sistemaPorId, processos, casos } from './content'
const Painel = lazy(() => import('./paginas/Painel')), Escolha = lazy(() => import('./paginas/Escolha')), Anatomia = lazy(() => import('./paginas/Anatomia')), OrgaoPag = lazy(() => import('./paginas/OrgaoPag')), Sistemas = lazy(() => import('./paginas/Sistemas')), Fisiologia = lazy(() => import('./paginas/Fisiologia')), Aprender = lazy(() => import('./paginas/Aprender')), Quiz = lazy(() => import('./paginas/Quiz')), Consulta = lazy(() => import('./paginas/Consulta')), Progresso = lazy(() => import('./paginas/Progresso'))
const NAV = [['inicio', 'Início', House], ['anatomia', 'Anatomia 3D', PersonStanding], ['sistemas', 'Sistemas do corpo', Boxes], ['fisiologia', 'Fisiologia', Activity], ['aprender', 'Aprender', GraduationCap], ['quiz', 'Central de quizzes', BrainCircuit], ['glossario', 'Glossário', BookOpen], ['progresso', 'Meu progresso', LineChart], ['favoritos', 'Favoritos', Heart], ['sobre', 'Sobre e fontes', Info]] as const
const PAI: Record<string, string> = { orgao: 'sistemas', sistema: 'sistemas', processo: 'fisiologia', caso: 'aprender', pratica: 'aprender', cinco: 'aprender', cartoes: 'aprender', termo: 'glossario', estrutura: 'anatomia' }
const Espera = () => <div className="grid min-h-[60dvh] place-content-center text-nevoa" role="status">Carregando…</div>
export default function App() {
  const e = useEstado(); const { pag, id } = partes(useRota()); const ativo = PAI[pag] ?? pag
  const [menu, setMenu] = useState(false); const [aviso, setAviso] = useState('')
  useEffect(() => { let t = 0; aoConquistar(n => { setAviso(n); clearTimeout(t); t = window.setTimeout(() => setAviso(''), 4500) }) }, [])
  useEffect(() => { scrollTo(0, 0); setMenu(false) }, [pag, id])
  if (!e.corpo || pag === 'corpo') return <Suspense fallback={<Espera />}><Escolha /></Suspense>
  const tela = () => {
    switch (pag) {
      case 'inicio': return <Painel />
      case 'anatomia': case 'estrutura': return <Anatomia inicial={id} />
      case 'orgao': if (orgaoPorId.has(id)) return <OrgaoPag key={id} o={orgaoPorId.get(id)!} />; break
      case 'sistemas': return <Sistemas />
      case 'sistema': if (sistemaPorId.has(id)) return <Sistemas key={id} id={id} />; break
      case 'fisiologia': return <Fisiologia />
      case 'processo': if (processos.some(p => p.id === id)) return <Fisiologia key={id} id={id} />; break
      case 'aprender': case 'cinco': case 'cartoes': case 'pratica': return <Aprender aba={pag} />
      case 'caso': if (casos.some(c => c.id === id)) return <Aprender key={id} aba="caso" id={id} />; break
      case 'quiz': return <Quiz key={id} id={id} />
      case 'glossario': case 'termo': case 'favoritos': case 'busca': case 'sobre': return <Consulta tela={pag} id={id} />
      case 'progresso': return <Progresso />
    }
    return <main className="mx-auto max-w-xl px-4 py-12"><Vazio titulo="Esta página não existe" acao={<Link r="inicio" className="btn btn-p">Ir para o início</Link>}>O endereço pode ter mudado. Use a busca para encontrar o assunto.</Vazio></main>
  }
  return <div className="lg:pl-60">
    <nav aria-label="Principal" className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col gap-1 overflow-y-auto bg-mesa px-3 py-5 lg:flex">
      <Link r="inicio" className="mb-4 flex items-center gap-2.5 px-3"><Marca /><b className="font-titulo text-lg font-extrabold tracking-tight">Gab's Anatomy</b></Link>
      <Link r="busca" className="mb-3 flex min-h-11 items-center gap-3 rounded-xl bg-placa px-3 text-nevoa"><Search size={19} />Buscar</Link>
      {NAV.map(([r, n, I]) => <Link key={r} r={r} aria-current={ativo === r ? 'page' : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold ${ativo === r ? 'bg-ciano text-[#04222a]' : 'text-nevoa hover:bg-placa hover:text-tinta'}`}><I size={19} />{n}</Link>)}
    </nav>
    <Suspense fallback={<Espera />}>{tela()}</Suspense>
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 bg-mesa pb-[env(safe-area-inset-bottom)] lg:hidden">
      {[NAV[0], NAV[1], NAV[4], NAV[5]].map(([r, n, I]) => <Link key={r} r={r} aria-current={ativo === r ? 'page' : undefined} className={`grid min-h-16 content-center justify-items-center gap-1 text-[.8rem] font-semibold ${ativo === r ? 'text-ciano' : 'text-nevoa'}`}><I size={22} />{n === 'Central de quizzes' ? 'Quiz' : n === 'Anatomia 3D' ? 'Corpo 3D' : n}</Link>)}
      <button onClick={() => setMenu(true)} className="grid min-h-16 content-center justify-items-center gap-1 text-[.8rem] font-semibold text-nevoa"><Menu size={22} />Mais</button>
    </nav>
    <Folha aberto={menu} fechar={() => setMenu(false)} titulo="Mais seções"><div className="grid grid-cols-2 gap-2">{[['busca', 'Buscar', Search] as const, ...NAV.slice(2)].filter(n => !['aprender', 'quiz'].includes(n[0])).map(([r, n, I]) => <Link key={r} r={r} onClick={() => setMenu(false)} className="flex min-h-16 items-center gap-3 rounded-2xl bg-placa px-4 font-semibold"><I size={20} className="shrink-0 text-ciano" />{n}</Link>)}</div></Folha>
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 lg:bottom-6 grid justify-items-center px-4">{aviso && <div className="rounded-2xl bg-violeta px-5 py-3 font-semibold text-[#150d3a]">Conquista: {aviso}</div>}</div>
  </div>
}
export const Marca = ({ t = 30 }: { t?: number }) => <svg width={t} height={t} viewBox="0 0 64 64" aria-hidden="true"><path d="M14 58 27 8h10l13 50h-9l-3-12H26l-3 12z" fill="#56dbec" /><path d="M4 37h16l4-9 7 20 6-14 3 3h20" fill="none" stroke="#070d1a" strokeWidth="7" /><path d="M4 37h16l4-9 7 20 6-14 3 3h20" fill="none" stroke="#a493ff" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" /></svg>
