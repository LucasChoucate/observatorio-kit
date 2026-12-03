"""Etapa E: Índice Exploratório de Vulnerabilidade Socioenergética (IEVS), não oficial.

Normaliza variáveis do Censo 2022 no conjunto Beiru/Tancredo Neves, Pernambués e Salvador
(referência municipal), agrega dimensões com pesos iguais e testa três cenários alternativos.
O resultado é exploratório: não é medida validada de pobreza energética.

Uso:
  python etl/e_ievs.py             # calcula, valida, salva e carrega no Supabase
  python etl/e_ievs.py --sem-carga # só calcula, valida e salva
"""

from __future__ import annotations

import argparse
import json
import sys

import pandas as pd

if __package__:
    from .comum import (
        BAIRROS, CODIGO_SALVADOR, COLUNAS_SAIDA, DIR_PROCESSED,
        RelatorioQualidade,
    )
else:
    from comum import (
        BAIRROS, CODIGO_SALVADOR, COLUNAS_SAIDA, DIR_PROCESSED,
        RelatorioQualidade,
    )

SCRIPT = 'e_ievs'
ANO = 2022
FONTE = 'IBGE_CENSO_2022'
TITULO_ANALISE = 'IEVS - cenários de sensibilidade'
CODIGO_INDICADOR = 'sen_ievs'

# A direção False indica que valores altos representam menor vulnerabilidade.
VARIAVEIS = {
    'renda': {
        'eco_rendimento_medio_responsavel_rs': False,
        'eco_rendimento_mediano_responsavel_rs': False,
    },
    'habitacional': {
        'hab_agua_rede_geral_pct': False,
        'hab_esgoto_adequado_pct': False,
        'hab_sem_banheiro_exclusivo_pct': True,
    },
    'urbana': {
        'urb_arborizacao_pct': False,
        'urb_calcada_pct': False,
        'urb_via_pavimentada_pct': False,
    },
}

ARQUIVOS = {
    'renda': 'b_renda_habitacao.csv',
    'habitacional': 'b_renda_habitacao.csv',
    'urbana': 'c_urbano.csv',
}

PESOS = {
    'equilibrado': {'renda': 1 / 3, 'habitacional': 1 / 3, 'urbana': 1 / 3},
    'renda_prioritaria': {'renda': 0.6, 'habitacional': 0.2, 'urbana': 0.2},
    'habitacao_prioritaria': {'renda': 0.2, 'habitacional': 0.6, 'urbana': 0.2},
    'urbana_prioritaria': {'renda': 0.2, 'habitacional': 0.2, 'urbana': 0.6},
}

LIMITACOES = (
    'Proxy exploratório, não é índice oficial nem medida validada de pobreza energética. '
    'Os indicadores são agregados do Censo 2022; não medem gasto, consumo, cortes ou '
    'continuidade por domicílio. A normalização min-max usa apenas os dois bairros e Salvador, '
    'portanto os escores e posições dependem desse conjunto reduzido de referência. Os pesos são '
    'decisões analíticas e não foram calibrados por validação externa.'
)


def normalizar_risco(valores: list[float], maior_valor_maior_risco: bool) -> list[float]:
    """Normaliza para 0–100; 100 é maior risco e 0 é menor, conforme a direção informada."""
    if not valores:
        raise ValueError('A normalização exige ao menos um valor.')
    if any(pd.isna(valor) for valor in valores):
        raise ValueError('A normalização não aceita valores ausentes.')
    minimo = min(valores)
    maximo = max(valores)
    if minimo == maximo:
        return [0.0 for _ in valores]
    if maior_valor_maior_risco:
        return [round((valor - minimo) / (maximo - minimo) * 100, 6) for valor in valores]
    return [round((maximo - valor) / (maximo - minimo) * 100, 6) for valor in valores]


def carregar_insumos(relatorio: RelatorioQualidade) -> pd.DataFrame:
    """Lê observações tratadas das etapas B e C para os dois bairros e Salvador."""
    codigos = list(BAIRROS) + [CODIGO_SALVADOR]
    partes = []
    for dimensao, indicadores in VARIAVEIS.items():
        caminho = DIR_PROCESSED / ARQUIVOS[dimensao]
        if not caminho.exists():
            raise FileNotFoundError(
                f'Insumo não encontrado: {caminho}. Rode antes o ETL da etapa correspondente.'
            )
        bruto = pd.read_csv(caminho, dtype={'codigo_ibge': str})
        filtrado = bruto[
            bruto['codigo_ibge'].isin(codigos)
            & bruto['indicador_codigo'].isin(indicadores)
            & (bruto['ano'] == ANO)
        ].copy()
        relatorio.registrar_arquivo(
            f'data/processed/{ARQUIVOS[dimensao]}',
            'https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/',
            len(bruto),
            len(filtrado),
            'UTF-8',
        )
        partes.append(filtrado[['codigo_ibge', 'territorio', 'indicador_codigo', 'valor']])

    empilhado = pd.concat(partes, ignore_index=True)
    if empilhado.duplicated(['codigo_ibge', 'indicador_codigo']).any():
        raise ValueError('Os insumos contêm observações duplicadas por território e indicador.')
    largo = empilhado.pivot(index='codigo_ibge', columns='indicador_codigo', values='valor')
    largo = largo.reindex(codigos)
    nomes = (
        empilhado[['codigo_ibge', 'territorio']]
        .drop_duplicates('codigo_ibge')
        .set_index('codigo_ibge')['territorio']
    )
    largo['territorio'] = nomes.reindex(codigos)
    return largo


