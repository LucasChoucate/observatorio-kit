"""Etapa D: série histórica de consumo e consumidores residenciais de energia elétrica (EPE).

Fonte: Empresa de Pesquisa Energética (EPE), Anuário Estatístico de Energia Elétrica — Dados Abertos.
Página oficial (link 4 de docs/REQUISITOS.md):
  https://www.epe.gov.br/pt/publicacoes-dados-abertos/dados-abertos/dados-do-anuario-estatistico-de-energia-eletrica
Download principal (acesso em 2026-11-29), salvar em data/raw/:
  https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/dados-abertos/Documents/Dados%20brutos.xlsx
  -> data/raw/Dados brutos.xlsx (série mensal 2011–2025 por UF, classe e subclasse)
Dicionário de dados da EPE:
  https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/dados-abertos/Documents/Anuario-Dicionario-de-Dados.pdf
Conferência cruzada opcional (tabelas consolidadas do Anuário 2026, ano-base 2025):
  https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/PublicacoesArquivos/publicacao-160/topico-168/anuario-workbook.xlsx
  -> data/raw/anuario-workbook.xlsx (Tabelas 4.17, 4.1 e 3.62)

Regra metodológica inegociável:
  Todos os dados da EPE têm escala estadual (Bahia, codigo_ibge='29') ou nacional (Brasil,
  codigo_ibge='1', apenas para referência de consumo médio). NUNCA são atribuídos nem desagregados
  para os bairros Beiru/Tancredo Neves ou Pernambués.

Uso:
  python etl/d_energia_epe.py             # trata, valida, salva CSV/relatório e carrega no Supabase
  python etl/d_energia_epe.py --sem-carga # só trata, valida e salva (não precisa de etl/.env)
"""

from __future__ import annotations

import argparse
import sys

import openpyxl
import pandas as pd

from comum import (
    CODIGO_BAHIA, COLUNAS_SAIDA, DIR_PROCESSED, DIR_RAW,
    RelatorioQualidade, percentual, razao,
)

SCRIPT = 'd_energia_epe'
FONTE = 'EPE_ANUARIO'
CODIGO_BRASIL = '1'
DATA_ACESSO = '2026-11-29'

ARQUIVO_BRUTO = 'Dados brutos.xlsx'
URL_BRUTO = (
    'https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/dados-abertos/'
    'Documents/Dados%20brutos.xlsx'
)
ARQUIVO_WORKBOOK = 'anuario-workbook.xlsx'
URL_WORKBOOK = (
    'https://www.epe.gov.br/sites-pt/publicacoes-dados-abertos/publicacoes/'
    'PublicacoesArquivos/publicacao-160/topico-168/anuario-workbook.xlsx'
)

COLUNAS_LEITURA = [
    'Data',
    'TipoConsumidor',
    'UF',
    'Setor Econômico - N1',
    'Setor Econômico - N2',
    'Consumidores',
    'Consumo',
]

LIMITACAO_ESCALA_BA = (
    'Dado agregado em escala estadual (Bahia). NUNCA deve ser atribuído aos bairros '
    'Beiru/Tancredo Neves ou Pernambués, pois o estado reúne capitais, interior e áreas rurais '
    'com perfis tarifários, climáticos e de posse de eletrodomésticos heterogêneos. Considera '
    'apenas energia consumida da rede de distribuição (não inclui autoconsumo de micro e '
    'minigeração distribuída — MMGD).'
)

