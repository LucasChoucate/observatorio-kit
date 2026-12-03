# Relatório de qualidade: proxies socioenergéticos locais (etapa D)

Gerado automaticamente por `etl/d_socioenergetico.py` em 2026-11-29.

## Arquivos de origem

| Arquivo | URL | Encoding | Linhas lidas | Linhas filtradas |
|---|---|---|---|---|
| `data/processed/a_demografia.csv` | https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/ | utf-8 | 27 | 9 |
| `data/processed/b_renda_habitacao.csv` | https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/ | utf-8 | 24 | 6 |
| `data/processed/c_urbano.csv` | https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/ | utf-8 | 1225 | 6 |

## Ausências e tratamento

- Nenhuma ausência encontrada.

## Validações

| Validação | Resultado | Detalhe |
|---|---|---|
| Três territórios presentes (2 bairros + Salvador como referência municipal) | ok | 2927408018=Beiru / Tancredo Neves, 2927408117=Pernambués, 2927408=Salvador |
| Todos os 7 indicadores de base (etapas A, B e C) presentes e sem nulos | ok | 7 indicadores verificados |
| Rendimento mediano estimado por morador positivo e inferior ao rendimento do responsável | ok | Beiru / Tancredo Neves: R$ 484.80, Pernambués: R$ 505.00, Salvador: R$ 492.00 |
| Proxies sintéticos dentro do intervalo [0, 100] pontos | ok | 6 valores entre 31.85 e 54.26 |
| Apenas territórios locais/municipais na saída (nenhum dado estadual misturado) | ok | códigos: ['2927408', '2927408018', '2927408117'] |
| Nenhum valor ausente na saída | ok | 0 ausentes |
| Sem duplicidade na chave (território, indicador, fonte, ano) | ok |  |

## Observações

- Beiru / Tancredo Neves — sen_renda_mediana_por_morador_rs: 484.8 (Proxy: R$ 1.212,00 ÷ 2,5 moradores/domicílio (não equivale à renda domiciliar per capita).)
- Beiru / Tancredo Neves — sen_pressao_termodemografica_pts: 54.26 (Proxy (0–100): média entre 75,5% sem árvore na face e 33,0% de moradores de 0–14 ou 60+ anos.)
- Beiru / Tancredo Neves — sen_restricao_acesso_servicos_pts: 50.78 (Proxy (0–100): média entre 33,3% em via sem veículos e 68,2% com coleta em caçamba.)
- Pernambués — sen_renda_mediana_por_morador_rs: 505.0 (Proxy: R$ 1.212,00 ÷ 2,4 moradores/domicílio (não equivale à renda domiciliar per capita).)
- Pernambués — sen_pressao_termodemografica_pts: 48.41 (Proxy (0–100): média entre 66,0% sem árvore na face e 30,8% de moradores de 0–14 ou 60+ anos.)
- Pernambués — sen_restricao_acesso_servicos_pts: 44.82 (Proxy (0–100): média entre 35,0% em via sem veículos e 54,7% com coleta em caçamba.)
- Salvador — sen_renda_mediana_por_morador_rs: 492.0 (Proxy: R$ 1.230,00 ÷ 2,5 moradores/domicílio (não equivale à renda domiciliar per capita).)
- Salvador — sen_pressao_termodemografica_pts: 49.41 (Proxy (0–100): média entre 65,5% sem árvore na face e 33,3% de moradores de 0–14 ou 60+ anos.)
- Salvador — sen_restricao_acesso_servicos_pts: 31.85 (Proxy (0–100): média entre 22,9% em via sem veículos e 40,8% com coleta em caçamba.)

## Resultado

- Situação: **aprovado**
- Observações geradas: 9
- Saída: `data/processed/d_socioenergetico.csv`
