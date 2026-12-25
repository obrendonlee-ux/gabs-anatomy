import { useEffect, useMemo, useState } from 'react'
import * as T from 'three'
import { detalhes, estruturaPorId, type Orgao } from '../content'
import type { Corpo } from '../lib/progresso'
import { caixaDe, carregarModelo, corEstrutura, pecasPorBase, type Peca } from './modelos'
import { Malha } from './Malha'
import { Palco } from './Palco'
export interface Parte { id: string; name: string; info: string }
const COR: Record<string, string> = {
  'coracao/ve': '#c23a42', 'coracao/vd': '#b04a63', 'coracao/ae': '#d8636a', 'coracao/ad': '#9b5a86', 'coracao/septo': '#a33a3f', 'coracao/aorta': '#ef4f55', 'coracao/art-pulm': '#4f80e0', 'coracao/veias-pulm': '#ef7a6f', 'coracao/vcs': '#4569c9', 'coracao/coron': '#ffb84d', 'coracao/vcard': '#5a8ff0', 'coracao/mitral': '#f3e2c4', 'coracao/tric': '#e8d3b0', 'coracao/vaortica': '#f7ecd2', 'coracao/vpulm': '#dcc8a6', 'coracao/papilares': '#d98a7c',
  'rins/capsula': '#c97a60', 'rins/cortex': '#b8573f', 'rins/colunas': '#cf7a55', 'rins/piramides': '#8e3340', 'rins/papilas': '#e0906e', 'rins/calices': '#e9c65a', 'rins/pelve': '#f0b93d', 'rins/ureter': '#d9a62f',
  'olho/esclera': '#eef2fb', 'olho/cornea': '#a8dcf5', 'olho/iris': '#3f8f86', 'olho/pupila': '#0b0f18', 'olho/cristalino': '#f4e8b8', 'olho/zonula': '#b06a6a', 'olho/coroide': '#8d3a34', 'olho/retina': '#e79a5b', 'olho/macula': '#f2d14a', 'olho/disco': '#ffcf9a', 'olho/vitreo': '#9fd4ea', 'olho/aquoso': '#bfe8f7', 'olho/dren': '#7fe3a0',
  'encefalo/frontal': '#f0c65a', 'encefalo/parietal': '#e8a35e', 'encefalo/temporal': '#8fd0a8', 'encefalo/occipital': '#b79bf0', 'encefalo/insula': '#f08fa8', 'encefalo/cingulo': '#6fc3e0', 'encefalo/cerebelo': '#e07f5c', 'encefalo/tronco': '#d97f86', 'encefalo/caloso': '#f5efe0', 'encefalo/talamo': '#7f9cf0', 'encefalo/hipot': '#c98be0', 'encefalo/hipoc': '#5fc7a0', 'encefalo/base': '#e2688a', 'encefalo/ventr': '#5ab6ee',
  'estomago/est': '#eba184', 'estomago/eso': '#d9805a', 'estomago/duo': '#e7b45b', 'diafragma/dia': '#c2574f', 'diafragma/cost': '#e9dcc0', 'diafragma/col': '#d9ccae',
  'utero/fundo': '#e27a96', 'utero/corpo': '#d8647f', 'utero/istmo': '#c98bc0', 'utero/colo': '#f0a08a', 'utero/ost': '#f6d5b0', 'utero/tubas': '#f2a7c0', 'utero/ovarios': '#f3dcb8', 'ovarios/ov': '#f3dcb8',
  'pulmoes/bronq': '#e8d9b8', 'pulmoes/bprinc': '#d9c49a', 'pulmoes/traq': '#cfe0e8', 'mama/lobos': '#eba36f', 'mama/ductos': '#f6e2b0', 'mama/lig': '#c9d6ea', 'mama/papila': '#b86a5c', 'medula-espinal/cerv': '#f0c65a', 'medula-espinal/tor': '#e8935e', 'medula-espinal/lomb': '#8fd0a8', 'medula-espinal/sac': '#b79bf0',
}
const TRANSL: Record<string, number> = { 'olho/cornea': .35, 'olho/vitreo': .22, 'olho/aquoso': .3, 'olho/esclera': 1, 'rins/capsula': .32, 'mama/lig': .5 }
const PALETA = ['#e79a5b', '#d8646a', '#8fd0a8', '#b79bf0', '#7fb8ea', '#f0c65a', '#f2a7c0', '#6fc7c0', '#c98be0', '#d9805a', '#a6c46a']
export function partesDe(o: Orgao, sexo: Corpo): Parte[] {
  if (o.detalhe) return detalhes[o.detalhe].parts
  return o.malhas.flatMap(b => [...estruturaPorId.values()].filter(e => e.base === b && e[sexo]).map(e => ({ id: e.id, name: e.name, info: e.info })))
}
export function Orgao3D({ o, sexo, sel, ocultas, separar, corte, aoTocar, aoVazio, aoEstado, tentativa, pedido }: { o: Orgao; sexo: Corpo; sel: string | null; ocultas: Set<string>; separar: number; corte: number; aoTocar: (id: string) => void; aoVazio: () => void; aoEstado: (s: 'carregando' | 'pronto' | 'erro') => void; tentativa: number; pedido: number }) {
  const [ps, setPs] = useState<Peca[]>([])
  useEffect(() => {
    let vivo = true; aoEstado('carregando'); setPs([]);
    (o.detalhe ? carregarModelo('orgaos/' + o.detalhe) : pecasPorBase(sexo, o.malhas)).then(r => { if (vivo) { setPs(r); aoEstado('pronto') } }).catch(() => vivo && aoEstado('erro'))
    return () => { vivo = false }
  }, [o.id, sexo, tentativa])
  const caixa = useMemo(() => caixaDe(ps), [ps]); const centro = useMemo(() => caixa.getCenter(new T.Vector3()), [caixa])
  const plano = useMemo(() => new T.Plane(new T.Vector3(0, 0, -1), 0), [])
  if (corte > 0) plano.constant = caixa.max.z - (caixa.max.z - caixa.min.z) * corte * .92
  const cx = useMemo(() => caixa.clone().expandByVector(caixa.getSize(new T.Vector3()).multiplyScalar(separar * .45)), [caixa, separar > .05])
  return <Palco foco={ps.length ? { caixa: cx, vista: 'frente', chave: o.id + ps.length + (separar > .05) + pedido, folga: 1.15 } : null} aoVazio={aoVazio} rotulo={`Modelo 3D: ${o.nome}`}>
    {ps.map((p, i) => {
      if (ocultas.has(p.id)) return null
      const k = `${o.detalhe}/${p.id}`; const cor = o.detalhe ? COR[k] ?? PALETA[i % PALETA.length] : '#' + corEstrutura(p.id).getHexString()
      const base = TRANSL[k] ?? 1
      return <Malha key={o.id + p.id} p={p} cor={cor} op={sel ? (sel === p.id ? Math.max(base, .85) : .13) : base} aceso={false} corte={corte > 0 ? plano : null} desloc={separar > 0 ? p.caixa.getCenter(new T.Vector3()).sub(centro).multiplyScalar(separar * 1.1) : undefined} aoTocar={aoTocar} ordem={base < 1 || sel ? 3 : 0} />
    })}
  </Palco>
}
