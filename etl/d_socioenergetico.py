"""Etapa D: indicadores proxy de risco de vulnerabilidade socioenergética nos bairros.

Combina indicadores oficiais do Censo Demográfico 2022 (IBGE) já tratados nas etapas A, B e C
(`data/processed/a_demografia.csv`, `b_renda_habitacao.csv` e `c_urbano.csv`) para construir
3 indicadores proxy (`classificacao='proxy'`, `dimensao='socioenergetica'`) nos dois bairros e em
Salvador (referência municipal):

  1. sen_renda_mediana_por_morador_rs (R$) — folga orçamentária estimada por morador (etapas A + B)
  2. sen_pressao_termodemografica_pts (pontos 0–100) — exposição térmica + idades sensíveis (A + C)
  3. sen_restricao_acesso_servicos_pts (pontos 0–100) — acesso viário + atendimento indireto (B + C)

Regra metodológica inegociável:
  Nenhum dado estadual da EPE é misturado nestes cálculos. Todos os insumos referem-se ao próprio
  território (bairro ou município) no Censo 2022. Proxies são aproximações analíticas de fatores
  de risco e NÃO medem diretamente pobreza energética familiar, consumo em kWh ou interrupções.

Uso:
  python etl/d_socioenergetico.py             # calcula, valida, salva CSV/relatório e carrega
  python etl/d_socioenergetico.py --sem-carga # só calcula, valida e salva (sem precisar de .env)
"""

from __future__ import annotations

import argparse
import sys

import pandas as pd

from comum import (
    BAIRROS, CODIGO_SALVADOR, COLUNAS_SAIDA, DIR_PROCESSED,
    RelatorioQualidade, razao,
)

SCRIPT = 'd_socioenergetico'
ANO = 2022
FONTE = 'IBGE_CENSO_2022'
URL_CENSO = 'https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/'

ENTRADAS = {
    'a_demografia.csv': [
        'dem_moradores_por_domicilio',
        'dem_idade_0_14_pct',
        'dem_idade_60_mais_pct',
    ],
    'b_renda_habitacao.csv': [
        'eco_rendimento_mediano_responsavel_rs',
        'hab_lixo_cacamba_pct',
    ],
    'c_urbano.csv': [
        'urb_arborizacao_pct',
        'urb_via_sem_veiculos_pct',
    ],
}

AVISO_PROXY = (
    'Indicador proxy agregado (Censo 2022): aproxima condições territoriais associadas a risco '
    'socioenergético, mas NÃO mede pobreza energética familiar diretamente.'
)

INDICADORES = [
    {
        'codigo': 'sen_renda_mediana_por_morador_rs',
        'nome': 'Rendimento mediano estimado por morador (proxy orçamentário)',
        'unidade': 'R$',
        'dimensao': 'socioenergetica',
        'classificacao': 'proxy',
        'descricao': (
            'Razão entre o rendimento mediano mensal do responsável pelo domicílio e a média de '
            'moradores por domicílio ocupado no território (valores nominais de 2022).'
        ),
        'metodologia': (
            'eco_rendimento_mediano_responsavel_rs ÷ dem_moradores_por_domicilio '
            '(V06006 ÷ V0005, IBGE Censo 2022).'
        ),
        'limitacoes': (
            'Justificativa: aproxima a margem financeira por morador em um domicílio típico para '
            'discutir o peso potencial da fatura de energia e o perfil de elegibilidade à Tarifa '
            'Social (corte de meio salário mínimo per capita = R$ 606 em 2022). Limitações: razão '
            'entre dois agregados (mediana de responsáveis com rendimento ÷ média de moradores), '
            'não sendo a renda domiciliar per capita observada; omite a renda de outros moradores '
            'e os responsáveis sem rendimento. Baixa renda não comprova pobreza energética de uma '
            'família nem informa o gasto efetivo com eletricidade. ' + AVISO_PROXY
        ),
        'variaveis': 'V06006 (renda_responsavel), V0005 (basico)',
        'arquivos': 'a_demografia.csv; b_renda_habitacao.csv',
    },
    {
        'codigo': 'sen_pressao_termodemografica_pts',
        'nome': 'Pressão termodemográfica domiciliar e do entorno',
        'unidade': 'pontos (0–100)',
        'dimensao': 'socioenergetica',
        'classificacao': 'proxy',
        'descricao': (
            'Média simples entre o percentual de domicílios em face sem arborização e o percentual '
            'de moradores em faixas etárias termicamente mais sensíveis (0 a 14 e 60 anos ou mais).'
        ),
        'metodologia': (
            '((100 − urb_arborizacao_pct) + (dem_idade_0_14_pct + dem_idade_60_mais_pct)) ÷ 2 '
            '(Censo 2022, etapas A e C).'
        ),
        'limitacoes': (
            'Justificativa: combina a carência de sombreamento arbóreo no entorno imediato (fator '
            'de ilha de calor urbana e maior demanda potencial por ventilação ou refrigeração) com '
            'a presença de crianças e idosos (maior sensibilidade térmica e permanência em casa). '
            'Limitações: escala sintética agregada (0 a 100 pontos, maior = maior exposição); '
            'combina percentuais de domicílios e de moradores sem medir temperatura intradomiciliar, '
            'padrão construtivo, posse de eletrodomésticos nem consumo elétrico. ' + AVISO_PROXY
        ),
        'variaveis': 'V05031..V05033, V05000 (entorno); V01031..V01041 (demografia)',
        'arquivos': 'a_demografia.csv; c_urbano.csv',
    },
    {
        'codigo': 'sen_restricao_acesso_servicos_pts',
        'nome': 'Restrição físico-operacional de acesso a serviços em rede',
        'unidade': 'pontos (0–100)',
        'dimensao': 'socioenergetica',
        'classificacao': 'proxy',
        'descricao': (
            'Média simples entre o percentual de domicílios em vias sem circulação de veículos '
            'automotores de quatro rodas e o percentual de domicílios atendidos por caçamba.'
        ),
        'metodologia': (
            '(urb_via_sem_veiculos_pct + hab_lixo_cacamba_pct) ÷ 2 (Censo 2022, etapas B e C).'
        ),
        'limitacoes': (
            'Justificativa: aproxima o grau de inserção em tecido urbano de becos, escadarias e '
            'vielas com atendimento indireto de serviços públicos, condição discutida como fator '
            'de risco operacional para manutenção da rede elétrica de baixa tensão e tempo de '
            'restabelecimento. Limitações: escala sintética agregada (0 a 100 pontos); não mede '
            'a parcela conjunta de domicílios nas duas condições, não prova relação causal e NÃO '
            'substitui indicadores diretos de continuidade (DEC/FEC da ANEEL) ou perdas na rede. '
            + AVISO_PROXY
        ),
        'variaveis': 'V05003, V05000 (entorno); V00398, V00494, V00495 (domicilio2)',
        'arquivos': 'b_renda_habitacao.csv; c_urbano.csv',
    },
]


