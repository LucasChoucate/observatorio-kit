# Observatório de Vulnerabilidade Socioenergética de Salvador

**Projeto integrador:** UC Desenvolvimento Fullstack — AV3

**Instituição:** SENAI CIMATEC

**Professor:** Celso Barreto

## Equipe e responsabilidades

| Etapa | Integrante | Responsabilidade |
|---|---|---|
| A | Lucas Choucate | Fundação, dados demográficos e Tela 1 |
| B | Yasmin Queiroz | Renda, escolaridade, habitação e Tela 2 |
| C | Ramon Papes | Infraestrutura urbana, mapa e Tela 3 |
| D | Rafael Cezimbra | Energia e proxies socioenergéticos, Tela 4 |
| E | Ícaro Yan Rosário da Silva | IPEA, metodologia, IEVS, relatório e Tela 5 |

**Territórios:** Beiru/Tancredo Neves e Pernambués, Salvador/BA

**Fontes:** IBGE, IPEA e EPE

---

# Introdução

## Contexto e objetivo

Este relatório integra dados públicos para caracterizar e comparar aspectos demográficos,
econômicos, sociais, habitacionais, urbanos e socioenergéticos de Beiru/Tancredo Neves e
Pernambués, em Salvador/BA. O objetivo é apoiar uma leitura territorial rastreável, distinguindo
valores observados, cálculos derivados e proxies; não é estimar consumo ou pobreza energética de
famílias quando essas variáveis não estão publicadas para os bairros.

## Territórios

Os bairros seguem os limites do IBGE no Censo 2022. Beiru/Tancredo Neves é um único bairro na base
oficial (`2927408018`), não dois territórios separados. Pernambués usa o código `2927408117`.
Salvador (`2927408`) aparece somente como referência municipal. Bahia (`29`) e Brasil (`1`) são
mantidos nas escalas estadual e nacional em que a EPE publica seus dados.

## Fontes e períodos

- **IBGE, Censo Demográfico 2022:** dados por bairro, município e setor censitário sobre população,
  rendimento do responsável, alfabetização, condições habitacionais e entorno urbano. Os indicadores
  locais têm como referência 2022.
- **IPEA, Atlas da Vulnerabilidade Social:** IVS geral e três subíndices para Salvador, publicados
  para o Censo 2010. A consulta não confirmou correspondência geométrica exata entre as UDHs e os
  códigos de bairro do IBGE, então os valores ficam exclusivamente no município.
- **EPE, Anuário Estatístico de Energia Elétrica:** série estadual da Bahia e referência nacional
  de 2011 a 2025. Não há desagregação do arquivo consultado por município ou bairro.

## Método e classificação

Os ETLs em Python leem ou consultam as fontes, filtram territórios identificados por códigos
oficiais, validam as escalas e os intervalos, geram CSVs e relatórios de qualidade e podem fazer
upsert no Supabase. A aplicação React consulta os dados do Supabase. **Observado** significa que o
valor foi publicado pela fonte para aquela escala e período; **derivado** indica fórmula explícita
aplicada a variáveis oficiais; **proxy** é uma aproximação que não mede diretamente o fenômeno.

Diferenças entre bairros só são comparadas quando indicador, unidade e ano coincidem. O IVS
municipal de 2010 e os dados estaduais da EPE são contextualização, não valores dos bairros nem
comparações diretas com o Censo 2022.

## Organização das análises

As respostas às perguntas 1 a 8 estão nas seções numeradas de `01` a `08`. A seção `09` reúne as
conclusões e limitações. O catálogo de indicadores, as saídas de qualidade e o roteiro da
demonstração complementam a análise.

---

# Pergunta 1: Qual é o perfil demográfico de Beiru/Tancredo Neves e Pernambués?

## Resposta curta

Pernambués tem mais moradores (52.564) e mais domicílios ocupados (21.568) que Beiru/Tancredo Neves
(38.329 pessoas e 15.458 domicílios), mas ocupa o dobro da área. Por isso Beiru/Tancredo Neves é o
bairro mais denso: cerca de 23,4 mil hab/km², contra 16,4 mil em Pernambués (43% a mais). Beiru/Tancredo
Neves também é um pouco mais jovem (18,0% de 0 a 14 anos, contra 15,8%). Os dois bairros têm proporções
de idosos (60+) muito parecidas, perto de 15%, levemente abaixo da de Salvador (16,5%).

## Dados

Fonte de todos os valores: IBGE, Censo Demográfico 2022, Agregados por Setores Censitários (agregados
por bairro e por município), ano de referência 2022, carregados pelo script `etl/a_demografia.py`.
Salvador aparece apenas como referência municipal.

| Indicador | Beiru/Tancredo Neves | Pernambués | Salvador (município) | Classificação |
|---|---|---|---|---|
| População residente (pessoas) | 38.329 | 52.564 | 2.417.678 | observado |
| Domicílios particulares ocupados | 15.458 | 21.568 | 959.423 | observado |
| Média de moradores por domicílio | 2,5 | 2,4 | 2,5 | observado |
| Área (km²) | 1,64 | 3,21 | 693,44 | observado |
| Densidade demográfica (hab/km²) | 23.426 | 16.388 | 3.486 | derivado |
| População de 0 a 14 anos (%) | 18,0 | 15,8 | 16,8 | derivado |
| População de 15 a 59 anos (%) | 67,0 | 69,2 | 66,7 | derivado |
| População de 60 anos ou mais (%) | 15,0 | 15,0 | 16,5 | derivado |
| Mulheres na população (%) | 54,2 | 53,9 | 54,5 | derivado |

Comparações derivadas dos valores acima (mesmo indicador, mesmo ano e mesma unidade):

- Pernambués tem 37,1% mais moradores e 39,5% mais domicílios ocupados que Beiru/Tancredo Neves, em uma
  área 1,96 vez maior.
- A densidade de Beiru/Tancredo Neves é 42,9% maior que a de Pernambués.
- Os dois bairros somam 3,8% da população de Salvador (1,6% e 2,2%).
- Diferença na população de 0 a 14 anos: +2,2 pontos percentuais em Beiru/Tancredo Neves.

## Interpretação

- **Ocupação mais intensa em Beiru/Tancredo Neves.** Com menos moradores e a mesma média de moradores
  por domicílio, o bairro concentra a população em metade da área de Pernambués. Isso sugere um tecido
  urbano mais compacto, com mais domicílios por km². Esse padrão pode pressionar mais a infraestrutura
  urbana (etapa C).
