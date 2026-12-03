"""Etapa E: IVS e subíndices oficiais do IPEA para Salvador, na escala municipal.

Consulta a API pública do Atlas da Vulnerabilidade Social com filtros fixos e validados para
Salvador (município, código IPEA 926) e Censo 2010. Nunca replica os valores para bairros.

Uso:
  python etl/e_ipea_ivs.py             # consulta, valida, salva e carrega no Supabase
  python etl/e_ipea_ivs.py --sem-carga # consulta, valida e salva sem precisar do .env
"""

from __future__ import annotations

import argparse
import json
import sys
from urllib.request import Request, urlopen

import pandas as pd

if __package__:
    from .comum import COLUNAS_SAIDA, DIR_PROCESSED, RelatorioQualidade
else:
    from comum import COLUNAS_SAIDA, DIR_PROCESSED, RelatorioQualidade

SCRIPT = 'e_ipea_ivs'
ANO = 2010
FONTE = 'IPEA_IVS'
URL_ATLAS = 'https://ivs.ipea.gov.br/'
URL_API = 'https://ivs.ipea.gov.br/api/api/getgrid'
ID_SALVADOR_IPEA = 926
ID_ANO_CENSO_2010 = 14

VARIAVEIS = [
    {
        'id': 1,
        'sigla': 'ivs_c',
        'codigo': 'soc_ivs',
        'nome': 'Índice de Vulnerabilidade Social (IVS)',
        'descricao': 'Índice geral publicado pelo Atlas da Vulnerabilidade Social do IPEA.',
    },
    {
        'id': 2,
        'sigla': 'ivs_infraestrutura_urbana_c',
        'codigo': 'soc_ivs_infraestrutura_urbana',
        'nome': 'IVS de infraestrutura urbana',
        'descricao': 'Subíndice de vulnerabilidade social da dimensão infraestrutura urbana.',
    },
    {
        'id': 3,
        'sigla': 'ivs_capital_humano_c',
        'codigo': 'soc_ivs_capital_humano',
        'nome': 'IVS de capital humano',
        'descricao': 'Subíndice de vulnerabilidade social da dimensão capital humano.',
    },
    {
        'id': 4,
        'sigla': 'ivs_renda_e_trabalho_c',
        'codigo': 'soc_ivs_renda_trabalho',
        'nome': 'IVS de renda e trabalho',
        'descricao': 'Subíndice de vulnerabilidade social da dimensão renda e trabalho.',
    },
]

LIMITACOES = (
    'Dado publicado para Salvador (município), referente ao Censo 2010. Não representa '
    'Beiru/Tancredo Neves nem Pernambués e não deve ser interpretado como dado de bairro. '
    'O ano e a metodologia diferem do Censo 2022 usado nos indicadores locais; portanto, '
    'serve apenas como contexto municipal e não como comparação temporal direta.'
)


def consultar_ipea() -> dict:
    """Consulta os quatro índices para Salvador e o ano censitário de 2010."""
    territorios = []
    for sigla in ('pais', 'regiao', 'estado', 'municipio', 'rm', 'udh', 'outros_territorios'):
        itens = [ID_SALVADOR_IPEA] if sigla == 'municipio' else (
            [] if sigla in {'pais', 'regiao', 'estado'} else [-1]
        )
        territorios.append({
            'sigla': sigla,
            'selectedAll': False,
            'delete': False,
            'itens': itens,
        })

    payload = {
        'indicadores': {
            'variaveis': [{'id_variavel': variavel['id']} for variavel in VARIAVEIS],
            'indices': [],
            'subtemas': [],
            'allSelected': False,
        },
        'pagination': {
            'current_page': 1,
            'last_page': 0,
            'per_page': 10,
            'total': 0,
            'from': 0,
            'to': 0,
        },
        'ordenation': {'default': 'asc'},
        'territorios': territorios,
        'desagregacao': [],
        'ano': [ID_ANO_CENSO_2010],
        'multiselectTerritorio': {},
        'exportacao': False,
    }
    requisicao = Request(
        URL_API,
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'User-Agent': 'observatorio-kit/1.0',
        },
        method='POST',
    )
    with urlopen(requisicao, timeout=30) as resposta:
        return json.loads(resposta.read().decode('utf-8'))


def _para_float(valor: str | float | int) -> float:
    """Converte o decimal pt-BR da API do IPEA e rejeita valores ausentes ou inválidos."""
    if valor is None:
        raise ValueError('A API do IPEA retornou um valor ausente.')
    resultado = float(str(valor).strip().replace(',', '.'))
    if not 0 <= resultado <= 1:
        raise ValueError(f'Índice fora do intervalo oficial [0, 1]: {valor!r}')
    return resultado


