// Montagem dos dados dos gráficos a partir das observações do Supabase. Funções puras.
import {
  diferencaAbsoluta,
  diferencaPercentual,
  encontrarObservacao,
  paraNumero,
} from './calculos';

/** Chave da série de um território nos dados do gráfico (prefixo evita chave só numérica). */
export function chaveTerritorio(codigoIbge) {
  return `t_${codigoIbge}`;
}

/**
 * Dados para barras agrupadas: uma linha por categoria (indicador) e uma coluna por território.
 * @param {object[]} observacoes linhas de vw_observacoes
 * @param {{codigo: string, rotulo: string}[]} categorias indicadores, na ordem do eixo
 * @param {{codigo_ibge: string}[]} territorios
 * @returns {object[]} ex.: [{ rotulo: '0 a 14 anos', t_2927408018: 18.0, t_2927408: 16.8 }]
 */
export function montarDadosAgrupados(observacoes, categorias, territorios) {
  return categorias.map(({ codigo, rotulo }) => {
    const linha = { rotulo };
    for (const territorio of territorios) {
      const obs = encontrarObservacao(observacoes, codigo, territorio.codigo_ibge);
      linha[chaveTerritorio(territorio.codigo_ibge)] = obs ? paraNumero(obs.valor) : null;
    }
    return linha;
  });
}

/**
 * Dados para barras simples de um indicador: uma linha por território.
 * Territórios sem observação ficam de fora (nunca viram zero).
 * @returns {{codigo_ibge: string, rotulo: string, valor: number}[]}
 */
export function montarDadosPorTerritorio(observacoes, indicadorCodigo, territorios) {
  return territorios
    .map((territorio) => {
      const obs = encontrarObservacao(observacoes, indicadorCodigo, territorio.codigo_ibge);
      return {
        codigo_ibge: territorio.codigo_ibge,
        rotulo: territorio.rotulo ?? territorio.nome,
        valor: obs ? paraNumero(obs.valor) : null,
      };
    })
    .filter((linha) => linha.valor !== null);
}

/**
 * Monta série histórica anual para gráfico de linha: uma linha por ano (ordenada) e uma coluna por série.
 * Valores ausentes permanecem `null` (nunca viram zero).
 * @param {object[]} observacoes linhas de vw_observacoes
 * @param {{chave: string, indicadorCodigo: string, codigoIbge: string}[]} definicoesSeries
 * @returns {{ano: number, rotulo: string}[]}
 */
export function montarSerieTemporal(observacoes, definicoesSeries) {
  const porAno = new Map();
  for (const serie of definicoesSeries) {
    for (const obs of observacoes) {
      if (
        obs.indicador_codigo !== serie.indicadorCodigo ||
        String(obs.codigo_ibge) !== String(serie.codigoIbge)
      ) {
        continue;
      }
      const valor = paraNumero(obs.valor);
      if (valor === null) continue;
      const ano = Number(obs.ano);
      if (!Number.isFinite(ano)) continue;
      if (!porAno.has(ano)) {
        porAno.set(ano, { ano, rotulo: String(ano) });
      }
      porAno.get(ano)[serie.chave] = valor;
    }
  }
  const anosOrdenados = [...porAno.keys()].sort((a, b) => a - b);
  return anosOrdenados.map((ano) => {
    const registro = porAno.get(ano);
    for (const serie of definicoesSeries) {
      if (!(serie.chave in registro)) {
        registro[serie.chave] = null;
      }
    }
    return registro;
  });
}

/**
 * Resume o primeiro e o último ano disponíveis de um indicador em um território, com variação.
 * Devolve `null` quando não há observações válidas.
 */
export function resumirSerieTemporal(observacoes, indicadorCodigo, codigoIbge) {
  const validas = observacoes
    .filter(
      (obs) =>
        obs.indicador_codigo === indicadorCodigo &&
        String(obs.codigo_ibge) === String(codigoIbge) &&
        paraNumero(obs.valor) !== null,
    )
    .sort((a, b) => a.ano - b.ano);

  if (!validas.length) return null;
  const inicial = validas[0];
  const recente = validas[validas.length - 1];
  return {
    inicial,
    recente,
    anos: validas.length,
    variacaoAbsoluta: diferencaAbsoluta(recente.valor, inicial.valor),
    variacaoPercentual: diferencaPercentual(recente.valor, inicial.valor),
  };
}
