import unittest

import pandas as pd

from etl.comum import BAIRROS, CODIGO_SALVADOR
from etl.e_ievs import calcular, normalizar_risco


class NormalizarRiscoTests(unittest.TestCase):
    def test_inverte_indicadores_em_que_valores_altos_representam_menor_risco(self):
        self.assertEqual(normalizar_risco([10, 20, 30], False), [100.0, 50.0, 0.0])

    def test_preserva_direcao_de_indicadores_em_que_valores_altos_representam_maior_risco(self):
        self.assertEqual(normalizar_risco([10, 20, 30], True), [0.0, 50.0, 100.0])

    def test_variavel_sem_variacao_nao_cria_discriminacao_artificial(self):
        self.assertEqual(normalizar_risco([7, 7, 7], False), [0.0, 0.0, 0.0])

    def test_rejeita_valores_ausentes(self):
        with self.assertRaisesRegex(ValueError, 'valores ausentes'):
            normalizar_risco([10, float('nan')], True)


class CalcularIevsTests(unittest.TestCase):
    def test_calcula_cenario_base_e_reordena_territorios_com_pesos_alternativos(self):
        codigos = list(BAIRROS) + [CODIGO_SALVADOR]
        insumos = pd.DataFrame(
            {
                'territorio': ['Beiru / Tancredo Neves', 'Pernambués', 'Salvador'],
                'eco_rendimento_medio_responsavel_rs': [1000, 3000, 2000],
                'eco_rendimento_mediano_responsavel_rs': [1000, 3000, 2000],
                'hab_agua_rede_geral_pct': [100, 50, 0],
                'hab_esgoto_adequado_pct': [100, 50, 0],
                'hab_sem_banheiro_exclusivo_pct': [0, 50, 100],
                'urb_arborizacao_pct': [50, 0, 100],
                'urb_calcada_pct': [50, 0, 100],
                'urb_via_pavimentada_pct': [50, 0, 100],
            },
            index=codigos,
        )

        saida, sensibilidade, analise = calcular(insumos)

        self.assertEqual(saida['valor'].tolist(), [50.0, 50.0, 50.0])
        resultados = {
            cenario: grupo.set_index('codigo_ibge')['valor'].to_dict()
            for cenario, grupo in sensibilidade.groupby('cenario')
        }
        self.assertEqual(
            resultados['renda_prioritaria'],
            {codigos[0]: 70.0, codigos[1]: 30.0, codigos[2]: 50.0},
        )
        self.assertEqual(
            resultados['habitacao_prioritaria'],
            {codigos[0]: 30.0, codigos[1]: 50.0, codigos[2]: 70.0},
        )
        cenario_habitacao = next(
            cenario for cenario in analise['cenarios']
            if cenario['codigo'] == 'habitacao_prioritaria'
        )
        ordenacao_habitacao = [
            item['codigo_ibge']
            for item in sorted(
                cenario_habitacao['resultados'], key=lambda item: item['posicao']
            )
        ]
        self.assertEqual(ordenacao_habitacao, [codigos[2], codigos[1], codigos[0]])
        self.assertEqual(len(analise['cenarios']), 4)


if __name__ == '__main__':
    unittest.main()
