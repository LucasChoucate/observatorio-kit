# Relatório de qualidade: Índice Exploratório de Vulnerabilidade Socioenergética

Gerado automaticamente por `etl/e_ievs.py` em 2026-12-02.

## Arquivos de origem

| Arquivo | URL | Encoding | Linhas lidas | Linhas filtradas |
|---|---|---|---|---|
| `data/processed/b_renda_habitacao.csv` | https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/ | UTF-8 | 24 | 6 |
| `data/processed/b_renda_habitacao.csv` | https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/ | UTF-8 | 24 | 9 |
| `data/processed/c_urbano.csv` | https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/ | UTF-8 | 1225 | 9 |

## Ausências e tratamento

- Nenhuma ausência encontrada.

## Validações

| Validação | Resultado | Detalhe |
|---|---|---|
| Dois bairros e Salvador presentes como referência municipal | ok |  |
| Oito variáveis de renda, habitação e condições urbanas sem ausências | ok | 8 variáveis verificadas. |
| IEVS base contém somente os três territórios reais | ok |  |
| Escores IEVS limitados a 0–100 pontos | ok | Beiru / Tancredo Neves=68.87, Pernambués=42.35, Salvador=44.44 |
| Cenário base e três cenários alternativos incluídos | ok | 12 resultados de sensibilidade. |
| Sem duplicidade de observações IEVS | ok |  |

## Observações

- Pesos iguais: Beiru / Tancredo Neves > Salvador > Pernambués.
- Renda prioritária: Beiru / Tancredo Neves > Pernambués > Salvador.
- Habitação prioritária: Salvador > Beiru / Tancredo Neves > Pernambués.
- Condições urbanas prioritárias: Beiru / Tancredo Neves > Salvador > Pernambués.

## Resultado

- Situação: **aprovado**
- Observações geradas: 3
- Saída: `data/processed/e_ievs.csv`
