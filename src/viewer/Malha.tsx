import { useThree, type ThreeEvent } from '@react-three/fiber'
import { memo, useEffect, useMemo } from 'react'
import * as T from 'three'
import type { Peca } from './modelos'
const nada = () => null; const toca = T.Mesh.prototype.raycast
/** Vidro com borda acesa: mostra a silhueta sem esconder o que está dentro. */
export const matVidro = (cor: string, forca: number) => new T.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { c: { value: new T.Color(cor) }, f: { value: forca } },
  vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform vec3 c;uniform float f;varying vec3 n,v;void main(){float r=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);gl_FragColor=vec4(c,(r*.85+.035)*f);\n#include <colorspace_fragment>\n}',
})
export const Malha = memo(function Malha({ p, cor, op = 1, aceso = false, vidro, corte, desloc, aoTocar, tocavel = true, ordem = 0 }: { p: Peca; cor: string; op?: number; aceso?: boolean; vidro?: string; corte?: T.Plane | null; desloc?: T.Vector3; aoTocar?: (id: string) => void; tocavel?: boolean; ordem?: number }) {
  const invalidate = useThree(s => s.invalidate)
  const mat = useMemo(() => vidro ? matVidro(vidro, op) : new T.MeshStandardMaterial({ roughness: .58, metalness: .02 }), [vidro])
  useEffect(() => () => mat.dispose(), [mat])
  useEffect(() => {
    if (vidro) (mat as T.ShaderMaterial).uniforms.f.value = op
    else {
      const m = mat as T.MeshStandardMaterial
      m.color.set(cor); m.emissive.set(aceso ? '#1fb9d0' : '#000'); m.emissiveIntensity = aceso ? .55 : 0
      const t = op < .99; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true }
      m.opacity = op; m.depthWrite = op > .55
      const n = corte ? 1 : 0; if ((m.clippingPlanes?.length ?? 0) !== n || m.side !== (corte ? T.DoubleSide : T.FrontSide)) { m.side = corte ? T.DoubleSide : T.FrontSide; m.needsUpdate = true }
      m.clippingPlanes = corte ? [corte] : null
    }
    invalidate()
  })
  const pos = desloc ? p.pos.clone().add(desloc) : p.pos
  const pega = tocavel && !vidro && op > .3 && !!aoTocar
  return <mesh name={p.id} geometry={p.geo} position={pos} scale={p.esc} material={mat} renderOrder={ordem} raycast={pega ? toca : nada}
    onClick={pega ? (e: ThreeEvent<MouseEvent>) => { if (e.delta > 6) return; if (corte && corte.distanceToPoint(e.point) < 0) return; e.stopPropagation(); aoTocar!(p.id) } : undefined} />
})
