import unittest

from etl.e_ipea_ivs import transformar


class TransformarIvsTests(unittest.TestCase):
    def test_transforma_apenas_ivss_de_salvador_no_ano_censitario_publicado(self):
        resposta = {
            'columns': [
                {'id': f'z_{identificador}_14', 'field': f'z_{identificador}_14', 'year': 2010}
                for identificador in range(1, 5)
            ],
            'data': [{
                'espacialidade': 'Salvador (BA)',
                'z_1_14': '0,350',
                'z_2_14': '0,426',
                'z_3_14': '0,300',
                'z_4_14': '0,324',
            }],
        }

        resultado = transformar(resposta)

        self.assertEqual(set(resultado['codigo_ibge']), {'2927408'})
        self.assertEqual(set(resultado['territorio']), {'Salvador'})
        self.assertEqual(set(resultado['ano']), {2010})
        self.assertEqual(resultado['valor'].tolist(), [0.35, 0.426, 0.3, 0.324])

    def test_rejeita_resposta_que_nao_seja_exclusivamente_salvador(self):
        with self.assertRaisesRegex(ValueError, 'exclusivamente Salvador'):
            transformar({'columns': [], 'data': [{'espacialidade': 'Bahia'}]})


if __name__ == '__main__':
    unittest.main()