- **Tamanho dos domicílios semelhante.** A média de moradores por domicílio é praticamente igual nos
  dois bairros e em Salvador (2,4 a 2,5). Pela média, não há indício de domicílios mais cheios em um dos
  bairros.
- **Estrutura etária.** Beiru/Tancredo Neves tem mais crianças e adolescentes. Pernambués tem mais
  pessoas de 15 a 59 anos. A proporção de idosos é igual nos dois e um pouco menor que a do município.
  Uma parcela maior de crianças pode significar mais demanda por escola e cuidado, o que interessa à
  leitura de renda e vulnerabilidade (etapas B e D).
- **Predomínio feminino.** Os dois bairros têm maioria de mulheres, em proporção próxima à de Salvador.

O que os dados **não** indicam: a densidade bruta não mede o adensamento dentro das moradias
(cômodos ou dormitórios por pessoa), e uma média de moradores parecida não exclui que haja domicílios
superlotados em parte do bairro. Nenhum desses indicadores, sozinho, mede vulnerabilidade social ou
energética.

## Limitações

- **Escala e limites.** Os bairros seguem a delimitação do IBGE no Censo 2022. No IBGE,
  Beiru/Tancredo Neves é um único bairro (código 2927408018), e o limite pode não coincidir com a
  percepção dos moradores ou com outras delimitações municipais.
- **Densidade bruta.** A área usada é a do polígono inteiro, incluindo vias, áreas verdes e
  equipamentos. A comparação com Salvador é pouco informativa, porque a área municipal inclui ilhas e
  áreas não urbanizadas.
- **Faixas etárias.** O arquivo agrupa as idades em 60 a 69 e 70 ou mais, por isso o recorte de idosos
  é 60+ (não 65+). No arquivo oficial, a soma das faixas fica ligeiramente abaixo do total de moradores
  (1 pessoa em Beiru/Tancredo Neves, 6 em Pernambués e 558 em Salvador). As faixas foram calculadas
  sobre a soma das faixas, e a diferença não foi corrigida.
- **Totais de população.** A população vem do arquivo básico (V0001, versão de 20/05/2026) e as
  faixas vêm do arquivo de demografia (V01006). Em Beiru/Tancredo Neves os dois totais diferem em
  6 pessoas.
- **Ano.** Todos os dados são de 2022 e não captam mudanças posteriores.

---

# Pergunta 2: Como se distribuem os indicadores de rendimento?

> Revisada na etapa C (2026-11-27). A primeira versão registrava o rendimento por bairro como
> indisponível. O IBGE publicou o rendimento do responsável em uma divulgação própria do Censo 2022,
> fora do diretório principal dos agregados, e esses dados agora entram aqui.

## Resposta curta

Metade das pessoas responsáveis pelo domicílio (entre as que têm rendimento) ganha até **R$ 1.212 por
mês** nos dois bairros. É a mesma mediana em Beiru/Tancredo Neves e em Pernambués, praticamente igual
à de Salvador (R$ 1.230). A média é mais alta em Pernambués (R$ 2.316) que em Beiru/Tancredo Neves
(R$ 2.036), e as duas ficam bem abaixo da média de Salvador (R$ 3.161). A média de Beiru/Tancredo Neves é
pouco confiável para comparação: a dispersão publicada pelo IBGE mostra valores extremos que puxam a
média para cima. Na alfabetização (15 anos ou mais), Beiru/Tancredo Neves fica 1,7 ponto percentual abaixo
de Pernambués.

## Dados

Fonte: IBGE, Censo Demográfico 2022, ano de referência 2022, script `etl/b_renda_habitacao.py`.
Rendimento: arquivos `Agregados_por_bairros_renda_responsavel_BR.csv` e
`Agregados_por_municipios_renda_responsavel_BR.csv` (divulgação "Rendimento do Responsável", versão
2026-05-08). Alfabetização: `Agregados_por_bairros_alfabetizacao_BR.csv` e equivalente municipal.
Salvador entra só como referência municipal.

| Indicador | Beiru/Tancredo Neves | Pernambués | Salvador (município) | Classificação |
|---|---|---|---|---|
| Rendimento mediano mensal do responsável (R$) | 1.212,00 | 1.212,00 | 1.230,00 | observado |
| Rendimento médio mensal do responsável (R$) | 2.035,87 | 2.316,25 | 3.160,73 | observado |
| Desvio-padrão do rendimento do responsável (R$, raiz de V06005) | 58.617 | 3.307 | 13.801 | observado (variância publicada) |
| Pessoas responsáveis em DPPO (V06001) | 15.454 | 21.561 | 958.539 | observado |
| Taxa de alfabetização de 15 anos ou mais (%) | 95,04 | 96,76 | 96,63 | derivado |
| Pessoas de 15 anos ou mais que não sabem ler e escrever | 1.558 | 1.435 | 67.617 | observado |

Comparações derivadas (mesmo indicador, mesmo ano e mesma unidade; Pernambués como base):

- Mediana do rendimento: diferença de R$ 0 (0%) entre os bairros. Os dois ficam R$ 18 (1,5%) abaixo da
  mediana de Salvador.
- Média do rendimento: Beiru/Tancredo Neves tem R$ 280,38 a menos que Pernambués (−12,1%). Em relação a
  Salvador, a média é 35,6% menor em Beiru/Tancredo Neves e 26,7% menor em Pernambués.
- Alfabetização: Beiru/Tancredo Neves fica 1,72 ponto percentual abaixo de Pernambués e 1,59 p.p.
  abaixo de Salvador.

## Interpretação

- **Rendimento típico baixo e igual nos dois bairros.** Pela mediana, o responsável "do meio" ganha
  R$ 1.212, o valor do salário mínimo vigente em 2022 (Lei nº 14.358/2022). É comum que a mediana caia
  exatamente no mínimo, porque muita gente recebe esse valor. Por essa medida, os dois bairros não se
  diferenciam entre si e quase não se diferenciam de Salvador.
- **A média separa os bairros, mas com ressalva.** A média maior de Pernambués sugere mais responsáveis
  com rendimentos acima do mínimo. Em Beiru/Tancredo Neves, porém, o desvio-padrão (R$ 58.617, cerca de
  29 vezes a média) indica um ou poucos valores muito altos no universo do bairro. Sem eles, a média de
  Beiru/Tancredo Neves seria menor, e a diferença em relação a Pernambués provavelmente maior. O
  arquivo não permite saber quanto, porque não traz a distribuição.
