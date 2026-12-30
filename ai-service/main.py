import json
import os
import re
import unicodedata
from pathlib import Path
from typing import List, Optional, Tuple

import requests
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Student HUB - Python AI Service (JSON + Ollama)")

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
MODEL_NAME = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")
DATA_FILE = Path(__file__).parent / "data.json"

# Seuil minimal pour considérer qu'une entrée de data.json correspond à la question
MIN_JSON_SCORE = float(os.getenv("MIN_JSON_SCORE", "0.4"))

# Mots sans importance pour la recherche
STOPWORDS = set(
    """a ai au aux avec bonjour c ce ces cet cette comment d dans de des dis donc du elle en est et
faire fait il ils j je l la le les leur m ma me mes moi mon n ne nous on ou par pas peut peux plait pour qu que
quel quelle quelles quels qui quoi s sa se ses si son sont stp suis sur svp t ta te tes toi ton tu un une va
vais veux vos votre vous y""".split()
)

# Mots fréquents : comptent peu et ne suffisent pas à eux seuls
GENERIC = {
    "annee",
    "bloc",
    "cour",
    "credit",
    "donne",
    "enseigne",
    "etude",
    "formation",
    "hel",
    "matiere",
    "prof",
    "professeur",
}

# Mots-clés indiquant une question sur l'école (zéro improvisation si absent de data.json)
SCHOOL_KEYWORDS = {
    "administration",
    "bloc",
    "campus",
    "contact",
    "cours",
    "credit",
    "ects",
    "email",
    "etudiant",
    "examen",
    "faculte",
    "hel",
    "horaire",
    "inscription",
    "local",
    "matiere",
    "prof",
    "professeur",
    "programme",
    "secretariat",
    "stage",
    "student",
    "hub",
}

# Demandes d'explication générales
EXPLAIN = {"definition", "difference", "explication", "explique", "expliquer"}

ALIASES = {
    "prof": "professeur",
    "profs": "professeur",
    "professeurs": "professeur",
    "cours": "matiere",
    "horaires": "horaire",
    "credits": "credit",
    "ects": "credit",
    "inscrire": "inscription",
    "inscriptions": "inscription",
}

OFFICIAL_FALLBACK_MESSAGE = (
    "Désolé, je ne dispose d'aucune donnée officielle en base pour répondre à votre question. "
    "Veuillez contacter l'administration."
)


def tokenize(text: str) -> set:
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    result = set()
    for w in re.findall(r"[a-z0-9]+", text):
        w = ALIASES.get(w, w)
        if w in STOPWORDS:
            continue
        if len(w) > 3 and w[-1] in "sx":
            w = w[:-1]
        result.add(w)
    return result


def build_knowledge_base() -> List[Tuple[set, str]]:
    if not DATA_FILE.exists():
        print(f"Attention : {DATA_FILE} introuvable.")
        return []

    db = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    docs: List[Tuple[set, str]] = []

    def add(search_text: str, answer: Optional[str]) -> None:
        if not answer:
            return
        tokens = tokenize(search_text)
        if tokens:
            docs.append((tokens, answer))

    # 1. FAQ
    for item in db.get("faq", []):
        question = item.get("question", "")
        response = item.get("response", "")
        add(f"{question} {response}", response)

    # 2. Unités d'enseignement
    for bloc, matieres in db.get("unites_enseignement", {}).items():
        bloc_name = bloc.replace("_", " ")
        for m in matieres if isinstance(matieres, list) else []:
            matiere = str(m.get("matiere", "")).strip()
            prof = str(m.get("prof", "")).strip()
            credits = m.get("credits", "")
            answer = (
                f"Le cours de « {matiere} » ({bloc_name}) est donné par {prof} "
                f"et vaut {credits} crédits ECTS."
            )
            add(
                f"cours matiere prof professeur donne enseigne credit ects {bloc_name} {matiere} {prof}",
                answer,
            )

    # 3. Corps enseignant (fiche globale + entrée par matière)
    for prof_data in db.get("corps_enseignant", {}).values():
        if not isinstance(prof_data, dict):
            continue
        nom = str(prof_data.get("nom", "")).strip()
        matieres = [str(x).strip() for x in prof_data.get("matieres", []) if str(x).strip()]
        if nom and matieres:
            global_answer = f"{nom} enseigne les matières suivantes : {', '.join(matieres)}."
            add(f"prof professeur enseigne matiere {nom} {' '.join(matieres)}", global_answer)
            for matiere in matieres:
                add(
                    f"cours matiere prof professeur donne enseigne {nom} {matiere}",
                    f"Le cours de « {matiere} » est assuré par {nom}.",
                )

    # 4. Sections contextuelles et administration
    for section in ("reponses_contextuelles", "administration_et_vie"):
        for item in db.get(section, []):
            if not isinstance(item, dict):
                continue
            intent = str(item.get("intent", ""))
            response = str(item.get("response", ""))
            add(f"{intent} {response}", response)

    return docs


