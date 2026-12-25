import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as T from 'three'
import { estruturaPorId } from '../content'
import type { Processo } from '../content/processos'
import type { Corpo } from '../lib/progresso'
import { caixaDe, camadaCorpo, corEstrutura, pecasPorBase, type Peca } from './modelos'
import { Malha } from './Malha'
import { Palco } from './Palco'
function ancora(ps: Peca[], ref: string): T.Vector3 | null {
  const s = /[\^_<>]$/.test(ref) ? ref.slice(-1) : ''; const n = s ? ref.slice(0, -1) : ref
  const alvo = ps.filter(p => p.id === n || estruturaPorId.get(p.id)?.base === n); if (!alvo.length) return null
  if (!s) return caixaDe(alvo).getCenter(new T.Vector3())
  const eixo = s === '^' || s === '_' ? 'y' : 'x', sinal = s === '^' || s === '<' ? 1 : -1 // "<" = esquerda do paciente (+x)
  const vs: T.Vector3[] = []
  for (const p of alvo) { const a = p.geo.attributes.position; for (let i = 0; i < a.count; i += 3) vs.push(new T.Vector3().fromBufferAttribute(a, i).multiplyScalar(p.esc).add(p.pos)) }
  vs.sort((a, b) => sinal * (b[eixo] - a[eixo])); const k = Math.max(4, Math.round(vs.length * .04))
  return vs.slice(0, k).reduce((a, v) => a.add(v), new T.Vector3()).divideScalar(k)
}
interface Curva { c: T.CatmullRomCurve3; faixas: Map<number, [number, number]>; cor: string; volta?: boolean }
function Fluxo({ curva, passo, tocando, raio }: { curva: Curva; passo: number; tocando: boolean; raio: number }) {
  const N = 16, ref = useRef<T.InstancedMesh>(null), t = useRef(0), inv = useThree(s => s.invalidate); const m = useMemo(() => new T.Matrix4(), [])
  const tubo = useMemo(() => new T.TubeGeometry(curva.c, 160, raio * .3, 6), [curva]); const fx = curva.faixas.get(passo)
  useFrame((_, dt) => {
    if (!ref.current) return; if (tocando) t.current += Math.min(dt, .05) * .22
    for (let i = 0; i < N; i++) {
      let u = (i / N + t.current) % 1; if (curva.volta && Math.floor(t.current * 2) % 2) u = 1 - u
      if (fx) { const p = curva.c.getPointAt(fx[0] + (fx[1] - fx[0]) * u); const e = raio * (.75 + .5 * Math.sin(u * Math.PI)); m.makeScale(e, e, e).setPosition(p) } else m.makeScale(0, 0, 0)
      ref.current.setMatrixAt(i, m)
    }
    ref.current.instanceMatrix.needsUpdate = true; if (tocando) inv()
  })
  return <><mesh geometry={tubo} renderOrder={8}><meshBasicMaterial color={curva.cor} transparent opacity={.28} depthTest={false} /></mesh>
    <instancedMesh ref={ref} args={[undefined, undefined, N]} renderOrder={10} frustumCulled={false}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color={curva.cor} depthTest={false} transparent /></instancedMesh></>
}
/** Movimento próprio dos órgãos: batimento, ventilação e peristaltismo, em amplitude exagerada para fins didáticos. */
function Pulso({ children, id, tocando, proc }: { children: React.ReactNode; id: string; tocando: boolean; proc: string }) {
  const g = useRef<T.Group>(null), t = useRef(0); const b = estruturaPorId.get(id)?.base ?? ''
  useFrame((_, dt) => {
    if (!g.current || !tocando) return; t.current += Math.min(dt, .05); const o = g.current.children[0]; if (!o) return
    const e0 = (o.userData.e0 ??= o.scale.x), y0 = (o.userData.y0 ??= o.position.y); let k = 1
    if (proc === 'circulacao' && (b === 'coracao')) { const f = t.current % 1; k = 1 + .045 * (Math.exp(-((f - .15) ** 2) / .004) * -1) + .01 }
    if (proc === 'respiracao') { const r = .5 - .5 * Math.cos(t.current * 1.38); if (b.startsWith('pulmao') || b === 'bronquios') k = 1 + .05 * r; if (b === 'diafragma') o.position.y = y0 - .012 * r }
    if (proc === 'digestao' && (b === 'estomago' || b === 'esofago')) k = 1 + .018 * Math.sin(t.current * 2)
    o.scale.setScalar(e0 * k)
  })
  return <group ref={g}>{children}</group>
}
export function Processo3D({ pr, sexo, passo, tocando, aoEstado, tentativa }: { pr: Processo; sexo: Corpo; passo: number; tocando: boolean; aoEstado: (s: 'carregando' | 'pronto' | 'erro') => void; tentativa: number }) {
  const [ps, setPs] = useState<Peca[]>([]); const [pele, setPele] = useState<Peca[]>([])
  useEffect(() => {
    let vivo = true; aoEstado('carregando'); setPs([])
    Promise.all([pecasPorBase(sexo, pr.mostrar), camadaCorpo(sexo, 'pele')]).then(([a, b]) => { if (vivo) { setPs(a); setPele(b); aoEstado('pronto') } }).catch(() => vivo && aoEstado('erro'))
    return () => { vivo = false }
  }, [pr.id, sexo, tentativa])
  const curvas = useMemo(() => pr.trajetos.flatMap<Curva>(tr => {
    const pts: T.Vector3[] = [], et: number[] = []
    for (const [r, i] of tr.pontos) { const v = ps.length ? ancora(ps, r) : null; if (v && (!pts.length || pts[pts.length - 1].distanceTo(v) > .004)) { pts.push(v); et.push(i) } }
    if (pts.length < 2) return []
    const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 400
    const L = c.getLengths(400), tot = L[400]; const u = et.map((_, i) => L[Math.round(400 * i / (pts.length - 1))] / tot)
    const faixas = new Map<number, [number, number]>()
    for (const e of new Set(et)) { const a = et.indexOf(e), z = et.lastIndexOf(e); faixas.set(e, [u[a], u[Math.min(z + 1, u.length - 1)]]) }
    return [{ c, faixas, cor: tr.cor, volta: tr.volta }]
  }), [ps, pr.id])
  const caixa = useMemo(() => caixaDe(ps), [ps]); const raio = Math.max(.0025, caixa.getSize(new T.Vector3()).y * .0062); const dest = pr.passos[passo]?.destaque ?? []
  return <Palco foco={ps.length ? { caixa, vista: pr.id === 'impulso' ? 'esquerda' : 'frente', chave: pr.id + ps.length, folga: 1.34 } : null} rotulo={`Animação 3D: ${pr.nome}`}>
    {pele.map(p => <Malha key={'pele' + sexo} p={p} cor="" vidro="#79cfe6" op={.3} ordem={12} />)}
    {ps.map(p => { const d = dest.includes(estruturaPorId.get(p.id)?.base ?? ''); return <Pulso key={sexo + p.id} id={p.id} tocando={tocando} proc={pr.id}><Malha p={p} cor={'#' + corEstrutura(p.id).getHexString()} op={d ? .88 : .2} ordem={d ? 1 : 2} /></Pulso> })}
    {curvas.map((c, i) => <Fluxo key={sexo + i} curva={c} passo={passo} tocando={tocando} raio={raio} />)}
  </Palco>
}