- **Distância em relação a Salvador.** A média de Salvador (R$ 3.161) fica muito acima da mediana
  (R$ 1.230), o que é compatível com rendimentos altos concentrados em parte do município. Os dois
  bairros estão abaixo da média municipal, mas a comparação com o município mistura territórios
  muito diferentes e deve ser lida só como referência.
- **Alfabetização.** A taxa menor em Beiru/Tancredo Neves é coerente com a média de rendimento menor,
  mas os dados agregados não permitem afirmar relação de causa entre as duas.
- **Leitura socioenergética.** Rendimento baixo aumenta o peso da conta de energia no orçamento, mas
  **baixa renda não comprova pobreza energética de uma família**. Para isso seriam necessários dados por
  domicílio (gasto com energia, inadimplência, cortes, equipamentos), que o Censo não traz (etapa D).

O que os dados **não** indicam: a renda total das famílias, a renda por pessoa, a proporção de
domicílios abaixo de um corte de pobreza e a informalidade do trabalho.

## Limitações

- **Universo.** O rendimento é só o da pessoa responsável pelo domicílio que tem rendimento. Ficam de
  fora os outros moradores e os responsáveis sem rendimento. Não é renda domiciliar nem per capita.
- **Sem faixas.** O arquivo por bairro não traz faixas de salário mínimo, por isso não é possível medir a
  concentração de baixa renda (registrado no catálogo, em "não disponíveis").
- **Valores nominais de 2022**, sem correção pela inflação, com data de referência do Censo.
- **Média sensível a extremos.** Use a mediana para comparar os bairros. A dispersão vem da variância
  publicada pelo IBGE (V06005), e não foi feita nenhuma correção sobre os dados.
- **Alfabetização declarada.** A variável V00900 mede só se a pessoa declara saber ler e escrever um
  bilhete simples. Não mede anos de estudo nem letramento funcional.
- **Escala.** Os limites dos bairros são os do IBGE no Censo 2022. O IVS do IPEA (etapa E) usa outra escala
  e outro ano e não pode ser misturado a estes valores.

---

# Pergunta 3: Quais condições habitacionais podem representar vulnerabilidade?

> Revisada na etapa C (2026-11-27): as explicações para o uso de caçamba (relevo, vielas, acesso de
> viaturas da rede elétrica) passaram a ser tratadas como hipóteses, porque o Censo não registra o
> motivo. O dado de entorno sobre vias sem circulação de veículos (pergunta 4) entra como contexto.

## Resposta curta

A análise dos dados do Censo 2022 para Beiru/Tancredo Neves e Pernambués revela dois padrões distintos
em relação às condições habitacionais:

1. **Alta cobertura nominal de saneamento básico:** ambos os bairros apresentam índices formais
   de abastecimento de água pela rede geral (99,94% em Beiru e 99,84% em Pernambués) e de esgotamento
   sanitário adequado (98,28% em Beiru e 98,86% em Pernambués) superiores à média de Salvador (94,95%).
   A carência extrema de banheiro privativo é quase nula (4 domicílios em Beiru e zero em Pernambués).
2. **Predomínio do descarte em caçamba:** embora mais de 95% dos domicílios
   tenham lixo recolhido pelo serviço de limpeza, **68,22% dos domicílios de Beiru/Tancredo Neves e
   54,66% de Pernambués dependem de caçambas comunitárias** (contra 40,84% em Salvador). Apenas 29,22%
   dos domicílios em Beiru contam com coleta porta a porta.

O Censo registra a forma de coleta, não o motivo. O entorno do Censo 2022 (pergunta 4) mostra que
um terço dos domicílios dos dois bairros fica em vias onde só passam pedestres, bicicletas e motos
(33,3% em Beiru/Tancredo Neves e 35,0% em Pernambués, contra 22,9% em Salvador). Isso é compatível com
a hipótese de que o acesso dos caminhões explique parte do uso de caçamba, mas não a comprova.

## Dados

Fonte: IBGE, Censo Demográfico 2022, Agregados por Setores Censitários, arquivo
`Agregados_por_bairros_caracteristicas_domicilio2_BR.csv` e equivalente municipal, ano 2022,
tratados pelo script `etl/b_renda_habitacao.py`. Universo: Domicílios Particulares Permanentes Ocupados (DPPO).

| Indicador | Beiru/Tancredo Neves | Pernambués | Salvador (município) | Classificação |
|---|---|---|---|---|
| Total de DPPO (domicílios) | 15.436 | 21.539 | 957.587 | observado |
| Água por rede geral de distribuição (%) | 99,94 | 99,84 | 99,22 | derivado |
| Esgotamento adequado (rede ou fossa ligada) (%) | 98,28 | 98,86 | 94,95 | derivado |
| Lixo coletado por serviço de limpeza (%) | 97,45 | 95,54 | 98,15 | derivado |
| Lixo coletado porta a porta no domicílio (%) | 29,22 | 40,87 | 57,31 | derivado |
| Lixo depositado em caçamba pública (%) | 68,22 | 54,66 | 40,84 | derivado |
| Domicílios sem banheiro de uso exclusivo (%) | 0,03 | 0,00 | 0,05 | derivado |

Comparações territoriais derivadas dos dados:

- **Abastecimento de água:** cobertura praticamente universalizada na rede física em ambos os territórios (> 99,8%).
- **Esgotamento sanitário:** Pernambués possui proporção de esgoto adequado 0,58 p.p. superior à de Beiru/Tancredo Neves; ambos superam a média soteropolitana (onde áreas insulares e rurais reduzem o índice municipal).
- **Destino do lixo (porta a porta vs caçamba):** a proporção de domicílios dependentes de caçamba em Beiru/Tancredo Neves (68,22%) é 13,56 pontos percentuais maior que a de Pernambués (54,66%) e 27,38 pontos percentuais superior à de Salvador (40,84%).
- **Ausência de banheiro privativo:** residual em ambos os territórios (4 domicílios em Beiru e nenhum em Pernambués).

## Interpretação

