# Relatório de qualidade: energia elétrica estadual — EPE (etapa D)

Gerado automaticamente por `etl/d_energia_epe.py` em 2026-11-29.

## Arquivos de origem

| Arquivo | URL | Encoding | Linhas lidas | Linhas filtradas |
|---|---|---|---|---|
| `Dados brutos.xlsx` | https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/dados-abertos/Documents/Dados%20brutos.xlsx | xlsx (openpyxl) | 423751 | 118232 |
| `anuario-workbook.xlsx` | https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-160/topico-168/anuario-workbook.xlsx | xlsx (conferência Tabelas 4.17 e 3.62) | 159 | 2 |

## Ausências e tratamento

- Classe Residencial tem 3655 linha(s) com Consumo ausente em sub recortes de faixa/tensão; na agregação anual somam-se apenas os registros preenchidos, conferidos contra as tabelas oficiais do Anuário.
- Classe Residencial tem 783 linha(s) com Consumidores ausente em sub recortes de faixa/tensão; na agregação anual somam-se apenas os registros preenchidos, conferidos contra as tabelas oficiais do Anuário.

## Validações

| Validação | Resultado | Detalhe |
|---|---|---|
| Série histórica com pelo menos 5 anos completos | ok | 15 anos contínuos (2011 a 2025) |
| Todos os anos têm os 12 meses para Bahia e Brasil | ok | meses BA=[12], BR=[12] |
| Agregado nacional soma as 27 Unidades da Federação em todos os anos | ok | UFs por ano: [27] |
| Bahia: subclasses Convencional + Baixa Renda fecham 100% dos consumidores em dezembro | ok | diferença máxima: 0 |
| Consumo residencial anual da Bahia positivo e menor que o nacional | ok | BA 5,367,100–8,162,016 MWh |
| Consumidores residenciais da Bahia positivos e em crescimento na série | ok | 4,492,604 (2011) -> 6,239,343 (2025) |
| Consumo médio residencial mensal em faixa plausível (50 a 300 kWh/mês) | ok | BA: 100.88–114.57; BR: 157.92–179.81 kWh/mês |
| Percentual de Baixa Renda entre 0 e 100% | ok | 19.52% a 41.68% |
| Nenhum dado da EPE gravado em bairro, setor ou município (apenas Bahia=29 e Brasil=1) | ok | códigos presentes: ['1', '29'] |
| Nenhum valor ausente na saída | ok | 0 ausentes |
| Sem duplicidade na chave (território, indicador, fonte, ano) | ok |  |
| Conferência com Tabela 4.17 (Anuário EPE): consumo residencial BA bate em GWh | ok | diferença máxima em 15 anos: 0.0043 GWh |
| Conferência com Tabela 4.17 (Anuário EPE): consumidores residenciais BA em dez batem | ok | diferença máxima em 15 anos: 0 UCs |
| Conferência com Tabela 3.62 (Anuário EPE): consumo médio residencial BA bate | ok | diferença máxima em 15 anos: 0.0000 kWh/mês |
| Conferência com Tabela 3.62 (Anuário EPE): consumo médio residencial Brasil bate | ok | diferença máxima em 15 anos: 0.0000 kWh/mês |

## Observações

- Acesso aos dados abertos da EPE em 2026-11-29; ano mais recente disponível: 2025 (série completa 2011–2025).
- Entre 2011 e 2025, o consumo residencial na rede da Bahia cresceu 50.0% e o número de unidades consumidoras residenciais cresceu 38.9%.
- Em 2025, o consumo médio residencial da Bahia foi de 108.83 kWh/mês, 39,3% abaixo da média nacional (179.31 kWh/mês), enquanto a subclasse Residencial Baixa Renda alcançou 32.86% das unidades consumidoras residenciais do estado.

## Resultado

- Situação: **aprovado**
- Observações geradas: 75
- Saída: `data/processed/d_energia_epe.csv`
