import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { estruturas, estruturaPorId, type Camada } from '../content'
import type { Corpo } from '../lib/progresso'
export interface Peca { id: string; geo: T.BufferGeometry; pos: T.Vector3; esc: number; caixa: T.Box3 }
const cache = new Map<string, Promise<Peca[]>>()
const loader = new GLTFLoader()
// Algumas hospedagens não entregam .glb a visitantes. Nessas, o mesmo GLB vai em JSON (base64): VITE_MODELOS=json.
const JSON64 = import.meta.env.VITE_MODELOS === 'json'
export const urlModelo = (n: string) => new URL(`models/${n}.${JSON64 ? 'json' : 'glb'}`, document.baseURI).href
async function baixar(n: string) {
  if (!JSON64) return loader.loadAsync(urlModelo(n))
  const r = await fetch(urlModelo(n)); if (!r.ok) throw new Error(`Modelo ${n}: ${r.status}`)
  const s = atob((await r.json())[0].glb); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i)
  return loader.parseAsync(b.buffer, '')
}
export const CAMADAS: Camada[] = ['pele', 'musculo', 'osso', 'nervoso', 'cardio', 'respiratorio', 'digestorio', 'urinario', 'reprodutor', 'endocrino', 'linfatico', 'sentidos']
export const NOME_CAMADA: Record<Camada, string> = { pele: 'Pele', musculo: 'Músculos', osso: 'Esqueleto', nervoso: 'Sistema nervoso', cardio: 'Coração e vasos', respiratorio: 'Respiratório', digestorio: 'Digestório', urinario: 'Urinário', reprodutor: 'Reprodutor', endocrino: 'Glândulas endócrinas', linfatico: 'Linfático', sentidos: 'Órgãos dos sentidos' }
export const COR_CAMADA: Record<Camada, string> = { pele: '#c9a28e', musculo: '#c4473f', osso: '#e9dcc0', nervoso: '#f0c65a', cardio: '#e2434f', respiratorio: '#86c9ea', digestorio: '#e79a5b', urinario: '#d9a62f', reprodutor: '#e788b4', endocrino: '#a582f0', linfatico: '#63cf8c', sentidos: '#7fa6f5' }

/** Carrega um GLB uma única vez. Em caso de falha, a próxima chamada tenta de novo. */
export function carregarModelo(nome: string): Promise<Peca[]> {
  let p = cache.get(nome)
  if (!p) {
    p = baixar(nome).then(g => {
      const r: Peca[] = []
      g.scene.updateMatrixWorld(true)
      g.scene.traverse(o => {
        const m = o as T.Mesh; if (!m.isMesh) return
        const pos = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); m.matrixWorld.decompose(pos, q, s)
        m.geometry.computeBoundingBox()
        r.push({ id: m.userData.name || m.name, geo: m.geometry, pos, esc: s.x, caixa: m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld) })
      })
      return r
    })
    p.catch(() => cache.delete(nome)); cache.set(nome, p)
  }
  return p
}
export const camadaCorpo = (c: Corpo, l: Camada) => carregarModelo(`${c}-${l}`)
export async function pecasPorBase(c: Corpo, bases: string[]) {
  const es = estruturas.filter(e => bases.includes(e.base) && e[c])
  const ls = await Promise.all([...new Set(es.map(e => e.layer))].map(l => camadaCorpo(c, l)))
  return ls.flat().filter(p => bases.includes(estruturaPorId.get(p.id)?.base ?? ''))
}
const VEIAS = /^(veia|veias|vasos-pulmonares-art)/
export function corEstrutura(id: string): T.Color {
  const e = estruturaPorId.get(id); const c = new T.Color(e ? COR_CAMADA[e.layer] : '#9fb0cc')
  if (!e) return c
  if (VEIAS.test(e.base)) c.set('#4c7bd9'); if (e.base === 'coracao') c.set('#c23a42'); if (e.base === 'coronarias') c.set('#f0b04a')
  if (e.base === 'figado') c.set('#a5492f'); if (e.base === 'vesicula') c.set('#6fae4e'); if (e.base === 'estomago') c.set('#eba184'); if (e.base === 'colon') c.set('#d9805a'); if (e.base === 'pancreas') c.set('#e6c26a')
  if (e.base === 'rim') c.set('#b8573f'); if (e.base === 'baco') c.set('#8c4c86'); if (e.base === 'diafragma') c.set('#b8615c'); if (e.base.startsWith('dentes')) c.set('#f6f1e4'); if (e.base === 'orelha') c.set('#c9a28e'); if (e.base === 'olho') c.set('#e8eefc'); if (e.base === 'discos') c.set('#9fc4d6'); if (e.base === 'cartilagens-costais') c.set('#b9d2dc'); if (e.base === 'cerebelo') c.set('#e39a6a'); if (e.base === 'tronco-encefalico') c.set('#d97f86'); if (e.base === 'lobo-parietal') c.set('#e8a35e'); if (e.base === 'lobo-temporal') c.set('#8fd0a8'); if (e.base === 'lobo-occipital') c.set('#b79bf0')
  // Pequena variação por estrutura, para distinguir vizinhas da mesma camada.
  let h = 0; for (const x of e.base) h = (h * 31 + x.charCodeAt(0)) | 0
  return c.offsetHSL((Math.abs(h) % 7) * .0022, 0, ((Math.abs(h >> 4) % 7) - 3) * .022)
}
export const caixaDe = (ps: Peca[]) => ps.reduce((b, p) => b.union(p.caixa), new T.Box3())
export const temWebGL = (() => { let r: boolean | null = null; return () => { if (r === null) try { const c = document.createElement('canvas'); r = !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { r = false } return r } })()