- **O contraste entre rede formal e qualidade efetiva.** A quase totalidade de domicílios ligados à rede de água (99,9%) e esgoto (98,3%–98,9%) indica áreas urbanas consolidadas, atendidas pela rede pública. Contudo, **a presença de ligação não garante regularidade de fornecimento**, e o Censo não mede intermitência nem pressão. Se houver intermitência, as famílias podem recorrer a reservatórios e bombas elétricas, com consumo de energia adicional. É uma hipótese que exigiria dados da concessionária ou de pesquisa domiciliar para ser verificada.
- **Tecido urbano e caçambas de lixo.** A alta proporção de descarte em caçamba em Beiru (68,2%) e Pernambués (54,7%) convive com uma parcela grande de domicílios em vias sem circulação de veículos (pergunta 4). Uma explicação possível é a dificuldade de acesso dos caminhões compactadores; outra, a forma como o serviço de limpeza se organiza no bairro. Os dados do Censo não permitem separar as duas. Também não medem a distância até a caçamba nem o descarte irregular.
- **Possível conexão socioenergética (hipótese).** Se as vias estreitas dificultam o acesso de veículos, também podem dificultar a manutenção da rede elétrica e alongar o restabelecimento depois de falhas. Para verificar isso seriam necessários indicadores de continuidade do fornecimento (por exemplo, duração e frequência de interrupções por conjunto elétrico, publicados pela ANEEL), que não fazem parte deste conjunto de dados (pergunta 7).

## Limitações

- **Cobertura cadastral vs. continuidade do serviço.** As variáveis do Censo (V00111 e V00309) captam se o domicílio possui a ligação física à rede, mas não informam sobre pressão da água, frequência de racionamento semanal, potabilidade nem se o esgoto coletado recebe tratamento terciário completo antes do despejo final.
- **Universo de análise.** Os dados referem-se a Domicílios Particulares Permanentes Ocupados (DPPO), excluindo domicílios improvisados (DPIO) em situações de extrema precariedade habitacional (barracos sob pontes, materiais reaproveitados), embora estes representem parcela numericamente pequena no cômputo censitário geral.

---

# Pergunta 4: Quais diferenças existem na infraestrutura urbana?

## Resposta curta

Iluminação pública e via pavimentada chegam a quase todos os domicílios dos dois bairros (acima de
96%). As diferenças estão na infraestrutura para pedestres, na drenagem e no verde. Só cerca de
**4 em cada 10 domicílios** têm calçada na face de quadra (39,5% em Beiru/Tancredo Neves e 38,6% em
Pernambués, contra 56,9% em Salvador). Beiru/Tancredo Neves fica atrás de Pernambués em arborização
(−9,5 p.p.), bueiro (−8,0 p.p.) e rampa para cadeirante (0,7% contra 7,1%). Nos dois bairros, **um terço
dos domicílios** está em vias onde só passam pedestres, bicicletas e motos (33,3% e 35,0%, contra
22,9% em Salvador). A média do bairro esconde um contraste interno forte: nos setores que o IBGE
classifica como Favela e Comunidade Urbana, a calçada é rara e a via sem veículos é comum. Nos demais
setores, o padrão se inverte.

## Dados

Fonte: IBGE, Censo Demográfico 2022, divulgação "Características urbanísticas do entorno dos
domicílios", arquivos `Agregados_por_bairros_entorno_domicílios_BR.csv`,
`Agregados_por_setores_entorno_domicílios_BR.csv` e `Agregados_por_municipios_entorno_domicílios_BR.csv`
(2025-04-17), ano de referência 2022, script `etl/c_urbano.py`. Universo: domicílios particulares
permanentes ocupados em setores da pesquisa do entorno (V05000): 15.120 em Beiru/Tancredo Neves
(97,8% dos domicílios ocupados), 21.546 em Pernambués (99,9%) e 956.277 em Salvador. Todos os
indicadores são derivados: V05xxx ÷ V05000 × 100.

| Indicador (% de domicílios cuja face de quadra tem…) | Beiru/Tancredo Neves | Pernambués | Salvador (município) | Beiru − Pernambués | Classificação |
|---|---|---|---|---|---|
| Iluminação pública (`urb_iluminacao_publica_pct`) | 96,5 | 98,5 | 98,2 | −2,0 p.p. | derivado |
| Via pavimentada (`urb_via_pavimentada_pct`) | 98,2 | 98,7 | 97,9 | −0,4 p.p. | derivado |
| Calçada (`urb_calcada_pct`) | 39,5 | 38,6 | 56,9 | +0,9 p.p. | derivado |
| Bueiro ou boca de lobo (`urb_bueiro_pct`) | 60,9 | 68,9 | 55,6 | −8,0 p.p. | derivado |
| Ao menos uma árvore (`urb_arborizacao_pct`) | 24,5 | 34,0 | 34,5 | −9,5 p.p. | derivado |
| Rampa para cadeirante (`urb_rampa_cadeirante_pct`) | 0,7 | 7,1 | 7,1 | −6,4 p.p. | derivado |
| Via só para pedestres, bicicletas e motos (`urb_via_sem_veiculos_pct`) | 33,3 | 35,0 | 22,9 | −1,6 p.p. | derivado |

**Distribuição por setor censitário** (mediana e intervalo entre o 1º e o 3º quartil dos setores com
valor; 68 setores em Beiru/Tancredo Neves e 99 em Pernambués, de 72 e 100):

| Indicador | Beiru/Tancredo Neves: mediana (Q1 a Q3) | Pernambués: mediana (Q1 a Q3) |
|---|---|---|
| Calçada (%) | 31,4 (13,5 a 64,6) | 19,2 (5,0 a 85,7) |
| Via sem veículos (%) | 35,9 (10,7 a 53,6) | 32,4 (0,0 a 65,4) |
| Arborização (%) | 13,1 (0,0 a 39,6) | 22,8 (5,7 a 51,7) |
| Bueiro (%) | 67,9 (33,4 a 87,9) | 77,7 (56,4 a 96,3) |
| Iluminação pública (%) | 100,0 (97,9 a 100,0) | 100,0 (100,0 a 100,0) |

- Setores com menos de 25% de domicílios com calçada: 29 de 68 em Beiru/Tancredo Neves e 52 de 99 em
  Pernambués.
- Setores em que metade ou mais dos domicílios está em via sem veículos: 19 em Beiru/Tancredo Neves e
  38 em Pernambués.
- Setores com iluminação pública abaixo de 90%: 4 em Beiru/Tancredo Neves (mínimo 67,8%) e 2 em
  Pernambués (mínimo 80,0%).
- Entre os setores, a proporção de via sem veículos e a de calçada andam em sentidos opostos
  (correlação de −0,69 em 167 setores).

**Cálculo complementar: setores de Favela e Comunidade Urbana × demais setores.** Classificação
`CD_TIPO` da malha do Censo 2022. Somas de V05xxx e V05000 dos setores de cada tipo, pelo
mesmo método dos indicadores. Ficam de fora os 2 setores de Beiru/Tancredo Neves sem linha no
arquivo do entorno e o setor com sigilo (tipo convento, hospital ou ILPI).

