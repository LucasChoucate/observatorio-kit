import { useId, useMemo, useState } from 'react';
import EstadoCarregando from '../components/EstadoCarregando';
import EstadoErro from '../components/EstadoErro';
import EstadoVazio from '../components/EstadoVazio';
import { useConsulta } from '../hooks/useConsulta';
import {
  buscarAnalises,
  buscarFontes,
  buscarIndicadores,
  buscarMetadadosObservacoes,
  buscarTerritorios,
} from '../services/observacoes';
import { formatarData, formatarNumero, rotuloClassificacao, rotuloEscala } from '../utils/formatar';

const REPOSITORIO = 'https://github.com/LucasChoucate/observatorio-kit';
const OPCOES_DIMENSAO = [
  ['todas', 'Todas as dimensões'],
  ['demografica', 'Demográfica'],
  ['economica', 'Econômica'],
  ['social', 'Social'],
  ['habitacional', 'Habitacional'],
  ['urbana', 'Urbana'],
  ['energetica', 'Energética'],
  ['socioenergetica', 'Socioenergética'],
];
const OPCOES_CLASSIFICACAO = [
  ['todas', 'Todas as classificações'],
  ['observado', 'Observado'],
  ['derivado', 'Derivado'],
  ['proxy', 'Proxy/estimativa'],
];

async function carregarMetodologia() {
  const [indicadores, fontes, territorios, observacoes, analises] = await Promise.all([
    buscarIndicadores(),
    buscarFontes(),
    buscarTerritorios(),
    buscarMetadadosObservacoes(),
    buscarAnalises(),
  ]);
  const registroIevs = analises.find(
    (analise) => analise.titulo === 'IEVS - cenários de sensibilidade',
  );
  return {
    indicadores,
    fontes,
    territorios,
    observacoes,
    analiseIevs: registroIevs ? JSON.parse(registroIevs.descricao) : null,
  };
}

function metadadosPorIndicador(observacoes) {
  const metadados = new Map();
  for (const observacao of observacoes) {
    const atual = metadados.get(observacao.indicador_codigo) ?? {
      anos: new Set(),
      escalas: new Set(),
      fontes: new Set(),
    };
    atual.anos.add(observacao.ano);
    atual.escalas.add(observacao.territorio_tipo);
    atual.fontes.add(observacao.fonte_sigla);
    metadados.set(observacao.indicador_codigo, atual);
  }
  return metadados;
}

function ordemCenario(cenario) {
  return [...cenario.resultados]
    .sort((a, b) => a.posicao - b.posicao)
    .map((resultado) => resultado.codigo_ibge)
    .join(',');
}

function juntarOrdenados(valores) {
  return [...valores].sort().join(', ') || '—';
}

