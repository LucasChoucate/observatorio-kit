import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buscarIndicadores, buscarObservacoes, buscarTerritorios } from '../services/observacoes';
import Energia from './Energia';

vi.mock('../services/observacoes', () => ({
  buscarTerritorios: vi.fn(),
  buscarIndicadores: vi.fn(),
  buscarObservacoes: vi.fn(),
}));

const bairrosMock = [
  { codigo_ibge: '2927408018', nome: 'Beiru/Tancredo Neves', tipo: 'bairro' },
  { codigo_ibge: '2927408117', nome: 'Pernambués', tipo: 'bairro' },
];

const indicadoresSocioMock = [
  {
    codigo: 'sen_renda_mediana_por_morador_rs',
    nome: 'Rendimento mediano estimado por morador (proxy orçamentário)',
    unidade: 'R$',
    dimensao: 'socioenergetica',
    classificacao: 'proxy',
    metodologia: 'eco_rendimento_mediano_responsavel_rs ÷ dem_moradores_por_domicilio',
    limitacoes: 'Baixa renda não comprova pobreza energética de uma família.',
  },
  {
    codigo: 'sen_pressao_termodemografica_pts',
    nome: 'Pressão termodemográfica domiciliar e do entorno',
    unidade: 'pontos (0–100)',
    dimensao: 'socioenergetica',
    classificacao: 'proxy',
    metodologia: '((100 − urb_arborizacao_pct) + (dem_idade_0_14_pct + dem_idade_60_mais_pct)) ÷ 2',
    limitacoes: 'Escala sintética agregada.',
  },
  {
    codigo: 'sen_restricao_acesso_servicos_pts',
    nome: 'Restrição físico-operacional de acesso a serviços em rede',
    unidade: 'pontos (0–100)',
    dimensao: 'socioenergetica',
    classificacao: 'proxy',
    metodologia: '(urb_via_sem_veiculos_pct + hab_lixo_cacamba_pct) ÷ 2',
    limitacoes: 'Não substitui DEC/FEC.',
  },
];

const fonteEpe = {
  fonte_sigla: 'EPE_ANUARIO',
  instituicao: 'Empresa de Pesquisa Energética (EPE)',
  fonte_titulo: 'Anuário Estatístico de Energia Elétrica',
  fonte_url: 'https://www.epe.gov.br',
};

const fonteIbge = {
  fonte_sigla: 'IBGE_CENSO_2022',
  instituicao: 'Instituto Brasileiro de Geografia e Estatística (IBGE)',
  fonte_titulo: 'Censo 2022',
  fonte_url: 'https://www.ibge.gov.br',
};

const obsEnergiaMock = [
  {
    ...fonteEpe,
    codigo_ibge: '29',
    territorio: 'Bahia',
    territorio_tipo: 'estado',
    indicador_codigo: 'ene_consumo_residencial_ba',
    indicador: 'Consumo residencial de energia elétrica na Bahia',
    unidade: 'MWh',
    classificacao: 'observado',
    ano: 2011,
    valor: 5367100,
  },
  {
    ...fonteEpe,
    codigo_ibge: '29',
    territorio: 'Bahia',
    territorio_tipo: 'estado',
    indicador_codigo: 'ene_consumo_residencial_ba',
    indicador: 'Consumo residencial de energia elétrica na Bahia',
    unidade: 'MWh',
    classificacao: 'observado',
    ano: 2025,
    valor: 8048814,
  },
  {
    ...fonteEpe,
    codigo_ibge: '29',
    territorio: 'Bahia',
    territorio_tipo: 'estado',
    indicador_codigo: 'ene_consumidores_residenciais_ba',
    indicador: 'Consumidores residenciais de energia elétrica na Bahia',
    unidade: 'unidades consumidoras',
    classificacao: 'observado',
    ano: 2025,
    valor: 6239343,
  },
  {
    ...fonteEpe,
    codigo_ibge: '29',
    territorio: 'Bahia',
    territorio_tipo: 'estado',
    indicador_codigo: 'ene_consumo_medio_residencial_ba',
    indicador: 'Consumo médio mensal por consumidor residencial na Bahia',
    unidade: 'kWh/mês',
    classificacao: 'derivado',
    ano: 2025,
    valor: 108.83,
  },
  {
    ...fonteEpe,
    codigo_ibge: '1',
    territorio: 'Brasil',
    territorio_tipo: 'pais',
    indicador_codigo: 'ene_consumo_medio_residencial_br',
    indicador: 'Consumo médio mensal por consumidor residencial no Brasil',
    unidade: 'kWh/mês',
    classificacao: 'derivado',
    ano: 2025,
    valor: 179.31,
  },
  {
    ...fonteEpe,
    codigo_ibge: '29',
    territorio: 'Bahia',
    territorio_tipo: 'estado',
    indicador_codigo: 'ene_baixa_renda_residencial_ba_pct',
    indicador: 'Participação da subclasse Residencial Baixa Renda na Bahia',
    unidade: '%',
    classificacao: 'derivado',
    ano: 2025,
    valor: 32.86,
  },
];

