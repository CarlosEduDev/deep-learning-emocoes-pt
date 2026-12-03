import { useRef, useState } from "react";
import type { ArenaResponse, ModelResult } from "./types/emotions";
import { ROTULO_VALENCIA, valenciaDe } from "./types/emotionMeta";
import Baloes from "./components/Baloes";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const LIMITE_CARACTERES = 500;
const CONFIANCA_BAIXA = 40; // abaixo disso, avisamos que a probabilidade está dividida

const EXEMPLOS = [
  { rotulo: "palavra-chave explícita", frase: "Muito obrigado pela ajuda, você salvou o meu projeto!" },
  { rotulo: "negação", frase: "Não achei o filme tão ruim quanto falaram, até que gostei." },
  { rotulo: "frustração", frase: "Não acredito que o código deu erro bem na hora de apresentar." },
  { rotulo: "entusiasmo", frase: "Que notícia maravilhosa, estou muito feliz pela sua conquista!" },
];

const MODELOS = [
  { chave: "bertimbau", nome: "BERTimbau", tipo: "Transformer ajustado", f1: "0,2845" },
  { chave: "mlp", nome: "MLP", tipo: "TF-IDF, 128 neurônios", f1: "0,2258" },
  { chave: "naive_bayes", nome: "Naive Bayes", tipo: "TF-IDF, saco de palavras", f1: "0,1073" },
] as const;

const pct = (v: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Ranking({ dados }: { dados: ModelResult }) {
  return (
    <ol className="ranking">
      {dados.predicoes.map((p, i) => (
        <li key={p.emocao_en} className={i === 0 ? "ranking__item ranking__item--topo" : "ranking__item"}>
          <div className="ranking__linha">
            <span className="ranking__nome">
              {p.emocao_pt}
              <small>{p.emocao_en}</small>
            </span>
            <span className="ranking__valor">{pct(p.probabilidade)}%</span>
          </div>
          <div className="barra" data-valencia={valenciaDe(p.emocao_en)}>
            <div
              className="barra__preenchimento"
              style={{ "--p": `${Math.min(p.probabilidade, 100)}%` } as React.CSSProperties}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

function TabelaModelos({ resultado }: { resultado: ArenaResponse }) {
  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <thead>
          <tr>
            <th scope="col">Modelo</th>
            <th scope="col">Macro-F1</th>
            <th scope="col">Emoção principal</th>
            <th scope="col">Em seguida</th>
            <th scope="col">Tempo</th>
          </tr>
        </thead>
        <tbody>
          {MODELOS.map((m) => {
            const r = resultado[m.chave];
            const [primeira, ...resto] = r.predicoes;
            return (
              <tr key={m.chave}>
                <th scope="row">
                  {m.nome}
                  <span className="tabela__tipo">{m.tipo}</span>
                </th>
                <td>{m.f1}</td>
                <td>
                  {primeira?.emocao_pt}
                  {primeira && <span className="tabela__num">{pct(primeira.probabilidade)}%</span>}
                </td>
                <td>{resto.slice(0, 2).map((p) => p.emocao_pt).join(", ")}</td>
                <td>{r.tempo_ms} ms</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [texto, setTexto] = useState("");
  const [analisado, setAnalisado] = useState("");
  const [resultado, setResultado] = useState<ArenaResponse | null>(null);
  const [rodada, setRodada] = useState(0);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function analisar(textoEnvio: string = texto) {
    const limpo = textoEnvio.trim();
    if (!limpo) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setCarregando(true);
    setErro(null);

    try {
      const resp = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: limpo, top_k: 5 }),
        signal: controller.signal,
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data: ArenaResponse = await resp.json();
      setResultado(data);
      setAnalisado(limpo);
      setRodada((r) => r + 1);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setErro(`Não foi possível obter a análise. Confira se a API está rodando em ${API_URL}.`);
    } finally {
      if (abortRef.current === controller) setCarregando(false);
    }
  }

  const topo = resultado?.bertimbau.predicoes[0];
  const valencia = topo ? valenciaDe(topo.emocao_en) : "neutra";

  return (
    <div className="pagina">
      <header className="coluna cabecalho">
        <div>
          <h1>Que emoção está nesta frase?</h1>
          <p>
            Cole um comentário de rede social em português. O BERTimbau, ajustado para reconhecer 28
            emoções, mostra quais são as mais prováveis.
          </p>
        </div>
        <Baloes />
      </header>

      <main>
        <div className="coluna entrada">
          <div className="escrita">
            <textarea
              aria-label="Texto para analisar"
              rows={4}
              maxLength={LIMITE_CARACTERES}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) analisar();
              }}
              placeholder="Escreva ou cole um comentário…"
            />
            <div className="escrita__rodape">
              <span>
                {texto.length}/{LIMITE_CARACTERES}
              </span>
              <span className="escrita__dica">Ctrl + Enter também analisa</span>
              <button
                type="button"
                className="botao"
                onClick={() => analisar()}
                disabled={carregando || !texto.trim()}
              >
                {carregando ? "Analisando…" : "Analisar emoção"}
              </button>
            </div>
            {erro && (
              <p className="erro" role="alert">
                {erro}
              </p>
            )}
          </div>

          <div className="exemplos">
            <h2>Ou comece por uma destas frases</h2>
            <ul>
              {EXEMPLOS.map((ex) => (
                <li key={ex.rotulo}>
                  <button
                    type="button"
                    className="exemplo"
                    onClick={() => {
                      setTexto(ex.frase);
                      analisar(ex.frase);
                    }}
                  >
                    <span className="exemplo__frase">{ex.frase}</span>
                    <span className="exemplo__rotulo">{ex.rotulo}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {resultado && topo && (
          <section className="faixa" data-valencia={valencia} aria-live="polite" aria-busy={carregando}>
            <div
              key={rodada}
              className={carregando ? "coluna coluna--larga resultado resultado--carregando" : "coluna coluna--larga resultado"}
            >
              <div className="resultado__grade">
                <div>
                  <p className="eco">“{analisado}”</p>
                  <h2 className="emocao">{topo.emocao_pt}</h2>
                  <p className="resultado__detalhe">
                    {pct(topo.probabilidade)}% de probabilidade, {ROTULO_VALENCIA[valencia].toLowerCase()}.
                  </p>
                  {topo.probabilidade < CONFIANCA_BAIXA && (
                    <p className="resultado__aviso">
                      A probabilidade está dividida entre várias emoções. Vale olhar o ranking inteiro
                      antes de tirar conclusões.
                    </p>
                  )}
                </div>

                <Ranking dados={resultado.bertimbau} />
              </div>

              <details className="comparar">
                <summary>Ver como os modelos clássicos classificaram</summary>
                <p className="comparar__status">
                  {resultado.consenso
                    ? "Os 3 modelos concordam na emoção principal."
                    : "Os modelos não concordam na emoção principal."}
                </p>
                <TabelaModelos resultado={resultado} />
              </details>
            </div>
          </section>
        )}
      </main>

      <footer className="coluna rodape">VI Seminários em Inteligência Artificial, UNIR</footer>
    </div>
  );
}
