import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatarNumero } from '../utils/formatar';
import GraficoLinha from './GraficoLinha';

describe('GraficoLinha', () => {
  const dados = [
    { rotulo: '2020', ba: 114.12, br: 167.15 },
    { rotulo: '2025', ba: 108.83, br: 179.31 },
  ];
  const series = [
    { chave: 'ba', nome: 'Bahia', cor: '#d97706' },
    { chave: 'br', nome: 'Brasil (ref.)', cor: '#57534e', tracejada: true },
  ];

  it('exibe título, descrição, legenda para múltiplas séries e tabela acessível', () => {
    render(
      <GraficoLinha
        titulo="Evolução do consumo médio"
        descricao="Série anual em kWh/mês."
        dados={dados}
        series={series}
        formatarValor={(v) => `${formatarNumero(v, 2)} kWh/mês`}
        rodape={<span>Fonte: EPE</span>}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Evolução do consumo médio' })).toBeInTheDocument();
    expect(screen.getByText('Série anual em kWh/mês.')).toBeInTheDocument();

    const legenda = screen.getByRole('list', { name: 'Legenda' });
    expect(within(legenda).getByText('Bahia')).toBeInTheDocument();
    expect(within(legenda).getByText('Brasil (ref.)')).toBeInTheDocument();

    const tabela = screen.getByRole('table');
    expect(within(tabela).getByText('108,83 kWh/mês')).toBeInTheDocument();
    expect(within(tabela).getByText('179,31 kWh/mês')).toBeInTheDocument();
    expect(screen.getByText('Fonte: EPE')).toBeInTheDocument();
  });
});
