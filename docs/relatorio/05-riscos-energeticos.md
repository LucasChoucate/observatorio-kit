# Pergunta 5: Quais indicadores permitem discutir riscos de vulnerabilidade energética?

## Resposta curta

Como o Censo Demográfico 2022 não publicou variáveis de energia elétrica domiciliar por bairro e os
dados da EPE existem apenas em escala estadual, a discussão de riscos socioenergéticos locais em
Beiru/Tancredo Neves e Pernambués apoia-se em **três indicadores proxy** (`classificacao = proxy`),
construídos exclusivamente sobre agregados do próprio território no Censo 2022. Os três convergem na
mesma direção: **Beiru/Tancredo Neves apresenta exposição agregada ligeiramente mais intensa que
Pernambués** tanto na menor margem orçamentária estimada por morador (R\$ 484,80 contra R\$ 505,00),
quanto na pressão termodemográfica (54,26 contra 48,41 pontos) e na restrição físico-operacional de
acesso a serviços em rede (50,78 contra 44,82 pontos). Ambos os bairros superam expressivamente a
referência municipal de Salvador na restrição física de acesso (31,85 pontos), reforçando o peso da
morfologia urbana de becos, escadarias e vielas na discussão de vulnerabilidade socioenergética.

## Dados

Fonte de todos os insumos: IBGE, Censo Demográfico 2022 (agregados por bairro e por município, ano de
referência 2022), consolidados por `etl/d_socioenergetico.py` a partir das saídas validadas das etapas
A, B e C. Nenhum dado estadual da EPE entra nestes cálculos.

| Indicador (código e unidade) | Beiru/Tancredo Neves | Pernambués | Salvador (município) | Beiru − Pernambués | Classificação |
|---|---|---|---|---|---|
| Rendimento mediano estimado por morador (`sen_renda_mediana_por_morador_rs`, R\$) | 484,80 | 505,00 | 492,00 | −R\$ 20,20 (−4,0%) | proxy |
| Pressão termodemográfica domiciliar e do entorno (`sen_pressao_termodemografica_pts`, pontos 0–100) | 54,26 | 48,41 | 49,41 | +5,85 pts (+12,1%) | proxy |
| Restrição físico-operacional de acesso a serviços (`sen_restricao_acesso_servicos_pts`, pontos 0–100) | 50,78 | 44,82 | 31,85 | +5,96 pts (+13,3%) | proxy |

**Variáveis de base (etapas A, B e C) que compõem os três proxies (ano 2022):**

| Componente oficial do Censo 2022 | Beiru/Tancredo Neves | Pernambués | Salvador (município) | Classificação |
|---|---|---|---|---|
| Rendimento mediano mensal do responsável (`eco_rendimento_mediano_responsavel_rs`, R\$) | 1.212,00 | 1.212,00 | 1.230,00 | observado |
| Média de moradores por domicílio ocupado (`dem_moradores_por_domicilio`) | 2,5 | 2,4 | 2,5 | observado |
| Domicílios em face sem árvore registrada (`100 − urb_arborizacao_pct`, %) | 75,50 | 66,03 | 65,52 | derivado |
| Moradores de 0 a 14 ou de 60 anos ou mais (`dem_idade_0_14_pct + dem_idade_60_mais_pct`, %) | 32,99 | 30,85 | 33,33 | derivado |
| Domicílios em via só para pedestres, bicicletas e motos (`urb_via_sem_veiculos_pct`, %) | 33,35 | 34,95 | 22,90 | derivado |
| Domicílios com lixo depositado em caçamba (`hab_lixo_cacamba_pct`, %) | 68,22 | 54,66 | 40,84 | derivado |
| Contexto viário: face de quadra com iluminação pública (`urb_iluminacao_publica_pct`, %) | 96,51 | 98,51 | 98,22 | derivado |

## Interpretação

