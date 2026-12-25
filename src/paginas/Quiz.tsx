import { useMemo, useState } from 'react'
import { orgaos, sistemas } from '../content'
import { desafioDoDia, fracos, gerar, TIPOS, TODOS, type Filtro, type Item, type TipoQ } from '../lib/quiz'
import { useEstado } from '../lib/progresso'
import { Pagina, ir } from '../ui/pecas'
import { Rodada } from './Rodada'
export default function Quiz({ id }: { id: string }) {
  const e = useEstado(); const sis = sistemas.find(s => s.id === id)
  const [f, setF] = useState<Filtro>({ tipos: TODOS, sis: sis?.id, n: 8 }); const [tempo, setT] = useState(false)
  const [itens, setI] = useState<Item[] | null>(() => id === 'dia' ? desafioDoDia(e) : id === 'revisar' ? gerar({ tipos: TODOS, n: 8, so: fracos(e) }, e) : null)
  const dia = id === 'dia'; const os = useMemo(() => orgaos.filter(o => !f.sis || o.sistemas.includes(f.sis)), [f.sis])
  const nomeSis = sistemas.find(s => s.id === f.sis)?.curto; const titulo = dia ? 'Desafio do dia' : id === 'revisar' ? 'Revisão dos pontos fracos' : tempo ? 'Contra o relógio' : f.enf ? 'Quiz de enfermagem' : `Quiz: ${orgaos.find(o => o.id === f.org)?.nome ?? nomeSis ?? 'todos os sistemas'}`
  if (itens) return <Pagina titulo={titulo}><Rodada itens={itens} titulo={titulo} segundos={tempo ? 90 : undefined} desafio={dia} aoSair={() => { setI(null); setT(false); if (id) ir('quiz') }} /></Pagina>
  const troca = (t: TipoQ) => setF({ ...f, tipos: f.tipos.includes(t) ? f.tipos.filter(x => x !== t) : [...f.tipos, t] })
  return <Pagina titulo="Central de quizzes" sub="A explicação aparece depois da sua resposta, inclusive o motivo de cada alternativa errada.">
    <div className="grid gap-6">
      <div className="grid gap-3 sm:grid-cols-2"><button className="rounded-[18px] bg-violeta p-5 text-left text-[#160d3b]" onClick={() => { setT(false); setI(desafioDoDia(e)); ir('quiz-dia') }}><b className="font-titulo text-xl font-extrabold">Desafio do dia</b><span className="mt-1 block">Cinco questões novas a cada dia</span></button>
        <button className="placa p-5 text-left" onClick={() => { setT(true); setI(gerar({ ...f, tipos: ['multipla', 'vf', 'completar'], n: 40 }, e)) }}><b className="font-titulo text-xl font-extrabold">Contra o relógio</b><span className="mt-1 block text-nevoa">90 segundos, quantas você acerta?</span></button></div>
      <section className="placa grid gap-5 p-5 sm:p-6"><h2>Monte seu quiz</h2>
        <div className="grid gap-4 sm:grid-cols-2"><Sel id="q-sis" r="Sistema" v={f.sis ?? ''} set={v => setF({ ...f, sis: v || undefined, org: undefined })} o={[['', 'Todos'], ...sistemas.map(s => [s.id, s.curto])]} /><Sel id="q-org" r="Órgão" v={f.org ?? ''} set={v => setF({ ...f, org: v || undefined })} o={[['', 'Todos'], ...os.map(o => [o.id, o.nome])]} />
          <Sel id="q-dif" r="Dificuldade" v={String(f.dif ?? '')} set={v => setF({ ...f, dif: v ? +v : undefined })} o={[['', 'Todas'], ['1', 'Iniciante'], ['2', 'Intermediária'], ['3', 'Avançada']]} /><Sel id="q-n" r="Quantidade" v={String(f.n)} set={v => setF({ ...f, n: +v })} o={[['5', '5 questões'], ['8', '8 questões'], ['15', '15 questões'], ['30', '30 questões']]} /></div>
        <fieldset><legend className="mb-2 font-semibold">Tipos de questão</legend><div className="flex flex-wrap gap-2">{TIPOS.map(([t, n]) => <button key={t} className="chip" aria-pressed={f.tipos.includes(t)} onClick={() => troca(t)}>{n}</button>)}</div></fieldset>
        <fieldset><legend className="mb-2 font-semibold">Foco</legend><div className="flex flex-wrap gap-2"><button className="chip" aria-pressed={!!f.enf} onClick={() => setF({ ...f, enf: !f.enf })}>Só enfermagem</button><button className="chip" aria-pressed={!!f.vistos} onClick={() => setF({ ...f, vistos: !f.vistos })}>Só o que já estudei</button></div></fieldset>
        <button className="btn btn-p" disabled={!f.tipos.length} onClick={() => { setT(false); setI(gerar(f, e)) }}>{f.tipos.length ? 'Começar quiz' : 'Escolha um tipo de questão'}</button></section>
      {e.quizzes.length > 0 && <section><h2 className="mb-2">Últimos resultados</h2>{e.quizzes.slice(0, 6).map(q => <div key={q.em} className="linha flex justify-between gap-3 py-3 first:border-0"><span>{q.titulo}<span className="block text-sm text-nevoa">{new Date(q.em).toLocaleDateString('pt-BR')}</span></span><b className="font-titulo text-lg">{q.acertos}/{q.total}</b></div>)}</section>}
    </div></Pagina>
}
const Sel = ({ id, r, v, set, o }: { id: string; r: string; v: string; set: (v: string) => void; o: string[][] }) => <label className="grid gap-1.5 font-semibold">{r}<select id={id} className="campo font-normal" value={v} onChange={e => set(e.target.value)}>{o.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></label>
