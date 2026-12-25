import { useState } from 'react'
import { Corpo3D } from '../viewer/Corpo3D'
import { EstadoModelo, ir } from '../ui/pecas'
import { mudar, useEstado, type Corpo } from '../lib/progresso'
import type { Vista } from '../viewer/Palco'
import { Marca } from '../App'
const CAM = { pele: .98 }, DENTRO = { pele: .5, osso: 1, cardio: 1, reprodutor: 1, urinario: 1 }
export default function Escolha() {
  const e = useEstado(); const [c, setC] = useState<Corpo>(e.corpo ?? 'f'); const [v, setV] = useState<Vista>('frente'); const [n, setN] = useState(0); const [dentro, setD] = useState(true); const [s, setS] = useState<'carregando' | 'pronto' | 'erro'>('carregando'); const [t, setT] = useState(0)
  const N = { m: 'masculino', f: 'feminino' }
  return <main className="grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-rows-1">
    <div className="px-5 pt-5 lg:grid lg:content-center lg:gap-5 lg:px-14">
      <div className="mb-3 flex items-center gap-2.5 lg:mb-0"><Marca /><b className="font-titulo text-lg font-extrabold">Gab's Anatomy</b></div>
      <h1>Escolha o corpo que você vai explorar</h1>
      <p className="mt-2 max-w-[46ch] text-nevoa">Gire com o dedo e aproxime com dois. Você pode trocar de modelo quando quiser.</p>
      <div className="hidden lg:block">{Acoes()}</div>
      <p className="hidden max-w-[46ch] text-sm text-nevoa lg:block">São modelos de referência, feitos a partir de dados de poucas pessoas. Corpos reais variam muito em tamanho, forma e anatomia.</p>
    </div>
    <div className="relative min-h-0">
      <Corpo3D sexo={c} camadas={dentro ? DENTRO : CAM} vista={v} pedido={n} girar={!n} aoEstado={setS} tentativa={t} /><EstadoModelo s={s} tentar={() => setT(t + 1)} />
      <div className="absolute right-3 top-3 grid gap-2">
        <button className="chip" aria-pressed={v === 'costas'} onClick={() => { setV(v === 'frente' ? 'costas' : 'frente'); setN(n + 1) }}>{v === 'frente' ? 'Ver costas' : 'Ver frente'}</button>
        <button className="chip" aria-pressed={!dentro} onClick={() => setD(!dentro)}>{dentro ? 'Só a pele' : 'Ver por dentro'}</button>
      </div>
    </div>
    <div className="px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2 lg:hidden">{Acoes()}<p className="mt-2 text-center text-[.82rem] text-nevoa">Modelos de referência. Corpos reais variam.</p></div>
  </main>
  function Acoes() {
    return <div className="grid max-w-md gap-3"><div className="grid grid-cols-2 gap-2" role="group" aria-label="Modelo anatômico">{(['f', 'm'] as const).map(x => <button key={x} aria-pressed={c === x} onClick={() => setC(x)} className={`min-h-14 rounded-2xl border-2 font-titulo text-lg font-bold capitalize ${c === x ? 'border-ciano bg-placa' : 'border-traco text-nevoa'}`}>{N[x]}</button>)}</div>
      <button className="btn btn-p min-h-13" onClick={() => { mudar(() => ({ corpo: c })); ir(location.hash === '#corpo' ? 'anatomia' : 'inicio') }}>Explorar o modelo {N[c]}</button></div>
  }
}