| Bairro e tipo de setor | Domicílios (V05000) | Via sem veículos (%) | Calçada (%) | Iluminação pública (%) |
|---|---|---|---|---|
| Beiru/Tancredo Neves: Favela e Comunidade Urbana (61 setores com dado, de 63) | 13.733 (90,8% do bairro) | 35,9 | 33,9 | 96,2 |
| Beiru/Tancredo Neves: demais setores (8 não especiais) | 1.387 | 8,2 | 94,7 | 100,0 |
| Pernambués: Favela e Comunidade Urbana (73 setores) | 15.419 (71,6% do bairro) | 47,6 | 17,6 | 97,9 |
| Pernambués: demais setores (27 não especiais) | 6.127 | 3,1 | 91,3 | 100,0 |

## Interpretação

- **O básico está coberto; o que falta é o espaço do pedestre.** Poste e pavimento chegam a quase
  todas as faces. A falta de calçada, de rampa e de árvores mostra um entorno pouco preparado para quem
  anda a pé, para pessoas com deficiência e para o conforto térmico. Em Beiru/Tancredo Neves,
  arborização e rampa ficam bem abaixo de Pernambués e de Salvador.
- **Vias estreitas e sem passagem de veículos.** Um terço dos domicílios mora em becos, escadarias ou
  vielas onde só passam pedestres, bicicletas e motos, bem acima da proporção de Salvador. Isso é
  compatível com o uso predominante de caçamba para o lixo (pergunta 3), mas **não prova causa**: o
  Censo não registra por que o domicílio usa caçamba.
- **A média do bairro esconde dois tecidos urbanos.** Pernambués tem médias parecidas com as de
  Beiru/Tancredo Neves em calçada e via sem veículos, mas por composição: 28% dos domicílios estão em
  setores comuns, com calçada em mais de 90% das faces, e o restante em setores de favela e
  comunidade urbana, onde só 17,6% têm calçada e quase metade está em via sem veículos. Beiru/Tancredo
  Neves é mais homogêneo, com nove em cada dez domicílios em setores de favela e comunidade urbana. O
  mapa da Tela 3 mostra onde essas carências se concentram.
- **Leitura socioenergética, com cautela.** Iluminação pública alta **não** indica que o fornecimento
  de energia nas casas seja contínuo ou de boa qualidade. A menor arborização pode aumentar a exposição
  ao calor e a demanda por ventilação, e as vias sem veículos podem dificultar serviços de manutenção.
  São hipóteses a testar, porque estes dados não medem consumo, interrupções nem tempo de reparo (etapa D
  e pergunta 7).

O que os dados **não** indicam: a qualidade ou a manutenção dos itens (poste apagado, buraco, calçada
quebrada), alagamentos, esgoto a céu aberto e lixo acumulado. Os dois últimos não fazem parte do
entorno do Censo 2022 (ver "não disponíveis" no catálogo).

## Limitações

- **Face de quadra, não a casa.** O recenseador registra a característica na face de quadra onde fica o
  domicílio. A presença do item não informa largura, estado nem funcionamento.
- **Não declarados.** O denominador V05000 inclui as faces não declaradas (1,1% em Beiru/Tancredo
  Neves, 0,9% em Pernambués e 0,3% em Salvador), como nos percentuais publicados pelo IBGE. O valor é um
  piso. Em 2 setores, 77,6% e 100% das faces não foram declaradas; eles aparecem como "sem dado" no mapa,
  em vez de um valor artificialmente baixo. Mais 3 setores não têm dado: dois fora da pesquisa do
  entorno e um com sigilo (detalhes em `docs/qualidade/c_urbano.md`).
- **Domicílios × moradores.** Os indicadores contam domicílios. Os "dados percentuais" do IBGE contam
  moradores. A diferença mediana por setor fica entre 0 e 0,74 p.p., conferida pelo script.
- **Setores pequenos.** Setores com poucos domicílios (o menor tem 19 no universo do entorno) têm
  percentuais mais instáveis. A base aparece no popup do mapa.
- **Limites oficiais.** Bairros e setores seguem a malha do IBGE no Censo 2022 (versão de 2024-11-13). A
  área recalculada em SIRGAS 2000 / UTM 24S confere com o AREA_KM2 oficial (−0,07%). A classificação
  Favela e Comunidade Urbana é a do IBGE e pode diferir de outras delimitações.
- **Ano.** Os dados são de 2022 e não captam obras posteriores.

---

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

---

# Pergunta 6: Como os dados energéticos da Bahia contextualizam os territórios?

## Resposta curta

Os dados abertos do Anuário Estatístico de Energia Elétrica da EPE (2011–2025) mostram na Bahia uma
**expansão contínua do acesso faturado acompanhada de baixo consumo médio por unidade residencial e
forte ampliação da Tarifa Social**. Entre 2011 e 2025, o número de unidades consumidoras residenciais
no estado cresceu **38,9%** (de 4,49 milhões para 6,24 milhões) e o consumo residencial total na rede
aumentou **50,0%** (de 5,37 TWh para 8,05 TWh). Apesar disso, o consumo médio residencial baiano
permaneceu baixo e quase estável — **108,83 kWh/mês em 2025**, valor **39,3% inferior à média nacional**
(179,31 kWh/mês) — enquanto a parcela de residências cadastradas na subclasse **Baixa Renda (Tarifa
Social)** saltou de 19,52% em 2019 para **32,86% em 2025** (2,05 milhões de unidades consumidoras, ou
quase uma em cada três ligações residenciais do estado). Esses dados situam Salvador e seus bairros
populares em um contexto estadual de restrição estrutural do consumo familiar e alta dependência de
proteção tarifária, sem que seus valores possam ser atribuídos diretamente a Beiru/Tancredo Neves ou
Pernambués.

## Dados

Fonte: Empresa de Pesquisa Energética (EPE), Anuário Estatístico de Energia Elétrica — Dados Abertos,
planilha `Dados brutos.xlsx` (sistema SIMPLES/EPE, acesso em 2026-11-29), conferida com as Tabelas 4.17,
4.1 e 3.62 do `anuario-workbook.xlsx` (edição 2026, ano-base 2025), script `etl/d_energia_epe.py`.
**Escala geográfica:** estado (`Bahia`, código IBGE `29`) e país (`Brasil`, código `1`, referência).