KNOWLEDGE = build_knowledge_base()


def search_json(question: str) -> Tuple[Optional[str], float]:
    query = tokenize(question)
    if not query:
        return None, 0.0

    def weight(ws: set) -> float:
        return sum(0.3 if w in GENERIC else 1.0 for w in ws)

    query_weight = weight(query)
    if query_weight == 0:
        return None, 0.0

    best_answer: Optional[str] = None
    best_score: Tuple[float, float] = (0.0, 0.0)

    for doc_words, answer in KNOWLEDGE:
        common = query & doc_words
        if not (common - GENERIC):
            continue
        coverage = weight(common) / query_weight
        precision = len(common) / max(len(doc_words), 1)
        score = (coverage, precision)
        if score > best_score:
            best_answer = answer
            best_score = score

    if best_answer and best_score[0] >= MIN_JSON_SCORE:
        return best_answer, best_score[0]
    return None, best_score[0]


def is_school_related(question: str) -> bool:
    tokens = tokenize(question)
    return bool(tokens & SCHOOL_KEYWORDS)


class QueryRequest(BaseModel):
    question: str


class AIResponse(BaseModel):
    answer: str
    sources: List[str]
    has_sufficient_data: bool


@app.post("/api/ai/ask", response_model=AIResponse)
def ask_assistant(payload: QueryRequest):
    question = payload.question.strip()
    if not question:
        return AIResponse(
            answer=OFFICIAL_FALLBACK_MESSAGE,
            sources=[],
            has_sufficient_data=False,
        )

    # 1. Recherche prioritaire dans data.json
    answer, score = search_json(question)
    if answer:
        return AIResponse(
            answer=answer,
            sources=["data.json"],
            has_sufficient_data=True,
        )

    # 2. Garde-fou : zéro improvisation sur les questions liées à la HEL / scolarité
    if is_school_related(question):
        return AIResponse(
            answer=OFFICIAL_FALLBACK_MESSAGE,
            sources=["data.json"],
            has_sufficient_data=False,
        )

    # 3. Fallback Ollama uniquement pour des explications générales hors données école
    tokens = tokenize(question)
    if not (tokens & EXPLAIN):
        return AIResponse(
            answer=OFFICIAL_FALLBACK_MESSAGE,
            sources=["data.json"],
            has_sufficient_data=False,
        )

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "system": (
                    "Tu es un assistant pédagogique. Réponds en français, clairement et brièvement. "
                    "N'invente jamais d'informations sur la HEL, ses professeurs, ses horaires ou son administration."
                ),
                "prompt": question,
                "stream": False,
                "options": {"temperature": 0.2, "num_predict": 250},
            },
            timeout=240,
        )
        response.raise_for_status()
        ollama_answer = response.json().get("response", "").strip()
        if not ollama_answer:
            return AIResponse(
                answer=OFFICIAL_FALLBACK_MESSAGE,
                sources=[],
                has_sufficient_data=False,
            )
        return AIResponse(
            answer=ollama_answer,
            sources=["ollama"],
            has_sufficient_data=True,
        )
    except (requests.exceptions.RequestException, ValueError) as exc:
        print(f"Erreur Ollama : {exc}")
        return AIResponse(
            answer="L'assistant Ollama est indisponible pour le moment.",
            sources=[],
            has_sufficient_data=False,
        )


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "Python AI Engine",
        "model": MODEL_NAME,
        "entries_loaded": len(KNOWLEDGE),
        "min_json_score": MIN_JSON_SCORE,
    }