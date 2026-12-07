<div align="center">

# EmotiLab
### Classificação Granular de Emoções em Textos em Português

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-CPU-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org/)
[![HuggingFace](https://img.shields.io/badge/Transformers-BERTimbau-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/neuralmind/bert-base-portuguese-cased)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

<p align="center">
  Aplicação web fullstack para reconhecimento de <b>28 categorias emocionais</b> em português, confrontando em tempo real o modelo Transformer <b>BERTimbau</b> com abordagens clássicas de Aprendizado de Máquina (<b>MLP</b> e <b>Naive Bayes</b>).
</p>

[Sobre o Projeto](#-sobre-o-projeto) •
[Demonstração Visual](#-demonstração-visual) •
[Arquitetura](#-arquitetura-do-sistema) •
[Resultados](#-resultados-experimentais) •
[Como Executar](#-como-executar-localmente)

</div>

---

## Contexto Acadêmico

Este projeto foi desenvolvido para apresentação no **VI Seminários em Inteligência Artificial** da **Universidade Federal de Rondônia (UNIR)** e consolidação como capítulo científico, explorando uma adaptação em português brasileiro do dataset **GoEmotions** (Demszky et al., 2020).

> **Problema central:** Enquanto a análise de sentimentos tradicional reduz textos a apenas três polaridades (*positivo*, *negativo* ou *neutro*), o **EmotiLab** identifica nuances afetivas específicas — como *gratidão*, *admiração*, *frustração*, *alívio* e *curiosidade* — demonstrando na prática como a autoatenção contextual supera modelos baseados em frequência de palavras (*Bag-of-Words*) diante de negações.

---

## Demonstração Visual

<div align="center">
  <img src="docs/tela_inicial.png" alt="Tela inicial do EmotiLab com campo de análise e frases de exemplo" width="85%" />
  <p><i>Interface editorial em tema escuro automático com exemplos de estresse linguístico (negação, frustração e entusiasmo).</i></p>
</div>

<br />

<div align="center">
  <img src="docs/tela_resultado.png" alt="Resultado detalhado e comparativo entre BERTimbau, MLP e Naive Bayes" width="85%" />
  <p><i>Ranking Top 5 de probabilidades do BERTimbau, alerta de distribuição dividida (&lt; 40%) e tabela comparativa com modelos clássicos.</i></p>
</div>

*(Nota: salve suas capturas de tela na pasta `docs/` com os nomes `tela-inicial.png` e `comparativo-modelos.png` para exibi-las automaticamente no GitHub).*

---

## Recursos da Interface

* **Entrada Inteligente:** Aceita comentários ou publicações de até **500 caracteres**, com contador em tempo real e envio rápido via `Ctrl + Enter` (ou `Cmd + Enter`).
* **Destaque de Valência e Probabilidade:** Exibe a emoção predominante segundo o **BERTimbau**, acompanhada de sua probabilidade e classificação de valência (**positiva**, **negativa**, **ambígua** ou **neutra**).
* **Ranking Top 5:** Apresenta as 5 emoções mais prováveis com barras proporcionais e rótulos bilíngues (Português / Inglês original do dataset).
* **Alerta de Incerteza (`< 40%`):** Sinaliza automaticamente quando a maior probabilidade fica abaixo de `40%`, orientando o usuário a observar a distribuição completa entre emoções vizinhas.
* **Comparativo com Modelos Clássicos:** Painel recolhível (*"Ver como os modelos clássicos classificaram"*) que confronta **BERTimbau**, **MLP** e **Naive Bayes** lado a lado — exibindo emoção principal, emoções secundárias, **Macro-F1** de referência, tempo de inferência (`ms`) e indicador de consenso ou divergência.
* **Exemplos de Estresse Linguístico:** Quatro frases prontas para teste rápido (*palavra-chave explícita*, *negação*, *frustração* e *entusiasmo*), evidenciando o viés da classe majoritária (`neutral`) nos modelos TF-IDF.
* **Design Adaptativo e Acessível:** Alterna automaticamente entre tema claro e escuro conforme a preferência do sistema (`prefers-color-scheme`) e respeita a configuração de movimento reduzido (`prefers-reduced-motion`).

---

## Arquitetura do Sistema

```mermaid
flowchart LR
    subgraph Frontend ["Frontend (React 19 + TypeScript + Vite)"]
        UI["Interface Editorial<br/>(CSS puro + oklch)"]
        Ex["Exemplos de Teste &<br/>Atalho Ctrl+Enter"]
    end

    subgraph Backend ["Backend (FastAPI + Python)"]
        API["POST /predict"]
        Prep["Pré-processamento &<br/>Tokenização"]
        
        subgraph Models ["Inferência Paralela em Memória"]
            BERT["BERTimbau<br/>(PyTorch Fine-Tuned)"]
            MLP["MLP (128 neurônios)<br/>+ TF-IDF"]
            NB["Naive Bayes<br/>+ TF-IDF"]
        end
    end

    UI <-->|JSON / HTTP| API
    Ex --> UI
    API --> Prep
    Prep --> BERT
    Prep --> MLP
    Prep --> NB
    BERT & MLP & NB -->|Ranking Top 5 + Latência| API
```

---

## Resultados Experimentais

Os modelos foram treinados e avaliados sobre a base GoEmotions saneada e deduplicada por identificador único (`id`) para evitar vazamento de dados (*data leakage*), com divisão estratificada em **Treino (70%)**, **Validação (15%)** e **Teste (15%)**:

| Modelo | Arquitetura / Representação | Acurácia (Val.) | Macro-F1 (Val.) | Ganho Relativo (Macro-F1) |
| :--- | :--- | :---: | :---: | :---: |
| **BERTimbau** | Transformer pré-treinado (`neuralmind/bert-base-portuguese-cased`) | **44,23%** | **0,2911** | **+171,3%** vs. Naive Bayes |
| **MLP** | Rede Neural Densa (128 neurônios) + TF-IDF | 41,75% | 0,2258 | +110,4% vs. Naive Bayes |
| **Naive Bayes** | Multinomial Naive Bayes + TF-IDF | 37,83% | 0,1073 | *Baseline estatístico* |

### Comparativo Visual de Desempenho (`Macro-F1` na Validação)

```text
BERTimbau (Transformer)  █████████████████████████████  0,2911  (44,23% Acurácia)
MLP (TF-IDF)             ██████████████████████▌        0,2258  (41,75% Acurácia)
Naive Bayes (TF-IDF)     ██████████▊                    0,1073  (37,83% Acurácia)
```

> **Referência estatística:** Em uma tarefa multiclasse com **28 emoções**, o acerto puramente aleatório corresponde a **3,57%**, enquanto o chute constante na classe majoritária (*Neutro*) atinge **32,34%**.

---

## Tecnologias Utilizadas

### Frontend
* **React 19** + **TypeScript**
* **Vite** (bundler e servidor de desenvolvimento)
* **CSS puro** (sem bibliotecas de componentes externas), com paleta perceptualmente uniforme definida em **`oklch`**
* Tipografia **Newsreader** e **Hanken Grotesk** via Google Fonts

### Backend & Machine Learning
* **Python 3** + **FastAPI** + **Uvicorn**
* **PyTorch** + **Hugging Face Transformers** (inferência do BERTimbau)
* **Scikit-Learn** + **Joblib** (vetorização TF-IDF, MLP e Naive Bayes)

---

## Estrutura do Repositório

```text
.
├── backend/
│   ├── main.py                  # API FastAPI e pipeline de inferência simultânea
│   ├── requirements.txt         # Dependências Python
│   └── modelo_salvo/            # Artefatos treinados (ignorados no Git pelo tamanho)
│       ├── emocoes.json
│       ├── mlp.joblib
│       ├── naive_bayes.joblib
│       ├── tfidf_vectorizer.joblib
│       └── bertimbau_emocoes/
│           ├── config.json
│           ├── model.safetensors
│           ├── tokenizer.json
│           └── tokenizer_config.json
├── docs/                        # Capturas de tela da aplicação para o README
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── types/
│   │   └── ...
│   └── package.json
├── .gitignore
└── README.md
```

---

## Como Executar Localmente

### 1. Pré-requisitos e Pesos Treinados
Como os pesos do modelo ajustado (`model.safetensors`, ~415 MB) excedem o limite de arquivos do GitHub, extraia a pasta `modelo_salvo/` dentro de `backend/` antes de iniciar o servidor, seguindo a estrutura acima.

### 2. Iniciar o Backend (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate

# Instalação otimizada do PyTorch para CPU (evita baixar pacotes CUDA pesados)
pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu
pip install --no-cache-dir -r requirements.txt

# Iniciar a API na porta 8000
uvicorn main:app --reload --port 8000
```

A documentação interativa da API (Swagger UI) ficará disponível em `http://localhost:8000/docs`.

### 3. Iniciar o Frontend (React + Vite)

Em um segundo terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173` no navegador para utilizar a aplicação.

---

## Autor

**Carlos Eduardo Evangelista dos Santos**  
Bacharelado em Ciência da Computação — Universidade Federal de Rondônia (UNIR)  
*Orientação: Profa. Dra. Carolina Yukari Veludo Watanabe*