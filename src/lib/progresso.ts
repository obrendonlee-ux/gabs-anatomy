import { useSyncExternalStore } from 'react'
import { orgaos, sistemas, questoes } from '../content'
export type Corpo = 'm' | 'f'
export interface ResultadoQuiz { em: number; acertos: number; total: number; titulo: string }
export interface Cartao { cx: number; vence: number }
export interface Estado {
  v: 1; corpo: Corpo | null; nivel: number
  orgaos: Record<string, { em: number; niveis: number[]; ok?: boolean }>
  sistemas: Record<string, number>; processos: Record<string, number>; casos: Record<string, number>
  identificadas: string[]; quizzes: ResultadoQuiz[]
  respostas: Record<string, { c: number; e: number; org: string; sis: string }>
  favoritos: string[]; cartoes: Record<string, Cartao>; dias: Record<string, number>
  desafios: Record<string, number>; conquistas: Record<string, number>; ultima: string
}
const vazio = (): Estado => ({ v: 1, corpo: null, nivel: 1, orgaos: {}, sistemas: {}, processos: {}, casos: {}, identificadas: [], quizzes: [], respostas: {}, favoritos: [], cartoes: {}, dias: {}, desafios: {}, conquistas: {}, ultima: '' })
let estado = vazio()
const ouvintes = new Set<() => void>()

/* ---------- persistência: IndexedDB, com localStorage como reserva ---------- */
let bd: Promise<IDBDatabase | null> | null = null
const abrir = () => bd ??= new Promise(ok => {
  try {
    const r = indexedDB.open('anatomy-lab', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('dados')
    r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); r.onblocked = () => ok(null)
    setTimeout(() => ok(null), 2500)
  } catch { ok(null) }
})
async function gravar() {
  const d = await abrir()
  if (d) try { d.transaction('dados', 'readwrite').objectStore('dados').put(estado, 'estado'); return } catch { /* usa a reserva */ }
  try { localStorage.setItem('anatomy-lab', JSON.stringify(estado)) } catch { /* segue só em memória */ }
}
export async function carregar() {
  const d = await abrir(); let lido: Partial<Estado> | null = null
  if (d) lido = await new Promise(ok => { try { const r = d.transaction('dados').objectStore('dados').get('estado'); r.onsuccess = () => ok(r.result ?? null); r.onerror = () => ok(null) } catch { ok(null) } })
  if (!lido) try { lido = JSON.parse(localStorage.getItem('anatomy-lab') || 'null') } catch { /* vazio */ }
  if (lido) estado = { ...vazio(), ...lido }
  ouvintes.forEach(f => f())
}
let agenda = 0
export function mudar(f: (e: Estado) => Partial<Estado>) {
  estado = { ...estado, ...f(estado) }; premiar()
  ouvintes.forEach(o => o()); clearTimeout(agenda); agenda = window.setTimeout(gravar, 250)
}
addEventListener('pagehide', () => { gravar() })
export const useEstado = () => useSyncExternalStore(f => { ouvintes.add(f); return () => { ouvintes.delete(f) } }, () => estado)
export const agora = () => estado
export const zerar = () => mudar(() => ({ ...vazio(), corpo: estado.corpo }))

/* ---------- ações ---------- */
export const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const verOrgao = (id: string, nivel: number) => mudar(e => {
  const a = e.orgaos[id]; const niveis = [...new Set([...(a?.niveis ?? []), nivel])]
  return { orgaos: { ...e.orgaos, [id]: { ...a, em: Date.now(), niveis } }, ultima: 'orgao-' + id }
})
export const concluirOrgao = (id: string) => mudar(e => ({ orgaos: { ...e.orgaos, [id]: { niveis: e.orgaos[id]?.niveis ?? [], em: Date.now(), ok: !e.orgaos[id]?.ok } } }))
export const verSistema = (id: string) => mudar(e => ({ sistemas: { ...e.sistemas, [id]: Date.now() } }))
export const verProcesso = (id: string) => mudar(e => ({ processos: { ...e.processos, [id]: Date.now() }, ultima: 'processo-' + id }))
export const concluirCaso = (id: string) => mudar(e => ({ casos: { ...e.casos, [id]: Date.now() } }))
export const identificar = (id: string) => { if (!estado.identificadas.includes(id)) mudar(e => ({ identificadas: [...e.identificadas, id] })) }
export const favoritar = (k: string) => mudar(e => ({ favoritos: e.favoritos.includes(k) ? e.favoritos.filter(x => x !== k) : [k, ...e.favoritos] }))
export const responder = (id: string, certo: boolean, org: string, sis: string) => mudar(e => { const r = e.respostas[id] ?? { c: 0, e: 0, org, sis }; return { respostas: { ...e.respostas, [id]: { ...r, org, sis, c: r.c + +certo, e: r.e + +!certo } } } })
export const salvarQuiz = (r: ResultadoQuiz) => mudar(e => ({ quizzes: [r, ...e.quizzes].slice(0, 100) }))
/* Repetição espaçada (caixas de Leitner). Errou volta à caixa 0; "difícil" mantém; "lembrei" avança. */
const DIAS = [0, 1, 3, 7, 14, 30, 60]
export const avaliarCartao = (id: string, nota: 0 | 1 | 2) => mudar(e => {
  const cx = nota === 0 ? 0 : Math.min(6, Math.max(1, (e.cartoes[id]?.cx ?? 0) + (nota === 2 ? 1 : 0)))
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + DIAS[cx])
  return { cartoes: { ...e.cartoes, [id]: { cx, vence: d.getTime() } } }
})
setInterval(() => { if (document.visibilityState === 'visible' && estado.corpo) mudar(e => ({ dias: { ...e.dias, [hoje()]: (e.dias[hoje()] ?? 0) + 20 } })) }, 20000)

