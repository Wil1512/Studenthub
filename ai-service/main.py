from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import requests
import os
import json
from fastapi.responses import StreamingResponse
from supabase import create_client, Client

app = FastAPI(title="Student HUB - Python AI Service (Ollama Qwen + Supabase)")

# URLs et configurations
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
OLLAMA_EMBED_URL = os.getenv("OLLAMA_EMBED_URL", "http://localhost:11434/api/embeddings")
MODEL_NAME = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "nomic-embed-text")

# Configuration Supabase (adaptez l'URL et la clé selon votre environnement local)
SUPABASE_URL = os.getenv("SUPABASE_URL", "http://localhost:54321")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


class ContextDoc(BaseModel):
    title: str
    content: str
    category: Optional[str] = None

class QueryRequest(BaseModel):
    question: str
    context_docs: Optional[List[ContextDoc]] = []

class AIResponse(BaseModel):
    answer: str
    sources: List[str]
    has_sufficient_data: bool

@app.post("/api/ai/ask", response_model=AIResponse)
def ask_assistant(payload: QueryRequest):
    try:
        # 1. Si aucun document n'est passé explicitement, on interroge Supabase via RAG vectoriel
        retrieved_docs = list(payload.context_docs)
        
        if not retrieved_docs:
            # Étape A : Générer l'embedding de la question avec Ollama
            embed_response = requests.post(
                OLLAMA_EMBED_URL,
                json={"model": EMBEDDING_MODEL, "prompt": payload.question},
                timeout=30.0
            )
            
            if embed_response.status_code == 200:
                query_embedding = embed_response.json().get("embedding")
                
                if query_embedding:
                    # Étape B : Appel de la fonction RPC Supabase match_hel_documents
                    rpc_res = supabase.rpc("match_hel_documents", {
                        "query_embedding": query_embedding,
                        "match_threshold": 0.1,  # Seuil de similarité
                        "match_count": 3         # Nombre de documents max à récupérer
                    }).execute()

                    print("DEBUG - Données brutes de Supabase :", rpc_res.data)

                    db_docs = rpc_res.data
                    print("Résultats de la recherche Supabase :", db_docs)
                    if db_docs:
                        for doc in db_docs:
                            retrieved_docs.append(ContextDoc(
                                title=doc.get("source_url", "Site officiel HEL"),
                                content=doc.get("content", ""),
                                category="HEL Web"
                            ))

        # 2. Vérification stricte du critère "Refus si absence de données"
        if not retrieved_docs:
            def error_generator():
                yield f"data: {json.dumps({'chunk': 'Désolé, je ne dispose d\'aucune donnée officielle en base pour répondre à votre question.'})}\n\n"
            return StreamingResponse(error_generator(), media_type="text/event-stream")

        # 3. Construction du contexte et extraction des sources
        sources_list = list(set([doc.title for doc in retrieved_docs]))
        formatted_context = "\n\n".join([f"--- Source: {doc.title} ---\n{doc.content}" for doc in retrieved_docs])

        # 4. Prompt RAG strict exigeant la citation des sources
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

        # 5. Appel à Ollama (Qwen) pour la génération de la réponse
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": system_prompt,
                "stream": False,
                "options": {
                    "temperature": 0.2,
                    "num_predict": 250 #Limite la réponse à 250 tokens maximum
                }
            },
            timeout=240.0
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

    except requests.exceptions.RequestException as exc:
        raise HTTPException(status_code=503, detail=f"Ollama non joignable. Vérifiez qu'Ollama est démarré. Erreur: {str(exc)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur interne: {str(e)}")

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "Python AI Engine", "model": MODEL_NAME}