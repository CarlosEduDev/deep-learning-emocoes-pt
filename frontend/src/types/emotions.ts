export interface Emotion_prediction {
    emocao_en: string;
    emocao_pt: string;
    probabilidade: number;
}

export interface ModelResult {
    predicoes: Emotion_prediction[];
    tempo_ms: number;
}

export interface ArenaResponse {
    text_analisado: string;
    consenso: boolean;
    bertimbau: ModelResult;
    mlp: ModelResult;
    naive_bayes: ModelResult;
}