def carregar_insumos(relatorio: RelatorioQualidade) -> pd.DataFrame:
    """Lê os CSVs tratados das etapas A, B e C e monta uma tabela larga por território."""
    codigos_alvo = list(BAIRROS) + [CODIGO_SALVADOR]
    partes = []

    for nome_csv, codigos_ind in ENTRADAS.items():
        caminho = DIR_PROCESSED / nome_csv
        if not caminho.exists():
            raise FileNotFoundError(
                f'Insumo não encontrado: {caminho}. Rode antes o script da etapa correspondente.'
            )
        bruto = pd.read_csv(caminho, dtype={'codigo_ibge': str})
        filtrado = bruto[
            bruto['codigo_ibge'].isin(codigos_alvo)
            & bruto['indicador_codigo'].isin(codigos_ind)
            & (bruto['ano'] == ANO)
        ].copy()
        relatorio.registrar_arquivo(
            f'data/processed/{nome_csv}', URL_CENSO, len(bruto), len(filtrado), 'utf-8'
        )
        partes.append(filtrado[['codigo_ibge', 'territorio', 'indicador_codigo', 'valor']])

    empilhado = pd.concat(partes, ignore_index=True)
    nomes = (
        empilhado[['codigo_ibge', 'territorio']]
        .drop_duplicates('codigo_ibge')
        .set_index('codigo_ibge')['territorio']
    )
    largo = empilhado.pivot(index='codigo_ibge', columns='indicador_codigo', values='valor')
    largo = largo.reindex(codigos_alvo)
    largo['NOME'] = nomes.reindex(codigos_alvo)
    return largo


def _ptbr(valor: float, casas: int = 1) -> str:
    """Formata número no padrão pt-BR (ponto para milhar e vírgula para decimal)."""
    return f'{valor:,.{casas}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')


def calcular(insumos: pd.DataFrame) -> pd.DataFrame:
    """Calcula os 3 proxies socioenergéticos para os 2 bairros e Salvador."""
    linhas = []
    for codigo_ibge, linha in insumos.iterrows():
        renda_mediana = float(linha['eco_rendimento_mediano_responsavel_rs'])
        moradores = float(linha['dem_moradores_por_domicilio'])
        sem_arvore = 100.0 - float(linha['urb_arborizacao_pct'])
        dependentes_etarios = float(linha['dem_idade_0_14_pct']) + float(
            linha['dem_idade_60_mais_pct']
        )
        via_sem_veic = float(linha['urb_via_sem_veiculos_pct'])
        cacamba = float(linha['hab_lixo_cacamba_pct'])

        calculados = {
            'sen_renda_mediana_por_morador_rs': (
                round(razao(renda_mediana, moradores), 2),
                f'Proxy: R$ {_ptbr(renda_mediana, 2)} ÷ {_ptbr(moradores, 1)} moradores/domicílio '
                '(não equivale à renda domiciliar per capita).',
            ),
            'sen_pressao_termodemografica_pts': (
                round((sem_arvore + dependentes_etarios) / 2.0, 2),
                f'Proxy (0–100): média entre {_ptbr(sem_arvore, 1)}% sem árvore na face e '
                f'{_ptbr(dependentes_etarios, 1)}% de moradores de 0–14 ou 60+ anos.',
            ),
            'sen_restricao_acesso_servicos_pts': (
                round((via_sem_veic + cacamba) / 2.0, 2),
                f'Proxy (0–100): média entre {_ptbr(via_sem_veic, 1)}% em via sem veículos e '
                f'{_ptbr(cacamba, 1)}% com coleta em caçamba.',
            ),
        }

        for ind in INDICADORES:
            valor, nota = calculados[ind['codigo']]
            linhas.append({
                'codigo_ibge': codigo_ibge,
                'territorio': linha['NOME'],
                'indicador_codigo': ind['codigo'],
                'fonte_sigla': FONTE,
                'ano': ANO,
                'valor': valor,
                'nota': nota,
                'arquivo_origem': ind['arquivos'],
                'variaveis_origem': ind['variaveis'],
            })

    return pd.DataFrame(linhas, columns=COLUNAS_SAIDA)


