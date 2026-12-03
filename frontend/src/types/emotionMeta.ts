export type Valencia = "positiva" | "negativa" | "ambigua" | "neutra";

// Agrupamento das 28 emoções (taxonomia GoEmotions) por valência.
const MAPA: Record<string, Valencia> = {
  admiration: "positiva",
  amusement: "positiva",
  approval: "positiva",
  caring: "positiva",
  desire: "positiva",
  excitement: "positiva",
  gratitude: "positiva",
  joy: "positiva",
  love: "positiva",
  optimism: "positiva",
  pride: "positiva",
  relief: "positiva",

  anger: "negativa",
  annoyance: "negativa",
  disappointment: "negativa",
  disapproval: "negativa",
  disgust: "negativa",
  embarrassment: "negativa",
  fear: "negativa",
  grief: "negativa",
  nervousness: "negativa",
  remorse: "negativa",
  sadness: "negativa",

  confusion: "ambigua",
  curiosity: "ambigua",
  realization: "ambigua",
  surprise: "ambigua",

  neutral: "neutra",
};

export function valenciaDe(emocaoEn: string): Valencia {
  return MAPA[emocaoEn.toLowerCase()] ?? "neutra";
}

export const ROTULO_VALENCIA: Record<Valencia, string> = {
  positiva: "Emoção positiva",
  negativa: "Emoção negativa",
  ambigua: "Emoção ambígua",
  neutra: "Neutra",
};
