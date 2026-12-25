# Gab's Anatomy

Plataforma 3D de anatomia, fisiologia e enfermagem, em português do Brasil.
React 19, TypeScript, Vite, Tailwind CSS 4, Three.js e React Three Fiber. PWA instalável, sem login.

## Rodar no computador

Requer Node.js 22 ou mais recente.

```bash
npm install
npm run dev       # abre em http://localhost:5173
npm run build     # verifica os tipos e gera a pasta dist/
npm run preview   # testa a versão final, com service worker
```

## Publicar

`dist/` é um site estático com caminhos relativos: funciona em qualquer hospedagem com HTTPS, sem servidor nem variáveis de ambiente.

- **Netlify Drop (mais rápido):** abra https://app.netlify.com/drop e arraste a pasta `dist/`.
- **Cloudflare Pages (recomendado):** envie o projeto ao GitHub, conecte o repositório, comando `npm run build`, saída `dist`.
- **GitHub Pages ou Vercel:** mesmos comando e pasta.

Confira os limites do plano gratuito no site do serviço antes de divulgar.
A instalação como aplicativo e o uso offline dependem de HTTPS em domínio próprio ou do serviço.

## Estrutura

```
src/content/    conteúdo educacional, separado da interface
  types.ts        formato de órgão, sistema, termo e questão
  orgaos-a/b.ts   32 órgãos em 6 níveis
  sistemas.ts, glossario.ts, questoes.ts, casos.ts, processos.ts
  estruturas.json catálogo das malhas do corpo (gerado)
  detalhes.json   partes dos modelos de órgão (gerado)
src/viewer/     motor 3D: carga sob demanda, câmera, seleção, corte, animações
src/lib/        progresso (IndexedDB), quiz, busca, rotas
src/paginas/    telas
src/ui/         componentes reutilizáveis
public/models/  GLB: corpo por camada (m-*, f-*) e orgaos/*
ferramentas/    scripts Python que geraram os GLB
docs/           arquitetura e modelos 3D
```

## Acrescentar um órgão

1. Adicione um objeto em `src/content/orgaos-b.ts`. O TypeScript aponta campos faltando.
2. Em `malhas`, liste os valores `base` de `estruturas.json`. Deixe `[]` se não houver malha: a tela mostra o aviso de modelo ausente.
3. Para um modelo detalhado, veja `docs/MODELOS-3D.md`.
4. Inclua o `id` em `orgaos` do sistema e crie questões em `questoes.ts`.

## Licenças

- Modelos: ver `docs/MODELOS-3D.md`. Os derivados do BodyParts3D exigem crédito e a mesma licença (CC BY-SA 2.1 JP), inclusive em uso comercial.
- O conteúdo é educativo e precisa de revisão por docente de enfermagem ou anatomia antes do uso institucional.
