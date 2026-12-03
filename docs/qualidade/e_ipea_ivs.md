# Relatório de qualidade: IVS do IPEA para Salvador (escala municipal)

Gerado automaticamente por `etl/e_ipea_ivs.py` em 2026-12-02.

## Arquivos de origem

| Arquivo | URL | Encoding | Linhas lidas | Linhas filtradas |
|---|---|---|---|---|
| `API pública do Atlas da Vulnerabilidade Social (resposta JSON)` | https://ivs.ipea.gov.br/api/api/getgrid | UTF-8 / JSON | 1 | 1 |

## Ausências e tratamento

- Nenhuma ausência encontrada.

## Validações

| Validação | Resultado | Detalhe |
|---|---|---|
| Um único território municipal de Salvador | ok | Nenhum valor de município ou estado foi atribuído aos bairros. |
| Ano censitário 2010 em todas as observações | ok | anos encontrados: [2010] |
| IVS geral e três subíndices presentes | ok | 4 índices recebidos da API oficial. |
| Todos os valores dentro do intervalo oficial [0, 1] | ok | 4 valores verificados. |
| Sem duplicidade na chave (território, indicador, fonte, ano) | ok |  |

## Observações

- Salvador (2010) — soc_ivs: 0.350; escala municipal.
- Salvador (2010) — soc_ivs_infraestrutura_urbana: 0.426; escala municipal.
- Salvador (2010) — soc_ivs_capital_humano: 0.300; escala municipal.
- Salvador (2010) — soc_ivs_renda_trabalho: 0.324; escala municipal.

## Resultado

- Situação: **aprovado**
- Observações geradas: 4
- Saída: `data/processed/e_ipea_ivs.csv`