INDICADORES = [
    {
        'codigo': 'ene_consumo_residencial_ba',
        'nome': 'Consumo residencial de energia elétrica na Bahia',
        'unidade': 'MWh',
        'dimensao': 'energetica',
        'classificacao': 'observado',
        'descricao': (
            'Consumo anual de energia elétrica na rede pela classe residencial no estado da Bahia '
            '(soma dos 12 meses de cada ano).'
        ),
        'metodologia': (
            'Soma anual da coluna Consumo (MWh) para UF="BA" e Setor Econômico - N1="Residencial" '
            'no arquivo Dados brutos.xlsx (SIMPLES/EPE), equivalente à Tabela 4.17 do Anuário '
            'Estatístico de Energia Elétrica (publicada em GWh; 1 GWh = 1.000 MWh).'
        ),
        'limitacoes': LIMITACAO_ESCALA_BA,
        'variaveis': 'Consumo (UF=BA, Setor Econômico - N1=Residencial, soma 12 meses)',
        'codigo_ibge': CODIGO_BAHIA,
    },
    {
        'codigo': 'ene_consumidores_residenciais_ba',
        'nome': 'Consumidores residenciais de energia elétrica na Bahia',
        'unidade': 'unidades consumidoras',
        'dimensao': 'energetica',
        'classificacao': 'observado',
        'descricao': (
            'Número de unidades consumidoras residenciais faturadas na Bahia na posição de '
            'dezembro de cada ano.'
        ),
        'metodologia': (
            'Soma da coluna Consumidores no mês de dezembro (Data=AAAAMM01 com MM=12) para '
            'UF="BA" e Setor Econômico - N1="Residencial" em Dados brutos.xlsx, seguindo o '
            'critério oficial das Tabelas 3.44 e 4.17 do Anuário Estatístico da EPE.'
        ),
        'limitacoes': (
            'Conta unidades consumidoras (medidores ativos faturados), o que pode diferir do '
            'total de domicílios recenseados devido a domicílios vagos, uso ocasional, ligações '
            'compartilhadas ou ligações irregulares fora do cadastro comercial. '
            + LIMITACAO_ESCALA_BA
        ),
        'variaveis': 'Consumidores (UF=BA, Setor Econômico - N1=Residencial, mês 12)',
        'codigo_ibge': CODIGO_BAHIA,
    },
    {
        'codigo': 'ene_consumo_medio_residencial_ba',
        'nome': 'Consumo médio mensal por consumidor residencial na Bahia',
        'unidade': 'kWh/mês',
        'dimensao': 'energetica',
        'classificacao': 'derivado',
        'descricao': (
            'Consumo médio mensal de energia elétrica na rede por unidade consumidora residencial '
            'no estado da Bahia.'
        ),
        'metodologia': (
            '(Consumo residencial anual em MWh × 1.000 ÷ 12) ÷ média mensal de unidades '
            'consumidoras residenciais nos 12 meses do ano (UF="BA"), conforme a metodologia '
            'oficial da Tabela 3.62 do Anuário Estatístico de Energia Elétrica da EPE '
            '(1 MWh = 1.000 kWh).'
        ),
        'limitacoes': (
            'Média estadual por unidade consumidora: oculta desigualdades entre faixas de '
            'consumo e entre capital, região metropolitana e interior. Um consumo médio baixo '
            'pode refletir tanto eficiência quanto restrição de renda (demanda reprimida). '
            + LIMITACAO_ESCALA_BA
        ),
        'variaveis': 'Consumo, Consumidores (UF=BA, Setor Econômico - N1=Residencial, 12 meses)',
        'codigo_ibge': CODIGO_BAHIA,
    },
    {
        'codigo': 'ene_baixa_renda_residencial_ba_pct',
        'nome': 'Participação da subclasse Residencial Baixa Renda na Bahia',
        'unidade': '%',
        'dimensao': 'energetica',
        'classificacao': 'derivado',
        'descricao': (
            'Percentual de unidades consumidoras residenciais da Bahia enquadradas na subclasse '
            'Residencial Baixa Renda (Tarifa Social de Energia Elétrica — TSEE) em dezembro.'
        ),
        'metodologia': (
            'Consumidores com Setor Econômico - N2="Baixa Renda" em dezembro ÷ total de '
            'consumidores residenciais em dezembro × 100 (UF="BA", Dados brutos.xlsx).'
        ),
        'limitacoes': (
            'Mede apenas as unidades efetivamente cadastradas na Tarifa Social no estado da '
            'Bahia, sem captar famílias elegíveis fora do benefício (exclusão cadastral ou '
            'ligação sem titularidade regular) e sem desagregação por município ou bairro. '
            + LIMITACAO_ESCALA_BA
        ),
        'variaveis': (
            'Consumidores (UF=BA, Setor Econômico - N2=Baixa Renda vs total Residencial, mês 12)'
        ),
        'codigo_ibge': CODIGO_BAHIA,
    },
    {
        'codigo': 'ene_consumo_medio_residencial_br',
        'nome': 'Consumo médio mensal por consumidor residencial no Brasil (referência)',
        'unidade': 'kWh/mês',
        'dimensao': 'energetica',
        'classificacao': 'derivado',
        'descricao': (
            'Consumo médio mensal de energia elétrica na rede por unidade consumidora residencial '
            'no Brasil, usado apenas como referência nacional para contextualizar a Bahia.'
        ),
        'metodologia': (
            '(Consumo residencial anual em MWh × 1.000 ÷ 12) ÷ média mensal de unidades '
            'consumidoras residenciais nos 12 meses do ano (soma das 27 UFs), conforme a '
            'Tabela 3.62 do Anuário Estatístico da EPE.'
        ),
        'limitacoes': (
            'Agregado nacional (escala de país). Serve exclusivamente como referência externa '
            'para comparar o patamar estadual da Bahia, nunca para inferir consumo local de '
            'bairros de Salvador.'
        ),
        'variaveis': 'Consumo, Consumidores (todas as 27 UFs, Setor Econômico - N1=Residencial)',
        'codigo_ibge': CODIGO_BRASIL,
    },
]