| Ano | Consumo residencial BA (`ene_consumo_residencial_ba`, MWh) | Consumidores residenciais BA em dez. (`ene_consumidores_residenciais_ba`, UCs) | Consumo médio residencial BA (`ene_consumo_medio_residencial_ba`, kWh/mês) | Consumo médio residencial Brasil (`ene_consumo_medio_residencial_br`, kWh/mês) | Subclasse Baixa Renda BA em dez. (`ene_baixa_renda_residencial_ba_pct`, %) |
|---|---|---|---|---|---|
| 2011 | 5.367.100,00 | 4.492.604 | 101,23 | 157,92 | 26,79 |
| 2013 | 6.143.554,00 | 4.760.737 | 109,27 | 165,58 | 41,68 |
| 2015 | 6.686.760,00 | 5.078.127 | 111,09 | 163,42 | 23,09 |
| 2017 | 6.842.622,00 | 5.215.019 | 109,86 | 159,80 | 22,15 |
| 2019 | 7.341.866,40 | 5.402.274 | 114,57 | 162,94 | 19,52 |
| 2020 | 7.463.539,42 | 5.507.706 | 114,12 | 167,15 | 28,20 |
| 2021 | 7.632.081,07 | 5.648.429 | 113,98 | 166,75 | 28,20 |
| 2022 *(ano do Censo)* | 7.555.349,90 | 5.786.918 | 110,09 | 163,15 | 28,22 |
| 2023 | 7.939.190,38 | 5.932.752 | 112,84 | 172,32 | 29,45 |
| 2024 | 8.162.016,22 | 6.077.209 | 113,19 | 179,81 | 29,44 |
| 2025 | 8.048.813,85 | 6.239.343 | 108,83 | 179,31 | 32,86 |

*Nota: a série completa de 15 anos (2011–2025) está gravada em `data/processed/d_energia_epe.csv` e no
Supabase. Classificação: consumo e consumidores = `observado`; médias mensais e participação Baixa
Renda = `derivado`.*

Destaques analíticos da série (2011–2025):

- **Crescimento extensivo predominante:** dos +50,0% de aumento no consumo residencial da Bahia entre
  2011 e 2025, a maior parte veio da entrada de 1,75 milhão de novas unidades consumidoras (+38,9%), e
  não da expansão intensiva do consumo por domicílio (+7,5% em 14 anos, de 101,23 para 108,83 kWh/mês).
- **Hiato persistente frente ao Brasil:** em 2011 a média residencial baiana equivalia a 64,1% da
  nacional; em 2022 (ano do Censo) a 67,5% (110,09 contra 163,15 kWh/mês); e em 2025 caiu para **60,7%**
  (108,83 contra 179,31 kWh/mês).
- **Oscilações regulatórias da Tarifa Social:** a fatia `Baixa Renda` caiu entre 2014 e 2019 (de 41,13%
  para 19,52%, período de recadastramentos e depuração cadastral), saltou para 28,20% em 2020 (medidas
  emergenciais na pandemia e posterior inscrição automática pelo CadÚnico na Lei nº 14.203/2021) e
  atingiu **32,86% em 2025** (2.050.044 unidades consumidoras).

## Interpretação

- **Consumo contido em patamar de cesta elétrica básica.** Um consumo médio estadual em torno de
  109–114 kWh/mês mal acomoda o funcionamento simultâneo de uma geladeira, iluminação, televisão e
  ventiladores, deixando pouca margem para climatização artificial ou cocção elétrica. Em um estado de
  temperaturas elevadas, esse diferencial de quase 70 kWh/mês abaixo da média brasileira sugere que a
  restrição de renda limita o consumo residencial de energia (demanda reprimida), hipótese coerente com
  a mediana de rendimento de um salário mínimo observada em Beiru/Tancredo Neves e Pernambués.
- **Relevância direta da Tarifa Social para os bairros estudados.** Se no agregado estadual da Bahia
  quase um terço das unidades residenciais já está enquadrado como Baixa Renda — e se nos dois bairros
  estudados a razão entre rendimento mediano do responsável e moradores por domicílio fica abaixo do
  corte de meio salário mínimo per capita (pergunta 5) —, a proteção tarifária (TSEE) desponta como um
  instrumento central de mitigação de risco socioenergético nesses territórios. Ao mesmo tempo, a forte
  oscilação histórica da série estadual (queda a 19,5% em 2019 antes da inscrição automática) alerta
  para o risco de exclusão cadastral em áreas com alta informalidade imobiliária ou medidores sem
  titularidade atualizada.
- **Cuidado metodológico: proibição de inferência geográfica direta.** Os indicadores acima **não**
  descrevem o consumo de Beiru/Tancredo Neves nem de Pernambués. O estado da Bahia mistura municípios
  rurais do semiárido, polos agroindustriais, bairros de alta renda da orla soteropolitana (onde a
  expansão recente de geração solar distribuída reduz o consumo medido na rede) e bairros populares
  densos. Em particular, a leve retração do consumo médio na rede da Bahia em 2025 (−3,9% frente a 2024)
  pode refletir tanto variações climáticas quanto o avanço do autoconsumo em MMGD nas classes de maior
  renda, efeito invisível nas estatísticas de faturamento da rede.

## Limitações

- **Escala exclusivamente estadual e nacional.** O arquivo `Dados brutos.xlsx` do SIMPLES/EPE não possui
  código de município nem de bairro; por regra de integridade do projeto, os registros foram gravados
  unicamente em `Bahia` (`29`) e `Brasil` (`1`).
- **Energia faturada na rede vs. energia efetivamente consumida.** Conforme nota técnica oficial da EPE
  nas Tabelas 3.62 e 4.17, os dados englobam apenas a energia consumida da rede de distribuição: não
  incluem o autoconsumo instantâneo de micro e minigeração distribuída (MMGD) nem o consumo não medido
  (perdas não técnicas / ligações irregulares).
- **Unidades consumidoras vs. domicílios ocupados.** Em 2022, a Bahia registrou 5.786.918 unidades
  consumidoras residenciais em dezembro (EPE), conceito administrativo de medidores ativos que inclui
  imóveis de veraneio ou vagos com ligação ativa e difere da contagem censitária de domicílios
  particulares ocupados do IBGE.
- **Diferença temporal.** A série da EPE avança até 2025, enquanto os indicadores locais do Censo
  referem-se a 2022; na comparação contextual com o Censo, deve-se observar também o ponto de 2022 na
  série estadual (7.555.349,90 MWh; 5.786.918 UCs; 110,09 kWh/mês; 28,22% Baixa Renda).

---

# Pergunta 7: Que informações adicionais seriam necessárias para medir vulnerabilidade energética familiar diretamente?

## Resposta curta

