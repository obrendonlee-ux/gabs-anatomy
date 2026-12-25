import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Component, useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as T from 'three'
import { temWebGL } from './modelos'
export type Vista = 'frente' | 'costas' | 'esquerda' | 'direita'
export interface Foco { caixa: T.Box3; vista?: Vista; chave: string; folga?: number; /** pixels cobertos por botões acima e abaixo */ margem?: number }
const DIR: Record<Vista, T.Vector3> = { frente: new T.Vector3(0, .04, 1), costas: new T.Vector3(0, .04, -1), esquerda: new T.Vector3(1, .04, 0), direita: new T.Vector3(-1, .04, 0) }
const suave = () => !matchMedia('(prefers-reduced-motion: reduce)').matches

function Camera({ foco, girar, pan = true }: { foco: Foco | null; girar?: boolean; pan?: boolean }) {
  const { camera, invalidate, size } = useThree(); const ctl = useRef<any>(null)
  const alvo = useRef<{ p: T.Vector3; t: T.Vector3 } | null>(null); const luz = useRef<T.DirectionalLight>(null); const primeiro = useRef(true)
  useEffect(() => {
    if (!foco || foco.caixa.isEmpty() || !ctl.current) return
    const cam = camera as T.PerspectiveCamera; const c = foco.caixa.getCenter(new T.Vector3()), s = foco.caixa.getSize(new T.Vector3())
    const tan = Math.tan(cam.fov * Math.PI / 360), asp = size.width / Math.max(1, size.height), util = Math.max(.5, 1 - (foco.margem ?? 0) / Math.max(1, size.height))
    const dir = foco.vista ? DIR[foco.vista].clone().normalize() : camera.position.clone().sub(ctl.current.target).normalize()
    if (!isFinite(dir.x) || dir.lengthSq() < .5) dir.copy(DIR.frente)
    const lado = Math.abs(dir.x) > .7 ? s.z : s.x, prof = Math.abs(dir.x) > .7 ? s.x : s.z
    const d = (Math.max(s.y / 2 / (tan * util), lado / 2 / (tan * asp)) + prof / 2) * (foco.folga ?? 1.08)
    alvo.current = { t: c, p: c.clone().addScaledVector(dir, Math.max(d, .06)) }
    if (primeiro.current || !suave()) { ctl.current.target.copy(c); camera.position.copy(alvo.current.p); alvo.current = null; primeiro.current = false; ctl.current.update() }
    invalidate()
  }, [foco?.chave, size.width > size.height, Math.round(size.height / 60)])
  useFrame((_, dt) => {
    const c = ctl.current; if (!c) return
    if (alvo.current) {
      const k = 1 - Math.exp(-Math.min(dt, .05) * 7)
      c.target.lerp(alvo.current.t, k); camera.position.lerp(alvo.current.p, k)
      if (camera.position.distanceTo(alvo.current.p) < .001) alvo.current = null
      c.update(); invalidate()
    } else if (girar && suave()) { c.autoRotate = true; c.update(dt); invalidate() }
    luz.current?.position.copy(camera.position).add(new T.Vector3(.5, .9, 0).applyQuaternion(camera.quaternion))
    if (luz.current) { luz.current.target.position.copy(c.target); luz.current.target.updateMatrixWorld() }
  })
  return <>
    <hemisphereLight args={['#dfeaff', '#3a3550', 1.5]} />
    <directionalLight ref={luz} intensity={2.3} color="#fff6ec" />
    <directionalLight position={[-2, 2, -3]} intensity={1.6} color="#6fd9ff" />
    <directionalLight position={[3, 1, -2]} intensity={.9} color="#a493ff" />
    <OrbitControls ref={ctl} makeDefault enablePan={pan} minDistance={.03} maxDistance={8} zoomSpeed={.9} rotateSpeed={.85} autoRotateSpeed={.9} enableDamping dampingFactor={.12} onStart={() => { alvo.current = null }} />
  </>
}
class Barreira extends Component<{ children: ReactNode; reserva: ReactNode }, { erro: boolean }> {
  state = { erro: false }; static getDerivedStateFromError() { return { erro: true } }
  render() { return this.state.erro ? this.props.reserva : this.props.children }
}
export function SemWebGL() {
  return <div className="grid h-full place-content-center gap-2 p-6 text-center"><h3>O 3D não abriu neste aparelho</h3><p className="max-w-sm text-nevoa">O navegador não liberou o WebGL. Atualize-o ou ative a aceleração de hardware. Textos, quizzes e glossário continuam funcionando.</p></div>
}
export function Palco({ foco, girar, pan, aoVazio, children, rotulo }: { foco: Foco | null; girar?: boolean; pan?: boolean; aoVazio?: () => void; children: ReactNode; rotulo: string }) {
  const dpr = useMemo<[number, number]>(() => [1, Math.min(window.devicePixelRatio || 1, innerWidth < 800 ? 1.6 : 2)], [])
  const baixou = useRef([0, 0])
  if (!temWebGL()) return <SemWebGL />
  return <Barreira reserva={<SemWebGL />}>
    <Canvas frameloop="demand" dpr={dpr} camera={{ fov: 32, near: .01, far: 30, position: [0, .9, 4] }} gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; gl.domElement.setAttribute('role', 'img'); gl.domElement.setAttribute('aria-label', rotulo) }}
      onPointerDown={e => { baixou.current = [e.clientX, e.clientY] }}
      onPointerMissed={e => { if (Math.hypot(e.clientX - baixou.current[0], e.clientY - baixou.current[1]) < 6) aoVazio?.() }}>
      <Camera foco={foco} girar={girar} pan={pan} />{children}
    </Canvas>
  </Barreira>
}
