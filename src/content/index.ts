import { orgaosA } from './orgaos-a'; import { orgaosB } from './orgaos-b'
import { sistemas } from './sistemas'; import { glossario } from './glossario'; import { questoes } from './questoes'
import { casos } from './casos'; import { processos } from './processos'
import estruturasJson from './estruturas.json'; import detalhesJson from './detalhes.json'
import type { Estrutura, Orgao } from './types'
export * from './types'
export const orgaos: Orgao[] = [...orgaosA, ...orgaosB]
export { sistemas, glossario, questoes, casos, processos }
export const estruturas = estruturasJson as Estrutura[]
export const detalhes = detalhesJson as Record<string, { source: string; parts: { id: string; name: string; info: string }[] }>
export const orgaoPorId = new Map(orgaos.map(o => [o.id, o]))
export const sistemaPorId = new Map(sistemas.map(s => [s.id, s]))
export const termoPorId = new Map(glossario.map(t => [t.id, t]))
export const estruturaPorId = new Map(estruturas.map(e => [e.id, e]))
/** estrutura 3D → página de órgão */
export const orgaoDaBase = new Map<string, string>()
for (const o of orgaos) for (const b of o.malhas) if (!orgaoDaBase.has(b)) orgaoDaBase.set(b, o.id)
for (const e of estruturas) if (!orgaoDaBase.has(e.base)) { if (e.layer === 'osso') orgaoDaBase.set(e.base, 'ossos'); if (e.layer === 'musculo') orgaoDaBase.set(e.base, 'musculos') }
