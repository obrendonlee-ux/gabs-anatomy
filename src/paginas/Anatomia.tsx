import { ArrowLeft, Eye, EyeOff, Focus, Layers, Maximize, Minimize, PersonStanding, RefreshCcw, Scissors, Search, Undo2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { estruturaPorId, estruturas, orgaoDaBase, orgaoPorId, type Camada } from '../content'
import { identificar, useEstado } from '../lib/progresso'
import { normal } from '../lib/busca'
import { CAMADAS, COR_CAMADA, NOME_CAMADA } from '../viewer/modelos'
import { Corpo3D, type EstadoCamadas } from '../viewer/Corpo3D'
import type { Vista } from '../viewer/Palco'
import { CampoBusca, EstadoModelo, Folha, Link } from '../ui/pecas'
const ORG: EstadoCamadas = { pele: .4, osso: 1, cardio: 1, respiratorio: 1, digestorio: 1, urinario: 1, reprodutor: 1, endocrino: 1, linfatico: 1, nervoso: 1, sentidos: 1 }
const PRONTOS: [string, EstadoCamadas, number][] = [['Órgãos', { ...ORG, osso: 0 }, 0], ['Músculos', { ...ORG, musculo: 1 }, 1], ['Esqueleto', { pele: .4, osso: 1, sentidos: 0 }, 0], ['Coração e vasos', { pele: .4, cardio: 1, osso: .18 }, 0], ['Sistema nervoso', { pele: .4, nervoso: 1, osso: .18, sentidos: 1 }, 0], ['Pele', { ...ORG, pele: 1, musculo: 1 }, 0]]
const PASSOS = ['Pele', 'Músculos superficiais', 'Músculos profundos', 'Esqueleto', 'Órgãos', 'Estruturas internas']
export default function Anatomia({ inicial }: { inicial?: string }) {
  const e = useEstado(); const sexo = e.corpo!
  const [cam, setCam] = useState<EstadoCamadas>(PRONTOS[0][1]); const [nomeP, setNomeP] = useState('Órgãos'); const [prof, setProf] = useState(0)
  const [ocultas, setOc] = useState<string[]>([]); const [sel, setSel] = useState<string | null>(null); const [iso, setIso] = useState<string | null>(null)
  const [vista, setV] = useState<Vista>('frente'); const [ped, setPed] = useState(0); const [painel, setPainel] = useState<'' | 'camadas' | 'dissecar'>(''); const [cheia, setCheia] = useState(false); const [bus, setBus] = useState(false); const [q, setQ] = useState('')
  const [s, setS] = useState<'carregando' | 'pronto' | 'erro'>('carregando'); const [t, setT] = useState(0); const caixa = useRef<HTMLDivElement>(null)
  const est = sel ? estruturaPorId.get(sel) : null; const org = est ? orgaoPorId.get(orgaoDaBase.get(est.base) ?? '') : null
  const abrir = useCallback((id: string) => { const x = estruturaPorId.get(id); if (!x) return; setCam(c => (c[x.layer] ?? 0) > .3 ? c : { ...c, [x.layer]: 1 }); setProf(p => x.depth < p ? x.depth : p); setOc(o => o.filter(y => y !== id)); setSel(id); setIso(id); setPed(n => n + 1); setPainel(''); identificar(id) }, [])
  useEffect(() => { if (inicial && estruturaPorId.get(inicial)?.[sexo]) abrir(inicial) }, [inicial, sexo])
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setCheia(false) }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f) }, [])
  const tocar = useCallback((id: string) => { setSel(id); setPainel(''); identificar(id) }, [])
  const vazio = useCallback(() => { setSel(null) }, [])
  const tela = () => { if (cheia) { setCheia(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) } else { setCheia(true); caixa.current?.requestFullscreen?.().catch(() => {}) } }
  const oc = useMemo(() => new Set(ocultas), [ocultas]); const isoladas = useMemo(() => iso ? [iso] : null, [iso])
  const tudo = () => { setIso(null); setSel(null); setOc([]); setProf(PRONTOS.find(p => p[0] === nomeP)?.[2] ?? 0); setV('frente'); setPed(n => n + 1) }
  const achados = useMemo(() => { const k = normal(q); return estruturas.filter(x => x[sexo] && normal(x.name).includes(k)).slice(0, 60) }, [q, sexo])
  const visivel = CAMADAS.filter(l => estruturas.some(x => x.layer === l && x[sexo]))
  const aba = (p: typeof painel) => { setPainel(painel === p ? '' : p); setSel(iso) }
  return <div ref={caixa} className={`flex flex-col bg-fundo lg:flex-row ${cheia ? 'fixed inset-0 z-40' : 'h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] lg:h-dvh'}`}>
    <h1 className="sr-only">Anatomia 3D</h1>
    <div className="relative min-h-0 flex-1">
      <Corpo3D sexo={sexo} camadas={cam} prof={prof} ocultas={oc} sel={sel} isoladas={isoladas} vista={vista} pedido={ped} aoTocar={tocar} aoVazio={vazio} aoEstado={setS} tentativa={t} margem={136} />
      <EstadoModelo s={s} tentar={() => setT(t + 1)} />
      <div className="absolute inset-x-0 top-0 flex items-start gap-2 p-3">
        {iso ? <button className="btn btn-p" onClick={() => { setIso(null); setSel(null); setPed(n => n + 1) }}><ArrowLeft size={18} />Corpo inteiro</button>
          : <div className="rolo flex-1" role="group" aria-label="Visualizações prontas">{PRONTOS.map(([n, c, p]) => <button key={n} className="chip" aria-pressed={nomeP === n} onClick={() => { setCam(c); setNomeP(n); setProf(p); setOc([]); setSel(null) }}>{n}</button>)}</div>}
      </div>
      <div className="absolute right-3 top-18 grid gap-2">
        <button className="icone" aria-label="Buscar estrutura" onClick={() => setBus(true)}><Search size={20} /></button>
        <button className="icone" aria-label="Camadas e transparência" aria-pressed={painel === 'camadas'} onClick={() => aba('camadas')}><Layers size={20} /></button>
        <button className="icone" aria-label="Dissecar camada por camada" aria-pressed={painel === 'dissecar'} onClick={() => aba('dissecar')}><Scissors size={20} /></button>
        <button className="icone" aria-label="Recomeçar: câmera e estruturas" onClick={tudo}><RefreshCcw size={20} /></button>
        <button className="icone" aria-label={cheia ? 'Sair da tela cheia' : 'Tela cheia'} aria-pressed={cheia} onClick={tela}>{cheia ? <Minimize size={20} /> : <Maximize size={20} />}</button>
        <Link r="corpo" className="icone" aria-label="Trocar modelo masculino ou feminino"><PersonStanding size={20} /></Link>
      </div>
      {!!ocultas.length && !iso && <button className="chip absolute bottom-16 left-3" onClick={() => setOc(ocultas.slice(0, -1))}><Undo2 size={17} />Mostrar de novo ({ocultas.length})</button>}
      <div className="rolo absolute inset-x-0 bottom-0 justify-center p-3" role="group" aria-label="Ângulo de visão">{(['frente', 'costas', 'esquerda', 'direita'] as Vista[]).map(x => <button key={x} className="chip !px-3.5 capitalize" aria-pressed={vista === x} onClick={() => { setV(x); setPed(n => n + 1) }}>{x}</button>)}</div>
    </div>
    {(est || painel) && <aside className="max-h-[46dvh] shrink-0 overflow-y-auto rounded-t-3xl bg-mesa p-4 lg:max-h-none lg:w-96 lg:rounded-none lg:p-6" aria-live="polite">
      {painel === 'camadas' ? <>{Topo({ t: "Camadas" })}<p className="mb-2 text-[.94rem] text-nevoa">Deixe uma camada transparente para ver o que está atrás.</p>{visivel.map(l => Linha({ l }))}</>
        : painel === 'dissecar' ? <>{Topo({ t: "Dissecção virtual" })}<p className="text-nevoa">Remova o corpo de fora para dentro. Primeira camada visível:</p><p className="mt-2 font-titulo text-xl font-bold text-ciano">{PASSOS[prof]}</p>
          <input id="prof" type="range" min={0} max={5} step={1} value={prof} aria-label="Profundidade da dissecção" aria-valuetext={PASSOS[prof]} onChange={x => { const v = +x.target.value; setProf(v); setIso(null); setSel(null); setNomeP(''); setCam({ ...ORG, musculo: 1, pele: v ? .4 : 1 }) }} />
          <div className="flex justify-between text-sm text-nevoa"><span>Superfície</span><span>Interior</span></div><p className="mt-3 text-[.94rem] text-nevoa">Para tirar uma peça só, toque nela e escolha Ocultar.</p></>
          : est && <>{Topo({ t: est.name })}<p className="-mt-1 mb-2 flex items-center gap-2 text-[.94rem] text-nevoa"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COR_CAMADA[est.layer] }} />{NOME_CAMADA[est.layer]}</p><p>{est.info}</p>
            {sexo === 'f' && est.f === 'bp3d-adapt' && <p className="mt-2 text-sm text-nevoa">Malha adaptada do modelo masculino às proporções deste corpo.</p>}
            <div className="mt-4 grid grid-cols-2 gap-2">{org && <Link r={'orgao-' + org.id} className="btn btn-p col-span-2">Estudar: {org.nome}</Link>}
              {iso !== est.id ? <button className="btn btn-s" onClick={() => { setIso(est.id); setPed(n => n + 1) }}><Focus size={18} />Isolar</button> : <button className="btn btn-s" onClick={() => { setIso(null); setPed(n => n + 1) }}>Mostrar no corpo</button>}
              {est.layer !== 'pele' && !iso && <button className="btn btn-s" onClick={() => { setOc([...ocultas, est.id]); setSel(null) }}><EyeOff size={18} />Ocultar</button>}</div></>}
    </aside>}
    <Folha aberto={bus} fechar={() => setBus(false)} titulo="Encontrar no corpo"><CampoBusca v={q} set={setQ} ph="Ex.: fêmur, fígado, deltoide" /><ul className="mt-3">{achados.map(x => <li key={x.id}><button className="flex min-h-12 w-full items-center gap-3 text-left hover:text-ciano" onClick={() => { setBus(false); abrir(x.id) }}><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: COR_CAMADA[x.layer] }} />{x.name}</button></li>)}{!achados.length && <li className="py-4 text-nevoa">Nada com esse nome neste modelo. Vasos dos braços e pernas, nervos periféricos, tireoide e linfonodos ainda não têm malha 3D.</li>}</ul></Folha>
  </div>
  function Topo({ t }: { t: string }) { return <div className="mb-2 flex items-start justify-between gap-3"><h2 className="pt-2">{t}</h2><button className="icone" aria-label="Fechar painel" onClick={() => { setPainel(''); if (!iso) setSel(null); else { setIso(null); setSel(null); setPed(n => n + 1) } }}><X size={20} /></button></div> }
  function Linha({ l }: { l: Camada }) {
    const v = cam[l] ?? 0; const muda = (x: number) => { setCam({ ...cam, [l]: x }); setNomeP(''); if (l === 'pele' && x) setProf(0); if (l === 'musculo' && x) setProf(Math.min(prof, 1)) }
    return <div key={l} className="linha grid grid-cols-[44px_1fr_110px] items-center gap-2 py-1 first:border-0"><button className="grid h-11 w-11 place-items-center rounded-xl" style={{ color: v ? COR_CAMADA[l] : '#7384a3' }} aria-pressed={v > 0} aria-label={`${v ? 'Esconder' : 'Mostrar'} ${NOME_CAMADA[l]}`} onClick={() => muda(v ? 0 : 1)}>{v ? <Eye size={20} /> : <EyeOff size={20} />}</button><span className={v ? '' : 'text-nevoa'}>{NOME_CAMADA[l]}</span><input id={'op-' + l} type="range" min={0} max={1} step={.05} value={v} aria-label={`Opacidade: ${NOME_CAMADA[l]}`} onChange={x => muda(+x.target.value)} /></div>
  }
}
