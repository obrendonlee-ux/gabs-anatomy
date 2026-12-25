# Modelos 3D

| Fonte | Uso | Licença |
|---|---|---|
| [BodyParts3D](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D), © The Database Center for Life Science | Corpo masculino; no feminino, adaptado: crânio, coluna, costelas, braços, pés, músculos, estômago, esôfago, vesícula, suprarrenais, hipófise e diafragma | CC BY-SA 2.1 JP |
| [Human Reference Atlas / HuBMAP](https://github.com/hubmapconsortium/ccf-releases) | Pele e órgãos femininos, pelve, pernas, encéfalo, vasos do tronco; quase todos os órgãos detalhados | CC BY 4.0 |

**Alterações:** simplificação de malhas, agrupamento, nomes em português, cores didáticas. As partes adaptadas usam deformação thin-plate spline guiada por cerca de 800 pontos (fêmur, tíbia, pelve, esterno, encéfalo, pulmões, canal vertebral e contorno da pele).

## Malhas ausentes

Tireoide e paratireoides, nervos periféricos, vasos dos membros, linfonodos e vasos linfáticos, língua, faringe, glândulas salivares, ossículos da audição e cóclea, fundo/corpo/piloro do estômago em separado.

## Integrar um GLB novo

1. Um nó por estrutura, com nome igual ao `id`. Escala em metros, Y para cima, frente em +Z, pés em Y=0.
2. **No corpo:** junte ao arquivo da camada (`public/models/m-endocrino.glb`) e acrescente a entrada em `estruturas.json`: `{"id","base","layer","depth","name","info","m":"fonte","f":"fonte"}`. `depth`: 0 pele, 1 músculo superficial, 2 profundo, 3 osso, 4 órgão, 5 interno.
3. **Órgão detalhado:** salve em `public/models/orgaos/<id>.glb`, acrescente as partes em `detalhes.json` e preencha `detalhe: '<id>'` no órgão.
4. Alvo: até 100 mil triângulos por órgão e 1,5 MB por arquivo.

## Regenerar

`ferramentas/` traz os scripts na ordem `skin.py`, `fem.py`, `warp.py`, `build.py`, `detail.py`. Ajuste os caminhos no início de `lib.py`.
Dependências: `trimesh fast-simplification scipy embreex numpy`.
