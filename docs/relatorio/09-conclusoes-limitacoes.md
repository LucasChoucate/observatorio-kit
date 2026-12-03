# Conclusões e limitações gerais

## Síntese

O Censo 2022 permite comparar os bairros em população, rendimento do responsável, alfabetização,
condições habitacionais e características do entorno. Os resultados mostram diferenças internas e
entre bairros, mas não fornecem consumo, gasto, inadimplência, cortes ou continuidade elétrica por
domicílio. As hipóteses socioenergéticas devem, portanto, ser apresentadas como aproximações
territoriais, não como diagnóstico de pobreza energética familiar.

Os dados do IPEA acrescentam contexto de vulnerabilidade social para Salvador como município no
Censo 2010: IVS geral **0,350**, infraestrutura urbana **0,426**, capital humano **0,300** e renda e
trabalho **0,324**. A consulta não confirmou equivalência exata entre UDHs e os limites oficiais dos
bairros, e os números não foram replicados para Beiru/Tancredo Neves nem Pernambués.

A EPE mostra a evolução do setor elétrico na Bahia e no Brasil entre 2011 e 2025; a escala estadual
não permite inferir consumo dos bairros. Os indicadores `sen_*` e o IEVS experimental são proxies
baseados em dados censitários agregados e devem ser lidos com suas fórmulas, normalização e
limitações.

No IEVS exploratório, com pesos iguais, Beiru/Tancredo Neves obteve **68,87 pontos**, Salvador
(referência municipal) **44,44** e Pernambués **42,35**. Nos quatro cenários de pesos testados,
Beiru/Tancredo Neves permaneceu acima de Pernambués; a posição de Salvador variou. Essa estabilidade
é apenas relativa aos oito indicadores, aos três territórios e aos pesos escolhidos: não valida o
índice nem permite concluir sobre famílias.

| Cenário | Beiru/Tancredo Neves | Salvador (município) | Pernambués | Ordem dos bairros |
|---|---:|---:|---:|---|
| Pesos iguais | 68,87 (1º) | 44,44 (2º) | 42,35 (3º) | Beiru > Pernambués |
| Renda prioritária | 81,32 (1º) | 26,67 (3º) | 60,43 (2º) | Beiru > Pernambués |
| Habitação prioritária | 50,39 (2º) | 66,67 (1º) | 27,24 (3º) | Beiru > Pernambués |
| Condições urbanas prioritárias | 74,89 (1º) | 40,00 (2º) | 39,39 (3º) | Beiru > Pernambués |

## Conclusões

1. O observatório integra três fontes e preserva território, ano, escala e classificação de cada
   observação, mantendo dados estaduais e municipais fora dos bairros.
2. No Censo 2022, ambos os bairros apresentam ampla cobertura formal de água e esgoto, ao lado de
   carências de calçadas, arborização e diferenças na forma de coleta de resíduos. Presença de
   infraestrutura não informa regularidade, qualidade ou manutenção.
3. Rendimento do responsável e características urbanas ajudam a levantar perguntas sobre
   acessibilidade econômica, exposição térmica e acesso a serviços, mas não substituem dados de
   consumo, gasto, equipamentos ou interrupções por domicílio.
4. Intervenções devem começar com diagnósticos locais, participação dos moradores e dados de
   continuidade e proteção tarifária em escala compatível. As propostas estão detalhadas em
   `08-intervencoes.md`.

## Limitações

- **Escalas:** limites de bairro seguem o IBGE; Salvador e Bahia são referências agregadas distintas.
  UDHs do IPEA não foram associadas aos bairros sem confirmação geométrica.
- **Anos:** os principais indicadores locais referem-se a 2022, o IVS a 2010 e a série EPE a
  2011–2025. Não são uma série temporal comum.
- **Energia:** o Censo 2022 não fornece variáveis domiciliares de consumo, gasto ou continuidade na
  escala de bairro. A EPE consultada é estadual/nacional.
- **Agregação:** médias e percentuais territoriais não descrevem cada família nem permitem inferir
  que os mesmos domicílios acumulam as condições analisadas.
- **Índices:** IVS é publicado pelo IPEA para as escalas disponíveis; o IEVS do projeto é
  exploratório, não oficial e não validado como medida de pobreza energética. A min-max usa apenas
  os dois bairros e Salvador; as posições e os escores dependem desse conjunto reduzido e dos pesos
  definidos pelo projeto.
- **Causalidade:** diferenças observadas não demonstram que renda, vias, arborização ou coleta
  causem interrupções, consumo restrito ou desconforto térmico.
