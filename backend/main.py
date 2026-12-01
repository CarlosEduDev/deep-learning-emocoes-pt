from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
import torch.nn.functional as F
import joblib
import json
import time
import numpy as np
from contextlib import asynccontextmanager
from transformers import AutoTokenizer, AutoModelForSequenceClassification

PASTA_MODELO = "./modelo_salvo"
artefatos = {}

TRADUCAO_EMOCOES = {
    'admiration': 'Admiração', 'amusement': 'Diversão / Humor', 'anger': 'Raiva',
    'annoyance': 'Aborrecimento', 'approval': 'Aprovação', 'caring': 'Carinho / Cuidado',
    'confusion': 'Confusão', 'curiosity': 'Curiosidade', 'desire': 'Desejo',
    'disappointment': 'Decepção', 'disapproval': 'Desaprovação', 'disgust': 'Nojo / Repulsa',
    'embarrassment': 'Constrangimento', 'excitement': 'Entusiasmo', 'fear': 'Medo',
    'gratitude': 'Gratidão', 'grief': 'Luto / Pesar', 'joy': 'Alegria',
    'love': 'Amor', 'nervousness': 'Nervosismo', 'optimism': 'Otimismo',
    'pride': 'Orgulho', 'realization': 'Percepção / Constatação', 'relief': 'Alívio',
    'remorse': 'Remorso / Culpa', 'sadness': 'Tristeza', 'surprise': 'Surpresa',
    'neutral': 'Neutro'
}

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Carregando modelos na memória...")
    artefatos["tokenizer"] = AutoTokenizer.from_pretrained(f"{PASTA_MODELO}/bertimbau_emocoes")
    modelo_bert = AutoModelForSequenceClassification.from_pretrained(f"{PASTA_MODELO}/bertimbau_emocoes")
    modelo_bert.eval()
    artefatos["bert"] = modelo_bert

    artefatos["tfidf"] = joblib.load(f"{PASTA_MODELO}/tfidf_vectorizer.joblib")
    artefatos["nb"] = joblib.load(f"{PASTA_MODELO}/naive_bayes.joblib")
    artefatos["mlp"] = joblib.load(f"{PASTA_MODELO}/mlp.joblib")

    with open(f"{PASTA_MODELO}/emocoes.json", "r", encoding="utf-8") as f:
        artefatos["emocoes"] = json.load(f)
    print("Todos os 3 modelos prontos para inferência!")
    yield
    artefatos.clear()

app = FastAPI(title="Arena de Modelos - Classificação de Emoções", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextoInput(BaseModel):
    texto: str
    top_k: int = 5

def formatar_top_k(probs: np.ndarray, emocoes: list, k: int):
    indices = np.argsort(probs)[::-1][:k]
    return [
        {
            "emocao_en": emocoes[i],
            "emocao_pt": TRADUCAO_EMOCOES.get(emocoes[i], emocoes[i]),
            "probabilidade": round(float(probs[i]) * 100, 2)
        }
        for i in indices
    ]

@app.post("/predict")
def classificar_texto(dados: TextoInput):
    texto = dados.texto.strip()
    if not texto:
        raise HTTPException(status_code=400, detail="O texto não pode estar vazio.")

    emocoes = artefatos["emocoes"]
    k = max(1, min(dados.top_k, len(emocoes)))

    # 1. BERTimbau (Transformer)
    t0 = time.perf_counter()
    inputs = artefatos["tokenizer"](texto, return_tensors="pt", truncation=True, max_length=128)
    with torch.no_grad():
        logits = artefatos["bert"](**inputs).logits
        probs_bert = F.softmax(logits, dim=-1).squeeze().numpy()
    tempo_bert_ms = round((time.perf_counter() - t0) * 1000, 1)

    # 2. Naive Bayes (TF-IDF)
    t1 = time.perf_counter()
    vec = artefatos["tfidf"].transform([texto])
    probs_nb = artefatos["nb"].predict_proba(vec)[0]
    tempo_nb_ms = round((time.perf_counter() - t1) * 1000, 1)

    # 3. MLP (TF-IDF)
    t2 = time.perf_counter()
    vec_mlp = artefatos["tfidf"].transform([texto])
    probs_mlp = artefatos["mlp"].predict_proba(vec_mlp)[0]
    tempo_mlp_ms = round((time.perf_counter() - t2) * 1000, 1)

    res_bert = formatar_top_k(probs_bert, emocoes, k)
    res_mlp = formatar_top_k(probs_mlp, emocoes, k)
    res_nb = formatar_top_k(probs_nb, emocoes, k)

    # Verifica consenso na emoção principal (Top 1)
    top1_set = {res_bert[0]["emocao_en"], res_mlp[0]["emocao_en"], res_nb[0]["emocao_en"]}
    consenso = len(top1_set) == 1

    return {
        "texto_analisado": texto,
        "consenso": consenso,
        "bertimbau": {"predicoes": res_bert, "tempo_ms": tempo_bert_ms},
        "mlp": {"predicoes": res_mlp, "tempo_ms": tempo_mlp_ms},
        "naive_bayes": {"predicoes": res_nb, "tempo_ms": tempo_nb_ms}
    }