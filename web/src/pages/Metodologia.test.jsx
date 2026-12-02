import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buscarAnalises,
  buscarFontes,
  buscarIndicadores,
  buscarMetadadosObservacoes,
  buscarTerritorios,
} from '../services/observacoes';
import Metodologia from './Metodologia';

vi.mock('../services/observacoes', () => ({
  buscarAnalises: vi.fn(),
  buscarFontes: vi.fn(),
  buscarIndicadores: vi.fn(),
  buscarMetadadosObservacoes: vi.fn(),
  buscarTerritorios: vi.fn(),
}));

const indicadores = [
  {
    codigo: 'dem_populacao',
    nome: 'População residente',
    dimensao: 'demografica',
    classificacao: 'observado',
    unidade: 'pessoas',
    metodologia: 'Contagem publicada.',
    limitacoes: 'Limite oficial do Censo.',
  },
  {
    codigo: 'soc_ivs',
    nome: 'Índice de Vulnerabilidade Social',
    dimensao: 'social',
    classificacao: 'observado',
    unidade: 'índice (0–1)',
    metodologia: 'Índice publicado pelo IPEA.',
    limitacoes: 'Escala municipal e ano de referência próprios.',
  },
];

beforeEach(() => {
  vi.mocked(buscarAnalises).mockResolvedValue([]);
  vi.mocked(buscarIndicadores).mockResolvedValue(indicadores);
  vi.mocked(buscarFontes).mockResolvedValue([
    {
      sigla: 'IBGE_CENSO_2022',
      instituicao: 'Instituto Brasileiro de Geografia e Estatística (IBGE)',
      titulo: 'Censo Demográfico 2022',
      url: 'https://ibge.gov.br/',
      data_acesso: '2026-12-02',
    },
  ]);
  vi.mocked(buscarTerritorios).mockResolvedValue([
    { tipo: 'bairro', nome: 'Beiru / Tancredo Neves' },
    { tipo: 'municipio', nome: 'Salvador' },
  ]);
  vi.mocked(buscarMetadadosObservacoes).mockResolvedValue([
    {
      indicador_codigo: 'dem_populacao',
      ano: 2022,
      territorio_tipo: 'bairro',
      fonte_sigla: 'IBGE_CENSO_2022',
    },
    {
      indicador_codigo: 'soc_ivs',
      ano: 2010,
      territorio_tipo: 'municipio',
      fonte_sigla: 'IPEA_IVS',
    },
  ]);
});

describe('Metodologia', () => {
  it('exibe metadados consultados do catálogo, período, escala e fonte', async () => {
    render(<Metodologia />);

    expect(await screen.findByRole('heading', { name: 'Metodologia e fontes' })).toBeVisible();
    const tabela = screen.getByRole('table');
    const linhaIvs = within(tabela).getByText('Índice de Vulnerabilidade Social').closest('tr');

    expect(within(linhaIvs).getByText('2010')).toBeInTheDocument();
    expect(within(linhaIvs).getByText('Município')).toBeInTheDocument();
    expect(within(linhaIvs).getByText('IPEA_IVS')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'https://ibge.gov.br/' })).toHaveAttribute(
      'href',
      'https://ibge.gov.br/',
    );
    expect(screen.getByText('Acesso registrado: 02/12/2026')).toBeInTheDocument();
    expect(
      screen.getByText(/As escalas cadastradas atualmente são: Bairro, Município/),
    ).toBeVisible();
  });

  it('filtra o dicionário pela dimensão, classificação e nome/código', async () => {
    render(<Metodologia />);
    const tabela = await screen.findByRole('table');

    fireEvent.change(screen.getByLabelText('Dimensão'), { target: { value: 'social' } });
    expect(within(tabela).getByText('Índice de Vulnerabilidade Social')).toBeInTheDocument();
    expect(within(tabela).queryByText('População residente')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Buscar indicador'), {
      target: { value: 'soc_ivs' },
    });
    expect(within(tabela).getByText('Índice de Vulnerabilidade Social')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Classificação'), {
      target: { value: 'proxy' },
    });
    expect(screen.getByText('Nenhum indicador corresponde aos filtros.')).toBeInTheDocument();
  });

  it('apresenta classificação, limitações, arquitetura e repositório', async () => {
    render(<Metodologia />);
    await screen.findByRole('heading', { name: 'Metodologia e fontes' });

    expect(screen.getByRole('heading', { name: 'Como interpretar a classificação' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Limitações gerais' })).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Arquitetura e cobertura territorial' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Repositório do projeto' })).toHaveAttribute(
      'href',
      'https://github.com/LucasChoucate/observatorio-kit',
    );
  });

  it('exibe cenário base, sensibilidades e aviso metodológico do IEVS', async () => {
    vi.mocked(buscarAnalises).mockResolvedValue([
      {
        titulo: 'IEVS - cenários de sensibilidade',
        descricao: JSON.stringify({
          fonte_sigla: 'IBGE_CENSO_2022',
          ano: 2022,
          escala: 'Bairro e município (Salvador como referência)',
          limitacoes: 'Escores dependem do conjunto reduzido de territórios.',
          cenarios: [
            {
              codigo: 'equilibrado',
              nome: 'Pesos iguais',
              pesos: { renda: 1 / 3, habitacional: 1 / 3, urbana: 1 / 3 },
              resultados: [
                { codigo_ibge: '1', territorio: 'Bairro A', valor: 70, posicao: 1 },
                { codigo_ibge: '2', territorio: 'Bairro B', valor: 30, posicao: 2 },
              ],
            },
            {
              codigo: 'renda_prioritaria',
              nome: 'Renda prioritária',
              pesos: { renda: 0.6, habitacional: 0.2, urbana: 0.2 },
              resultados: [
                { codigo_ibge: '2', territorio: 'Bairro B', valor: 65, posicao: 1 },
                { codigo_ibge: '1', territorio: 'Bairro A', valor: 35, posicao: 2 },
              ],
            },
          ],
        }),
      },
    ]);

    render(<Metodologia />);

    expect(await screen.findByRole('heading', { name: /Índice Exploratório/ })).toBeVisible();
    expect(
      screen.getByText(/não é índice oficial nem medida validada de pobreza energética/),
    ).toBeVisible();
    expect(screen.getByText(/a ordem dos territórios muda/)).toBeVisible();
    expect(screen.getByText('Renda prioritária')).toBeVisible();
  });
});
