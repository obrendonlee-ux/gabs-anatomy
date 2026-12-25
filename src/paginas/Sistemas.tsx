import { useEffect, useMemo, useState } from 'react'
import { estruturas, orgaoDaBase, orgaoPorId, sistemas, sistemaPorId, termoPorId, processos } from '../content'
import { avancoSistema, identificar, useEstado, verSistema } from '../lib/progresso'
import { Barra, EstadoModelo, LinhaOrgao, Link, Pagina, Refs, Sanfona, ir } from '../ui/pecas'
import { Corpo3D } from '../viewer/Corpo3D'
export default function Sistemas({ id }: { id?: string }) { return id ? <Um id={id} /> : <Todos /> }
function Todos() {
  const e = useEstado()
  return <Pagina titulo="Sistemas do corpo" sub="Treze sistemas, cada um com modelo 3D, lições e quiz." larga><div className="grid gap-x-10 sm:grid-cols-2">{sistemas.map(s => { const a = avancoSistema(e, s.id); return <Link key={s.id} r={'sistema-' + s.id} className="group linha grid grid-cols-[10px_1fr] gap-4 py-5"><span className="rounded-full" style={{ background: s.cor }} /><span><b className="font-titulo text-xl font-bold group-hover:text-ciano">{s.nome}</b><span className="mb-3 mt-1 block text-nevoa">{s.funcoes[0]}. {a.t} {a.t === 1 ? 'lição' : 'lições'}.</span><Barra v={a.f / a.t} cor={s.cor} rotulo={`Progresso: ${a.f} de ${a.t}`} /></span></Link> })}</div></Pagina>
}
function Um({ id }: { id: string }) {
  const s = sistemaPorId.get(id)!; const e = useEstado(); const sexo = s.corpo ?? e.corpo!; const [sel, setSel] = useState<string | null>(null), [st, setS] = useState<'carregando' | 'pronto' | 'erro'>('carregando'), [t, setT] = useState(0)
  useEffect(() => verSistema(id), [id])
  const cam = useMemo(() => { const c: Record<string, number> = { pele: id === 'tegumentar' ? 1 : .4 }; for (const l of s.camadas) if (l !== 'pele') c[l] = 1; if (['nervoso', 'cardiovascular', 'sensorial'].includes(id)) c.osso = .15; if (id === 'endocrino') c.reprodutor = 1; return c }, [id])
  const x = estruturas.find(y => y.id === sel); const o = x && orgaoPorId.get(orgaoDaBase.get(x.base) ?? ''); const pr = processos.filter(p => p.sistema === id); const n = estruturas.filter(y => s.camadas.includes(y.layer) && y[sexo]).length
  return <Pagina titulo={s.nome} volta="sistemas" sub={s.intro} larga><div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
    <div className="lg:sticky lg:top-6 lg:self-start"><div className="relative h-[58dvh] min-h-96 overflow-hidden rounded-[22px]" style={{ background: `radial-gradient(60% 55% at 50% 45%, color-mix(in srgb, ${s.cor} 20%, #0d1628), #0a1222)` }}><Corpo3D sexo={sexo} camadas={cam} sel={sel} aoTocar={i => { setSel(i); identificar(i) }} aoVazio={() => setSel(null)} aoEstado={setS} tentativa={t} /><EstadoModelo s={st} tentar={() => setT(t + 1)} />
      <div className="absolute inset-x-3 bottom-3" aria-live="polite">{x ? <div className="placa flex items-center gap-3 p-4"><div className="flex-1"><b>{x.name}</b><p className="text-[.94rem] text-nevoa">{x.info}</p></div>{o && <Link r={'orgao-' + o.id} className="btn btn-p">Estudar</Link>}</div> : <p className="text-center text-[.94rem] text-nevoa">Toque em uma estrutura para ver o nome</p>}</div></div>
      <p className="mt-2 text-sm text-nevoa">{n} {n === 1 ? 'estrutura' : 'estruturas'} neste modelo {sexo === 'm' ? 'masculino' : 'feminino'}.{id === 'nervoso' ? ' Nervos periféricos ainda sem malha 3D.' : id === 'linfatico' ? ' Vasos linfáticos e linfonodos ainda sem malha 3D.' : id === 'endocrino' ? ' Tireoide e paratireoides ainda sem malha 3D.' : ''}</p></div>
    <div className="grid content-start gap-7">
      <section><h2 className="mb-2">Principais funções</h2><ul className="grid list-disc gap-1 pl-5 marker:text-ciano">{s.funcoes.map(f => <li key={f}>{f}</li>)}</ul></section>
      <section><h2 className="mb-1">Lições</h2>{s.orgaos.map(i => <LinhaOrgao key={i} o={orgaoPorId.get(i)!} />)}</section>
      <section><h2 className="mb-2">Como funciona</h2><p>{s.fisiologia}</p>{pr.map(p => <Link key={p.id} r={'processo-' + p.id} className="btn btn-s mt-3">Ver animação: {p.nome}</Link>)}</section>
      <section><h2 className="mb-2">Importância para a enfermagem</h2><p>{s.enfermagem}</p></section>
      <section><h2 className="mb-2">Termos ligados</h2><div className="flex flex-wrap gap-2">{s.termos.map(i => <Link key={i} r={'termo-' + i} className="chip hover:text-tinta">{termoPorId.get(i)!.termo}</Link>)}</div></section>
      <button className="btn btn-p" onClick={() => ir('quiz-' + id)}>Fazer quiz deste sistema</button>
      <Sanfona titulo="Referências"><Refs caps={s.caps} /></Sanfona>
    </div></div></Pagina>
}
