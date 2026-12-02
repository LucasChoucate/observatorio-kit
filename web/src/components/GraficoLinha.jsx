import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatarCompacto, formatarNumero, VAZIO } from '../utils/formatar';

const COR_GRADE = '#e7e5e4';
const COR_TEXTO_EIXO = '#57534e';

function AmostraLinha({ cor, tracejada }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-0.5 w-4 rounded-full"
      style={{
        background: tracejada ? 'transparent' : cor,
        borderTop: tracejada ? `2px dashed ${cor}` : undefined,
      }}
    />
  );
}

function ConteudoTooltip({ active, payload, label, formatarValor }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-semibold text-stone-800">Ano: {label}</p>
      <ul className="space-y-0.5">
        {payload.map((item) => (
          <li key={item.dataKey} className="flex items-center gap-2 text-stone-600">
            <AmostraLinha cor={item.color} />
            <span>{item.name}:</span>
            <span className="font-medium text-stone-900 tabular-nums">
              {item.value == null ? VAZIO : formatarValor(item.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Gráfico de linha genérico para séries históricas anuais (Recharts), com legenda, tooltip e tabela.
 *
 * @param {string} props.titulo
 * @param {string} [props.descricao]
 * @param {{rotulo: string}[]} props.dados
 * @param {{chave: string, nome: string, cor?: string, tracejada?: boolean}[]} props.series
 * @param {(valor: number) => string} [props.formatarValor]
 * @param {(valor: number) => string} [props.formatarEixo]
 * @param {React.ReactNode} [props.rodape] normalmente um <SeloFonte />
 */
export default function GraficoLinha({
  titulo,
  descricao,
  dados,
  series,
  formatarValor = (v) => formatarNumero(v),
  formatarEixo = formatarCompacto,
  rodape,
  altura = 280,
}) {
  return (
    <figure className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <figcaption>
        <h3 className="font-semibold text-stone-900">{titulo}</h3>
        {descricao && <p className="mt-0.5 text-sm text-stone-600">{descricao}</p>}
      </figcaption>

      {series.length >= 2 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-700" aria-label="Legenda">
          {series.map((serie) => (
            <li key={serie.chave} className="flex items-center gap-1.5">
              <AmostraLinha cor={serie.cor ?? '#d97706'} tracejada={serie.tracejada} />
              {serie.nome}
            </li>
          ))}
        </ul>
      )}

      <div style={{ height: altura }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={dados} margin={{ top: 8, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke={COR_GRADE} />
            <XAxis
              dataKey="rotulo"
              tickLine={false}
              axisLine={{ stroke: COR_GRADE }}
              tick={{ fill: COR_TEXTO_EIXO, fontSize: 12 }}
              minTickGap={16}
            />
            <YAxis
              tickFormatter={formatarEixo}
              tickLine={false}
              axisLine={false}
              width={60}
              domain={['auto', 'auto']}
              tick={{ fill: COR_TEXTO_EIXO, fontSize: 12 }}
            />
            <Tooltip content={<ConteudoTooltip formatarValor={formatarValor} />} />
            {series.map((serie) => (
              <Line
                key={serie.chave}
                type="monotone"
                dataKey={serie.chave}
                name={serie.nome}
                stroke={serie.cor ?? '#d97706'}
                strokeWidth={2.5}
                strokeDasharray={serie.tracejada ? '5 4' : undefined}
                dot={{ r: 3, fill: serie.cor ?? '#d97706' }}
                activeDot={{ r: 5 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <details className="text-sm text-stone-700">
        <summary className="cursor-pointer text-stone-600 hover:text-stone-900">
          Ver dados em tabela
        </summary>
        <div className="mt-2 max-h-64 overflow-auto">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-white">
              <tr className="border-b border-stone-200 text-stone-500">
                <th scope="col" className="py-1 pr-4 font-medium">
                  Ano
                </th>
                {series.map((serie) => (
                  <th key={serie.chave} scope="col" className="py-1 pr-4 text-right font-medium">
                    {serie.nome}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dados.map((linha) => (
                <tr key={linha.rotulo} className="border-b border-stone-100">
                  <th scope="row" className="py-1 pr-4 font-normal tabular-nums">
                    {linha.rotulo}
                  </th>
                  {series.map((serie) => (
                    <td key={serie.chave} className="py-1 pr-4 text-right tabular-nums">
                      {linha[serie.chave] == null ? VAZIO : formatarValor(linha[serie.chave])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {rodape}
    </figure>
  );
}