/* ---------- leitura ---------- */
export const sequencia = (e: Estado) => { let n = 0; const d = new Date(); if (!e.dias[hoje(d)]) d.setDate(d.getDate() - 1); while (e.dias[hoje(d)]) { n++; d.setDate(d.getDate() - 1) } return n }
export const acuracia = (e: Estado, f: (r: Estado['respostas'][string]) => boolean = () => true) => { let c = 0, t = 0; for (const r of Object.values(e.respostas)) if (f(r)) { c += r.c; t += r.c + r.e } return { c, t, p: t ? Math.round(100 * c / t) : null } }
export const dificeis = (e: Estado) => orgaos.map(o => ({ o, ...acuracia(e, r => r.org === o.id) })).filter(x => x.t >= 1 && x.p! < 70).sort((a, b) => a.p! - b.p!)
export const avancoSistema = (e: Estado, id: string) => { const s = sistemas.find(x => x.id === id)!; const f = s.orgaos.filter(o => e.orgaos[o]?.ok).length; return { f, t: s.orgaos.length } }
export function recomendar(e: Estado) {
  const r: { o: typeof orgaos[number]; motivo: string }[] = dificeis(e).slice(0, 2).map(x => ({ o: x.o, motivo: `Você acertou ${x.p}% das questões. Vale revisar.` }))
  const ult = e.ultima.startsWith('orgao-') ? orgaos.find(o => o.id === e.ultima.slice(6)) : null
  for (const id of ult?.relacionados ?? []) { const o = orgaos.find(x => x.id === id); if (o && !e.orgaos[id]?.ok && !r.some(x => x.o === o)) r.push({ o, motivo: `Tem relação com ${ult!.nome.toLowerCase()}.` }) }
  for (const o of ['coracao', 'pulmoes', 'rins', 'pele', ...orgaos.map(x => x.id)].map(i => orgaos.find(x => x.id === i)!)) if (r.length < 3 && !e.orgaos[o.id]?.ok && !r.some(x => x.o === o)) r.push({ o, motivo: 'Boa próxima lição.' })
  return r.slice(0, 3)
}
export const conquistas: { id: string; nome: string; como: string; ok: (e: Estado) => boolean }[] = [
  { id: 'primeiro-orgao', nome: 'Primeiro órgão explorado', como: 'Abra a página de um órgão.', ok: e => Object.keys(e.orgaos).length > 0 },
  { id: 'digestorio', nome: 'Sistema digestório completo', como: 'Conclua todas as lições do digestório.', ok: e => { const a = avancoSistema(e, 'digestorio'); return a.f === a.t } },
  { id: 'perfeito', nome: 'Primeiro quiz perfeito', como: 'Acerte tudo em um quiz de 5 ou mais questões.', ok: e => e.quizzes.some(q => q.total >= 5 && q.acertos === q.total) },
  { id: 'cinquenta', nome: '50 estruturas identificadas', como: 'Toque em 50 estruturas diferentes no corpo 3D.', ok: e => e.identificadas.length >= 50 },
  { id: 'caso', nome: 'Primeiro caso clínico', como: 'Termine um caso de Enfermagem na prática.', ok: e => Object.keys(e.casos).length > 0 },
  { id: 'semana', nome: 'Sete dias seguidos', como: 'Estude por sete dias consecutivos.', ok: e => sequencia(e) >= 7 },
  { id: 'processos', nome: 'O corpo em movimento', como: 'Veja os sete processos fisiológicos.', ok: e => Object.keys(e.processos).length >= 7 },
]
let aviso: ((n: string) => void) | null = null
export const aoConquistar = (f: typeof aviso) => { aviso = f }
function premiar() { for (const c of conquistas) if (!estado.conquistas[c.id] && c.ok(estado)) { estado = { ...estado, conquistas: { ...estado.conquistas, [c.id]: Date.now() } }; aviso?.(c.nome) } }
export const totalQuestoes = questoes.length
