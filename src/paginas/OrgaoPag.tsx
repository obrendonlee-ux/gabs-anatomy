import { Check, Eye, EyeOff, RefreshCcw, Volume2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { detalhes, estruturaPorId, orgaoPorId, sistemaPorId, termoPorId, processos, type Orgao } from '../content'
import { concluirOrgao, useEstado, verOrgao } from '../lib/progresso'
import { deDetalhe, gerar, type Item } from '../lib/quiz'
import { EstadoModelo, Fav, Link, Refs, Sanfona } from '../ui/pecas'
import { Orgao3D, partesDe } from '../viewer/Orgao3D'
import { Rodada } from './Rodada'
const NIV = ['Explique como se eu tivesse 5 anos', 'Anatomia para iniciantes', 'Anatomia técnica', 'Fisiologia', 'Para a enfermagem', 'Conhecimento avançado']
export const PREF_NIVEL = [1, 2, 5, 6]
export default function OrgaoPag({ o }: { o: Orgao }) {
  const e = useEstado(); const base = e.corpo!
  const sexo = o.malhas.length && !partesDe(o, base).length ? (base === 'm' ? 'f' : 'm') : base
  const partes = useMemo(() => partesDe(o, sexo), [o, sexo])
  const [sel, setSel] = useState<string | null>(null), [oc, setOc] = useState<Set<string>>(new Set()), [sep, setSep] = useState(0), [corte, setCorte] = useState(0), [s, setS] = useState<'carregando' | 'pronto' | 'erro'>('carregando'), [t, setT] = useState(0), [ped, setPed] = useState(0), [quiz, setQuiz] = useState<Item[] | null>(null)
  const p = partes.find(x => x.id === sel); const pref = PREF_NIVEL[e.nivel - 1]; const ok = e.orgaos[o.id]?.ok
  useEffect(() => verOrgao(o.id, pref), [o.id])
  const vazio = useCallback(() => setSel(null), []); const abre = (n: number) => () => verOrgao(o.id, n)
  const montar = () => { const g = gerar({ tipos: ['multipla', 'vf', 'completar', 'clinica', 'orgao'], org: o.id, n: 4 }, e); const d = deDetalhe(o.id); setQuiz(d ? [...g, d] : g) }
  const pr = processos.filter(x => x.ver.includes(o.id))
  const num = (n: number) => <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-placa font-titulo font-bold text-ciano">{n}</span>
  const nv = (n: number, c: React.ReactNode) => <Sanfona key={n} marca={num(n)} titulo={NIV[n - 1]} abre={pref === n} aoAbrir={abre(n)}>{c}</Sanfona>
  return <main className="pb-28 lg:pb-14">
    <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section className="flex flex-col lg:sticky lg:top-0 lg:h-dvh" aria-label="Modelo 3D do órgão">
        <div className="relative h-[52dvh] min-h-80 lg:h-auto lg:flex-1" style={{ background: `radial-gradient(55% 55% at 50% 50%, color-mix(in srgb, ${sistemaPorId.get(o.sistemas[0])!.cor} 22%, transparent), transparent)` }}>
          {o.malhas.length || o.detalhe ? <><Orgao3D o={o} sexo={sexo} sel={sel} ocultas={oc} separar={sep} corte={corte} aoTocar={setSel} aoVazio={vazio} aoEstado={setS} tentativa={t} pedido={ped} /><EstadoModelo s={s} tentar={() => setT(t + 1)} /></>
            : <div className="grid h-full place-content-center p-6"><div className="grid max-w-sm gap-3 rounded-3xl border-2 border-dashed border-traco p-6 text-center"><h2>Modelo 3D ainda não disponível</h2><p className="text-nevoa">Nenhuma das bases abertas que usamos traz a malha da {o.nome.toLowerCase()}. Preferimos deixar o espaço vazio a mostrar uma forma inventada.</p><Link r="estrutura-laringe" className="btn btn-s">Ver a região: laringe</Link></div></div>}
          {partes.length > 0 && <button className="icone absolute right-3 top-3" aria-label="Recomeçar modelo" onClick={() => { setSel(null); setOc(new Set()); setSep(0); setCorte(0); setPed(ped + 1) }}><RefreshCcw size={19} /></button>}
          {p && <div className="placa absolute inset-x-3 bottom-3 p-4" aria-live="polite"><div className="flex items-start gap-2"><div className="flex-1"><b className="font-titulo text-lg">{p.name}</b><p className="text-[.95rem] text-nevoa">{p.info}</p></div><button className="icone" aria-label={`Ocultar ${p.name}`} onClick={() => { setOc(new Set([...oc, p.id])); setSel(null) }}><EyeOff size={18} /></button><button className="icone" aria-label="Limpar seleção" onClick={vazio}><X size={18} /></button></div></div>}
        </div>
        {partes.length > 0 && <div className="bg-mesa px-4 py-3">
          {partes.length > 1 && <div className="rolo -mx-4 px-4 lg:max-h-36 lg:flex-wrap lg:overflow-y-auto" role="group" aria-label="Partes do modelo">{partes.map(x => <button key={x.id} className="chip" aria-pressed={sel === x.id} onClick={() => { if (oc.has(x.id)) { const n = new Set(oc); n.delete(x.id); setOc(n) } setSel(sel === x.id ? null : x.id) }}>{oc.has(x.id) && <Eye size={16} />}{x.name}</button>)}</div>}
          <div className="mt-1 grid grid-cols-2 gap-5">{partes.length > 1 && <label className="text-[.94rem] text-nevoa">Separar as partes<input id="sep" type="range" min={0} max={1} step={.02} value={sep} onChange={x => setSep(+x.target.value)} /></label>}<label className="text-[.94rem] text-nevoa">Cortar pela frente<input id="corte" type="range" min={0} max={1} step={.02} value={corte} onChange={x => setCorte(+x.target.value)} /></label></div>
          <p className="text-[.82rem] text-nevoa">Fonte: {(o.detalhe ? detalhes[o.detalhe].source : partes.some(x => estruturaPorId.get(x.id)?.[sexo] === 'bp3d') ? 'BodyParts3D' : 'HRA') === 'HRA' ? 'Human Reference Atlas (CC BY 4.0)' : 'BodyParts3D (CC BY-SA 2.1 JP)'}. {o.detalhe ? 'Modelo de referência, o mesmo nos dois corpos.' : ''}</p>
        </div>}
      </section>
      <div className="px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        <div className="flex items-start gap-3"><div className="flex-1"><h1>{o.nome}</h1>{o.alt && <p className="mt-1 text-nevoa">Também: {o.alt.join(', ')}</p>}</div><Fav k={'orgao:' + o.id} nome={o.nome} /></div>
        <p className="mt-3 max-w-[60ch]">{o.local}</p>
        <div className="mt-4 flex flex-wrap gap-2">{o.sistemas.map(x => <Link key={x} r={'sistema-' + x} className="chip hover:text-tinta">{sistemaPorId.get(x)!.nome}</Link>)}</div>
        <h2 className="mb-2 mt-7">O que faz</h2><ul className="grid list-disc gap-1 pl-5 marker:text-ciano">{o.funcoes.map(f => <li key={f}>{f}</li>)}</ul>
        <h2 className="mb-3 mt-8">Aprenda no seu nível</h2>
        <div className="grid gap-2">
          {nv(1, <><p className="text-lg leading-relaxed">{o.simples}</p><p className="text-[.9rem] text-nevoa">Isto é uma comparação para facilitar. As explicações científicas estão nos próximos níveis.</p><Ouvir t={o.simples} /></>)}
          {nv(2, <p>{o.iniciante}</p>)}{nv(3, <p>{o.tecnica}</p>)}{nv(4, <p>{o.fisiologia}</p>)}
          {nv(5, <><p>{o.enf.porque}</p><h4 className="mb-1 mt-4 font-bold">O que avaliar</h4><ul className="list-disc pl-5 marker:text-ciano">{o.enf.avaliar.map(x => <li key={x}>{x}</li>)}</ul><h4 className="mb-1 mt-4 font-bold">Sinais e sintomas comuns</h4><ul className="list-disc pl-5 marker:text-ciano">{o.enf.sinais.map(x => <li key={x}>{x}</li>)}</ul><h4 className="mb-1 mt-4 font-bold">Observação importante</h4><p>{o.enf.observar}</p></>)}
          {nv(6, <p>{o.avancado}</p>)}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2"><section><h2 className="mb-2">Você sabia?</h2><p>{o.sabia}</p></section><section><h2 className="mb-2">Mito comum</h2><p><s className="text-nevoa decoration-erro">{o.mito}</s></p><p className="mt-1">{o.fato}</p></section></div>
        {pr.length > 0 && <div className="mt-8"><h2 className="mb-2">Veja em movimento</h2><div className="flex flex-wrap gap-2">{pr.map(x => <Link key={x.id} r={'processo-' + x.id} className="btn btn-s">{x.nome}</Link>)}</div></div>}
        <h2 className="mb-3 mt-8">Miniquiz</h2>
        {quiz ? <Rodada itens={quiz} titulo={'Miniquiz: ' + o.nome} aoSair={() => setQuiz(null)} embutida /> : <div className="placa p-5"><p className="mb-3">Teste o que ficou de {o.nome.toLowerCase()}.</p><button className="btn btn-p" onClick={montar}>Começar miniquiz</button></div>}
        <h2 className="mb-2 mt-8">Vocabulário</h2><dl className="grid gap-2">{o.vocab.map(v => termoPorId.get(v)!).map(x => <div key={x.id}><dt className="inline"><Link r={'termo-' + x.id} className="font-bold text-ciano underline-offset-4 hover:underline">{x.termo}</Link></dt><dd className="inline text-nevoa"> – {x.simples}</dd></div>)}</dl>
        <h2 className="mb-2 mt-8">Órgãos relacionados</h2><div className="flex flex-wrap gap-2">{o.relacionados.map(x => <Link key={x} r={'orgao-' + x} className="chip hover:text-tinta">{orgaoPorId.get(x)!.nome}</Link>)}</div>
        <button className={`btn mt-8 w-full ${ok ? 'btn-s' : 'btn-p'}`} aria-pressed={!!ok} onClick={() => concluirOrgao(o.id)}><Check size={19} />{ok ? 'Lição concluída' : 'Marcar lição como concluída'}</button>
        <div className="mt-8"><Sanfona titulo="Referências"><Refs caps={o.caps} /><p className="text-[.9rem] text-nevoa">Texto original em português, escrito com apoio dessas obras e pendente de revisão por docente da área. Material de estudo: não substitui formação, supervisão nem avaliação profissional.</p></Sanfona></div>
      </div>
    </div>
  </main>
}
export function Ouvir({ t }: { t: string }) {
  const [on, set] = useState(false); useEffect(() => () => { try { speechSynthesis.cancel() } catch { /* sem voz */ } }, [])
  if (typeof speechSynthesis === 'undefined') return null
  return <button className="btn btn-s mt-3" onClick={() => { try { if (on) { speechSynthesis.cancel(); set(false); return } const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = .95; u.onend = u.onerror = () => set(false); speechSynthesis.cancel(); speechSynthesis.speak(u); set(true) } catch { set(false) } }}><Volume2 size={18} />{on ? 'Parar' : 'Ouvir'}</button>
}
