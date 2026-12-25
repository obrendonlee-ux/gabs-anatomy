import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { Palco } from './Palco'
const CX = new T.Box3(new T.Vector3(-1.75, -.62, -.6), new T.Vector3(1.75, .62, .6))
const HEX = [...Array(7)].map((_, i) => i ? [Math.cos(i * Math.PI / 3) * .42, Math.sin(i * Math.PI / 3) * .42] : [0, 0])
const FINOS = [...Array(12)].map((_, i) => { const a = i * Math.PI / 6; const r = i % 2 ? .485 : .245; return [Math.cos(a) * r, Math.sin(a) * r] })
function Cena({ passo, tocando }: { passo: number; tocando: boolean }) {
  const e = useRef<T.Group>(null), d = useRef<T.Group>(null), cab = useRef<T.InstancedMesh>(null), ca = useRef<T.InstancedMesh>(null)
  const inv = useThree(s => s.invalidate); const x = useRef(1.55), t = useRef(0), g = useRef(0); const m = useMemo(() => new T.Matrix4(), []), q = useMemo(() => new T.Quaternion(), [])
  const cabs = useMemo(() => HEX.flatMap(([y, z]) => [-1, 1].flatMap(s => [...Array(9)].map((_, i) => ({ x: s * (.16 + i * .082), y, z, a: i * 1.05 + (s > 0 ? .5 : 0), s })))), [])
  const pts = useMemo(() => [...Array(70)].map((_, i) => { const r = (k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v) }; return new T.Vector3((r(1) - .5) * 3, (r(2) - .5) * 1.15, (r(3) - .5) * 1.15) }), [])
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, .05) * 2.2); if (tocando) t.current += Math.min(dt, .05)
    const meta = passo === 3 ? 1.18 : passo === 4 ? 1.55 : 1.55; x.current += (meta - x.current) * k
    const lig = passo === 2 ? 1 : passo === 3 ? 1.6 + .3 * Math.sin(t.current * 5) : 0; g.current += (lig - g.current) * k * 2
    e.current!.position.x = -x.current; d.current!.position.x = x.current
    cabs.forEach((c, i) => { const r = .1 + .035 * Math.min(1, g.current); q.setFromAxisAngle(new T.Vector3(0, 0, 1), c.s * (-.5 + .55 * g.current)); m.compose(new T.Vector3(c.x - c.s * .03 * g.current, c.y + Math.cos(c.a) * r, c.z + Math.sin(c.a) * r), q, new T.Vector3(1, 1, 1)); cab.current!.setMatrixAt(i, m) }); cab.current!.instanceMatrix.needsUpdate = true
    const vis = passo >= 1 && passo <= 3 ? 1 : 0
    pts.forEach((p, i) => { const s = vis * (.7 + .3 * Math.sin(t.current * 3 + i)); m.makeScale(s, s, s).setPosition(p.x, p.y + .03 * Math.sin(t.current * 2 + i * 2), p.z); ca.current!.setMatrixAt(i, m) }); ca.current!.instanceMatrix.needsUpdate = true
    if (tocando || Math.abs(meta - x.current) > .003) inv()
  })
  const lado = (s: number) => <><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.62, .62, .045, 40]} /><meshStandardMaterial color="#8a7bf0" transparent opacity={.75} /></mesh>{FINOS.map(([y, z], i) => <mesh key={i} position={[-s * .56, y, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.021, .021, 1.12, 8]} /><meshStandardMaterial color="#56dbec" /></mesh>)}</>
  return <group rotation={[.25, -.45, 0]}>
    <group ref={e}>{lado(-1)}</group><group ref={d}>{lado(1)}</group>
    {HEX.map(([y, z], i) => <mesh key={i} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.05, .05, 1.75, 12]} /><meshStandardMaterial color="#d8565a" /></mesh>)}
    <instancedMesh ref={cab} args={[undefined, undefined, cabs.length]} frustumCulled={false}><capsuleGeometry args={[.021, .05, 4, 8]} /><meshStandardMaterial color="#ffb067" /></instancedMesh>
    <instancedMesh ref={ca} args={[undefined, undefined, pts.length]} frustumCulled={false}><sphereGeometry args={[.02, 10, 8]} /><meshBasicMaterial color="#fff2a8" /></instancedMesh>
  </group>
}
export const Sarcomero = (p: { passo: number; tocando: boolean }) => <Palco foco={{ caixa: CX, vista: 'frente', chave: 'sarc', folga: 1.1 }} rotulo="Esquema 3D de um sarcômero"><Cena {...p} /></Palco>