- **Dimensão tarifária e orçamentária (`sen_renda_mediana_por_morador_rs`).** Embora os dois bairros
  tenham exatamente a mesma mediana de rendimento do responsável (R\$ 1.212,00, um salário mínimo de
  2022), a média ligeiramente maior de moradores por domicílio em Beiru/Tancredo Neves reduz a razão
  estimada para R\$ 484,80 por morador (contra R\$ 505,00 em Pernambués). Em ambos os territórios, esse
  patamar fica abaixo de meio salário mínimo de 2022 (R\$ 606,00), faixa de referência legal do
  Cadastro Único para enquadramento na Tarifa Social de Energia Elétrica (Lei nº 12.212/2010). Isso
  sugere alta sensibilidade do orçamento doméstico a reajustes tarifários e bandeiras de escassez
  hídrica, além de potencial demanda expressiva por proteção tarifária.
- **Dimensão térmica e demográfica (`sen_pressao_termodemografica_pts`).** Em clima tropical úmido como
  o de Salvador, a vulnerabilidade energética associa-se fortemente ao **resfriamento ambiental e à
  conservação de alimentos e medicamentos**, e não à calefação. Três quartos dos domicílios de
  Beiru/Tancredo Neves (75,5%) e dois terços dos de Pernambués (66,0%) estão em faces de quadra sem
  nenhuma árvore, ao mesmo tempo em que cerca de um terço da população encontra-se em idades mais
  sensíveis ao calor (crianças e idosos). Essa combinação eleva o risco de dois fenômenos opostos:
  sobrecarga financeira pelo uso prolongado de ventiladores e geladeiras antigas, ou **pobreza
  energética oculta (demanda reprimida)**, quando a família desliga equipamentos essenciais para conter
  a fatura e permanece exposta ao desconforto térmico.
- **Dimensão físico-operacional da rede (`sen_restricao_acesso_servicos_pts`).** A combinação de alta
  proporção de vias sem acesso a veículos de quatro rodas (~33% a 35%) com elevada dependência de
  coleta indireta por caçamba (68,2% em Beiru e 54,7% em Pernambués) diferencia nitidamente os dois
  bairros da média soteropolitana (31,85 pontos). Na literatura sobre eletrificação em favelas e
  comunidades urbanas (onde estão 90,8% dos domicílios do entorno em Beiru e 71,6% em Pernambués, ver
  pergunta 4), becos estreitos e escadarias representam uma hipótese consistente de maior dificuldade
  para caminhões de manutenção da distribuidora, inspeção de segurança da rede secundária e rapidez no
  restabelecimento após quedas de energia.
- **O que a iluminação pública não responde.** A cobertura de iluminação pública acima de 96% nos dois
  bairros confirma apenas a presença de rede elétrica na via pública, mas **não informa** se os
  domicílios contam com medição regular individualizada, tensão estável, instalações internas seguras
  ou continuidade do fornecimento.

## Limitações

- **Ausência de variável censitária direta em 2022.** Diferentemente do Censo 2010, o Censo 2022 não
  publicou nos agregados por bairro a existência de energia elétrica no domicílio nem a origem (rede
  geral, gerador, placa solar ou ligação sem medidor). Essa indisponibilidade foi verificada no
  dicionário oficial de variáveis do IBGE e no SIDRA, e registrada em `docs/catalogo/CATALOGO.md`.
- **Natureza estrita de proxy agregado.** Nenhum dos três indicadores mede pobreza energética familiar:
  `sen_renda_mediana_por_morador_rs` divide dois agregados (mediana de responsáveis com rendimento ÷
  média de moradores), omitindo a renda dos demais membros da família e os responsáveis sem rendimento;
  já os dois indicadores em pontos (0 a 100) são médias aritméticas simples de percentuais agregados do
  território e **não** representam a fração de domicílios que acumulam simultaneamente todas as
  carências (evitando inferência ecológica indevida).
- **Baixa renda não comprova pobreza energética.** Famílias de baixa renda com tarifa subsidiada,
  moradia ventilada e equipamentos eficientes podem ter menor vulnerabilidade energética do que
  famílias com renda ligeiramente superior submetidas a instalações precárias, eletrodomésticos
  ineficientes ou interrupções frequentes.
