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
