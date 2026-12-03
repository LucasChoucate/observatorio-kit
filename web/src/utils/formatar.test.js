import { describe, expect, it } from 'vitest';
import {
  formatarCompacto,
  formatarData,
  formatarDiferencaAbsoluta,
  formatarDiferencaPercentual,
  formatarNumero,
  formatarPercentual,
  formatarValor,
  rotuloClassificacao,
  rotuloEscala,
  siglaInstituicao,
  unidadeNoValor,
  VAZIO,
} from './formatar';

describe('formatarNumero', () => {
  it('usa ponto como milhar e vírgula como decimal', () => {
    expect(formatarNumero(2417678)).toBe('2.417.678');
    expect(formatarNumero(1.6362, 2)).toBe('1,64');
    expect(formatarNumero('38329')).toBe('38.329');
  });

  it('mostra traço quando não há valor', () => {
    expect(formatarNumero(null)).toBe(VAZIO);
  });
});

describe('formatarPercentual', () => {
  it('formata valores já em escala 0–100', () => {
    expect(formatarPercentual(18.0079)).toBe('18,0%');
    expect(formatarPercentual(54.2442, 2)).toBe('54,24%');
  });

  it('mostra traço quando não há valor', () => {
    expect(formatarPercentual(undefined)).toBe(VAZIO);
  });
});

describe('formatarDiferencaPercentual', () => {
  it('inclui o sinal', () => {
    expect(formatarDiferencaPercentual(12.34)).toBe('+12,3%');
    expect(formatarDiferencaPercentual(-4)).toBe('−4,0%');
    expect(formatarDiferencaPercentual(0)).toBe('0,0%');
  });

  it('mostra traço quando não é comparável', () => {
    expect(formatarDiferencaPercentual(null)).toBe(VAZIO);
  });
});

describe('formatarDiferencaAbsoluta', () => {
  it('inclui o sinal e sufixo p.p. para percentuais', () => {
    expect(formatarDiferencaAbsoluta(1.72, '%')).toBe('+1,7 p.p.');
    expect(formatarDiferencaAbsoluta(-0.58, '%')).toBe('−0,6 p.p.');
    expect(formatarDiferencaAbsoluta(0, '%')).toBe('0,0 p.p.');
  });

  it('prefixa R$ nas diferenças monetárias', () => {
    expect(formatarDiferencaAbsoluta(-280.38, 'R$')).toBe('−R$ 280,38');
    expect(formatarDiferencaAbsoluta(0, 'R$')).toBe('R$ 0,00');
  });

  it('formata contagens absolutas sem p.p.', () => {
    expect(formatarDiferencaAbsoluta(14235, 'pessoas')).toBe('+14.235');
    expect(formatarDiferencaAbsoluta(-6110, 'domicílios')).toBe('−6.110');
  });

  it('mostra traço quando valor é nulo', () => {
    expect(formatarDiferencaAbsoluta(null, '%')).toBe(VAZIO);
  });
});

describe('formatarValor', () => {
  it('escolhe as casas decimais pela unidade', () => {
    expect(formatarValor(38329, 'pessoas')).toBe('38.329');
    expect(formatarValor(2.5, 'moradores/domicílio')).toBe('2,5');
    expect(formatarValor(23425.5072, 'hab/km²')).toBe('23.426');
    expect(formatarValor(15.0367, '%')).toBe('15,0%');
    expect(formatarValor(1.6362, 'km²')).toBe('1,64');
    expect(formatarValor(8048813.85, 'MWh')).toBe('8.048.814');
    expect(formatarValor(6239343, 'unidades consumidoras')).toBe('6.239.343');
    expect(formatarValor(108.83, 'kWh/mês')).toBe('108,83');
    expect(formatarValor(54.26, 'pontos (0–100)')).toBe('54,3');
    expect(formatarValor(0.35, 'índice (0–1)')).toBe('0,350');
    expect(formatarValor(1.23456, 'outra')).toBe('1,23');
  });

  it('prefixa R$ nos valores monetários e mantém o traço sem valor', () => {
    expect(formatarValor(2035.87, 'R$')).toBe('R$ 2.035,87');
    expect(formatarValor(1212, 'R$')).toBe('R$ 1.212,00');
    expect(formatarValor(null, 'R$')).toBe(VAZIO);
  });
});

describe('unidadeNoValor', () => {
  it('indica as unidades que já vêm no valor formatado', () => {
    expect(unidadeNoValor('%')).toBe(true);
    expect(unidadeNoValor('R$')).toBe(true);
    expect(unidadeNoValor('pessoas')).toBe(false);
  });
});

describe('formatarCompacto', () => {
  it('abrevia números grandes', () => {
    expect(formatarCompacto(52564)).toBe('52,6 mil');
    expect(formatarCompacto(2417678)).toBe('2,4 mi');
    expect(formatarCompacto(null)).toBe(VAZIO);
  });
});

describe('formatarData', () => {
  it('converte ISO em DD/MM/AAAA sem mudar o dia', () => {
    expect(formatarData('2026-11-20')).toBe('20/11/2026');
    expect(formatarData('2026-01-01T00:00:00Z')).toBe('01/01/2026');
  });

  it('mostra traço para vazio ou inválido', () => {
    expect(formatarData(null)).toBe(VAZIO);
    expect(formatarData('2026')).toBe(VAZIO);
  });
});

describe('siglaInstituicao', () => {
  it('extrai a sigla entre parênteses', () => {
    expect(siglaInstituicao('Instituto Brasileiro de Geografia e Estatística (IBGE)')).toBe('IBGE');
    expect(siglaInstituicao('Sem sigla')).toBe('Sem sigla');
    expect(siglaInstituicao(null)).toBe(VAZIO);
  });
});

describe('rótulos', () => {
  it('traduz escala e classificação', () => {
    expect(rotuloEscala('bairro')).toBe('Bairro');
    expect(rotuloEscala('municipio')).toBe('Município');
    expect(rotuloClassificacao('proxy')).toBe('Proxy/estimativa');
    expect(rotuloClassificacao('derivado')).toBe('Derivado');
  });
});
