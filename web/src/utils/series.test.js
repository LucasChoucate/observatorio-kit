import { describe, expect, it } from 'vitest';
import {
  chaveTerritorio,
  montarDadosAgrupados,
  montarDadosPorTerritorio,
  montarSerieTemporal,
  resumirSerieTemporal,
} from './series';

const observacoes = [
  { indicador_codigo: 'a', codigo_ibge: '1', ano: 2022, valor: '10' },
  { indicador_codigo: 'a', codigo_ibge: '2', ano: 2022, valor: 20 },
  { indicador_codigo: 'b', codigo_ibge: '1', ano: 2022, valor: 30 },
];
const territorios = [
  { codigo_ibge: '1', nome: 'Um' },
  { codigo_ibge: '2', nome: 'Dois', rotulo: 'Dois (ref.)' },
];

describe('chaveTerritorio', () => {
  it('prefixa o código', () => {
    expect(chaveTerritorio('2927408')).toBe('t_2927408');
  });
});

describe('montarDadosAgrupados', () => {
  it('cria uma linha por categoria e uma coluna por território', () => {
    const dados = montarDadosAgrupados(
      observacoes,
      [
        { codigo: 'a', rotulo: 'A' },
        { codigo: 'b', rotulo: 'B' },
      ],
      territorios,
    );
    expect(dados).toEqual([
      { rotulo: 'A', t_1: 10, t_2: 20 },
      { rotulo: 'B', t_1: 30, t_2: null },
    ]);
  });
});

describe('montarDadosPorTerritorio', () => {
  it('usa rótulo quando existe e descarta territórios sem dado', () => {
    expect(montarDadosPorTerritorio(observacoes, 'a', territorios)).toEqual([
      { codigo_ibge: '1', rotulo: 'Um', valor: 10 },
      { codigo_ibge: '2', rotulo: 'Dois (ref.)', valor: 20 },
    ]);
    expect(montarDadosPorTerritorio(observacoes, 'b', territorios)).toHaveLength(1);
  });
});

describe('montarSerieTemporal', () => {
  const historico = [
    { indicador_codigo: 'ene_ba', codigo_ibge: '29', ano: 2022, valor: '7555350' },
    { indicador_codigo: 'ene_ba', codigo_ibge: '29', ano: 2020, valor: 7463539 },
    { indicador_codigo: 'ene_br', codigo_ibge: '1', ano: 2020, valor: 167.15 },
  ];

  it('ordena os anos e mantém null quando falta valor em uma série', () => {
    const serie = montarSerieTemporal(historico, [
      { chave: 'ba', indicadorCodigo: 'ene_ba', codigoIbge: '29' },
      { chave: 'br', indicadorCodigo: 'ene_br', codigoIbge: '1' },
    ]);
    expect(serie).toEqual([
      { ano: 2020, rotulo: '2020', ba: 7463539, br: 167.15 },
      { ano: 2022, rotulo: '2022', ba: 7555350, br: null },
    ]);
  });
});

describe('resumirSerieTemporal', () => {
  it('calcula extremos e variação percentual entre o primeiro e o último ano', () => {
    const historico = [
      { indicador_codigo: 'ene_ba', codigo_ibge: '29', ano: 2025, valor: 150 },
      { indicador_codigo: 'ene_ba', codigo_ibge: '29', ano: 2011, valor: 100 },
    ];
    const resumo = resumirSerieTemporal(historico, 'ene_ba', '29');
    expect(resumo.inicial.ano).toBe(2011);
    expect(resumo.recente.ano).toBe(2025);
    expect(resumo.anos).toBe(2);
    expect(resumo.variacaoAbsoluta).toBe(50);
    expect(resumo.variacaoPercentual).toBeCloseTo(50);
  });

  it('devolve null quando não há observações para o indicador', () => {
    expect(resumirSerieTemporal([], 'ene_ba', '29')).toBeNull();
  });
});