def validar(insumos: pd.DataFrame, saida: pd.DataFrame, relatorio: RelatorioQualidade) -> None:
    """Valida presença dos insumos, limites matemáticos e integridade das chaves."""
    todos_insumos = [c for lista in ENTRADAS.values() for c in lista]
    relatorio.validar(
        'Três territórios presentes (2 bairros + Salvador como referência municipal)',
        len(insumos) == 3 and insumos['NOME'].notna().all(),
        ', '.join(f'{c}={n}' for c, n in insumos['NOME'].items()),
    )
    relatorio.validar(
        'Todos os 7 indicadores de base (etapas A, B e C) presentes e sem nulos',
        all(c in insumos.columns for c in todos_insumos)
        and insumos[todos_insumos].notna().all().all(),
        f'{len(todos_insumos)} indicadores verificados',
    )

    renda_proxy = saida[saida['indicador_codigo'] == 'sen_renda_mediana_por_morador_rs']
    relatorio.validar(
        'Rendimento mediano estimado por morador positivo e inferior ao rendimento do responsável',
        (renda_proxy['valor'] > 0).all()
        and all(
            float(r['valor']) < float(insumos.loc[r['codigo_ibge'], 'eco_rendimento_mediano_responsavel_rs'])
            for _, r in renda_proxy.iterrows()
        ),
        ', '.join(f"{r['territorio']}: R$ {r['valor']:.2f}" for _, r in renda_proxy.iterrows()),
    )

    pts = saida[saida['indicador_codigo'].str.endswith('_pts')]
    relatorio.validar(
        'Proxies sintéticos dentro do intervalo [0, 100] pontos',
        pts['valor'].between(0, 100).all(),
        f'{len(pts)} valores entre {pts["valor"].min():.2f} e {pts["valor"].max():.2f}',
    )
    relatorio.validar(
        'Apenas territórios locais/municipais na saída (nenhum dado estadual misturado)',
        set(saida['codigo_ibge']) == set(BAIRROS) | {CODIGO_SALVADOR},
        f'códigos: {sorted(saida["codigo_ibge"].unique())}',
    )
    relatorio.validar(
        'Nenhum valor ausente na saída',
        saida['valor'].notna().all(),
        f'{saida["valor"].isna().sum()} ausentes',
    )
    relatorio.validar(
        'Sem duplicidade na chave (território, indicador, fonte, ano)',
        not saida.duplicated(['codigo_ibge', 'indicador_codigo', 'fonte_sigla', 'ano']).any(),
    )

    for _, linha in saida.iterrows():
        relatorio.observacoes.append(
            f"{linha['territorio']} — {linha['indicador_codigo']}: {linha['valor']} ({linha['nota']})"
        )


def main() -> int:
    """Executa o cálculo, validação e carga dos proxies socioenergéticos."""
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--sem-carga', action='store_true', help='não envia ao Supabase')
    args = parser.parse_args()

    relatorio = RelatorioQualidade(SCRIPT, 'proxies socioenergéticos locais (etapa D)')
    insumos = carregar_insumos(relatorio)
    saida = calcular(insumos)
    validar(insumos, saida, relatorio)

    DIR_PROCESSED.mkdir(parents=True, exist_ok=True)
    caminho_csv = DIR_PROCESSED / f'{SCRIPT}.csv'
    saida.to_csv(caminho_csv, index=False, encoding='utf-8', lineterminator='\n')
    caminho_md = relatorio.salvar(len(saida), caminho_csv)
    print(f'CSV: {caminho_csv}\nRelatório: {caminho_md}')

    if not relatorio.aprovado:
        print('Validações falharam; nada foi enviado ao Supabase. Veja o relatório.')
        return 1
    if args.sem_carga:
        print('--sem-carga: dados não enviados ao Supabase.')
        return 0

    from carregar import conectar, garantir_indicador, upsert_observacoes

    cliente = conectar()
    for ind in INDICADORES:
        campos = {k: v for k, v in ind.items() if k not in ('variaveis', 'arquivos')}
        garantir_indicador(cliente, **campos)
    enviados = upsert_observacoes(
        cliente, saida, tipos_permitidos={'bairro', 'municipio'}
    )
    print(f'{len(INDICADORES)} indicadores proxy e {enviados} observações enviados ao Supabase.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
