import { Check, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { estruturaPorId, estruturas, orgaoPorId } from '../content'
import { baralhar, type Item } from '../lib/quiz'
import { mudar, hoje, responder, salvarQuiz, useEstado } from '../lib/progresso'
import { Corpo3D } from '../viewer/Corpo3D'
import { EstadoModelo, Link } from '../ui/pecas'
const Certo = ({ ok }: { ok: boolean }) => <p className={`font-titulo text-lg font-bold ${ok ? 'text-certo' : 'text-erro'}`}>{ok ? 'Isso mesmo' : 'Ainda não'}</p>
export function Rodada({ itens, titulo, aoSair, segundos, embutida, desafio }: { itens: Item[]; titulo: string; aoSair: () => void; segundos?: number; embutida?: boolean; desafio?: boolean }) {
  const [i, setI] = useState(0), [placar, setP] = useState<{ it: Item; ok: boolean }[]>([]), [fim, setFim] = useState(false), [resta, setR] = useState(segundos ?? 0)
  const topo = useRef<HTMLDivElement>(null); const feito = useRef(false); const ok = placar.filter(x => x.ok).length
  useEffect(() => { if (!segundos || fim) return; const t0 = Date.now(); const t = setInterval(() => { const r = segundos - Math.floor((Date.now() - t0) / 1000); setR(Math.max(0, r)); if (r <= 0) setFim(true) }, 250); return () => clearInterval(t) }, [segundos, fim])
  useEffect(() => { if (!fim || feito.current || !placar.length) return; feito.current = true; salvarQuiz({ em: Date.now(), acertos: ok, total: placar.length, titulo }); if (desafio) mudar(e => ({ desafios: { ...e.desafios, [hoje()]: Math.max(ok, e.desafios[hoje()] ?? 0) } })) }, [fim])
  if (!itens.length) return <div className="placa grid justify-items-start gap-3 p-5"><p>Nenhuma questão combina com esses filtros. Tire um deles e tente de novo.</p><button className="btn btn-p" onClick={aoSair}>Mudar filtros</button></div>
  if (fim) {
    const rever = [...new Set(placar.filter(x => !x.ok).map(x => x.it.org))].filter(Boolean)
    return <div className="placa p-5 sm:p-7" ref={topo}><h2>{placar.length ? `${ok} de ${placar.length} acertos` : 'Tempo esgotado'}</h2><p className="mt-1 text-nevoa">{!placar.length ? 'Nenhuma resposta desta vez.' : ok === placar.length ? 'Tudo certo. Bom momento para subir a dificuldade.' : ok >= placar.length * .7 ? 'Bom resultado. Reveja só o que escapou.' : 'Errar aqui é parte do estudo. Reveja os temas e tente de novo.'}</p>
      {rever.length > 0 && <><h3 className="mb-2 mt-5">Para revisar</h3><div className="flex flex-wrap gap-2">{rever.map(o => <Link key={o} r={'orgao-' + o} className="btn btn-s">{orgaoPorId.get(o)?.nome}</Link>)}</div></>}
      <button className="btn btn-p mt-5" onClick={aoSair}>{embutida ? 'Fechar miniquiz' : 'Novo quiz'}</button></div>
  }
  const it = itens[i]
  const resp = (c: boolean) => { setP(p => [...p, { it, ok: c }]); responder(it.id, c, it.org, it.sis) }
  const prox = () => { if (i + 1 >= itens.length) setFim(true); else { setI(i + 1); if (!embutida) scrollTo(0, 0); else topo.current?.scrollIntoView({ block: 'start' }) } }
  return <div ref={topo} className="scroll-mt-4">
    <div className="mb-3 flex items-center gap-3"><div className="flex flex-1 gap-1" role="img" aria-label={`Questão ${i + 1} de ${itens.length}`}>{itens.slice(0, 24).map((_, k) => <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: placar[k] ? placar[k].ok ? 'var(--color-certo)' : 'var(--color-erro)' : k === i ? 'var(--color-tinta)' : 'var(--color-traco)' }} />)}</div>{segundos ? <b className="font-titulo tabular-nums" role="timer">{resta}s</b> : <span className="text-[.94rem] text-nevoa">{i + 1}/{itens.length}</span>}<button className="icone" aria-label="Sair do quiz" onClick={aoSair}><X size={18} /></button></div>
    <Pergunta key={it.id + i} it={it} aoResponder={resp} proxima={prox} ultimo={i + 1 === itens.length} />
  </div>
}
function Pergunta({ it, aoResponder, proxima, ultimo }: { it: Item; aoResponder: (ok: boolean) => void; proxima: () => void; ultimo: boolean }) {
  const [esc, setE] = useState<number | null>(null); const [ok, setOk] = useState<boolean | null>(null); const fb = useRef<HTMLDivElement>(null)
  useEffect(() => { if (ok !== null) fb.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [ok])
  const dar = (c: boolean) => { if (ok !== null) return; setOk(c); aoResponder(c) }
  return <div className="placa overflow-hidden">
    {it.k === 'ops' && it.alvo && <Ver alvo={it.alvo} />}
    <div className="p-5 sm:p-6"><p className="mb-1 text-[.94rem] text-violeta">{it.rotulo}</p><h2 className="!text-xl !leading-snug">{it.q}</h2></div>
    {it.k === 'ops' && <div className="grid gap-2 px-5 pb-5 sm:px-6">{it.ops.map((o, k) => {
      const mostra = ok !== null
      return <button key={k} disabled={mostra} onClick={() => { setE(k); dar(o.certo) }} className={`!opacity-100 flex min-h-13 items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left ${mostra && o.certo ? 'border-certo bg-certo/10' : mostra && esc === k ? 'border-erro bg-erro/10' : 'border-traco'} ${mostra ? '' : 'hover:border-ciano'}`}>
        <span className="flex-1"><b className="font-semibold">{o.t}</b>{mostra && it.ops.length > 2 && <span className="mt-1 block text-[.95rem] text-nevoa">{o.pq}</span>}</span>{mostra && (o.certo ? <Check className="shrink-0 text-certo" aria-label="Correta" /> : esc === k ? <X className="shrink-0 text-erro" aria-label="Sua resposta, incorreta" /> : null)}</button>
    })}</div>}
    {it.k === 'tocar' && <Tocar it={it} dar={dar} ok={ok} />}
    {it.k === 'assoc' && <Assoc pares={it.pares} dar={dar} />}
    {ok !== null && <div ref={fb} className="linha p-5 sm:p-6" aria-live="polite"><Certo ok={ok} />{it.k === 'ops' && it.ops.length === 2 && <p className="mt-1">{it.ops[0].pq}</p>}{it.k === 'tocar' && <p className="mt-1">{it.info}</p>}<div className="mt-3 flex flex-wrap gap-2"><button autoFocus className="btn btn-p" onClick={proxima}>{ultimo ? 'Ver resultado' : 'Próxima'}</button>{orgaoPorId.has(it.org) && <Link r={'orgao-' + it.org} className="btn btn-q">Estudar {orgaoPorId.get(it.org)!.nome.toLowerCase()}</Link>}</div></div>}
  </div>
}
function Ver({ alvo }: { alvo: string }) {
  const c = useEstado().corpo!; const [s, setS] = useState<'carregando' | 'pronto' | 'erro'>('carregando'), [t, setT] = useState(0); const x = estruturaPorId.get(alvo)!
  const costas = ['trapezio', 'gluteo-maximo', 'gluteo-medio', 'triceps', 'gastrocnemio', 'escapula', 'sacro', 'costelas-flutuantes', 'vertebras-lombares'].includes(x.base)
  const cam = useMemo(() => ({ pele: .4, [x.layer]: 1 }), [x.layer]); const lado = x.id.endsWith('-d') || ['lobo-occipital', 'cerebelo'].includes(x.base)
  return <div className="relative h-72 bg-fundo sm:h-80"><Corpo3D sexo={c} camadas={cam} sel={alvo} fantasma pedido={1} vista={costas ? 'costas' : x.layer === 'nervoso' && lado ? 'direita' : 'frente'} aoEstado={setS} tentativa={t} /><EstadoModelo s={s} tentar={() => setT(t + 1)} /></div>
}
function Tocar({ it, dar, ok }: { it: Item & { k: 'tocar' }; dar: (c: boolean) => void; ok: boolean | null }) {
  const c = useEstado().corpo!; const [s, setS] = useState<'carregando' | 'pronto' | 'erro'>('carregando'), [t, setT] = useState(0), [foi, setFoi] = useState<string | null>(null), [v, setV] = useState<'frente' | 'costas'>('frente'), [n, setN] = useState(0)
  const x = estruturaPorId.get(it.alvo)!; const cam = useMemo(() => ({ pele: .4, [x.layer]: 1 }), [x.layer])
  const alvoId = foi && estruturaPorId.get(foi)?.base === x.base ? foi : it.alvo
  return <div><div className="relative h-[50dvh] min-h-80 bg-fundo"><Corpo3D sexo={c} camadas={cam} sel={ok === null ? null : alvoId} fantasma={ok !== null} pedido={ok === null ? n : 99} vista={v} aoEstado={setS} tentativa={t} aoTocar={id => { if (ok !== null) return; setFoi(id); dar(estruturaPorId.get(id)?.base === x.base) }} /><EstadoModelo s={s} tentar={() => setT(t + 1)} />{ok === null && <button className="chip absolute right-3 top-3" onClick={() => { setV(v === 'frente' ? 'costas' : 'frente'); setN(n + 1) }}>{v === 'frente' ? 'Ver costas' : 'Ver frente'}</button>}</div>
    <p className="px-5 py-3 text-nevoa sm:px-6">{ok === null ? 'Gire, aproxime e toque na resposta.' : foi && !ok ? `Você tocou em: ${estruturaPorId.get(foi)?.name}. A estrutura certa está destacada.` : 'A estrutura está destacada.'}</p></div>
}
function Assoc({ pares, dar }: { pares: [string, string][]; dar: (c: boolean) => void }) {
  const [dir] = useState(() => baralhar(pares.map(p => p[1]), Math.random)); const [a, setA] = useState<number | null>(null), [lig, setL] = useState<Record<number, string>>({}), [conf, setC] = useState(false)
  const CORES = ['#56dbec', '#a493ff', '#ffc869', '#5fdc9c']; const cor = (f: string) => { const k = Object.keys(lig).find(x => lig[+x] === f); return k ? CORES[+k] : undefined }
  return <div className="px-5 pb-5 sm:px-6"><p className="mb-3 text-nevoa">Toque no órgão e depois na função.</p><div className="grid grid-cols-[2fr_3fr] gap-3"><div className="grid gap-2">{pares.map(([o], k) => <button key={o} disabled={conf} aria-pressed={a === k} onClick={() => { const n = { ...lig }; delete n[k]; setL(n); setA(k) }} className="!opacity-100 min-h-16 rounded-2xl border-2 p-3 text-left font-semibold" style={{ borderColor: lig[k] || a === k ? CORES[k] : 'var(--color-traco)', background: a === k ? CORES[k] + '26' : undefined }}>{o}</button>)}</div>
    <div className="grid gap-2">{dir.map(f => <button key={f} disabled={conf || a === null} onClick={() => { const n = { ...lig }; for (const k in n) if (n[k] === f) delete n[k]; n[a!] = f; setL(n); const prox = pares.findIndex((_, k) => !n[k]); setA(prox < 0 ? null : prox) }} className="!opacity-100 min-h-16 rounded-2xl border-2 p-3 text-left text-[.95rem]" style={{ borderColor: cor(f) ?? 'var(--color-traco)' }}>{f}</button>)}</div></div>
    {!conf ? <button className="btn btn-p mt-4" disabled={Object.keys(lig).length < pares.length} onClick={() => { setC(true); dar(pares.every((p, k) => lig[k] === p[1])) }}>Conferir</button>
      : <ul className="mt-4 grid gap-1.5">{pares.map(([o, f], k) => <li key={o} className="flex gap-2">{lig[k] === f ? <Check className="shrink-0 text-certo" size={20} aria-label="Certo" /> : <X className="shrink-0 text-erro" size={20} aria-label="Errado" />}<span><b>{o}:</b> {f}</span></li>)}</ul>}</div>
}