export default function Metodologia() {
  const { dados, carregando, erro, recarregar } = useConsulta(carregarMetodologia);
  const [dimensao, setDimensao] = useState('todas');
  const [classificacao, setClassificacao] = useState('todas');
  const [busca, setBusca] = useState('');
  const dimensaoId = useId();
  const classificacaoId = useId();
  const buscaId = useId();

  const linhas = useMemo(() => {
    if (!dados) return [];
    const metadados = metadadosPorIndicador(dados.observacoes);
    const consulta = busca.trim().toLocaleLowerCase('pt-BR');

    return dados.indicadores
      .filter((indicador) => dimensao === 'todas' || indicador.dimensao === dimensao)
      .filter((indicador) => classificacao === 'todas' || indicador.classificacao === classificacao)
      .filter(
        (indicador) =>
          !consulta ||
          indicador.nome.toLocaleLowerCase('pt-BR').includes(consulta) ||
          indicador.codigo.toLocaleLowerCase('pt-BR').includes(consulta),
      )
      .map((indicador) => {
        const meta = metadados.get(indicador.codigo);
        return {
          ...indicador,
          anos: juntarOrdenados(meta?.anos ?? []),
          escalas: [...(meta?.escalas ?? [])].map(rotuloEscala).sort().join(', ') || '—',
          fontes: juntarOrdenados(meta?.fontes ?? []),
        };
      });
  }, [busca, classificacao, dados, dimensao]);

  if (carregando) {
    return <EstadoCarregando mensagem="Carregando catálogo, fontes e cobertura territorial…" />;
  }
  if (erro) return <EstadoErro mensagem={erro.message} onTentarNovamente={recarregar} />;
  if (!dados?.indicadores.length) {
    return (
      <EstadoVazio mensagem="O catálogo ainda não está disponível no Supabase.">
        <p className="mt-1 text-sm">Verifique a conexão e o cadastro dos indicadores.</p>
      </EstadoVazio>
    );
  }

  const escalasCadastradas = [...new Set(dados.territorios.map((territorio) => territorio.tipo))]
    .map(rotuloEscala)
    .sort();
  const fonteIevs = dados.analiseIevs
    ? dados.fontes.find((fonte) => fonte.sigla === dados.analiseIevs.fonte_sigla)
    : null;
  const cenariosIevs = dados.analiseIevs?.cenarios ?? [];
  const ordemBaseIevs = cenariosIevs[0] ? ordemCenario(cenariosIevs[0]) : '';
  const sensibilidadeAlterouOrdem = cenariosIevs
    .slice(1)
    .some((cenario) => ordemCenario(cenario) !== ordemBaseIevs);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">Metodologia e fontes</h1>
        <p className="max-w-3xl text-sm text-stone-600 sm:text-base">
          Catálogo dinâmico dos indicadores cadastrados no Supabase, com fonte, período, escala,
          classificação e limitações metodológicas.
        </p>
      </header>

      <section
        aria-label="Filtros do catálogo"
        className="grid gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-3"
      >
        <div className="space-y-1">
          <label htmlFor={buscaId} className="text-sm font-medium text-stone-700">
            Buscar indicador
          </label>
          <input
            id={buscaId}
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Nome ou código"
            className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={dimensaoId} className="text-sm font-medium text-stone-700">
            Dimensão
          </label>
          <select
            id={dimensaoId}
            value={dimensao}
            onChange={(evento) => setDimensao(evento.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            {OPCOES_DIMENSAO.map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor={classificacaoId} className="text-sm font-medium text-stone-700">
            Classificação
          </label>
          <select
            id={classificacaoId}
            value={classificacao}
            onChange={(evento) => setClassificacao(evento.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          >
            {OPCOES_CLASSIFICACAO.map(([valor, rotulo]) => (
              <option key={valor} value={valor}>
                {rotulo}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section aria-labelledby="dicionario-indicadores" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="dicionario-indicadores" className="text-lg font-semibold text-stone-900">
            Dicionário de indicadores
          </h2>
          <p className="text-sm text-stone-500">{linhas.length} indicadores</p>
        </div>
        {linhas.length === 0 ? (
          <p className="rounded-xl border border-dashed border-stone-300 bg-white p-5 text-sm text-stone-600">
            Nenhum indicador corresponde aos filtros.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="w-full min-w-[1180px] text-left text-sm text-stone-700">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase text-stone-600">
                <tr>
                  {[
                    'Código e nome',
                    'Dimensão',
                    'Classificação',
                    'Fórmula / metodologia',
                    'Unidade',
                    'Escala',
                    'Ano(s)',
                    'Fonte(s)',
                    'Limitações',
                  ].map((titulo) => (
                    <th key={titulo} scope="col" className="px-3 py-3 align-top">
                      {titulo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {linhas.map((indicador) => (
                  <tr key={indicador.codigo} className="align-top">
                    <td className="max-w-64 px-3 py-3">
                      <code className="break-all text-xs text-stone-500">{indicador.codigo}</code>
                      <p className="mt-1 font-medium text-stone-900">{indicador.nome}</p>
                    </td>
                    <td className="px-3 py-3">{indicador.dimensao}</td>
                    <td className="px-3 py-3">{rotuloClassificacao(indicador.classificacao)}</td>
                    <td className="max-w-80 whitespace-normal px-3 py-3">
                      {indicador.metodologia || indicador.descricao || '—'}
                    </td>
                    <td className="px-3 py-3">{indicador.unidade}</td>
                    <td className="max-w-48 whitespace-normal px-3 py-3">{indicador.escalas}</td>
                    <td className="px-3 py-3">{indicador.anos}</td>
                    <td className="px-3 py-3">{indicador.fontes}</td>
                    <td className="max-w-80 whitespace-normal px-3 py-3">
                      {indicador.limitacoes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="fontes-dados" className="space-y-3">
        <h2 id="fontes-dados" className="text-lg font-semibold text-stone-900">
          Fontes e data de acesso
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {dados.fontes.map((fonte) => (
            <article
              key={fonte.sigla}
              className="min-w-0 space-y-2 rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                {fonte.sigla}
              </p>
              <h3 className="font-semibold text-stone-900">{fonte.titulo}</h3>
              <p className="text-sm text-stone-600">{fonte.instituicao}</p>
              <a
                href={fonte.url}
                target="_blank"
                rel="noreferrer"
                className="block break-all text-sm text-teal-800 underline decoration-teal-300 underline-offset-2 hover:text-teal-950"
              >
                {fonte.url}
              </a>
              <p className="text-xs text-stone-500">
                Acesso registrado: {formatarData(fonte.data_acesso)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="classificacao-indicadores" className="space-y-3">
        <h2 id="classificacao-indicadores" className="text-lg font-semibold text-stone-900">
          Como interpretar a classificação
        </h2>
        <dl className="grid gap-3 md:grid-cols-3">
          {[
            ['Observado', 'Valor publicado diretamente pela fonte para o território e período.'],
            ['Derivado', 'Cálculo reproduzível a partir de variáveis oficiais documentadas.'],
            [
              'Proxy/estimativa',
              'Aproximação de fenômeno não medido diretamente; não é medida oficial.',
            ],
          ].map(([termo, explicacao]) => (
            <div key={termo} className="rounded-xl border border-stone-200 bg-white p-4">
              <dt className="font-semibold text-stone-900">{termo}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-stone-600">{explicacao}</dd>
            </div>
          ))}
        </dl>
      </section>

      {dados.analiseIevs && (
        <section
          aria-labelledby="ievis-sensibilidade"
          className="space-y-4 rounded-xl border border-amber-300 bg-amber-50/80 p-5"
        >
          <div>
            <h2 id="ievis-sensibilidade" className="font-semibold text-amber-950">
              Índice Exploratório de Vulnerabilidade Socioenergética (IEVS)
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-amber-900">
              Este IEVS é um proxy exploratório: não é índice oficial nem medida validada de pobreza
              energética. {dados.analiseIevs.limitacoes}
            </p>
            <p className="mt-2 text-xs text-amber-900">
              Fonte:{' '}
              {fonteIevs ? (
                <a
                  href={fonteIevs.url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {fonteIevs.sigla}
                </a>
              ) : (
                `${dados.analiseIevs.fonte_sigla} (fonte não cadastrada no Supabase)`
              )}{' '}
              · Ano: {dados.analiseIevs.ano} · Escala: {dados.analiseIevs.escala}
            </p>
            <p className="mt-2 text-sm font-medium text-amber-950">
              Sensibilidade: a ordem dos territórios{' '}
              {sensibilidadeAlterouOrdem ? 'muda' : 'não muda'} entre o cenário base e os cenários
              alternativos.
            </p>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {cenariosIevs.map((cenario) => (
              <article
                key={cenario.codigo}
                className="min-w-0 overflow-x-auto rounded-lg border border-amber-200 bg-white p-3"
              >
                <h3 className="font-semibold text-stone-900">{cenario.nome}</h3>
                <p className="mt-1 text-xs text-stone-600">
                  Pesos: renda {formatarNumero(cenario.pesos.renda * 100)}%, habitação{' '}
                  {formatarNumero(cenario.pesos.habitacional * 100)}%, condições urbanas{' '}
                  {formatarNumero(cenario.pesos.urbana * 100)}%.
                </p>
                <table className="mt-2 w-full min-w-72 text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                      <th scope="col" className="py-2 pr-3">
                        Território
                      </th>
                      <th scope="col" className="py-2 text-right">
                        IEVS
                      </th>
                      <th scope="col" className="py-2 pl-3 text-right">
                        Posição
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {cenario.resultados
                      .slice()
                      .sort((a, b) => a.posicao - b.posicao)
                      .map((resultado) => (
                        <tr key={resultado.codigo_ibge} className="border-b border-stone-100">
                          <th scope="row" className="py-2 pr-3 font-medium text-stone-800">
                            {resultado.territorio}
                          </th>
                          <td className="py-2 text-right tabular-nums">
                            {formatarNumero(resultado.valor, 2)}
                          </td>
                          <td className="py-2 pl-3 text-right tabular-nums">{resultado.posicao}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </article>
            ))}
          </div>
        </section>
      )}

      <section
        aria-labelledby="limitacoes-gerais"
        className="rounded-xl border border-amber-200 bg-amber-50/80 p-5"
      >
        <h2 id="limitacoes-gerais" className="font-semibold text-amber-950">
          Limitações gerais
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-amber-900">
          <li>
            Os recortes e anos variam entre fontes; IVS municipal de 2010 não é diretamente
            comparável ao Censo 2022 nem representa os bairros.
          </li>
          <li>
            O Censo 2022 não fornece consumo, gasto, cortes ou continuidade de energia por
            domicílio; renda e iluminação pública não comprovam pobreza energética familiar.
          </li>
          <li>
            Beiru/Tancredo Neves é tratado como um único bairro conforme o limite oficial do IBGE; a
            delimitação pode divergir de usos locais.
          </li>
          <li>
            O IVS tem escala municipal, e os dados da Bahia e do Brasil permanecem em seus
            territórios reais, sem atribuição aos bairros.
          </li>
        </ul>
      </section>

      <section
        aria-labelledby="arquitetura-observatorio"
        className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <h2 id="arquitetura-observatorio" className="font-semibold text-stone-900">
          Arquitetura e cobertura territorial
        </h2>
        <p className="text-sm leading-relaxed text-stone-700">
          Fontes oficiais → scripts ETL em Python → Supabase (PostgreSQL e API com leitura pública)
          → aplicação React → publicação na Vercel. As escalas cadastradas atualmente são:{' '}
          {escalasCadastradas.join(', ') || '—'}.
        </p>
        <a
          href={REPOSITORIO}
          target="_blank"
          rel="noreferrer"
          className="inline-block text-sm font-medium text-teal-800 underline underline-offset-2"
        >
          Repositório do projeto
        </a>
      </section>
    </div>
  );
}
