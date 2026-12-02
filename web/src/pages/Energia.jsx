import { useMemo, useState } from 'react';
import CardIndicador from '../components/CardIndicador';
import EstadoCarregando from '../components/EstadoCarregando';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import GraficoBarras from '../components/GraficoBarras';
import GraficoLinha from '../components/GraficoLinha';
import SeletorBairro, { AMBOS } from '../components/SeletorBairro';
import SeloFonte from '../components/SeloFonte';
import { useConsulta } from '../hooks/useConsulta';
import { corDoTerritorio } from '../lib/cores';
import { CODIGO_BAHIA, CODIGO_SALVADOR } from '../lib/territorios';
import { buscarIndicadores, buscarObservacoes, buscarTerritorios } from '../services/observacoes';
import { encontrarObservacao } from '../utils/calculos';
import {
  formatarCompacto,
  formatarDiferencaPercentual,
  formatarNumero,
  formatarPercentual,
  formatarValor,
  unidadeNoValor,
} from '../utils/formatar';
import {
  chaveTerritorio,
  montarDadosAgrupados,
  montarSerieTemporal,
  resumirSerieTemporal,
} from '../utils/series';

const CODIGO_BRASIL = '1';
const ROTULO_SALVADOR = 'Salvador (município)';
const COR_BAHIA = '#b45309';
const COR_BRASIL = '#57534e';

const CODIGOS_ESTADUAIS = [
  'ene_consumo_residencial_ba',
  'ene_consumidores_residenciais_ba',
  'ene_consumo_medio_residencial_ba',
  'ene_baixa_renda_residencial_ba_pct',
];

const CODIGOS_PROXIES = [
  'sen_renda_mediana_por_morador_rs',
  'sen_pressao_termodemografica_pts',
  'sen_restricao_acesso_servicos_pts',
];

const CATEGORIAS_GRAFICO_PROXIES = [
  {
    codigo: 'sen_pressao_termodemografica_pts',
    rotulo: 'Pressão termodemográfica',
  },
  {
    codigo: 'sen_restricao_acesso_servicos_pts',
    rotulo: 'Restrição de acesso a serviços',
  },
];

async function carregarEnergia() {
  const [bairros, indicadoresEnergia, indicadoresSocio, obsEnergia, obsLocais] = await Promise.all([
    buscarTerritorios({ tipo: 'bairro' }),
    buscarIndicadores({ dimensao: 'energetica' }),
    buscarIndicadores({ dimensao: 'socioenergetica' }),
    buscarObservacoes({
      dimensao: 'energetica',
      tiposTerritorio: ['estado', 'pais'],
    }),
    buscarObservacoes({
      indicadores: [...CODIGOS_PROXIES, 'urb_iluminacao_publica_pct'],
      tiposTerritorio: ['bairro', 'municipio'],
    }),
  ]);
  return {
    bairros,
    indicadoresEnergia,
    indicadoresSocio,
    obsEnergia,
    obsLocais,
  };
}

function intervaloAnos(resumo) {
  if (!resumo) return undefined;
  return resumo.inicial.ano === resumo.recente.ano
    ? String(resumo.recente.ano)
    : `${resumo.inicial.ano}–${resumo.recente.ano}`;
}

function CardEstadual({ resumo, referenciaNacional }) {
  if (!resumo) return null;
  const { inicial, recente, variacaoPercentual } = resumo;
  const { valor, unidade, indicador } = recente;

  return (
    <article className="flex min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-xl border border-amber-200/80 bg-white p-4 shadow-sm">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-900">
            Bahia ({recente.ano})
          </span>
          {variacaoPercentual !== null && inicial.ano !== recente.ano && (
            <span className="text-xs font-medium text-stone-600 tabular-nums">
              {formatarDiferencaPercentual(variacaoPercentual)} desde {inicial.ano}
            </span>
          )}
        </div>
        <h3 className="break-words text-sm font-medium text-stone-700">{indicador}</h3>
        <p className="flex flex-wrap items-baseline gap-x-1.5 text-2xl font-semibold text-stone-900 tabular-nums">
          <span>{formatarValor(valor, unidade)}</span>
          {!unidadeNoValor(unidade) && (
            <span className="break-words text-xs font-normal text-stone-500">{unidade}</span>
          )}
        </p>
        {referenciaNacional && (
          <p className="text-xs text-stone-500">
            Brasil ({referenciaNacional.ano}):{' '}
            <span className="font-medium text-stone-700 tabular-nums">
              {formatarValor(referenciaNacional.valor, referenciaNacional.unidade)}
              {!unidadeNoValor(referenciaNacional.unidade) && ` ${referenciaNacional.unidade}`}
            </span>
          </p>
        )}
      </div>
      <div className="pt-1">
        <SeloFonte observacao={recente} />
      </div>
    </article>
  );
}

