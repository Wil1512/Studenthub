from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import httpx
import os

app = FastAPI(title="Student HUB - Python AI Service (Ollama Qwen)")

# URL de l'instance Ollama (Localhost ou nom du service Docker)
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://host.docker.internal:11434/api/generate")
MODEL_NAME = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")


class ContextDoc(BaseModel):
    title: str
    content: str
    category: Optional[str] = None

class QueryRequest(BaseModel):
    question: str
    context_docs: List[ContextDoc]

class AIResponse(BaseModel):
    answer: str
    sources: List[str]
    has_sufficient_data: bool

@app.post("/api/ai/ask", response_model=AIResponse)
async def ask_assistant(payload: QueryRequest):
    # 1. Vérification du critère "Refus si absence de données"
    if not payload.context_docs:
        return AIResponse(
            answer="Désolé, je ne dispose d'aucune donnée officielle en base pour répondre à votre question. Veuillez contacter l'administration.",
            sources=[],
            has_sufficient_data=False
        )

    # 2. Construction du contexte et extraction des sources
    sources_list = list(set([doc.title for doc in payload.context_docs]))
    formatted_context = "\n\n".join([f"--- Source: {doc.title} ---\n{doc.content}" for doc in payload.context_docs])

    # 3. Prompt RAG strict exigeant la citation des sources
    system_prompt = f"""Tu es l'assistant virtuel officiel de la Haute École (Student HUB).
Ta mission est de répondre à la question de l'étudiant en te basant UNIQUEMENT sur les documents fournis ci-dessous.

Règles strictes :
1. Réponds de façon claire, courtoise et professionnelle.
2. N'invente aucune information qui ne figure pas dans le texte fourni.
3. Si le texte fourni ne permet pas de répondre à la question, réponds exactement : "Désolé, les documents fournis ne contiennent pas suffisamment d'informations pour répondre à cette demande."
4. Cite toujours la ou les sources utilisées à la fin de ta réponse sous la forme : "Sources consultées : [Titre du document]".

Documents officiels disponibles :
{formatted_context}

Question de l'étudiant : {payload.question}
"""

    # 4. Appel à Ollama (Qwen)
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                OLLAMA_URL,
                json={
                    "model": MODEL_NAME,
                    "prompt": system_prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.2 # Température basse pour éviter les hallucinations
                    }
                }
            )

            if response.status_code != 200:
                raise HTTPException(status_code=500, detail=f"Erreur Ollama: {response.text}")

            result = response.json()
            generated_text = result.get("response", "").strip()

            # Vérification si le modèle indique un manque de données
            insufficient = "ne contiennent pas suffisamment d'informations" in generated_text.lower()

            return AIResponse(
                answer=generated_text,
                sources=[] if insufficient else sources_list,
                has_sufficient_data=not insufficient
            )

    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Ollama non joignable sur {OLLAMA_URL}. Vérifiez qu'Ollama est bien démarré sur votre machine. Erreur: {str(exc)}")

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "Python AI Engine", "model": MODEL_NAME}