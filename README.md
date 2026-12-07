# EmotiLab — Classificação de Emoções em Textos em Português

Aplicação web fullstack desenvolvida para análise granular de **28 categorias emocionais** em textos em português, confrontando um modelo de linguagem baseado em Transformers (**BERTimbau**) com abordagens clássicas de Aprendizado de Máquina (**MLP** e **Naive Bayes** com vetorização TF-IDF).

> **Contexto Acadêmico:** Projeto desenvolvido para apresentação no **VI Seminários em Inteligência Artificial** da Universidade Federal de Rondônia (**UNIR**) e consolidação como capítulo científico, utilizando uma adaptação em português do dataset **GoEmotions** (Demszky et al., 2020).

---

## Sobre a Interface

O frontend foi projetado com foco em clareza editorial, responsividade e rigor na interpretação probabilística:

- **Entrada controlada:** Recebe comentários ou publicações de até **500 caracteres**, com contador em tempo real e suporte ao atalho `Ctrl + Enter` (ou `Cmd + Enter`).
- **Destaque de Valência e Probabilidade:** Exibe a emoção predominante segundo o **BERTimbau**, acompanhada de sua probabilidade e classificação de valência (**positiva**, **negativa**, **ambígua** ou **neutra**).
- **Ranking Top 5:** Apresenta as 5 emoções mais prováveis com barras proporcionais e rótulos bilíngues (Português / Inglês original do dataset).
- **Alerta de Incerteza (< 40%):** Sinaliza automaticamente quando a maior probabilidade fica abaixo de `40%`, orientando o usuário a observar a distribuição completa entre emoções próximas.
- **Comparativo com Modelos Clássicos:** Painel recolhível (*"Ver como os modelos clássicos classificaram"*) que confronta **BERTimbau**, **MLP** e **Naive Bayes** lado a lado — exibindo emoção principal, emoções secundárias, **Macro-F1** de referência, tempo de inferência (`ms`) e indicador de consenso ou divergência.
- **Exemplos de Estresse Linguístico:** Quatro frases prontas para teste rápido (*palavra-chave explícita*, *negação*, *frustração* e *entusiasmo*), evidenciando como o Transformer lida com contexto e negação frente ao viés de classe majoritária dos modelos *Bag-of-Words*.
- **Design Adaptativo e Acessível:** Alterna automaticamente entre tema claro e escuro conforme a preferência do sistema operacional (`prefers-color-scheme`) e respeita a configuração de movimento reduzido (`prefers-reduced-motion`).

---

## Resultados Experimentais dos Modelos

Os modelos foram treinados e avaliados sobre a base GoEmotions saneada e deduplicada por identificador único (`id`) para evitar vazamento de dados (*data leakage*), com divisão estratificada em **Treino (70%)**, **Validação (15%)** e **Teste (15%)**:

| Modelo | Arquitetura / Representação | Acurácia (Val.) | Macro-F1 (Val.) | Desempenho no Teste (BERTimbau) |
| :--- | :--- | :---: | :---: | :---: |
| **BERTimbau** | Transformer pré-treinado (`neuralmind/bert-base-portuguese-cased`) | **44,42%** | **0,2907** | **43,23% Acurácia \| 0,2845 Macro-F1** |
| **MLP** | Rede Neural Densa (128 neurônios) + TF-IDF | 41,75% | 0,2258 | — |
| **Naive Bayes** | Multinomial Naive Bayes + TF-IDF | 37,83% | 0,1073 | — |

---

## Tecnologias Utilizadas

### Frontend
- **React 19** + **TypeScript**
- **Vite** (bundler e servidor de desenvolvimento)
- **CSS puro** (sem bibliotecas de componentes externas), com paleta perceptualmente uniforme definida em **`oklch`**
- Tipografia **Newsreader** e **Hanken Grotesk** via Google Fonts

### Backend & Machine Learning
- **Python 3** + **FastAPI** + **Uvicorn**
- **PyTorch** + **Hugging Face Transformers** (inferência do BERTimbau)
- **Scikit-Learn** + **Joblib** (vetorização TF-IDF, MLP e Naive Bayes)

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
Como os pesos do modelo ajustado (`model.safetensors`, ~415 MB) excedem o limite de arquivos do GitHub, certifique-se de extrair a pasta `modelo_salvo/` dentro de `backend/` antes de iniciar o servidor, seguindo a estrutura acima.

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

A documentação interativa da API ficará disponível em `http://localhost:8000/docs`.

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