function SecaoProxiesBairro({ bairro, obsLocais, duasColunas }) {
  const grid = `grid gap-3 sm:grid-cols-2 ${duasColunas ? '2xl:grid-cols-2' : 'lg:grid-cols-4'}`;
  const obsIluminacao = encontrarObservacao(
    obsLocais,
    'urb_iluminacao_publica_pct',
    bairro.codigo_ibge,
  );
  const refIluminacao = encontrarObservacao(
    obsLocais,
    'urb_iluminacao_publica_pct',
    CODIGO_SALVADOR,
  );

  return (
    <div aria-labelledby={`energia-bairro-${bairro.codigo_ibge}`} className="space-y-3">
      <h3
        id={`energia-bairro-${bairro.codigo_ibge}`}
        className="flex items-center gap-2 text-base font-semibold text-stone-900"
      >
        <span
          aria-hidden="true"
          className="inline-block size-3 rounded-sm"
          style={{ background: corDoTerritorio(bairro.codigo_ibge) }}
        />
        {bairro.nome}
      </h3>
      <div className={grid}>
        {CODIGOS_PROXIES.map((codigo) => (
          <CardIndicador
            key={codigo}
            observacao={encontrarObservacao(obsLocais, codigo, bairro.codigo_ibge)}
            referencia={encontrarObservacao(obsLocais, codigo, CODIGO_SALVADOR)}
            rotuloReferencia={ROTULO_SALVADOR}
          />
        ))}
        {obsIluminacao && (
          <CardIndicador
            titulo="Contexto urbano: face com iluminação pública (não mede rede domiciliar)"
            observacao={obsIluminacao}
            referencia={refIluminacao}
            rotuloReferencia={ROTULO_SALVADOR}
          />
        )}
      </div>
    </div>
  );
}

