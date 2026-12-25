import { orgaos, questoes, estruturas, orgaoDaBase, orgaoPorId, sistemas, detalhes, type Questao, type Estrutura } from '../content'
import { acuracia, hoje, type Estado, type Corpo } from './progresso'
export interface Opcao { t: string; certo: boolean; pq: string }
interface Base { id: string; org: string; sis: string; q: string; rotulo: string }
export type Item = Base & ({ k: 'ops'; ops: Opcao[]; alvo?: string; parte?: string } | { k: 'tocar'; alvo: string; info: string } | { k: 'assoc'; pares: [string, string][] })
export type TipoQ = 'multipla' | 'vf' | 'orgao' | 'estrutura' | 'associar' | 'completar' | 'clinica'
export const TIPOS: [TipoQ, string][] = [['multipla', 'Múltipla escolha'], ['vf', 'Verdadeiro ou falso'], ['orgao', 'Identifique o órgão'], ['estrutura', 'Toque na estrutura'], ['associar', 'Associe órgão e função'], ['completar', 'Complete a frase'], ['clinica', 'Raciocínio clínico']]
export interface Filtro { tipos: TipoQ[]; sis?: string; org?: string; dif?: number; enf?: boolean; vistos?: boolean; n: number; so?: string[] }
export type Sorte = () => number
export const sorte = (s?: string): Sorte => { if (!s) return Math.random; let h = 7; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
export const baralhar = <X,>(a: X[], r: Sorte) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
const ROT: Record<Questao['tipo'], string> = { multipla: 'Múltipla escolha', vf: 'Verdadeiro ou falso', completar: 'Complete a frase', clinica: 'Raciocínio clínico' }
const deTexto = (q: Questao, r: Sorte): Item => { const o = q.ops.map(([t, pq], i) => ({ t, pq, certo: i === 0 })); return { k: 'ops', id: q.id, org: q.orgao, sis: q.sistema, q: q.q, rotulo: ROT[q.tipo], ops: q.tipo === 'vf' ? o.sort((a, b) => +(b.t === 'Verdadeiro') - +(a.t === 'Verdadeiro')) : baralhar(o, r) } }

/** Estruturas adequadas para identificação visual no corpo inteiro. */
const VISUAIS = ['coracao', 'aorta', 'figado', 'estomago', 'vesicula', 'duodeno', 'colon', 'esofago', 'pancreas', 'baco', 'timo', 'rim', 'bexiga', 'ureter', 'adrenal', 'traqueia', 'laringe', 'diafragma', 'pulmao-direito', 'pulmao-esquerdo', 'cerebelo', 'tronco-encefalico', 'medula-espinal', 'lobo-frontal', 'lobo-temporal', 'lobo-occipital', 'lobo-parietal', 'femur', 'tibia', 'fibula', 'patela', 'umero', 'radio', 'ulna', 'clavicula', 'escapula', 'mandibula', 'sacro', 'quadril', 'esterno', 'vertebras-lombares', 'costelas-flutuantes', 'biceps', 'triceps', 'deltoide', 'trapezio', 'peitoral-maior', 'reto-abdominal', 'gluteo-maximo', 'gluteo-medio', 'quadriceps', 'gastrocnemio', 'esternocleidomastoideo', 'tibial-anterior', 'masseter', 'utero', 'ovario', 'prostata', 'testiculo', 'mama']
const semLado = (n: string) => n.replace(/ (direit|esquerd)[ao]s?(?= |$)/, '')
const nomeQ = (e: Estrutura) => e.base.startsWith('pulmao') ? e.name : semLado(e.name)
const sisDe = (e: Estrutura) => { const o = orgaoPorId.get(orgaoDaBase.get(e.base) ?? ''); return o?.sistemas[0] ?? sistemas.find(s => s.camadas.includes(e.layer))!.id }
const visuais = (c: Corpo, f: Filtro) => estruturas.filter(e => VISUAIS.includes(e.base) && e[c] && !e.id.endsWith('-e') && (!f.sis || sisDe(e) === f.sis || orgaoPorId.get(orgaoDaBase.get(e.base) ?? '')?.sistemas.includes(f.sis)) && (!f.org || orgaoDaBase.get(e.base) === f.org))
export function gerar(f: Filtro, e: Estado, r: Sorte = Math.random): Item[] {
  const c = e.corpo ?? 'm'; const passa = (o: string) => (!f.vistos || !!e.orgaos[o]) && (!f.so || f.so.includes(o))
  const cestos: Item[][] = []
  for (const t of ['multipla', 'vf', 'completar', 'clinica'] as const) if (f.tipos.includes(t))
    cestos.push(baralhar(questoes.filter(q => q.tipo === t && (!f.sis || q.sistema === f.sis || orgaoPorId.get(q.orgao)?.sistemas.includes(f.sis)) && (!f.org || q.orgao === f.org) && (!f.dif || q.dif === f.dif) && (!f.enf || q.enf) && passa(q.orgao)), r).map(q => deTexto(q, r)))
  if (!f.enf) {
    const vis = baralhar(visuais(c, f).filter(x => passa(orgaoDaBase.get(x.base) ?? '')), r)
    if (f.tipos.includes('orgao') && f.dif !== 3) cestos.push(vis.map(x => {
      const nome = nomeQ(x); const viz = estruturas.filter(y => VISUAIS.includes(y.base) && y[c] && !y.id.endsWith('-e') && nomeQ(y) !== nome)
      const perto = baralhar(viz.filter(y => y.layer === x.layer), r), longe = baralhar(viz.filter(y => y.layer !== x.layer && !['osso', 'musculo'].includes(y.layer)), r)
      return { k: 'ops', id: 'v-' + x.base, org: orgaoDaBase.get(x.base) ?? '', sis: sisDe(x), alvo: x.id, rotulo: 'Identifique o órgão', q: 'Qual é a estrutura destacada?', ops: baralhar([{ t: nome, certo: true, pq: x.info }, ...[...perto, ...longe].slice(0, 3).map(y => ({ t: nomeQ(y), certo: false, pq: y.info }))], r) }
    }))
    if (f.tipos.includes('estrutura') && f.dif !== 1) cestos.push(baralhar(vis, r).map(x => ({ k: 'tocar', id: 't-' + x.base, org: orgaoDaBase.get(x.base) ?? '', sis: sisDe(x), alvo: x.id, info: x.info, rotulo: 'Toque na estrutura', q: `Encontre e toque: ${nomeQ(x)}` })))
    if (f.tipos.includes('associar')) {
      const os = baralhar(orgaos.filter(o => (!f.sis || o.sistemas.includes(f.sis)) && (!f.org || o.id === f.org || orgaoPorId.get(f.org)!.relacionados.includes(o.id)) && passa(o.id)), r)
      const g: Item[] = []; for (let i = 0; i + 3 <= os.length; i += 4) { const p = os.slice(i, i + 4); g.push({ k: 'assoc', id: 'a-' + p.map(o => o.id).join('.'), org: p[0].id, sis: p[0].sistemas[0], rotulo: 'Associe órgão e função', q: 'Ligue cada órgão à sua função.', pares: p.map(o => [o.nome, o.funcoes[0]]) }) }
      cestos.push(g)
    }
  }
  const saida: Item[] = []; const cs = cestos.filter(x => x.length)
  for (let i = 0; saida.length < f.n && cs.some(x => x.length); i++) { const x = cs[i % cs.length].shift(); if (x) saida.push(x) }
  return baralhar(saida, r)
}
/** Questão sobre as partes do modelo detalhado de um órgão. */
export function deDetalhe(org: string, r: Sorte = Math.random): Item | null {
  const o = orgaoPorId.get(org)!; const ps = o.detalhe ? detalhes[o.detalhe].parts : []; if (ps.length < 4) return null
  const [a, ...x] = baralhar(ps, r)
  return { k: 'ops', id: `p-${org}-${a.id}`, org, sis: o.sistemas[0], rotulo: 'Partes do órgão', q: `Qual parte corresponde a esta descrição? “${a.info}”`, ops: baralhar([{ t: a.name, certo: true, pq: a.info }, ...x.slice(0, 3).map(y => ({ t: y.name, certo: false, pq: y.info }))], r) }
}
export const TODOS: TipoQ[] = TIPOS.map(t => t[0])
export const desafioDoDia = (e: Estado) => gerar({ tipos: ['multipla', 'vf', 'orgao', 'completar', 'clinica'], n: 5 }, e, sorte(hoje()))
export const fracos = (e: Estado) => orgaos.filter(o => { const a = acuracia(e, x => x.org === o.id); return a.t && a.p! < 70 }).map(o => o.id)