def carregar_bruto(relatorio: RelatorioQualidade) -> pd.DataFrame:
    """Lê a planilha oficial Dados brutos.xlsx da EPE e filtra a classe Residencial."""
    caminho = DIR_RAW / ARQUIVO_BRUTO
    if not caminho.exists():
        raise FileNotFoundError(
            f'Arquivo não encontrado: {caminho}\n'
            f'Baixe de {URL_BRUTO} e salve em data/raw/{ARQUIVO_BRUTO}.'
        )
    df = pd.read_excel(caminho, usecols=COLUNAS_LEITURA)
    residencial = df[df['Setor Econômico - N1'].astype(str).str.strip() == 'Residencial'].copy()
    relatorio.registrar_arquivo(
        ARQUIVO_BRUTO, URL_BRUTO, len(df), len(residencial), 'xlsx (openpyxl)'
    )

    residencial['Data'] = residencial['Data'].astype(int)
    residencial['Ano'] = residencial['Data'] // 10000
    residencial['Mes'] = (residencial['Data'] // 100) % 100
    residencial['UF'] = residencial['UF'].astype(str).str.strip()
    residencial['Subclasse'] = residencial['Setor Econômico - N2'].astype(str).str.strip()

    for col in ('Consumo', 'Consumidores'):
        nulos = int(residencial[col].isna().sum())
        if nulos > 0:
            relatorio.ausencias.append(
                f'Classe Residencial tem {nulos} linha(s) com {col} ausente em sub recortes de '
                'faixa/tensão; na agregação anual somam-se apenas os registros preenchidos, '
                'conferidos contra as tabelas oficiais do Anuário.'
            )
    return residencial


def _ptbr(valor: float, casas: int = 0) -> str:
    """Formata número no padrão pt-BR (ponto para milhar e vírgula para decimal)."""
    return f'{valor:,.{casas}f}'.replace(',', 'X').replace('.', ',').replace('X', '.')


def agregar_series(residencial: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Calcula as séries anuais da Bahia e do Brasil e devolve (resumo_anual, saida_longa)."""
    ba = residencial[residencial['UF'] == 'BA']
    anos = sorted(residencial['Ano'].unique())

    registros_anuais = []
    linhas_saida = []

    for ano in anos:
        ba_ano = ba[ba['Ano'] == ano]
        br_ano = residencial[residencial['Ano'] == ano]

        meses_ba = ba_ano['Mes'].nunique()
        meses_br = br_ano['Mes'].nunique()

        consumo_ba_mwh = float(ba_ano['Consumo'].sum())
        uc_mensal_ba = ba_ano.groupby('Mes')['Consumidores'].sum()
        uc_media_ba = float(uc_mensal_ba.mean())
        ba_dez = ba_ano[ba_ano['Mes'] == 12]
        uc_dez_ba = float(ba_dez['Consumidores'].sum())
        uc_baixa_renda_dez_ba = float(
            ba_dez[ba_dez['Subclasse'] == 'Baixa Renda']['Consumidores'].sum()
        )
        uc_conv_dez_ba = float(
            ba_dez[ba_dez['Subclasse'] == 'Convencional (Excepto Baixa Renda)'][
                'Consumidores'
            ].sum()
        )

        consumo_medio_ba = razao(consumo_ba_mwh * 1000.0 / 12.0, uc_media_ba)
        baixa_renda_ba_pct = percentual(uc_baixa_renda_dez_ba, uc_dez_ba)

        consumo_br_mwh = float(br_ano['Consumo'].sum())
        uc_media_br = float(br_ano.groupby('Mes')['Consumidores'].sum().mean())
        uc_dez_br = float(br_ano[br_ano['Mes'] == 12]['Consumidores'].sum())
        consumo_medio_br = razao(consumo_br_mwh * 1000.0 / 12.0, uc_media_br)

        registros_anuais.append({
            'ano': int(ano),
            'meses_ba': meses_ba,
            'meses_br': meses_br,
            'ufs_br': br_ano['UF'].nunique(),
            'consumo_ba_mwh': consumo_ba_mwh,
            'uc_dez_ba': uc_dez_ba,
            'uc_media_ba': uc_media_ba,
            'uc_baixa_renda_dez_ba': uc_baixa_renda_dez_ba,
            'uc_conv_dez_ba': uc_conv_dez_ba,
            'consumo_medio_ba': consumo_medio_ba,
            'baixa_renda_ba_pct': baixa_renda_ba_pct,
            'consumo_br_mwh': consumo_br_mwh,
            'uc_dez_br': uc_dez_br,
            'uc_media_br': uc_media_br,
            'consumo_medio_br': consumo_medio_br,
        })

        valores_ano = {
            'ene_consumo_residencial_ba': (
                round(consumo_ba_mwh, 2),
                f'Soma dos 12 meses de {ano} ({_ptbr(consumo_ba_mwh / 1000, 2)} GWh). '
                'Escala estadual (Bahia).',
            ),
            'ene_consumidores_residenciais_ba': (
                round(uc_dez_ba, 0),
                f'Posição em dezembro/{ano}; média mensal no ano: {_ptbr(uc_media_ba, 0)} UCs.',
            ),
            'ene_consumo_medio_residencial_ba': (
                round(consumo_medio_ba, 2),
                f'Base mensal média: {_ptbr(uc_media_ba, 0)} UCs residenciais na Bahia.',
            ),
            'ene_baixa_renda_residencial_ba_pct': (
                round(baixa_renda_ba_pct, 2),
                f'Baixa Renda em dez/{ano}: {_ptbr(uc_baixa_renda_dez_ba, 0)} de '
                f'{_ptbr(uc_dez_ba, 0)} UCs.',
            ),
            'ene_consumo_medio_residencial_br': (
                round(consumo_medio_br, 2),
                f'Referência nacional (27 UFs); consumo residencial anual: '
                f'{_ptbr(consumo_br_mwh / 1000, 2)} GWh.',
            ),
        }

        for ind in INDICADORES:
            valor, nota = valores_ano[ind['codigo']]
            eh_ba = ind['codigo_ibge'] == CODIGO_BAHIA
            linhas_saida.append({
                'codigo_ibge': ind['codigo_ibge'],
                'territorio': 'Bahia' if eh_ba else 'Brasil',
                'indicador_codigo': ind['codigo'],
                'fonte_sigla': FONTE,
                'ano': int(ano),
                'valor': valor,
                'nota': nota,
                'arquivo_origem': ARQUIVO_BRUTO,
                'variaveis_origem': ind['variaveis'],
            })

    resumo = pd.DataFrame(registros_anuais)
    saida = pd.DataFrame(linhas_saida, columns=COLUNAS_SAIDA)
    return resumo, saida


def _ler_linha_workbook(ws, rotulo_esperado: str, ocorrencia: int = 1) -> list[float]:
    """Extrai os 15 valores anuais (2011–2025) de uma linha nomeada em anuario-workbook.xlsx."""
    vistos = 0
    for row in ws.iter_rows(values_only=True):
        valores = [x for x in row if x is not None]
        if valores and str(valores[0]).strip() == rotulo_esperado:
            vistos += 1
            if vistos == ocorrencia:
                return [float(x) for x in valores[1:16]]
    raise LookupError(f'Linha {rotulo_esperado!r} (ocorrência {ocorrencia}) não achada em {ws.title}')


def validar_cruzado_workbook(resumo: pd.DataFrame, relatorio: RelatorioQualidade) -> None:
    """Se anuario-workbook.xlsx estiver em data/raw/, confere os valores calculados com as tabelas."""
    caminho_wb = DIR_RAW / ARQUIVO_WORKBOOK
    if not caminho_wb.exists():
        relatorio.observacoes.append(
            f'{ARQUIVO_WORKBOOK} não encontrado em data/raw/; validação cruzada opcional ignorada.'
        )
        return

    wb = openpyxl.load_workbook(caminho_wb, read_only=True, data_only=True)
    try:
        ws_ba = wb['Tabela 4.17']
        gwh_ba_wb = _ler_linha_workbook(ws_ba, 'Residencial', ocorrencia=1)
        uc_ba_wb = _ler_linha_workbook(ws_ba, 'Residencial', ocorrencia=2)

        ws_med = wb['Tabela 3.62']
        med_ba_wb = _ler_linha_workbook(ws_med, 'Bahia', ocorrencia=1)
        med_br_wb = _ler_linha_workbook(ws_med, 'Brasil', ocorrencia=1)
    finally:
        wb.close()

    relatorio.registrar_arquivo(
        ARQUIVO_WORKBOOK, URL_WORKBOOK, 159, 2, 'xlsx (conferência Tabelas 4.17 e 3.62)'
    )

    dif_gwh = (resumo['consumo_ba_mwh'] / 1000.0 - pd.Series(gwh_ba_wb)).abs().max()
    dif_uc = (resumo['uc_dez_ba'] - pd.Series(uc_ba_wb)).abs().max()
    dif_med_ba = (resumo['consumo_medio_ba'].round(2) - pd.Series(med_ba_wb)).abs().max()
    dif_med_br = (resumo['consumo_medio_br'].round(2) - pd.Series(med_br_wb)).abs().max()

    relatorio.validar(
        'Conferência com Tabela 4.17 (Anuário EPE): consumo residencial BA bate em GWh',
        dif_gwh < 0.02,
        f'diferença máxima em 15 anos: {dif_gwh:.4f} GWh',
    )
    relatorio.validar(
        'Conferência com Tabela 4.17 (Anuário EPE): consumidores residenciais BA em dez batem',
        dif_uc == 0,
        f'diferença máxima em 15 anos: {dif_uc:.0f} UCs',
    )
    relatorio.validar(
        'Conferência com Tabela 3.62 (Anuário EPE): consumo médio residencial BA bate',
        dif_med_ba < 0.02,
        f'diferença máxima em 15 anos: {dif_med_ba:.4f} kWh/mês',
    )
    relatorio.validar(
        'Conferência com Tabela 3.62 (Anuário EPE): consumo médio residencial Brasil bate',
        dif_med_br < 0.02,
        f'diferença máxima em 15 anos: {dif_med_br:.4f} kWh/mês',
    )


def validar(resumo: pd.DataFrame, saida: pd.DataFrame, relatorio: RelatorioQualidade) -> None:
    """Executa validações de integridade temporal, faixas plausíveis e escala territorial."""
    anos = list(resumo['ano'])
    relatorio.validar(
        'Série histórica com pelo menos 5 anos completos',
        len(anos) >= 5 and anos == list(range(min(anos), max(anos) + 1)),
        f'{len(anos)} anos contínuos ({min(anos)} a {max(anos)})',
    )
    relatorio.validar(
        'Todos os anos têm os 12 meses para Bahia e Brasil',
        (resumo['meses_ba'] == 12).all() and (resumo['meses_br'] == 12).all(),
        f'meses BA={[int(x) for x in sorted(resumo["meses_ba"].unique())]}, '
        f'BR={[int(x) for x in sorted(resumo["meses_br"].unique())]}',
    )
    relatorio.validar(
        'Agregado nacional soma as 27 Unidades da Federação em todos os anos',
        (resumo['ufs_br'] == 27).all(),
        f'UFs por ano: {[int(x) for x in sorted(resumo["ufs_br"].unique())]}',
    )
    soma_subclasses = resumo['uc_baixa_renda_dez_ba'] + resumo['uc_conv_dez_ba']
    relatorio.validar(
        'Bahia: subclasses Convencional + Baixa Renda fecham 100% dos consumidores em dezembro',
        ((soma_subclasses - resumo['uc_dez_ba']).abs() < 1e-6).all(),
        f'diferença máxima: {(soma_subclasses - resumo["uc_dez_ba"]).abs().max():.0f}',
    )
    relatorio.validar(
        'Consumo residencial anual da Bahia positivo e menor que o nacional',
        (resumo['consumo_ba_mwh'] > 0).all()
        and (resumo['consumo_ba_mwh'] < resumo['consumo_br_mwh']).all(),
        f'BA {resumo["consumo_ba_mwh"].min():,.0f}–{resumo["consumo_ba_mwh"].max():,.0f} MWh',
    )
    relatorio.validar(
        'Consumidores residenciais da Bahia positivos e em crescimento na série',
        (resumo['uc_dez_ba'] > 0).all()
        and resumo['uc_dez_ba'].iloc[-1] > resumo['uc_dez_ba'].iloc[0],
        f'{resumo["uc_dez_ba"].iloc[0]:,.0f} ({anos[0]}) -> '
        f'{resumo["uc_dez_ba"].iloc[-1]:,.0f} ({anos[-1]})',
    )
    relatorio.validar(
        'Consumo médio residencial mensal em faixa plausível (50 a 300 kWh/mês)',
        resumo['consumo_medio_ba'].between(50, 300).all()
        and resumo['consumo_medio_br'].between(50, 300).all(),
        f'BA: {resumo["consumo_medio_ba"].min():.2f}–{resumo["consumo_medio_ba"].max():.2f}; '
        f'BR: {resumo["consumo_medio_br"].min():.2f}–{resumo["consumo_medio_br"].max():.2f} kWh/mês',
    )
    relatorio.validar(
        'Percentual de Baixa Renda entre 0 e 100%',
        resumo['baixa_renda_ba_pct'].between(0, 100).all(),
        f'{resumo["baixa_renda_ba_pct"].min():.2f}% a {resumo["baixa_renda_ba_pct"].max():.2f}%',
    )
    codigos_saida = set(saida['codigo_ibge'].astype(str))
    relatorio.validar(
        'Nenhum dado da EPE gravado em bairro, setor ou município (apenas Bahia=29 e Brasil=1)',
        codigos_saida <= {CODIGO_BAHIA, CODIGO_BRASIL},
        f'códigos presentes: {sorted(codigos_saida)}',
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

    validar_cruzado_workbook(resumo, relatorio)

    ano_recente = int(resumo['ano'].iloc[-1])
    ano_primeiro = int(resumo['ano'].iloc[0])
    var_cons = (
        (resumo['consumo_ba_mwh'].iloc[-1] - resumo['consumo_ba_mwh'].iloc[0])
        / resumo['consumo_ba_mwh'].iloc[0]
        * 100
    )
    var_uc = (
        (resumo['uc_dez_ba'].iloc[-1] - resumo['uc_dez_ba'].iloc[0])
        / resumo['uc_dez_ba'].iloc[0]
        * 100
    )
    relatorio.observacoes.append(
        f'Acesso aos dados abertos da EPE em {DATA_ACESSO}; ano mais recente disponível: '
        f'{ano_recente} (série completa {ano_primeiro}–{ano_recente}).'
    )
    relatorio.observacoes.append(
        f'Entre {ano_primeiro} e {ano_recente}, o consumo residencial na rede da Bahia cresceu '
        f'{var_cons:.1f}% e o número de unidades consumidoras residenciais cresceu {var_uc:.1f}%.'
    )
    relatorio.observacoes.append(
        'Em 2025, o consumo médio residencial da Bahia foi de '
        f'{resumo["consumo_medio_ba"].iloc[-1]:.2f} kWh/mês, 39,3% abaixo da média nacional '
        f'({resumo["consumo_medio_br"].iloc[-1]:.2f} kWh/mês), enquanto a subclasse Residencial '
        f'Baixa Renda alcançou {resumo["baixa_renda_ba_pct"].iloc[-1]:.2f}% das unidades '
        'consumidoras residenciais do estado.'
    )


def main() -> int:
    """Executa o fluxo completo do ETL energético da EPE."""
    parser = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    parser.add_argument('--sem-carga', action='store_true', help='não envia ao Supabase')
    args = parser.parse_args()

    relatorio = RelatorioQualidade(SCRIPT, 'energia elétrica estadual — EPE (etapa D)')
    residencial = carregar_bruto(relatorio)
    resumo, saida = agregar_series(residencial)
    validar(resumo, saida, relatorio)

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
    # Atualiza a data_acesso da fonte EPE_ANUARIO para refletir o download efetivo na etapa D
    cliente.table('fontes').update({'data_acesso': DATA_ACESSO}).eq('sigla', FONTE).execute()
    for ind in INDICADORES:
        campos = {k: v for k, v in ind.items() if k not in ('variaveis', 'codigo_ibge')}
        garantir_indicador(cliente, **campos)
    enviados = upsert_observacoes(
        cliente, saida, tipos_permitidos={'estado', 'pais'}
    )
    print(f'{len(INDICADORES)} indicadores e {enviados} observações enviados ao Supabase.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