def calcular(insumos: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame, dict]:
    """Calcula escores IEVS base, sensibilidades e descrição para a tela de metodologia."""
    codigos = list(BAIRROS) + [CODIGO_SALVADOR]
    dimensoes = {}
    for dimensao, variaveis in VARIAVEIS.items():
        normalizados = {}
        for codigo, maior_valor_maior_risco in variaveis.items():
            valores = [float(insumos.loc[territorio, codigo]) for territorio in codigos]
            normalizados[codigo] = normalizar_risco(valores, maior_valor_maior_risco)
        dimensoes[dimensao] = [
            round(sum(normalizados[codigo][indice] for codigo in variaveis) / len(variaveis), 6)
            for indice in range(len(codigos))
        ]

    cenarios = []
    for nome, pesos in PESOS.items():
        escores = [
            round(sum(dimensoes[dimensao][indice] * peso for dimensao, peso in pesos.items()), 2)
            for indice in range(len(codigos))
        ]
        ordem = sorted(range(len(codigos)), key=lambda indice: (-escores[indice], codigos[indice]))
        posicoes = {codigos[indice]: posicao for posicao, indice in enumerate(ordem, start=1)}
        resultados = [
            {
                'codigo_ibge': codigo,
                'territorio': insumos.loc[codigo, 'territorio'],
                'valor': escores[indice],
                'posicao': posicoes[codigo],
            }
            for indice, codigo in enumerate(codigos)
        ]
        cenarios.append({
            'codigo': nome,
            'nome': {
                'equilibrado': 'Pesos iguais',
                'renda_prioritaria': 'Renda prioritária',
                'habitacao_prioritaria': 'Habitação prioritária',
                'urbana_prioritaria': 'Condições urbanas prioritárias',
            }[nome],
            'pesos': pesos,
            'resultados': resultados,
        })

    base = cenarios[0]['resultados']
    saida = pd.DataFrame([
        {
            'codigo_ibge': resultado['codigo_ibge'],
            'territorio': resultado['territorio'],
            'indicador_codigo': CODIGO_INDICADOR,
            'fonte_sigla': FONTE,
            'ano': ANO,
            'valor': resultado['valor'],
            'nota': (
                'IEVS exploratório, não oficial. Min-max por variável no conjunto dos dois bairros '
                'e Salvador; média de dimensões com pesos iguais. Consulte o painel de sensibilidade.'
            ),
            'arquivo_origem': 'a_demografia.csv; b_renda_habitacao.csv; c_urbano.csv',
            'variaveis_origem': ', '.join(codigo for itens in VARIAVEIS.values() for codigo in itens),
        }
        for resultado in base
    ], columns=COLUNAS_SAIDA)

    sensibilidade = pd.DataFrame([
        {
            'cenario': cenario['codigo'],
            'nome_cenario': cenario['nome'],
            'pesos': json.dumps(cenario['pesos'], ensure_ascii=False, sort_keys=True),
            **resultado,
        }
        for cenario in cenarios
        for resultado in cenario['resultados']
    ])
    analise = {
        'fonte_sigla': FONTE,
        'ano': ANO,
        'escala': 'Bairro e município (Salvador como referência)',
        'metodologia': (
            'Min-max por variável no conjunto dos dois bairros e Salvador (referência municipal). '
            'Cada variável foi orientada para que 100 represente maior vulnerabilidade; depois, '
            'foi calculada a média simples dentro de renda, habitação e condições urbanas. '
            'O cenário base dá pesos iguais às três dimensões.'
        ),
        'limitacoes': LIMITACOES,
        'cenarios': cenarios,
    }
    return saida, sensibilidade, analise


