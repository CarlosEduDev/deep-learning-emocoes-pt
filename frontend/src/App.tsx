import { useState } from "react";
import type { ArenaResponse, ModelResult } from "./types/emotions";

const CASOS_TESTE = [
  {
    categoria: "Palavra-chave explícita",
    frase: "Muito obrigado pela ajuda, você salvou o meu projeto!",
  },
  {
    categoria: "Negação (Teste de Contexto)",
    frase: "Não achei o filme tão ruim quanto falaram, até que gostei.",
  },
  {
    categoria: "Frustração / Erro",
    frase: "Não acredito que o código deu erro bem na hora de apresentar.",
  },
  {
    categoria: "Alegria / Entusiasmo",
    frase: "Que notícia maravilhosa, estou muito feliz pela sua conquista!",
  },
];

export default function App() {
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<ArenaResponse | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function analisarTexto(textoEnvio = texto) {
    if (!textoEnvio.trim()) return;
    setCarregando(true);
    setErro(null);

    try {
      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: textoEnvio, top_k: 5 }),
      });

      if (!response.ok) throw new Error("Falha na resposta da API.");
      const data: ArenaResponse = await response.json();
      setResultado(data);
    } catch {
      setErro("Erro ao conectar com o backend. Verifique se o FastAPI está rodando na porta 8000.");
    } finally {
      setCarregando(false);
    }
  }

  function renderCardModelo(
    titulo: string,
    arquitetura: string,
    metricaRef: string,
    dados: ModelResult,
    destaque = false
  ) {
    return (
      <div
        style={{
          flex: 1,
          minWidth: 280,
          borderRadius: 14,
          padding: 20,
          backgroundColor: destaque ? "#f5f3ff" : "#ffffff",
          border: destaque ? "2px solid #4f46e5" : "1px solid #e2e8f0",
          boxShadow: destaque
            ? "0 8px 20px rgba(79, 70, 229, 0.12)"
            : "0 2px 8px rgba(0, 0, 0, 0.04)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 18, color: destaque ? "#312e81" : "#0f172a" }}>
              {titulo}
            </h3>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: 999,
                backgroundColor: destaque ? "#4f46e5" : "#e2e8f0",
                color: destaque ? "#ffffff" : "#334155",
              }}
            >
              {metricaRef}
            </span>
          </div>
          <p style={{ margin: "4px 0 16px 0", fontSize: 13, color: "#64748b" }}>{arquitetura}</p>

          {dados.predicoes.map((item, idx) => (
            <div key={item.emocao_en} style={{ marginBottom: 12 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 14,
                  fontWeight: idx === 0 ? 700 : 400,
                  color: idx === 0 ? "#0f172a" : "#475569",
                }}
              >
                <span>
                  {idx === 0 ? "★ " : ""}
                  {item.emocao_pt}{" "}
                  <small style={{ color: "#94a3b8" }}>({item.emocao_en})</small>
                </span>
                <span>{item.probabilidade.toFixed(1)}%</span>
              </div>
              <div
                style={{
                  height: 8,
                  backgroundColor: "#e2e8f0",
                  borderRadius: 4,
                  overflow: "hidden",
                  marginTop: 4,
                }}
              >
                <div
                  style={{
                    width: `${Math.min(item.probabilidade, 100)}%`,
                    height: "100%",
                    backgroundColor: destaque
                      ? idx === 0
                        ? "#4f46e5"
                        : "#818cf8"
                      : idx === 0
                      ? "#475569"
                      : "#94a3b8",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 14,
            paddingTop: 10,
            borderTop: "1px solid #e2e8f0",
            fontSize: 12,
            color: "#64748b",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Tempo de inferência:</span>
          <strong>{dados.tempo_ms} ms</strong>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
        padding: "36px 20px",
        fontFamily: "Inter, system-ui, sans-serif",
        color: "#0f172a",
      }}
    >
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <header style={{ marginBottom: 24 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#4f46e5", textTransform: "uppercase", letterSpacing: 1 }}>
            VI Seminários em Inteligência Artificial • UNIR
          </span>
          <h1 style={{ margin: "6px 0 8px 0", fontSize: 28 }}>
            Arena de Modelos: Classificação de 28 Emoções em Português
          </h1>
          <p style={{ margin: 0, color: "#475569", fontSize: 15 }}>
            Compare lado a lado o desempenho contextual do <strong>BERTimbau (Transformer)</strong> frente aos
            modelos clássicos baseados em frequência de palavras (<strong>MLP</strong> e <strong>Naive Bayes</strong>).
          </p>
        </header>

        <div
          style={{
            backgroundColor: "#ffffff",
            padding: 20,
            borderRadius: 14,
            border: "1px solid #e2e8f0",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
          }}
        >
          <textarea
            rows={3}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Digite um comentário ou frase em português para testar os 3 modelos..."
            style={{
              width: "100%",
              padding: 12,
              fontSize: 15,
              borderRadius: 8,
              border: "1px solid #cbd5e1",
              boxSizing: "border-box",
              resize: "vertical",
            }}
          />

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0 16px 0" }}>
            {CASOS_TESTE.map((caso) => (
              <button
                key={caso.categoria}
                type="button"
                onClick={() => {
                  setTexto(caso.frase);
                  analisarTexto(caso.frase);
                }}
                style={{
                  padding: "6px 12px",
                  fontSize: 12,
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#f1f5f9",
                  color: "#334155",
                  cursor: "pointer",
                }}
              >
                <strong>{caso.categoria}:</strong> "{caso.frase.slice(0, 32)}..."
              </button>
            ))}
          </div>

          <button
            onClick={() => analisarTexto()}
            disabled={carregando}
            style={{
              padding: "10px 22px",
              fontSize: 15,
              fontWeight: 600,
              backgroundColor: "#4f46e5",
              color: "#ffffff",
              border: "none",
              borderRadius: 8,
              cursor: carregando ? "not-allowed" : "pointer",
            }}
          >
            {carregando ? "Processando nos 3 modelos..." : "Comparar Modelos"}
          </button>

          {erro && <p style={{ color: "#dc2626", marginTop: 12, fontSize: 14 }}>{erro}</p>}
        </div>

        {resultado && (
          <div style={{ marginTop: 28 }}>
            <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 600,
                  backgroundColor: resultado.consenso ? "#dcfce7" : "#fef3c7",
                  color: resultado.consenso ? "#166534" : "#92400e",
                }}
              >
                {resultado.consenso
                  ? "✓ Consenso: Os 3 modelos concordam na emoção principal"
                  : "⚡ Divergência Contextual: O Transformer interpretou a frase diferente dos baselines"}
              </span>
            </div>

            <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
              {renderCardModelo(
                "BERTimbau (Transformer)",
                "Deep Learning • Autoatenção Contextual",
                "Macro-F1: 0,2845",
                resultado.bertimbau,
                true
              )}
              {renderCardModelo(
                "MLP (TF-IDF)",
                "Rede Neural Densa • 128 neurônios",
                "Macro-F1: 0,2258",
                resultado.mlp
              )}
              {renderCardModelo(
                "Naive Bayes (TF-IDF)",
                "Baseline Probabilístico • Saco de Palavras",
                "Macro-F1: 0,1073",
                resultado.naive_bayes
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}