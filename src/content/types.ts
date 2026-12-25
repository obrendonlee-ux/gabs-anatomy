export type Camada = 'pele'|'osso'|'musculo'|'cardio'|'nervoso'|'respiratorio'|'digestorio'|'urinario'|'reprodutor'|'endocrino'|'linfatico'|'sentidos'
export interface Orgao {
  id: string; nome: string; alt?: string[]; sistemas: string[]; local: string; funcoes: string[]
  /** Níveis 1 a 4 e 6: parágrafos. Nível 1 é analogia; os demais são explicação científica. */
  simples: string; iniciante: string; tecnica: string; fisiologia: string; avancado: string
  /** Nível 5: conhecimento para a enfermagem */
  enf: { porque: string; avaliar: string[]; sinais: string[]; observar: string }
  sabia: string; mito: string; fato: string
  vocab: string[]; relacionados: string[]
  /** Capítulos do OpenStax Anatomy and Physiology 2e */
  caps: number[]
  /** Identificadores das estruturas 3D no corpo (campo "base" de structures.json). Vazio = malha ausente. */
  malhas: string[]
  /** Modelo detalhado em models/orgaos/<id>.glb */
  detalhe?: string
}
export interface Sistema { id: string; nome: string; curto: string; cor: string; camadas: Camada[]; intro: string; funcoes: string[]; fisiologia: string; enfermagem: string; termos: string[]; orgaos: string[]; caps: number[]; corpo?: 'm'|'f' }
export interface Termo { id: string; termo: string; pron?: string; simples: string; tecnica: string; exemplo: string; orgaos: string[] }
export interface Questao { id: string; tipo: 'multipla'|'vf'|'completar'|'clinica'; sistema: string; orgao: string; dif: 1|2|3; enf?: boolean; q: string; ops: [string, string][] }
export interface Estrutura { id: string; base: string; layer: Camada; depth: number; name: string; info: string; m?: string; f?: string }
