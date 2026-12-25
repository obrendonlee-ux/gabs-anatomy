import { orgaos, sistemas, glossario, processos, casos, estruturas, orgaoDaBase, orgaoPorId } from '../content'
export interface Achado { tipo: string; titulo: string; trecho: string; rota: string; pontos: number }
export const normal = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
interface Doc { tipo: string; titulo: string; alt: string; texto: string; rota: string; peso: number }
let docs: Doc[] | null = null
function indice(): Doc[] {
  if (docs) return docs
  docs = [
    ...orgaos.map(o => ({ tipo: 'Órgão', titulo: o.nome, alt: (o.alt ?? []).join(' '), rota: 'orgao-' + o.id, peso: 6, texto: [o.funcoes.join('. '), o.enf.sinais.join('. '), o.enf.avaliar.join('. '), o.iniciante, o.fisiologia, o.enf.observar, o.tecnica, o.avancado].join(' ') })),
    ...sistemas.map(s => ({ tipo: 'Sistema', titulo: s.nome, alt: s.curto, rota: 'sistema-' + s.id, peso: 5, texto: [s.intro, s.funcoes.join('. '), s.fisiologia, s.enfermagem].join(' ') })),
    ...processos.map(p => ({ tipo: 'Processo', titulo: p.nome, alt: '', rota: 'processo-' + p.id, peso: 5, texto: [p.resumo, ...p.passos.map(x => x.simples + ' ' + x.tecnica)].join(' ') })),
    ...glossario.map(t => ({ tipo: 'Termo', titulo: t.termo, alt: '', rota: 'termo-' + t.id, peso: 4, texto: [t.simples, t.tecnica, t.exemplo].join(' ') })),
    ...casos.map(c => ({ tipo: 'Enfermagem na prática', titulo: c.titulo, alt: '', rota: 'caso-' + c.id, peso: 4, texto: [c.dados.join('. '), c.processo, c.observar.join('. ')].join(' ') })),
    ...estruturas.filter(e => !e.id.endsWith('-e')).map(e => ({ tipo: 'Estrutura 3D', titulo: e.name.replace(/ direit[ao]s?/, ''), alt: '', rota: 'estrutura-' + e.id, peso: 2, texto: e.info + ' ' + (orgaoPorId.get(orgaoDaBase.get(e.base) ?? '')?.nome ?? '') })),
  ]
  return docs
}
export function buscar(q: string, max = 40): Achado[] {
  const ts = normal(q).split(/\s+/).filter(t => t.length > 1); if (!ts.length) return []
  const r: Achado[] = []
  for (const d of indice()) {
    const T = normal(d.titulo), A = normal(d.alt), X = normal(d.texto); let p = 0, ok = true, onde = -1
    for (const t of ts) {
      const raiz = t.length > 5 ? t.replace(/(oes|ao|es|os|as|s|a|o)$/, '') : t
      if (T === t) p += 60; else if (T.startsWith(raiz)) p += 40; else if (T.includes(raiz)) p += 25
      else if (A.includes(raiz)) p += 30
      else { const n = X.split(raiz).length - 1; if (!n) { ok = false; break } p += Math.min(12, 3 * n) }
      if (onde < 0) onde = X.indexOf(raiz)
    }
    if (!ok) continue
    let trecho = d.texto.slice(0, 130)
    if (onde > 90) { const i = d.texto.lastIndexOf(' ', onde - 40); trecho = '…' + d.texto.slice(i + 1, i + 130) }
    r.push({ tipo: d.tipo, titulo: d.titulo, trecho: trecho.trim() + (d.texto.length > 130 ? '…' : ''), rota: d.rota, pontos: p + d.peso })
  }
  return r.sort((a, b) => b.pontos - a.pontos).slice(0, max)
}
