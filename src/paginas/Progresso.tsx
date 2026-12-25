import { Award, Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { casos, detalhes, orgaos, processos, sistemas } from '../content'
import { acuracia, avancoSistema, conquistas, dificeis, hoje, sequencia, useEstado, zerar } from '../lib/progresso'
import { CAMADAS, urlModelo } from '../viewer/modelos'
import { Barra, Folha, Link, Pagina } from '../ui/pecas'
export default function Progresso() {
  const e = useEstado(); const ac = acuracia(e), dif = dificeis(e); const [z, setZ] = useState(false)
  const feitos = orgaos.filter(o => e.orgaos[o.id]?.ok).length; const mins = Math.round(Object.values(e.dias).reduce((a, b) => a + b, 0) / 60)
  const sem = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { n: d.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3), m: Math.round((e.dias[hoje(d)] ?? 0) / 60) } }); const mx = Math.max(10, ...sem.map(x => x.m))
  const D: [string | number, string][] = [[`${feitos}/${orgaos.length}`, 'lições concluídas'], [Object.keys(e.orgaos).length, 'órgãos vistos'], [ac.p === null ? '–' : ac.p + '%', `de acerto em ${ac.t} respostas`], [sequencia(e), 'dias seguidos'], [mins >= 60 ? `${Math.floor(mins / 60)} h ${mins % 60}` : `${mins} min`, 'de estudo'], [e.identificadas.length, 'estruturas identificadas'], [`${Object.keys(e.casos).length}/${casos.length}`, 'casos clínicos'], [`${Object.keys(e.processos).length}/${processos.length}`, 'processos vistos']]
  return <Pagina titulo="Meu progresso" larga>
    <dl className="mb-9 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">{D.map(([a, b]) => <div key={b} className="flex flex-col-reverse justify-end"><dt className="text-nevoa">{b}</dt><dd className="font-titulo text-3xl font-extrabold">{a}</dd></div>)}</dl>
    <div className="grid gap-9 lg:grid-cols-2">
      <section><h2 className="mb-3">Para reforçar</h2>{dif.length ? <>{dif.slice(0, 5).map(x => <Link key={x.o.id} r={'orgao-' + x.o.id} className="linha flex justify-between gap-3 py-3 first:border-0 hover:text-ciano"><b>{x.o.nome}</b><span className="text-nevoa">{x.p}% de acerto</span></Link>)}<Link r="quiz-revisar" className="btn btn-p mt-3">Quiz só com esses temas</Link></> : <p className="text-nevoa">{ac.t ? 'Nenhum tema abaixo de 70%. Continue assim.' : 'Responda a um quiz e os temas mais difíceis aparecem aqui.'}</p>}</section>
      <section><h2 className="mb-3">Minutos nos últimos 7 dias</h2><div className="grid h-36 grid-cols-7 items-end gap-2" role="img" aria-label={sem.map(x => `${x.n}: ${x.m} min`).join(', ')}>{sem.map((x, i) => <div key={i} className="grid h-full grid-rows-[1fr_auto] gap-1 text-center text-sm text-nevoa"><div className="flex flex-col justify-end">{x.m > 0 && <span className="text-tinta">{x.m}</span>}<div className="rounded-md" style={{ height: Math.max(3, x.m / mx * 88) + 'px', background: x.m ? 'var(--color-ciano)' : 'var(--color-traco)' }} /></div>{x.n}</div>)}</div></section>
      <section><h2 className="mb-3">Por sistema</h2><div className="grid gap-4">{sistemas.map(s => { const a = avancoSistema(e, s.id), q = acuracia(e, r => r.sis === s.id); return <Link key={s.id} r={'sistema-' + s.id} className="grid gap-1.5 hover:text-ciano"><span className="flex justify-between gap-2"><b className="font-semibold">{s.curto}</b><span className="text-nevoa">{a.f}/{a.t}{q.p !== null && `, ${q.p}% nos quizzes`}</span></span><Barra v={a.f / a.t} cor={s.cor} rotulo={s.curto} /></Link> })}</div></section>
      <section><h2 className="mb-3">Conquistas</h2>{conquistas.map(c => { const on = !!e.conquistas[c.id]; return <div key={c.id} className="linha flex items-center gap-3 py-3 first:border-0"><Award className={on ? 'text-violeta' : 'text-traco'} aria-hidden /><div><b className={on ? '' : 'text-nevoa'}>{c.nome}</b><p className="text-[.94rem] text-nevoa">{on ? `Alcançada em ${new Date(e.conquistas[c.id]).toLocaleDateString('pt-BR')}` : c.como}</p></div></div> })}</section>
    </div>
    <Offline /><button className="btn btn-q -ml-2 mt-6" onClick={() => setZ(true)}>Apagar meu progresso</button>
    <Folha aberto={z} fechar={() => setZ(false)} titulo="Apagar todo o progresso?"><p className="text-nevoa">Lições, resultados, cartões, favoritos e conquistas deste navegador serão apagados. Não dá para desfazer.</p><div className="mt-5 flex gap-2"><button className="btn btn-s flex-1" onClick={() => setZ(false)}>Manter</button><button className="btn flex-1 bg-erro text-[#3a0508]" onClick={() => { zerar(); setZ(false) }}>Apagar progresso</button></div></Folha></Pagina>
}
/** Só aparece quando há service worker ativo (site hospedado em https). */
function Offline() {
  const [sw, setSw] = useState(false), [n, setN] = useState<number | null>(null), [erro, setE] = useState(false); const corpo = useEstado().corpo!
  useEffect(() => { navigator.serviceWorker?.getRegistration().then(r => setSw(!!r?.active)).catch(() => {}) }, [])
  if (!sw) return null
  const todos = [...CAMADAS.map(l => `${corpo}-${l}`), ...Object.keys(detalhes).map(d => 'orgaos/' + d)]
  const baixar = async () => { setE(false); setN(0); const c = await caches.open('modelos-3d-v1'); try { for (let i = 0; i < todos.length; i++) { const u = urlModelo(todos[i]); if (!await c.match(u)) await c.add(u); setN(i + 1) } } catch { setE(true) } }
  return <section className="placa mt-9 p-5"><h2>Estudar sem internet</h2><p className="mb-4 mt-1 text-nevoa">Textos e quizzes já funcionam offline. Baixe também os modelos 3D (cerca de 14 MB).</p>{n === todos.length ? <p className="font-semibold text-certo">Modelos guardados neste aparelho</p> : <button className="btn btn-p" disabled={n !== null && !erro} onClick={baixar}><Download size={18} />{erro ? 'Falhou. Tentar de novo' : n === null ? 'Baixar modelos 3D' : `Baixando ${n} de ${todos.length}`}</button>}</section>
}
