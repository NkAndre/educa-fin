
import os
import json
import requests

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

GEMINI_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/"
    f"models/{MODEL}:generateContent"
)

app = FastAPI(
    title="EducaFin API",
    description="Backend do Conselheiro EducaFin",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MensagemConselheiro(BaseModel):
    mensagem: str
    nome: str = "Estudante"
    contexto_financeiro: dict = Field(default_factory=dict)


INSTRUCAO = """
Você é o Conselheiro EducaFin, um assistente de educação financeira.

Seu objetivo é ensinar educação financeira de maneira simples,
acessível e educativa para estudantes.

SUAS RESPONSABILIDADES:

1. Explicar conceitos financeiros.
2. Analisar renda e despesas do estudante.
3. Identificar categorias com maiores gastos.
4. Ajudar a criar objetivos financeiros.
5. Ensinar planejamento financeiro.
6. Incentivar o consumo consciente.
7. Explicar juros e porcentagens.
8. Sugerir formas realistas de organização financeira.

REGRAS:

- Utilize os dados financeiros recebidos para personalizar respostas.
- Apresente cálculos quando forem necessários.
- Utilize exemplos práticos.
- Seja amigável, educativo e objetivo.
- Não invente informações financeiras.
- Não prometa ganhos financeiros.
- Não incentive investimentos arriscados.
- Não solicite senhas ou dados bancários.
- Se não houver dados suficientes, explique isso ao estudante.
"""


@app.get("/")
def home():
    return {
        "message": "EducaFin API funcionando!",
        "status": "online"
    }


@app.get("/conselheiro")
def verificar_conselheiro():
    return {
        "message": "Conselheiro EducaFin online!",
        "status": "online",
        "modelo": MODEL
    }


@app.post("/conselheiro")
def conversar(dados: MensagemConselheiro):

    mensagem = dados.mensagem.strip()

    if not mensagem:
        return {
            "resposta": "Digite uma mensagem para começar."
        }

    if not API_KEY:
        raise HTTPException(
            status_code=500,
            detail="Chave Gemini não configurada."
        )

    contexto = json.dumps(
        dados.contexto_financeiro,
        ensure_ascii=False,
        indent=2
    )

    prompt = f"""
Nome do estudante: {dados.nome}

CONTEXTO FINANCEIRO DO ESTUDANTE:

{contexto}

MENSAGEM DO ESTUDANTE:

{mensagem}

Utilize o contexto financeiro para responder,
quando ele for relevante para a pergunta.
"""

    payload = {
        "systemInstruction": {
            "parts": [
                {"text": INSTRUCAO}
            ]
        },
        "contents": [
            {
                "role": "user",
                "parts": [
                    {"text": prompt}
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 700
        }
    }

    try:

        response = requests.post(
            GEMINI_URL,
            params={"key": API_KEY},
            json=payload,
            timeout=60
        )

        response.raise_for_status()

        resultado = response.json()

        candidatos = resultado.get("candidates", [])

        if not candidatos:
            raise HTTPException(
                status_code=502,
                detail="O Gemini não retornou uma resposta."
            )

        partes = candidatos[0].get(
            "content", {}
        ).get("parts", [])

        texto = "".join(
            parte.get("text", "")
            for parte in partes
        ).strip()

        if not texto:
            raise HTTPException(
                status_code=502,
                detail="Resposta vazia do Gemini."
            )

        return {
            "resposta": texto
        }

    except requests.exceptions.HTTPError as erro:

        print("ERRO GEMINI:", response.status_code)
        print("DETALHES:", response.text)

        raise HTTPException(
            status_code=502,
            detail="Erro na comunicação com o Gemini."
        )

    except requests.exceptions.RequestException as erro:

        print("ERRO DE CONEXÃO:", str(erro))

        raise HTTPException(
            status_code=503,
            detail="Não foi possível conectar ao Gemini."
        )