Medir diretamente a vulnerabilidade ou a pobreza energética das famílias em Beiru/Tancredo Neves e
Pernambués exige superar duas barreiras das bases abertas atuais: a **ausência de variáveis energéticas
domiciliares por bairro no Censo 2022** e a **agregação apenas estadual da EPE**. Seriam necessárias
cinco frentes complementares de dados na escala de domicílio, setor censitário ou conjunto elétrico:
(1) **comprometimento efetivo da renda com energia** (gasto mensal com eletricidade e GLP sobre a renda
familiar total); (2) **faturamento, inadimplência, cortes e cobertura real da Tarifa Social** em escala
intramunicipal; (3) **qualidade e continuidade técnica do fornecimento** (DEC, FEC e nível de tensão);
(4) **regularidade e segurança das instalações** (medição individual, perdas não técnicas e acidentes);
e (5) **eficiência energética e conforto térmico intradomiciliar**. Esses dados poderiam ser obtidos via
convênios de dados anonimizados com a distribuidora local (**Neoenergia Coelba**), bases georreferenciadas
da **ANEEL** (BDGD e conjuntos elétricos), cruzamento com o **Cadastro Único municipal** e **pesquisa
amostral de campo** nos dois bairros.

## Dados

Síntese estruturada das variáveis necessárias, do fenômeno que cada uma mede diretamente (substituindo
ou testando os proxies da etapa D) e das respectivas fontes potenciais:

| Dimensão da vulnerabilidade energética | Indicador direto necessário | Unidade / recorte ideal | O que permitiria testar ou medir diretamente | Fonte potencial de obtenção |
|---|---|---|---|---|
| Acessibilidade econômica (*affordability*) | Comprometimento da renda familiar com energia elétrica e gás de cozinha (GLP) | % da renda domiciliar mensal (por família / setor) | Medir quantas famílias destinam parcela excessiva da renda (ex.: > 10%) às contas de luz e gás, superando o proxy `sen_renda_mediana_por_morador_rs` | Pesquisa domiciliar amostral de campo; microdados regionais da POF/IBGE (para calibragem metropolitana) |
| Demanda reprimida (pobreza energética oculta) | Consumo mensal efetivo por faixa de kWh cruzado com número de moradores e posse de equipamentos | kWh/mês por domicílio e kWh/morador | Distinguir baixo consumo por eficiência energética de privação forçada (desligamento de geladeira ou ventilador para evitar conta alta) | Registros comerciais anonimizados da distribuidora (**Neoenergia Coelba**), agregados por setor censitário ou CEP |
| Proteção tarifária e exclusão cadastral | Taxa de cobertura efetiva da Tarifa Social (TSEE) entre famílias inscritas no CadÚnico (` elegíveis vs. beneficiárias `) | % de famílias elegíveis atendidas por bairro | Quantificar o *non-take-up* (famílias de baixa renda que pagam tarifa cheia por falta de titularidade no medidor ou desatualização cadastral) | Cruzamento entre **Cadastro Único** (Prefeitura de Salvador / MDS), **ANEEL** (dados abertos de TSEE por município/subclasse) e **Neoenergia Coelba** |
| Segurança energética e risco de desconexão | Avisos de suspensão, cortes efetivos por inadimplência e tempo médio de religação | Cortes por 1.000 UCs/ano; horas até religação | Aferir a insegurança de acesso contínuo por incapacidade de pagamento, invisível nos totais anuais da EPE | **Neoenergia Coelba** (via Lei de Acesso à Informação / cooperação acadêmica) e fiscalização da **ANEEL** |
| Confiabilidade e qualidade técnica do serviço | DEC (duração equivalente de interrupção), FEC (frequência equivalente), transgressões de tensão (PRODIST) e tempo de atendimento emergencial | Horas/ano, interrupções/ano e minutos por conjunto/alimentador | Testar diretamente a hipótese da etapa C/D (`sen_restricao_acesso_servicos_pts`) sobre se becos e vielas sofrem mais quedas e reparos mais lentos | **ANEEL — Base de Dados Geográfica da Distribuidora (BDGD)** e indicadores de continuidade por conjunto elétrico sobrepostos à malha do IBGE |
| Regularidade e segurança das instalações | Proporção de ligações sem medidor individual, ligações compartilhadas ("gatos"/rabichos), perdas não técnicas e ocorrências de curto-circuito | % de domicílios; ocorrências/ano por bairro | Avaliar riscos físicos de incêndio, choque elétrico, queima de eletrodomésticos e barreira à adesão à Tarifa Social | Pesquisa de campo, **Neoenergia Coelba**, **Corpo de Bombeiros Militar da Bahia** e Defesa Civil de Salvador (**CODESAL**) |
| Conforto térmico e eficiência de uso final | Temperatura e umidade internas, tipologia de telhado/ventilação e idade/selo Procel de geladeira, ventilador e chuveiro | °C internos; % de equipamentos ineficientes | Testar a hipótese de estresse térmico (`sen_pressao_termodemografica_pts`) e estimar o desperdício de kWh pago por famílias de baixa renda com aparelhos antigos | Levantamento de campo com sensores térmicos (*data loggers*), auditorias do **PPEE/ANEEL** (Programa de Eficiência Energética da Coelba) |

## Interpretação

- **Por que apenas a conta de luz não basta.** Na realidade brasileira de periferias urbanas, a
  vulnerabilidade energética é multidimensional e inclui o **gás liquefeito de petróleo (GLP)** para
  cocção: quando o botijão encarece ou acaba, famílias recorrem a ebulidores, fogareiros elétricos
  improvisados ou lenha/álcool, elevando simultaneamente a conta de eletricidade e o risco de acidentes
  domésticos. Medir apenas MWh na rede ignora essa substituição energética precária.
- **Testando as hipóteses levantadas nas etapas B, C e D.** Nos relatórios anteriores, duas conexões
  territoriais foram formuladas explicitamente como **hipóteses**: (a) que a menor arborização em
  Beiru/Tancredo Neves (24,5% das faces com árvore) eleva a carga térmica residencial e a demanda por
  ventilação/refrigeração; e (b) que a alta incidência de vias sem passagem de veículos (~33%–35%) e de
  coleta indireta por caçamba dificulta o acesso de viaturas e prolonga interrupções na rede elétrica.
  A sobreposição espacial da **BDGD da ANEEL** (traçado de alimentadores, transformadores de distribuição
  e registros de interrupção por transformador) com os **172 setores censitários** mapeados na Tela 3
  permitiria testar empiricamente a segunda hipótese sem depender de suposições.
