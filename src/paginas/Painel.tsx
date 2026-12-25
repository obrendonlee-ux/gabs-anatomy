import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { orgaoPorId, processos, sistemas, sistemaPorId, orgaos } from '../content'
import { acuracia, avancoSistema, hoje, recomendar, sequencia, useEstado } from '../lib/progresso'
import { Corpo3D } from '../viewer/Corpo3D'
import { Barra, EstadoModelo, LinhaOrgao, Link, ir } from '../ui/pecas'
const CAM = { pele: .5, cardio: 1, nervoso: 1, respiratorio: .45, digestorio: 1, urinario: 1 }
export default function Painel() {
  const e = useEstado(); const [s, setS] = useState<'carregando' | 'pronto' | 'erro'>('carregando'); const [t, setT] = useState(0)
  const rec = useMemo(() => recomendar(e), [e.orgaos, e.respostas, e.ultima]); const ac = acuracia(e); const min = Math.round((e.dias[hoje()] ?? 0) / 60)
  const feitos = orgaos.filter(o => e.orgaos[o.id]?.ok).length; const [tp, id] = [e.ultima.split('-')[0], e.ultima.slice(e.ultima.indexOf('-') + 1)]
  const ult = tp === 'orgao' ? orgaoPorId.get(id)?.nome : processos.find(p => p.id === id)?.nome
  const recentes = Object.entries(e.sistemas).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => sistemaPorId.get(x[0])!); const feito = e.desafios[hoje()]
  return <main className="pb-28 lg:pb-14">
    <section className="relative h-[72dvh] min-h-[440px] overflow-hidden lg:h-[78dvh]" style={{ background: 'radial-gradient(60% 55% at 62% 45%, #12305a 0, transparent 75%)' }}>
      <div className="absolute inset-y-0 left-[16%] -right-[12%] lg:left-[34%] lg:right-0"><Corpo3D sexo={e.corpo!} camadas={CAM} girar margem={innerWidth < 1024 ? 150 : 70} aoTocar={i => ir('estrutura-' + i)} aoEstado={setS} tentativa={t} /><EstadoModelo s={s} tentar={() => setT(t + 1)} /></div>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-6 lg:p-10"><h1 className="max-w-[9ch] lg:max-w-[10ch] lg:!text-5xl">Meu laboratório do corpo humano</h1><Link r="busca" className="icone pointer-events-auto lg:hidden" aria-label="Buscar"><Search size={20} /></Link></div>
      <div className="absolute inset-x-0 bottom-0 grid gap-3 bg-gradient-to-t from-fundo via-fundo/80 to-transparent p-4 pt-12 sm:p-6 lg:inset-x-auto lg:left-0 lg:w-[38%] lg:bg-none lg:p-10">
        <p className="max-w-[40ch] text-nevoa max-lg:hidden">{ult ? 'Bom te ver de novo. Retome de onde parou ou toque no corpo para explorar.' : 'Boas-vindas. Comece tocando em um órgão ou siga uma lição guiada.'}</p>
        <div className="flex flex-wrap gap-2">{ult ? <Link r={e.ultima} className="btn btn-p flex-1 lg:flex-none">Continuar: {ult}</Link> : <Link r="orgao-coracao" className="btn btn-p flex-1 lg:flex-none">Estudar o coração</Link>}<Link r="anatomia" className="btn btn-s flex-1 lg:flex-none">Explorar em 3D</Link></div>
      </div>
    </section>
    <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-6 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:px-10">
      <div className="grid content-start gap-8">
        <section><h2 className="mb-1">Lições recomendadas</h2>{rec.map(r => <LinhaOrgao key={r.o.id} o={r.o} extra={r.motivo} />)}</section>
        <section><h2 className="mb-3">{recentes.length ? 'Sistemas estudados há pouco' : 'Escolha um sistema'}</h2><div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{(recentes.length ? recentes : sistemas.slice(0, 4)).map(x => { const a = avancoSistema(e, x.id); return <Link key={x.id} r={'sistema-' + x.id} className="grid gap-2 py-1 hover:text-ciano"><span className="flex justify-between gap-2 font-semibold">{x.curto}<span className="font-normal text-nevoa">{a.f} de {a.t}</span></span><Barra v={a.f / a.t} cor={x.cor} rotulo={`Progresso em ${x.curto}`} /></Link> })}</div></section>
      </div>
      <div className="grid content-start gap-5">
        <section className="rounded-[18px] bg-violeta p-5 text-[#160d3b]"><h2>Desafio do dia</h2><p className="mb-4 mt-1">{feito !== undefined ? `Feito: ${feito} de 5 acertos. Amanhã tem outro.` : 'Cinco questões rápidas, novas a cada dia.'}</p><Link r="quiz-dia" className="btn bg-[#160d3b] text-white hover:bg-[#2a1b62]">{feito !== undefined ? 'Refazer desafio' : 'Fazer o desafio'}</Link></section>
        <section className="placa p-5"><h2 className="mb-3">Seu estudo</h2><dl className="grid grid-cols-2 gap-x-4 gap-y-4">{[[`${feitos}/${orgaos.length}`, 'órgãos concluídos'], [ac.p === null ? '–' : ac.p + '%', ac.p === null ? 'sem respostas ainda' : 'de acertos'], [`${min} min`, 'hoje'], [String(sequencia(e)), sequencia(e) === 1 ? 'dia seguido' : 'dias seguidos']].map(([a, b]) => <div key={b} className="flex flex-col-reverse"><dt className="text-[.94rem] text-nevoa">{b}</dt><dd className="font-titulo text-2xl font-extrabold">{a}</dd></div>)}</dl><Link r="progresso" className="btn btn-q mt-3 -ml-2">Ver meu progresso</Link></section>
      </div>
    </div>
  </main>
}