def validar(
    insumos: pd.DataFrame,
    saida: pd.DataFrame,
    sensibilidade: pd.DataFrame,
    relatorio: RelatorioQualidade,
) -> None:
    """Valida os territórios, componentes, limites, cenários e chaves."""
    codigos = set(BAIRROS) | {CODIGO_SALVADOR}
    variaveis = {codigo for dimensao in VARIAVEIS.values() for codigo in dimensao}
    relatorio.validar(
        'Dois bairros e Salvador presentes como referência municipal',
        set(insumos.index) == codigos and insumos['territorio'].notna().all(),
    )
    relatorio.validar(
        'Oito variáveis de renda, habitação e condições urbanas sem ausências',
        variaveis.issubset(insumos.columns) and insumos[list(variaveis)].notna().all().all(),
        f'{len(variaveis)} variáveis verificadas.',
    )
    relatorio.validar(
        'IEVS base contém somente os três territórios reais',
        set(saida['codigo_ibge']) == codigos and len(saida) == 3,
    )
    relatorio.validar(
        'Escores IEVS limitados a 0–100 pontos',
        saida['valor'].between(0, 100).all(),
        ', '.join(f"{r['territorio']}={r['valor']:.2f}" for _, r in saida.iterrows()),
    )
    relatorio.validar(
        'Cenário base e três cenários alternativos incluídos',
        set(sensibilidade['cenario']) == set(PESOS) and len(sensibilidade) == 12,
        f'{len(sensibilidade)} resultados de sensibilidade.',
    )
    relatorio.validar(
        'Sem duplicidade de observações IEVS',
        not saida.duplicated(['codigo_ibge', 'indicador_codigo', 'fonte_sigla', 'ano']).any(),
    )
    for cenario, grupo in sensibilidade.groupby('nome_cenario', sort=False):
        ordem = ' > '.join(
            grupo.sort_values(['posicao', 'territorio'])['territorio'].astype(str)
        )
        relatorio.observacoes.append(f'{cenario}: {ordem}.')


def salvar_analise(cliente, analise: dict) -> None:
    """Insere ou atualiza a análise de sensibilidade sem duplicar o registro."""
    tabela = cliente.table('analises')
    encontrados = tabela.select('id').eq('titulo', TITULO_ANALISE).execute().data
    if len(encontrados) > 1:
        raise RuntimeError(f'Existem várias análises com o título {TITULO_ANALISE!r}.')
    registro = {
        'titulo': TITULO_ANALISE,
        'descricao': json.dumps(analise, ensure_ascii=False),
    }
    if encontrados:
        tabela.update(registro).eq('id', encontrados[0]['id']).execute()
    else:
        tabela.insert(registro).execute()


def main() -> int:
    """Executa cálculo, validação, gravação dos arquivos e carga idempotente."""
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--sem-carga', action='store_true', help='não envia ao Supabase')
    args = parser.parse_args()

    relatorio = RelatorioQualidade(SCRIPT, 'Índice Exploratório de Vulnerabilidade Socioenergética')
    insumos = carregar_insumos(relatorio)
    saida, sensibilidade, analise = calcular(insumos)
    validar(insumos, saida, sensibilidade, relatorio)

    DIR_PROCESSED.mkdir(parents=True, exist_ok=True)
    caminho_csv = DIR_PROCESSED / f'{SCRIPT}.csv'
    caminho_sensibilidade = DIR_PROCESSED / f'{SCRIPT}_sensibilidade.csv'
    saida.to_csv(caminho_csv, index=False, encoding='utf-8', lineterminator='\n')
    sensibilidade.to_csv(
        caminho_sensibilidade, index=False, encoding='utf-8', lineterminator='\n'
    )
    caminho_md = relatorio.salvar(len(saida), caminho_csv)
    print(
        f'CSV: {caminho_csv}\nSensibilidade: {caminho_sensibilidade}\n'
        f'Relatório: {caminho_md}'
    )

    if not relatorio.aprovado:
        print('Validações falharam; nada foi enviado ao Supabase. Veja o relatório.')
        return 1
    if args.sem_carga:
        print('--sem-carga: dados não enviados ao Supabase.')
        return 0

    from carregar import conectar, garantir_indicador, upsert_observacoes

    cliente = conectar()
    garantir_indicador(
        cliente,
        codigo=CODIGO_INDICADOR,
        nome='Índice Exploratório de Vulnerabilidade Socioenergética',
        unidade='pontos (0–100)',
        dimensao='socioenergetica',
        classificacao='proxy',
        descricao=LIMITACOES,
        metodologia=analise['metodologia'],
        limitacoes=LIMITACOES,
    )
    enviados = upsert_observacoes(
        cliente, saida, tipos_permitidos={'bairro', 'municipio'}
    )
    salvar_analise(cliente, analise)
    print(f'IEVS e {enviados} observações enviados; sensibilidade atualizada no Supabase.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