- **O gargalo da titularidade em favelas e comunidades urbanas.** Como 90,8% dos domicílios do entorno
  em Beiru/Tancredo Neves e 71,6% em Pernambués situam-se em setores classificados pelo IBGE como Favela
  e Comunidade Urbana (pergunta 4), é frequente que mais de uma moradia compartilhe o mesmo padrão de
  entrada (medidor coletivo informal, o que até pode empurrar a fatura para faixas tarifárias mais caras
  e impedir o desconto escalonado da Tarifa Social) ou que o titular da conta não seja o responsável
  inscrito no CadÚnico. Sem pesquisa domiciliar ou dados cadastrais finos da distribuidora, essa
  barreira institucional permanece invisível.

## Limitações

- **Sigilo comercial e proteção de dados pessoais (LGPD).** Dados de faturamento individual, CPF de
  beneficiários da Tarifa Social e histórico de inadimplência por unidade consumidora são protegidos pela
  Lei nº 13.709/2018 (LGPD). Para uso em um observatório público como este, eles jamais poderiam ser
  publicados por endereço: precisariam ser previamente **anonimizados e agregados** por setor censitário
  (com regra de supressão para células com poucos registros, análoga ao `"X"` de sigilo do IBGE) ou por
  bairro.
- **Incompatibilidade de recortes geográficos (conjuntos elétricos vs. bairros).** Os indicadores
  públicos de continuidade da ANEEL (DEC e FEC) são divulgados por **conjunto elétrico**, unidade
  definida pela topologia das subestações que frequentemente atravessa vários bairros de Salvador ao
  mesmo tempo. Mesmo com dados abertos da ANEEL, seria necessário usar a malha de transformadores de
  média/baixa tensão da BDGD para recortar espacialmente os eventos dentro dos polígonos oficiais de
  Beiru/Tancredo Neves e Pernambués.
- **Custo e representatividade de pesquisa primária.** Uma pesquisa amostral de campo nos dois bairros
  resolveria a medição direta de gastos, eletrodomésticos e conforto térmico, mas exigiria desenho
  amostral estratificado entre setores de Favela e Comunidade Urbana e demais setores (dada a forte
  heterogeneidade interna demonstrada na etapa C), além de aprovação ética quando envolver entrevistas
  domiciliares.

---

# Pergunta 8: Que intervenções poderiam ser priorizadas?

## Resposta curta

Os dados sustentam priorizar **diagnóstico local e intervenções verificáveis** em acessibilidade
pedonal, arborização e eficiência energética, além de ampliar a avaliação da Tarifa Social e obter
indicadores de continuidade do fornecimento. A ordem de prioridade deve ser refinada com
levantamento em campo e dados administrativos anonimizados: as estatísticas atuais não medem
consumo, cortes ou gasto familiar de energia nos dois bairros.

## Evidências e propostas

| Prioridade | Evidência disponível | Ação proposta | Verificação necessária |
|---|---|---|---|
| Calçadas, acessibilidade e espaços verdes | No Censo 2022, cerca de 39% das faces domiciliares têm calçada em cada bairro; arborização em faces é 24,5% em Beiru/Tancredo Neves e 34,0% em Pernambués (`04-infraestrutura-urbana.md`) | Mapear trechos sem calçada, rampas e sombra; planejar intervenções de circulação segura e arborização com participação dos moradores | Vistoria por trecho, segurança de circulação, manutenção e sobrevivência das árvores; não inferir temperatura interna a partir da presença de árvores |
| Confiabilidade da rede elétrica | Não há dado público de interrupções por bairro no conjunto atual. As vias sem circulação de veículos de quatro rodas são 33,3% em Beiru/Tancredo Neves e 35,0% em Pernambués (`04-infraestrutura-urbana.md`) | Solicitar à distribuidora e à ANEEL dados agregados e anonimizados por conjunto/alimentador; estudar sobreposição com setores censitários antes de direcionar manutenção | DEC/FEC, tensão e tempos de reparo, com geografia compatível; as vias estreitas são contexto, não prova de falhas |
| Tarifa Social e atendimento cadastral | A EPE registra 32,86% de unidades residenciais na subclasse Baixa Renda na Bahia em 2025, sem detalhe municipal ou de bairro (`06-contexto-bahia.md`) | Articular atendimento para conferir elegibilidade, titularidade e atualização cadastral, sem presumir cobertura dos bairros a partir do percentual estadual | Taxa de elegíveis atendidos por território, obtida de forma agregada e protegida; observar regras de privacidade |
| Eficiência energética e conforto térmico | O Censo local não informa eletrodomésticos, consumo domiciliar ou gasto com energia; proxies existentes medem apenas fatores territoriais (`05-riscos-energeticos.md`) | Desenhar piloto voluntário de diagnóstico energético, com avaliação de ventilação, equipamentos e segurança elétrica; considerar medidas de baixo custo e eficiência | Pesquisa amostral com consentimento, métricas de consumo e conforto antes/depois; não tratar os proxies como diagnóstico familiar |
| Continuidade de água e saneamento | A ligação à rede é elevada, mas o Censo não mede intermitência, pressão ou qualidade (`03-condicoes-habitacionais.md`) | Complementar as ações urbanas com consulta à concessionária e registro de interrupções de serviço | Frequência, duração e abrangência de interrupções, separados da presença de ligação |

## Priorização e monitoramento

Como primeiro passo, recomenda-se mapear ocorrências e condições por setor censitário e ouvir
moradores, especialmente em áreas com menor cobertura de calçadas e árvores. Em paralelo, solicitar
dados públicos ou acordos de compartilhamento em formato agregado para continuidade elétrica,
benefício tarifário e consumo. A seleção de obras ou programas deve usar esses diagnósticos, não
atribuir automaticamente problemas de energia à topografia, à renda ou à iluminação pública.

Indicadores de acompanhamento podem incluir extensão de calçadas acessíveis implantadas,
arborização com manutenção garantida, participação de famílias elegíveis atendidas pela Tarifa
Social e evolução de interrupções e tempos de reparo. Metas numéricas devem ser definidas após linha
de base e validação com os órgãos responsáveis, pois a base do projeto não sustenta uma meta
quantitativa sem inventar referência.

## Limitações

As evidências principais são agregados do Censo 2022, dados municipais do IPEA de 2010 e dados
estaduais/nacionais da EPE até 2025. Não há microdados de conta de energia ou interrupções por
família; dados protegidos só poderiam ser usados anonimizados e agregados. As associações
territoriais formulam hipóteses para investigação, não relações causais.

---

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