def transformar(resposta: dict) -> pd.DataFrame:
    """Valida o recorte retornado pela API e gera observações apenas para Salvador."""
    linhas = resposta.get('data', [])
    colunas = resposta.get('columns', [])
    if len(linhas) != 1 or linhas[0].get('espacialidade') != 'Salvador (BA)':
        raise ValueError(
            'A API do IPEA não retornou exclusivamente Salvador (BA) na escala municipal.'
        )

    colunas_ivs = {}
    for coluna in colunas:
        if coluna.get('year') == ANO:
            for variavel in VARIAVEIS:
                if coluna.get('id') == f"z_{variavel['id']}_{ID_ANO_CENSO_2010}":
                    colunas_ivs[variavel['id']] = coluna
    if set(colunas_ivs) != {variavel['id'] for variavel in VARIAVEIS}:
        raise ValueError('A API do IPEA não retornou os quatro índices para o Censo 2010.')

    registro = linhas[0]
    observacoes = []
    for variavel in VARIAVEIS:
        coluna = colunas_ivs[variavel['id']]
        valor = _para_float(registro[coluna['field']])
        observacoes.append({
            'codigo_ibge': '2927408',
            'territorio': 'Salvador',
            'indicador_codigo': variavel['codigo'],
            'fonte_sigla': FONTE,
            'ano': ANO,
            'valor': valor,
            'nota': (
                f"Fonte: IPEA, IVS do Censo {ANO}; escala municipal (Salvador). "
                'Não representa os bairros do estudo.'
            ),
            'arquivo_origem': URL_API,
            'variaveis_origem': variavel['sigla'],
        })
    return pd.DataFrame(observacoes, columns=COLUNAS_SAIDA)


def validar(saida: pd.DataFrame, relatorio: RelatorioQualidade) -> None:
    """Valida escala, ano, códigos de indicador, valores e chave de observação."""
    relatorio.validar(
        'Um único território municipal de Salvador',
        set(saida['codigo_ibge']) == {'2927408'} and set(saida['territorio']) == {'Salvador'},
        'Nenhum valor de município ou estado foi atribuído aos bairros.',
    )
    relatorio.validar(
        'Ano censitário 2010 em todas as observações',
        set(saida['ano']) == {ANO},
        f'anos encontrados: {sorted(int(ano) for ano in saida["ano"].unique())}',
    )
    relatorio.validar(
        'IVS geral e três subíndices presentes',
        set(saida['indicador_codigo']) == {variavel['codigo'] for variavel in VARIAVEIS},
        f'{len(saida)} índices recebidos da API oficial.',
    )
    relatorio.validar(
        'Todos os valores dentro do intervalo oficial [0, 1]',
        saida['valor'].between(0, 1).all(),
        f"{len(saida)} valores verificados.",
    )
    relatorio.validar(
        'Sem duplicidade na chave (território, indicador, fonte, ano)',
        not saida.duplicated(['codigo_ibge', 'indicador_codigo', 'fonte_sigla', 'ano']).any(),
    )
    for _, linha in saida.iterrows():
        relatorio.observacoes.append(
            f"{linha['territorio']} ({linha['ano']}) — {linha['indicador_codigo']}: "
            f"{linha['valor']:.3f}; escala municipal."
        )


def main() -> int:
    """Consulta a API, valida e salva os valores oficiais de Salvador."""
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--sem-carga', action='store_true', help='não envia ao Supabase')
    args = parser.parse_args()

    relatorio = RelatorioQualidade(SCRIPT, 'IVS do IPEA para Salvador (escala municipal)')
    resposta = consultar_ipea()
    relatorio.registrar_arquivo(
        'API pública do Atlas da Vulnerabilidade Social (resposta JSON)',
        URL_API,
        len(resposta.get('data', [])),
        len(resposta.get('data', [])),
        'UTF-8 / JSON',
    )
    saida = transformar(resposta)
    validar(saida, relatorio)

    for variavel in VARIAVEIS:
        variavel.update({
            'unidade': 'índice (0–1)',
            'dimensao': 'social',
            'classificacao': 'observado',
            'limitacoes': LIMITACOES,
        })
        variavel['metodologia'] = (
            f"Valor publicado pelo IPEA para {variavel['nome']}; escala municipal, "
            f"Censo {ANO}. Consulta da variável `{variavel['sigla']}` na API oficial."
        )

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
    for variavel in VARIAVEIS:
        campos = {chave: valor for chave, valor in variavel.items() if chave not in ('id', 'sigla')}
        garantir_indicador(cliente, **campos)
    enviados = upsert_observacoes(cliente, saida, tipos_permitidos={'municipio'})
    print(f'{len(VARIAVEIS)} índices e {enviados} observações municipais enviados ao Supabase.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
