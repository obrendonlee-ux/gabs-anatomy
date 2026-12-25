# Arquitetura

**Forma:** aplicativo de página única, estático. Sem servidor no MVP. Rotas por hash simples (`#orgao-coracao`).

**3D:** cada corpo é dividido em 11 ou 12 GLB, um por camada, baixados só quando a camada é ligada. Cada estrutura é uma malha nomeada e selecionável por raycasting. Os GLB usam `KHR_mesh_quantization` (posições em 16 bits, normais em 8 bits), sem decodificador extra. Renderização sob demanda: a tela só é redesenhada quando algo muda.

**Dados:** `src/lib/progresso.ts` é o único ponto de leitura e escrita. Usa IndexedDB, com localStorage como reserva. Para sincronizar com a nuvem no futuro, basta trocar `carregar()` e `gravar()`; o objeto `Estado` já é um JSON versionado (`v: 1`).

**Falhas tratadas:** WebGL ausente, modelo que não baixa (com nova tentativa), armazenamento bloqueado, rota inexistente, filtro de quiz sem resultado.

## Escopo

| Fase | Situação |
|---|---|
| 1. MVP | Completa |
| 2. Expansão anatômica | Camadas, dissecção e 20 modelos de órgão. Faltam as malhas listadas em MODELOS-3D.md |
| 3. Aprendizado avançado | 7 processos, 6 casos, cartões com repetição espaçada, conquistas |
| 4. Produção | PWA e offline prontos. Faltam teste em aparelhos físicos, auditoria de acessibilidade e domínio |

## Riscos

1. **Revisão científica:** o texto não foi revisado por profissional. É o principal bloqueio antes do uso em ensino formal.
2. **Desempenho:** o corpo com todas as camadas tem cerca de 560 mil triângulos. Testado só em navegador emulado; medir em Android intermediário. Saída: gerar versões leves com `ferramentas/build.py`.
3. **Modelo feminino híbrido:** parte do esqueleto e os músculos foram adaptados do masculino.
4. **Licença:** a cláusula CompartilhaIgual acompanha as malhas do BodyParts3D.
