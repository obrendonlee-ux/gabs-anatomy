import { useEffect, useMemo, useState } from 'react'
import * as T from 'three'
import { estruturaPorId, type Camada } from '../content'
import type { Corpo } from '../lib/progresso'
import { CAMADAS, camadaCorpo, corEstrutura, type Peca } from './modelos'
import { Malha } from './Malha'
import { Palco, type Foco, type Vista } from './Palco'
export type EstadoCamadas = Partial<Record<Camada, number>> // opacidade; ausente ou 0 = desligada
const CORPO = new T.Box3(new T.Vector3(-.36, 0, -.13), new T.Vector3(.36, 1.68, .13))
const cores = new Map<string, string>()
const corDe = (id: string) => { let c = cores.get(id); if (!c) cores.set(id, c = '#' + corEstrutura(id).getHexString()); return c }

export interface PropsCorpo {
  sexo: Corpo; camadas: EstadoCamadas; prof?: number; ocultas?: Set<string>; sel?: string | null; isoladas?: string[] | null; fantasma?: boolean
  vista?: Vista; pedido?: number; girar?: boolean; aoTocar?: (id: string) => void; aoVazio?: () => void; aoEstado?: (s: 'carregando' | 'pronto' | 'erro') => void; tentativa?: number; enquadrar?: T.Box3; margem?: number
}
export function Corpo3D({ sexo, camadas, prof = 0, ocultas, sel, isoladas, fantasma, vista = 'frente', pedido = 0, girar, aoTocar, aoVazio, aoEstado, tentativa = 0, enquadrar, margem = 0 }: PropsCorpo) {
  const [dados, setDados] = useState<{ sexo: Corpo; l: Partial<Record<Camada, Peca[]>> }>({ sexo, l: {} })
  const ativas = CAMADAS.filter(l => (camadas[l] ?? 0) > 0); const chave = sexo + ativas.join() + tentativa
  useEffect(() => {
    let vivo = true; aoEstado?.('carregando'); let falhou = false, falta = ativas.length
    if (!falta) aoEstado?.('pronto')
    for (const l of ativas) camadaCorpo(sexo, l).then(ps => { if (vivo) setDados(d => d.sexo === sexo ? { sexo, l: { ...d.l, [l]: ps } } : { sexo, l: { [l]: ps } }) }).catch(() => { falhou = true }).finally(() => { if (--falta === 0 && vivo) aoEstado?.(falhou ? 'erro' : 'pronto') })
    return () => { vivo = false }
  }, [chave])
  const pecas = dados.sexo === sexo ? dados.l : {}
  const foco = useMemo<Foco>(() => {
    const ids = isoladas ?? (sel && pedido ? [sel] : null)
    if (ids) {
      const b = new T.Box3(); let n = 0
      for (const l of ativas) for (const p of pecas[l] ?? []) if (ids.includes(p.id)) { b.union(p.caixa); n++ }
      if (n) { const s = b.getSize(new T.Vector3()).length(); b.expandByScalar(isoladas ? s * .12 : Math.max(.05, s * .35)); return { caixa: b, vista, chave: 'i' + ids.join() + n + vista + pedido, margem } }
    }
    return { caixa: enquadrar ?? CORPO, vista, chave: 'corpo' + vista + pedido, folga: 1.1, margem }
  }, [isoladas?.join(), sel && pedido ? sel : '', vista, pedido, dados, enquadrar])
  return <Palco foco={foco} girar={girar} aoVazio={aoVazio} rotulo={`Modelo 3D do corpo humano, versão ${sexo === 'm' ? 'masculina' : 'feminina'}`}>
    {ativas.map(l => (pecas[l] ?? []).map(p => {
      const e = estruturaPorId.get(p.id); const op = camadas[l]!; const dentro = isoladas?.includes(p.id)
      if (l === 'pele') { if (prof > 0 && !isoladas) return null; return op >= .98 && !isoladas && !fantasma ? <Malha key={p.id} p={p} cor={corDe(p.id)} aceso={sel === p.id} aoTocar={aoTocar} /> : <Malha key={p.id + 'v'} p={p} cor="" vidro="#79cfe6" op={isoladas ? .35 : .35 + op * .75} ordem={9} /> }
      if (isoladas) { if (!dentro) return null } else if ((e?.depth ?? 0) < prof || ocultas?.has(p.id)) return null
      const f = fantasma && sel !== p.id
      return <Malha key={p.id} p={p} cor={corDe(p.id)} op={f ? .13 : isoladas ? 1 : op} aceso={sel === p.id && !isoladas} aoTocar={aoTocar} ordem={op < 1 ? 5 : 0} />
    }))}
  </Palco>
}
