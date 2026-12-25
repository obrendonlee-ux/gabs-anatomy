import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { useEffect, useState } from 'react'
import { orgaoPorId, processos, sistemaPorId } from '../content'
import { useEstado, verProcesso } from '../lib/progresso'
import { EstadoModelo, Link, Pagina } from '../ui/pecas'
import { Processo3D } from '../viewer/Processo3D'
import { Sarcomero } from '../viewer/Sarcomero'
export default function Fisiologia({ id }: { id?: string }) {
  const e = useEstado()
  if (id) return <Um id={id} />
  return <Pagina titulo="Como o corpo humano funciona?" sub="Processos animados sobre os modelos 3D, etapa por etapa." larga><div className="grid gap-x-10 sm:grid-cols-2">{processos.map(p => <Link key={p.id} r={'processo-' + p.id} className="group linha flex items-center gap-4 py-5"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-[#06101f]" style={{ background: sistemaPorId.get(p.sistema)!.cor }}><Play size={22} fill="currentColor" /></span><span className="flex-1"><b className="font-titulo text-xl font-bold group-hover:text-ciano">{p.nome}</b><span className="block text-nevoa">{p.resumo}</span></span>{e.processos[p.id] && <span className="text-sm font-semibold text-certo">Visto</span>}</Link>)}</div></Pagina>
}
function Um({ id }: { id: string }) {
  const p = processos.find(x => x.id === id)!; const e = useEstado(); const [k, setK] = useState(0), [toca, setToca] = useState(true), [tec, setTec] = useState(e.nivel > 2), [s, setS] = useState<'carregando' | 'pronto' | 'erro'>(p.esquema ? 'pronto' : 'carregando'), [t, setT] = useState(0)
  const n = p.passos.length
  useEffect(() => { if (!toca || s !== 'pronto') return; const h = setTimeout(() => { if (k + 1 < n) setK(k + 1); else { setToca(false) } }, 7500); return () => clearTimeout(h) }, [k, toca, s])
  useEffect(() => { if (k === n - 1) verProcesso(id) }, [k])
  const x = p.passos[k]
  return <main className="flex min-h-dvh flex-col pb-24 lg:grid lg:h-dvh lg:grid-cols-[1.3fr_1fr] lg:pb-0">
    <div className="relative h-[50dvh] shrink-0 lg:h-dvh" style={{ background: 'radial-gradient(60% 55% at 50% 50%, #12305a 0, transparent 75%)' }}>{p.esquema ? <Sarcomero passo={k} tocando={toca} /> : <Processo3D pr={p} sexo={e.corpo!} passo={k} tocando={toca} aoEstado={setS} tentativa={t} />}<EstadoModelo s={s} tentar={() => setT(t + 1)} />
      <Link r="fisiologia" className="btn btn-s absolute left-3 top-3">Todos os processos</Link>
      {p.esquema && <p className="absolute inset-x-3 bottom-3 text-center text-[.94rem] text-nevoa">Esquema didático de um sarcômero, fora de escala. <span className="text-[#ff8f92]">Vermelho: miosina.</span> <span className="text-ciano">Ciano: actina.</span> <span className="text-violeta">Violeta: discos Z.</span> <span className="text-[#fff2a8]">Amarelo: cálcio.</span></p>}</div>
    <div className="flex flex-col px-4 pt-4 sm:px-6 lg:justify-center lg:overflow-y-auto lg:px-10 lg:py-8">
      <h1 className="!text-3xl">{p.nome}</h1>
      <div className="mt-3 flex items-center gap-2"><button className="icone" aria-label="Etapa anterior" disabled={!k} onClick={() => setK(k - 1)}><SkipBack size={19} /></button><button className="btn btn-p flex-1" onClick={() => { if (!toca && k === n - 1) setK(0); setToca(!toca) }}>{toca ? <><Pause size={19} />Pausar</> : <><Play size={19} />Reproduzir</>}</button><button className="icone" aria-label="Próxima etapa" disabled={k === n - 1} onClick={() => setK(k + 1)}><SkipForward size={19} /></button><button className="icone" aria-label="Recomeçar animação" onClick={() => { setK(0); setToca(true) }}><RotateCcw size={19} /></button></div>
      <ol className="my-4 flex gap-1.5" aria-label="Etapas">{p.passos.map((y, i) => <li key={i} className="flex-1"><button aria-label={`Etapa ${i + 1}: ${y.titulo}`} aria-current={i === k ? 'step' : undefined} className="grid h-8 w-full items-center" onClick={() => setK(i)}><span className="h-1.5 rounded-full" style={{ background: i <= k ? 'var(--color-ciano)' : 'var(--color-traco)' }} /></button></li>)}</ol>
      <div aria-live="polite" className="min-h-44"><p className="text-nevoa">Etapa {k + 1} de {n}</p><h2 className="mb-2 !text-2xl">{x.titulo}</h2><p className="max-w-[55ch] text-lg">{tec ? x.tecnica : x.simples}</p></div>
      <div className="mt-4 flex gap-2" role="group" aria-label="Nível da explicação"><button className="chip" aria-pressed={!tec} onClick={() => setTec(false)}>Simples</button><button className="chip" aria-pressed={tec} onClick={() => setTec(true)}>Técnica</button></div>
      <div className="mt-5 flex flex-wrap items-center gap-2"><span className="text-nevoa">Aprofundar:</span>{p.ver.map(o => <Link key={o} r={'orgao-' + o} className="chip hover:text-tinta">{orgaoPorId.get(o)!.nome}</Link>)}</div>
    </div></main>
}
