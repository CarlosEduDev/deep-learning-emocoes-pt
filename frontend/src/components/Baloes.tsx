/**
 * Ilustração do cabeçalho: quatro balões de fala, um por valência.
 * As cores vêm das variáveis CSS da valência (--tom e --traco), então
 * acompanham o tema claro e escuro.
 */
const BALOES = [
  {
    valencia: "neutra",
    atraso: 0,
    forma: <rect x="178" y="10" width="80" height="56" rx="14" />,
    cauda: "M236 66 L244 82 L220 66 Z",
    linhas: "M194 32 H240 M194 46 H222",
  },
  {
    valencia: "positiva",
    atraso: 90,
    forma: <rect x="40" y="26" width="130" height="84" rx="16" />,
    cauda: "M62 110 L52 130 L82 110 Z",
    linhas: "M60 52 H146 M60 68 H120",
  },
  {
    valencia: "negativa",
    atraso: 180,
    forma: <rect x="140" y="86" width="110" height="72" rx="14" />,
    cauda: "M158 158 L150 176 L178 158 Z",
    linhas: "M160 110 H228 M160 126 H208",
  },
  {
    valencia: "ambigua",
    atraso: 270,
    forma: <rect x="10" y="110" width="110" height="64" rx="14" />,
    cauda: "M98 174 L108 190 L80 174 Z",
    linhas: "M28 132 H98 M28 148 H74",
  },
] as const;

export default function Baloes() {
  return (
    <svg className="baloes" viewBox="0 0 260 196" aria-hidden="true" focusable="false">
      {BALOES.map((b) => (
        <g
          key={b.valencia}
          className="balao"
          data-valencia={b.valencia}
          style={{ animationDelay: `${b.atraso}ms` }}
        >
          <g className="balao__corpo">
            {b.forma}
            <path d={b.cauda} />
          </g>
          <path d={b.linhas} className="balao__linhas" />
        </g>
      ))}
    </svg>
  );
}