const obsLocaisMock = [
  {
    ...fonteIbge,
    codigo_ibge: '2927408018',
    territorio: 'Beiru/Tancredo Neves',
    territorio_tipo: 'bairro',
    indicador_codigo: 'sen_renda_mediana_por_morador_rs',
    indicador: 'Rendimento mediano estimado por morador (proxy orçamentário)',
    unidade: 'R$',
    classificacao: 'proxy',
    ano: 2022,
    valor: 484.8,
  },
  {
    ...fonteIbge,
    codigo_ibge: '2927408117',
    territorio: 'Pernambués',
    territorio_tipo: 'bairro',
    indicador_codigo: 'sen_renda_mediana_por_morador_rs',
    indicador: 'Rendimento mediano estimado por morador (proxy orçamentário)',
    unidade: 'R$',
    classificacao: 'proxy',
    ano: 2022,
    valor: 505,
  },
  {
    ...fonteIbge,
    codigo_ibge: '2927408018',
    territorio: 'Beiru/Tancredo Neves',
    territorio_tipo: 'bairro',
    indicador_codigo: 'sen_pressao_termodemografica_pts',
    indicador: 'Pressão termodemográfica domiciliar e do entorno',
    unidade: 'pontos (0–100)',
    classificacao: 'proxy',
    ano: 2022,
    valor: 54.26,
  },
  {
    ...fonteIbge,
    codigo_ibge: '2927408117',
    territorio: 'Pernambués',
    territorio_tipo: 'bairro',
    indicador_codigo: 'sen_pressao_termodemografica_pts',
    indicador: 'Pressão termodemográfica domiciliar e do entorno',
    unidade: 'pontos (0–100)',
    classificacao: 'proxy',
    ano: 2022,
    valor: 48.41,
  },
  {
    ...fonteIbge,
    codigo_ibge: '2927408',
    territorio: 'Salvador',
    territorio_tipo: 'municipio',
    indicador_codigo: 'sen_pressao_termodemografica_pts',
    indicador: 'Pressão termodemográfica domiciliar e do entorno',
    unidade: 'pontos (0–100)',
    classificacao: 'proxy',
    ano: 2022,
    valor: 49.41,
  },
];

function configurarMocksPadrao() {
  vi.mocked(buscarTerritorios).mockResolvedValue(bairrosMock);
  vi.mocked(buscarIndicadores).mockImplementation(async ({ dimensao } = {}) =>
    dimensao === 'socioenergetica' ? indicadoresSocioMock : [],
  );
  vi.mocked(buscarObservacoes).mockImplementation(async ({ dimensao } = {}) =>
    dimensao === 'energetica' ? obsEnergiaMock : obsLocaisMock,
  );
}

beforeEach(() => {
  configurarMocksPadrao();
});

describe('Energia (Tela 4)', () => {
  it('separa visualmente o contexto estadual da Bahia dos proxies locais dos bairros', async () => {
    render(<Energia />);
    expect(screen.getByRole('status')).toHaveTextContent('Carregando');

    expect(await screen.findByRole('heading', { name: 'Análise Energética' })).toBeInTheDocument();

    const secaoEstadual = screen.getByRole('region', { name: 'Contexto estadual: Bahia (EPE)' });
    expect(
      within(secaoEstadual).getByText(/Dado estadual — não se refere aos bairros/i),
    ).toBeInTheDocument();
    expect(within(secaoEstadual).getByText('8.048.814')).toBeInTheDocument();
    expect(within(secaoEstadual).getByText(/\+50,0% desde 2011/)).toBeInTheDocument();
    expect(within(secaoEstadual).getByText(/falácia ecológica/i)).toBeInTheDocument();

    const secaoLocal = screen.getByRole('region', {
      name: 'Indicadores locais e proxies socioenergéticos',
    });
    expect(within(secaoLocal).getByText('R$ 484,80')).toBeInTheDocument();
    expect(within(secaoLocal).getByText('R$ 505,00')).toBeInTheDocument();
    expect(
      within(secaoLocal).getAllByText(/Baixa renda não comprova pobreza energética de uma família/i)
        .length,
    ).toBeGreaterThan(0);
  });

  it('permite filtrar os proxies locais para um único bairro pelo seletor', async () => {
    render(<Energia />);
    await screen.findByRole('heading', { name: 'Análise Energética' });

    await userEvent.click(screen.getByRole('radio', { name: 'Pernambués' }));
    expect(screen.queryByRole('heading', { name: 'Beiru/Tancredo Neves' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pernambués' })).toBeInTheDocument();
  });

  it('mostra estado vazio quando não há observações estaduais nem locais', async () => {
    vi.mocked(buscarObservacoes).mockResolvedValue([]);
    render(<Energia />);
    expect(
      await screen.findByText(/Ainda não há dados energéticos ou socioenergéticos no banco/),
    ).toBeInTheDocument();
  });

  it('mostra erro com botão de tentar novamente', async () => {
    vi.mocked(buscarObservacoes).mockRejectedValueOnce(new Error('Falha ao consultar EPE'));
    render(<Energia />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao consultar EPE');

    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByRole('heading', { name: 'Análise Energética' })).toBeInTheDocument();
  });
});
