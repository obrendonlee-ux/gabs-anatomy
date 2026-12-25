import { Check, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { casos, glossario, orgaoPorId, orgaos, sistemas } from '../content'
import type { Etapa } from '../content/casos'
import { avaliarCartao, avancoSistema, concluirCaso, mudar, useEstado } from '../lib/progresso'
import { Barra, Fav, LinhaOrgao, Link, Pagina } from '../ui/pecas'
import { Ouvir } from './OrgaoPag'
type Carta = { id: string; f: string; v: string; r: string }
const CARTAS: Carta[] = [...orgaos.map(o => ({ id: 'o:' + o.id, f: `Qual é a principal função: ${o.nome}?`, v: o.funcoes[0] + '.', r: 'orgao-' + o.id })), ...glossario.map(t => ({ id: 't:' + t.id, f: `O que é ${t.termo.toLowerCase()}?`, v: t.simples, r: 'termo-' + t.id }))]
export default function Aprender({ aba, id }: { aba: string; id?: string }) {
  if (aba === 'cinco') return <Cinco />; if (aba === 'cartoes') return <Cartoes />; if (aba === 'pratica') return <Pratica />; if (aba === 'caso') return <Caso id={id!} />
  return <Trilhas />
}
function Trilhas() {
  const e = useEstado(); const venc = CARTAS.filter(c => e.cartoes[c.id] && e.cartoes[c.id].vence <= Date.now()).length
  return <Pagina titulo="Aprender" sub="Escolha um jeito de estudar ou siga as lições por sistema.">
    <div className="mb-9 grid gap-3 sm:grid-cols-3"><Link r="cinco" className="rounded-[18px] bg-ciano p-5 text-[#04222a]"><b className="font-titulo text-xl font-extrabold leading-tight">Explique como se eu tivesse 5 anos</b><span className="mt-1 block">Do simples ao avançado</span></Link><Link r="pratica" className="placa p-5"><b className="font-titulo text-xl font-extrabold leading-tight">Enfermagem na prática</b><span className="mt-1 block text-nevoa">{Object.keys(e.casos).length} de {casos.length} casos feitos</span></Link><Link r="cartoes" className="placa p-5"><b className="font-titulo text-xl font-extrabold leading-tight">Cartões de memória</b><span className="mt-1 block text-nevoa">{venc ? `${venc} para rever hoje` : 'Revisão espaçada'}</span></Link></div>
    {sistemas.map(s => { const a = avancoSistema(e, s.id); return <section key={s.id} className="mb-8"><div className="mb-2 flex items-end justify-between gap-3"><h2>{s.nome}</h2><span className="shrink-0 text-nevoa">{a.f} de {a.t}</span></div><Barra v={a.f / a.t} cor={s.cor} rotulo={`Progresso em ${s.nome}`} />{s.orgaos.map(i => <LinhaOrgao key={i} o={orgaoPorId.get(i)!} />)}</section> })}</Pagina>
}
const NIV = [['Simples', 'simples'], ['Iniciante', 'iniciante'], ['Enfermagem', 'enf'], ['Avançado', 'avancado']] as const
function Cinco() {
  const e = useEstado(); const [i, setI] = useState(() => Math.max(0, orgaos.findIndex(o => 'orgao-' + o.id === e.ultima))); const o = orgaos[i]; const n = e.nivel
  return <Pagina titulo="Explique como se eu tivesse 5 anos" volta="aprender" sub="Leia primeiro do jeito mais simples. Quando fizer sentido, suba um nível.">
    <label className="mb-5 grid max-w-md gap-1.5 font-semibold">Assunto<select id="assunto" className="campo font-normal" value={i} onChange={x => setI(+x.target.value)}>{orgaos.map((x, k) => <option key={x.id} value={k}>{x.nome}</option>)}</select></label>
    <div className="rolo mb-5" role="group" aria-label="Nível">{NIV.map(([t], k) => <button key={t} className="chip" aria-pressed={n === k + 1} onClick={() => mudar(() => ({ nivel: k + 1 }))}>{t}</button>)}</div>
    <article className="placa p-6 sm:p-8" aria-live="polite"><h2 className="mb-3 !text-2xl">{o.nome}</h2><p className={`max-w-[60ch] ${n === 1 ? 'text-2xl leading-snug' : 'text-lg leading-relaxed'}`}>{n === 1 ? o.simples : n === 2 ? o.iniciante : n === 3 ? `${o.enf.porque} Avalie: ${o.enf.avaliar.map(x => x[0].toLowerCase() + x.slice(1)).join('; ')}. ${o.enf.observar}` : o.avancado}</p>{n === 1 && <p className="mt-4 text-nevoa">Esta é uma comparação, não a definição científica.</p>}{n === 1 && <Ouvir key={o.id} t={o.simples} />}</article>
    <div className="mt-4 flex flex-wrap gap-2">{n < 4 && <button className="btn btn-p" onClick={() => mudar(() => ({ nivel: n + 1 }))}>Subir para {NIV[n][0].toLowerCase()}</button>}<Link r={'orgao-' + o.id} className="btn btn-s">Ver em 3D</Link><button className="btn btn-s" onClick={() => setI((i + 1) % orgaos.length)}>Próximo assunto</button></div>
    <p className="mt-4 text-[.94rem] text-nevoa">O nível escolhido aqui também abre primeiro nas páginas dos órgãos.</p></Pagina>
}
function Cartoes() {
  const e = useEstado(); const [vira, setV] = useState(false), [feitas, setF] = useState(0)
  const [fila, setFila] = useState(() => { const h = Date.now(); const v = CARTAS.filter(c => e.cartoes[c.id] && e.cartoes[c.id].vence <= h).sort((a, b) => e.cartoes[a.id].vence - e.cartoes[b.id].vence); const vistos = (c: Carta) => c.id[0] === 'o' ? !!e.orgaos[c.id.slice(2)] : false; const novas = CARTAS.filter(c => !e.cartoes[c.id]).sort((a, b) => +vistos(b) - +vistos(a) || Math.random() - .5); return [...v, ...novas.slice(0, Math.max(0, 15 - v.length))] })
  const c = fila[0]; const dar = (n: 0 | 1 | 2) => { avaliarCartao(c.id, n); setV(false); setF(feitas + 1); setFila(n === 0 ? [...fila.slice(1), c] : fila.slice(1)) }
  const cx = [0, 0, 0]; for (const x of Object.values(e.cartoes)) cx[x.cx < 2 ? 0 : x.cx < 4 ? 1 : 2]++
  return <Pagina titulo="Cartões de memória" volta="aprender" sub="O que você erra volta logo. O que você lembra volta em 1, 3, 7, 14, 30 e 60 dias.">
    {c ? <><button className="placa grid min-h-72 w-full place-content-center gap-4 p-7 text-center" onClick={() => setV(true)} aria-live="polite"><span className="font-titulo text-2xl font-bold leading-snug">{c.f}</span>{vira ? <span className="mx-auto max-w-[45ch] text-lg text-ciano">{c.v}</span> : <span className="text-nevoa">Responda em voz alta e toque para conferir</span>}</button>
      {vira ? <div className="mt-3 grid grid-cols-3 gap-2"><button className="btn bg-erro/20 text-erro" onClick={() => dar(0)}>Errei</button><button className="btn btn-s" onClick={() => dar(1)}>Foi difícil</button><button className="btn btn-p" onClick={() => dar(2)}>Lembrei</button></div> : <button className="btn btn-p mt-3 w-full" onClick={() => setV(true)}>Mostrar resposta</button>}<p className="mt-3 flex justify-between text-nevoa"><span>Faltam {fila.length}</span><Link r={c.r} className="text-ciano">Abrir o assunto</Link></p></>
      : <div className="placa grid justify-items-start gap-3 p-6"><h2>Sessão completa</h2><p className="text-nevoa">Você reviu {feitas} {feitas === 1 ? 'cartão' : 'cartões'}. Os próximos aparecem quando for a hora de rever.</p><Link r="aprender" className="btn btn-p">Voltar para Aprender</Link></div>}
    <dl className="mt-8 grid grid-cols-3 gap-3">{[['Aprendendo', cx[0]], ['Firmando', cx[1]], ['Dominados', cx[2]]].map(([a, b]) => <div key={a} className="flex flex-col-reverse"><dt className="text-nevoa">{a}</dt><dd className="font-titulo text-2xl font-extrabold">{b}</dd></div>)}</dl></Pagina>
}
const AVISO = 'Simulação educativa com pessoas fictícias. Não serve para diagnosticar nem tratar. Na prática, siga o protocolo do serviço e a supervisão profissional.'
function Pratica() {
  const e = useEstado()
  return <Pagina titulo="Enfermagem na prática" volta="aprender" sub={AVISO}>{casos.map(c => <Link key={c.id} r={'caso-' + c.id} className="group linha flex items-center gap-4 py-5"><span className="flex-1"><b className="font-titulo text-xl font-bold group-hover:text-ciano">{c.titulo}</b><span className="mt-1 block max-w-[60ch] text-nevoa">{c.paciente}</span></span>{e.casos[c.id] && <Check className="shrink-0 text-certo" aria-label="Caso concluído" />}</Link>)}</Pagina>
}
function Caso({ id }: { id: string }) {
  const c = casos.find(x => x.id === id)!; const [k, setK] = useState(0); const et = [c.sistema, c.orgaos, c.conduta]
  return <Pagina titulo={c.titulo} volta="pratica" acao={undefined}>
    <section className="placa p-5 sm:p-6"><p className="text-lg">{c.paciente}</p><ul className="mt-4 flex flex-wrap gap-2">{c.dados.map(d => <li key={d} className="rounded-lg bg-placa px-3 py-1.5 font-semibold">{d}</li>)}</ul></section>
    {et.slice(0, k + 1).map((x, i) => <Etapa_ key={i} et={x} n={i} pronto={() => { if (i === k) { if (i === 2) concluirCaso(id); setK(k + 1) } }} />)}
    {k >= 3 && <section className="mt-7 grid gap-6"><div><h2 className="mb-2">O que está acontecendo no corpo</h2><p>{c.processo}</p></div><div><h2 className="mb-2">O que observar e registrar</h2><ul className="grid list-disc gap-1.5 pl-5 marker:text-ciano">{c.observar.map(o => <li key={o}>{o}</li>)}</ul></div><div className="flex flex-wrap gap-2">{c.ver.map(o => <Link key={o} r={'orgao-' + o} className="btn btn-s">Rever: {orgaoPorId.get(o)!.nome}</Link>)}<Link r="pratica" className="btn btn-p">Outros casos</Link></div></section>}
    <p className="mt-8 text-[.9rem] text-nevoa">{AVISO}</p></Pagina>
}
function Etapa_({ et, n, pronto }: { et: Etapa; n: number; pronto: () => void }) {
  const ord = useMemo(() => et.ops.map((_, i) => i).sort((a, b) => ((a * 7 + n * 3 + et.pergunta.length) % 5) - ((b * 7 + n * 3 + et.pergunta.length) % 5)), [et]); const [m, setM] = useState<number[]>([]), [ok, setOk] = useState(false)
  const toca = (i: number) => { if (ok) return; if (et.multi) setM(m.includes(i) ? m.filter(x => x !== i) : [...m, i]); else { setM([i]); setOk(true); pronto() } }
  return <section className="mt-7"><h2 className="mb-3">{et.pergunta}</h2><div className="grid gap-2">{ord.map(i => { const [t, certo, pq] = et.ops[i]; const x = m.includes(i); return <button key={i} aria-pressed={x} disabled={ok} onClick={() => toca(i)} className={`!opacity-100 flex min-h-13 items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left ${ok ? certo ? 'border-certo bg-certo/10' : x ? 'border-erro bg-erro/10' : 'border-traco' : x ? 'border-ciano bg-ciano/10' : 'border-traco hover:border-ciano'}`}><span className="flex-1"><b className="font-semibold">{t}</b>{ok && <span className="mt-1 block text-[.95rem] text-nevoa">{pq}</span>}</span>{ok && (certo ? <Check className="shrink-0 text-certo" aria-label="Correta" /> : x ? <X className="shrink-0 text-erro" aria-label="Incorreta" /> : null)}</button> })}</div>
    {et.multi && !ok && <button className="btn btn-p mt-3" disabled={!m.length} onClick={() => { setOk(true); pronto() }}>Conferir</button>}</section>
}
export { Fav }