export default function Energia() {
  const { dados, carregando, erro, recarregar } = useConsulta(carregarEnergia);
  const [selecaoBairro, setSelecaoBairro] = useState(AMBOS);

  const analiseEstadual = useMemo(() => {
    if (!dados?.obsEnergia?.length) return null;
    const { obsEnergia } = dados;

    const resumos = Object.fromEntries(
      CODIGOS_ESTADUAIS.map((codigo) => [
        codigo,
        resumirSerieTemporal(obsEnergia, codigo, CODIGO_BAHIA),
      ]),
    );
    const refBrasilRecente = encontrarObservacao(
      obsEnergia,
      'ene_consumo_medio_residencial_br',
      CODIGO_BRASIL,
    );

    const serieConsumo = montarSerieTemporal(obsEnergia, [
      { chave: 'ba', indicadorCodigo: 'ene_consumo_residencial_ba', codigoIbge: CODIGO_BAHIA },
    ]);
    const serieConsumidores = montarSerieTemporal(obsEnergia, [
      {
        chave: 'ba',
        indicadorCodigo: 'ene_consumidores_residenciais_ba',
        codigoIbge: CODIGO_BAHIA,
      },
    ]);
    const serieConsumoMedio = montarSerieTemporal(obsEnergia, [
      {
        chave: 'ba',
        indicadorCodigo: 'ene_consumo_medio_residencial_ba',
        codigoIbge: CODIGO_BAHIA,
      },
      {
        chave: 'br',
        indicadorCodigo: 'ene_consumo_medio_residencial_br',
        codigoIbge: CODIGO_BRASIL,
      },
    ]);
    const serieBaixaRenda = montarSerieTemporal(obsEnergia, [
      {
        chave: 'ba',
        indicadorCodigo: 'ene_baixa_renda_residencial_ba_pct',
        codigoIbge: CODIGO_BAHIA,
      },
    ]);

    return {
      resumos,
      refBrasilRecente,
      serieConsumo,
      serieConsumidores,
      serieConsumoMedio,
      serieBaixaRenda,
    };
  }, [dados]);

  if (carregando) {
    return <EstadoCarregando mensagem="Carregando dados estaduais da EPE e proxies locais…" />;
  }
  if (erro) {
    return <EstadoErro mensagem={erro.message} onTentarNovamente={recarregar} />;
  }
  if (!dados?.obsEnergia?.length && !dados?.obsLocais?.length) {
    return (
      <EstadoVazio mensagem="Ainda não há dados energéticos ou socioenergéticos no banco.">
        <p className="mt-1 text-sm">
          Execute <code>python etl/d_energia_epe.py</code> e{' '}
          <code>python etl/d_socioenergetico.py</code> para popular o Supabase.
        </p>
      </EstadoVazio>
    );
  }

  const { bairros, indicadoresSocio, obsLocais } = dados;
  const bairrosSelecionados =
    selecaoBairro === AMBOS ? bairros : bairros.filter((b) => b.codigo_ibge === selecaoBairro);
  const salvador = {
    codigo_ibge: CODIGO_SALVADOR,
    nome: ROTULO_SALVADOR,
    rotulo: ROTULO_SALVADOR,
  };
  const temSalvador = obsLocais.some((o) => o.codigo_ibge === CODIGO_SALVADOR);
  const territoriosComparados = temSalvador
    ? [...bairrosSelecionados, salvador]
    : bairrosSelecionados;
  const dadosGraficoProxies = montarDadosAgrupados(
    obsLocais,
    CATEGORIAS_GRAFICO_PROXIES,
    territoriosComparados,
  );
  const obsRefProxy = obsLocais.find((o) =>
    CATEGORIAS_GRAFICO_PROXIES.some((c) => c.codigo === o.indicador_codigo),
  );
  const proxiesCadastrados = indicadoresSocio.filter((ind) => CODIGOS_PROXIES.includes(ind.codigo));

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">Análise Energética</h1>
        <p className="max-w-3xl text-sm text-stone-600 sm:text-base">
          Contextualização do mercado residencial de energia elétrica na <strong>Bahia</strong>{' '}
          (EPE) rigorosamente separada dos <strong>indicadores proxy locais</strong> de risco
          socioenergético em Beiru/Tancredo Neves e Pernambués (Censo 2022, IBGE).
        </p>
      </header>

      {/* =====================================================================
          SEÇÃO 1: CONTEXTO ESTADUAL (BAHIA — EPE)
         ===================================================================== */}
      <section
        aria-labelledby="secao-estadual-bahia"
        className="space-y-6 rounded-2xl border-2 border-amber-300 bg-amber-50/40 p-4 sm:p-6"
      >
        <div className="flex flex-col gap-3 border-b border-amber-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-400 bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wide text-amber-950 uppercase">
              Dado estadual — não se refere aos bairros
            </p>
            <h2 id="secao-estadual-bahia" className="pt-1 text-xl font-bold text-stone-900">
              Contexto estadual: Bahia (EPE)
            </h2>
            <p className="max-w-3xl text-sm text-stone-700">
              Evolução do consumo na rede, do número de unidades consumidoras e da cobertura da
              Tarifa Social na classe residencial em todo o estado da Bahia.
            </p>
          </div>
        </div>

        {/* Explicação metodológica obrigatória sobre separação de escalas */}
        <div
          role="note"
          className="rounded-xl border border-amber-300 bg-white p-4 text-sm leading-relaxed text-stone-700 shadow-xs"
        >
          <p className="font-semibold text-amber-950">
            Por que os dados estaduais da EPE não podem ser aplicados aos bairros?
          </p>
          <p className="mt-1">
            Os dados abertos do Anuário Estatístico de Energia Elétrica (sistema SIMPLES/EPE) são
            publicados apenas por <strong>Unidade da Federação</strong>. O total da Bahia agrega 417
            municípios — capital, região metropolitana, interior semiárido e áreas rurais — com
            climas, tarifas, posse de eletrodomésticos e perfis de renda muito distintos. Atribuir
            ou ratear o consumo médio estadual para Beiru/Tancredo Neves ou Pernambués configuraria{' '}
            <strong>falácia ecológica</strong>. Além disso, a série mede apenas a energia faturada
            na rede por unidade consumidora ativa, sem captar autoconsumo solar (MMGD), perdas não
            técnicas, ligações compartilhadas ou interrupções locais.
          </p>
        </div>

        {analiseEstadual ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <CardEstadual resumo={analiseEstadual.resumos.ene_consumo_residencial_ba} />
              <CardEstadual resumo={analiseEstadual.resumos.ene_consumidores_residenciais_ba} />
              <CardEstadual
                resumo={analiseEstadual.resumos.ene_consumo_medio_residencial_ba}
                referenciaNacional={analiseEstadual.refBrasilRecente}
              />
              <CardEstadual resumo={analiseEstadual.resumos.ene_baixa_renda_residencial_ba_pct} />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              {analiseEstadual.serieConsumo.length > 0 && (
                <GraficoLinha
                  titulo="Consumo residencial anual na Bahia (MWh)"
                  descricao="Energia elétrica consumida na rede pela classe residencial nos 12 meses de cada ano."
                  dados={analiseEstadual.serieConsumo}
                  series={[{ chave: 'ba', nome: 'Bahia (MWh)', cor: COR_BAHIA }]}
                  formatarValor={(v) => `${formatarNumero(v, 0)} MWh`}
                  formatarEixo={formatarCompacto}
                  rodape={
                    <SeloFonte
                      observacao={analiseEstadual.resumos.ene_consumo_residencial_ba?.recente}
                      ano={intervaloAnos(analiseEstadual.resumos.ene_consumo_residencial_ba)}
                    />
                  }
                />
              )}

              {analiseEstadual.serieConsumidores.length > 0 && (
                <GraficoLinha
                  titulo="Unidades consumidoras residenciais na Bahia"
                  descricao="Total de medidores residenciais faturados na posição de dezembro de cada ano."
                  dados={analiseEstadual.serieConsumidores}
                  series={[{ chave: 'ba', nome: 'Bahia (UCs em dez.)', cor: '#0f766e' }]}
                  formatarValor={(v) => `${formatarNumero(v, 0)} UCs`}
                  formatarEixo={formatarCompacto}
                  rodape={
                    <SeloFonte
                      observacao={analiseEstadual.resumos.ene_consumidores_residenciais_ba?.recente}
                      ano={intervaloAnos(analiseEstadual.resumos.ene_consumidores_residenciais_ba)}
                    />
                  }
                />
              )}

              {analiseEstadual.serieConsumoMedio.length > 0 && (
                <GraficoLinha
                  titulo="Consumo médio residencial mensal: Bahia vs. Brasil (kWh/mês)"
                  descricao="Consumo mensal médio por unidade consumidora residencial na rede, comparado à referência nacional."
                  dados={analiseEstadual.serieConsumoMedio}
                  series={[
                    { chave: 'ba', nome: 'Bahia', cor: COR_BAHIA },
                    {
                      chave: 'br',
                      nome: 'Brasil (referência nacional)',
                      cor: COR_BRASIL,
                      tracejada: true,
                    },
                  ]}
                  formatarValor={(v) => `${formatarNumero(v, 2)} kWh/mês`}
                  formatarEixo={(v) => `${formatarNumero(v, 0)}`}
                  rodape={
                    <SeloFonte
                      observacao={analiseEstadual.resumos.ene_consumo_medio_residencial_ba?.recente}
                      ano={intervaloAnos(analiseEstadual.resumos.ene_consumo_medio_residencial_ba)}
                      escala="Estado (Bahia) e País (Brasil como referência)"
                    />
                  }
                />
              )}

              {analiseEstadual.serieBaixaRenda.length > 0 && (
                <GraficoLinha
                  titulo="Participação da subclasse Residencial Baixa Renda na Bahia (%)"
                  descricao="Proporção das unidades consumidoras residenciais cadastradas na Tarifa Social de Energia Elétrica em dezembro."
                  dados={analiseEstadual.serieBaixaRenda}
                  series={[{ chave: 'ba', nome: 'Baixa Renda na Bahia (%)', cor: '#be123c' }]}
                  formatarValor={(v) => formatarPercentual(v, 2)}
                  formatarEixo={(v) => `${formatarNumero(v, 0)}%`}
                  rodape={
                    <SeloFonte
                      observacao={
                        analiseEstadual.resumos.ene_baixa_renda_residencial_ba_pct?.recente
                      }
                      ano={intervaloAnos(
                        analiseEstadual.resumos.ene_baixa_renda_residencial_ba_pct,
                      )}
                    />
                  }
                />
              )}
            </div>
          </>
        ) : (
          <p className="text-sm text-stone-600">
            Série estadual da EPE ainda não carregada no banco (rode{' '}
            <code>python etl/d_energia_epe.py</code>).
          </p>
        )}
      </section>

      {/* =====================================================================
          SEÇÃO 2: INDICADORES LOCAIS E PROXIES SOCIOENERGÉTICOS (BAIRROS)
         ===================================================================== */}
      <section
        aria-labelledby="secao-local-bairros"
        className="space-y-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="space-y-1 border-b border-stone-200 pb-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-300 bg-teal-50 px-3 py-1 text-xs font-semibold tracking-wide text-teal-900 uppercase">
            Escala local (bairro) — Censo Demográfico 2022 (IBGE)
          </p>
          <h2 id="secao-local-bairros" className="pt-1 text-xl font-bold text-stone-900">
            Indicadores locais e proxies socioenergéticos
          </h2>
          <p className="max-w-3xl text-sm text-stone-600">
            Fatores territoriais de Beiru/Tancredo Neves e Pernambués que permitem discutir riscos
            de vulnerabilidade energética sem extrapolar dados estaduais.
          </p>
        </div>

        {/* Avisos metodológicos sobre IBGE local e natureza de proxy */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div
            role="note"
            className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm leading-relaxed text-stone-700"
          >
            <p className="font-semibold text-stone-900">
              Indisponibilidade de energia domiciliar no Censo 2022 por bairro
            </p>
            <p className="mt-1">
              Ao contrário do Censo 2010, o Censo Demográfico 2022 não investigou nem publicou nos
              agregados por bairro variáveis sobre existência de energia elétrica no domicílio,
              companhia distribuidora ou medidor (conferido no dicionário oficial do IBGE e no
              SIDRA). O único item relacionado na escala local é a{' '}
              <strong>iluminação pública na face de quadra</strong> (etapa C), que mede
              infraestrutura viária e <strong>não</strong> informa continuidade, qualidade ou
              regularidade do fornecimento residencial.
            </p>
          </div>

          <div
            role="note"
            className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-sm leading-relaxed text-rose-950"
          >
            <p className="font-semibold">
              Aviso metodológico: proxies são aproximações, não medição direta
            </p>
            <p className="mt-1">
              Os indicadores socioenergéticos abaixo têm classificação{' '}
              <strong>Proxy/estimativa</strong>: combinam variáveis censitárias de renda,
              demografia, habitação e entorno urbano na escala do próprio bairro.{' '}
              <strong>Baixa renda não comprova pobreza energética de uma família</strong>; menor
              arborização e vias sem acesso veicular sinalizam exposição potencial ao calor e a
              dificuldades operacionais de rede, hipóteses que exigiriam dados domiciliares e da
              distribuidora para verificação direta.
            </p>
          </div>
        </div>

        {bairros.length > 0 && obsLocais.length > 0 ? (
          <>
            <SeletorBairro bairros={bairros} valor={selecaoBairro} onChange={setSelecaoBairro} />

            <div className="space-y-6">
              {bairrosSelecionados.map((bairro) => (
                <SecaoProxiesBairro
                  key={bairro.codigo_ibge}
                  bairro={bairro}
                  obsLocais={obsLocais}
                  duasColunas={bairrosSelecionados.length > 1}
                />
              ))}
            </div>

            {obsRefProxy && dadosGraficoProxies.length > 0 && (
              <GraficoBarras
                titulo="Proxies sintéticos de risco socioenergético (0 a 100 pontos)"
                descricao="Valores mais altos indicam maior exposição agregada a desconforto térmico potencial ou a restrições físico-operacionais de serviços em rede."
                dados={dadosGraficoProxies}
                series={territoriosComparados.map((t) => ({
                  chave: chaveTerritorio(t.codigo_ibge),
                  nome: t.nome,
                  cor: corDoTerritorio(t.codigo_ibge),
                }))}
                rotacionarRotulos={false}
                formatarValor={(v) => `${formatarNumero(v, 1)} pts`}
                formatarEixo={(v) => `${formatarNumero(v, 0)}`}
                rodape={
                  <SeloFonte
                    observacao={obsRefProxy}
                    escala={temSalvador ? 'Bairro; Salvador como referência municipal' : 'Bairro'}
                  />
                }
              />
            )}

            {proxiesCadastrados.length > 0 && (
              <details className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-700">
                <summary className="cursor-pointer font-medium text-stone-800 hover:text-stone-950">
                  Ver fórmulas, justificativas e limitações dos {proxiesCadastrados.length} proxies
                  socioenergéticos
                </summary>
                <div className="mt-3 space-y-3">
                  {proxiesCadastrados.map((ind) => (
                    <div
                      key={ind.codigo}
                      className="rounded-lg border border-stone-200 bg-white p-3 space-y-1"
                    >
                      <p className="font-semibold text-stone-900">
                        {ind.nome}{' '}
                        <span className="font-mono text-xs font-normal text-stone-500">
                          ({ind.codigo} · {ind.unidade})
                        </span>
                      </p>
                      {ind.metodologia && (
                        <p className="text-xs text-stone-700">
                          <span className="font-semibold">Fórmula:</span> {ind.metodologia}
                        </p>
                      )}
                      {ind.limitacoes && (
                        <p className="text-xs text-stone-600">
                          <span className="font-semibold">Justificativa e limitações:</span>{' '}
                          {ind.limitacoes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </details>
            )}
          </>
        ) : (
          <p className="text-sm text-stone-600">
            Proxies socioenergéticos ainda não carregados no banco (rode{' '}
            <code>python etl/d_socioenergetico.py</code>).
          </p>
        )}
      </section>
    </div>
  );
}
