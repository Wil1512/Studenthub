import os
import re
import requests
from bs4 import BeautifulSoup
from supabase import create_client

# Configuration Supabase
SUPABASE_URL = os.getenv("SUPABASE_URL", "http://localhost:54321")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Configuration Ollama Embeddings
OLLAMA_EMBED_URL = os.getenv("OLLAMA_EMBED_URL", "http://localhost:11434/api/embeddings")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "nomic-embed-text")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

def clean_text(text: str) -> str:
    """Nettoie le texte en supprimant les espaces multiples et sauts de ligne intempestifs."""
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def get_embedding(text: str):
    try:
        response = requests.post(
            OLLAMA_EMBED_URL,
            json={"model": EMBEDDING_MODEL, "prompt": text},
            timeout=30
        )
        if response.status_code == 200:
            return response.json().get("embedding")
        else:
            print(f"Erreur HTTP Ollama ({response.status_code}): {response.text}")
            return None
    except Exception as e:
        print(f"Erreur de connexion à Ollama: {e}")
        return None

def scrape_and_store():
    urls = [
        "https://www.hel.be/",
        "https://www.hel.be/etudes",
        "https://www.hel.be/acces-contacts/",
        "https://www.hel.be/inscriptions/",
        "https://www.hel.be/institution-presentation/",
        "https://www.hel.be/bacheliers/",
        "https://www.hel.be/implantations/",
        "https://www.hel.be/bachelier-informatique-et-systemes-orientation-technologie-de-linformatique/",
        "https://progcours.hel.be/cocoon/programmes/TBINFO01_C.html",
        "https://progcours.hel.be/cocoon/menu/liste",
        "https://www.hel.be/bachelier-electronique-orientation-electronique-appliquee/"
    ]

    for url in urls:
        print(f"\n--- Traitement de : {url} ---")
        try:
            page = requests.get(url, headers=HEADERS, timeout=10)
            if page.status_code != 200:
                print(f"Impossible d'accéder à {url} (Code HTTP {page.status_code})")
                continue
            
            soup = BeautifulSoup(page.content, "html.parser")
            
            # Suppression des éléments indésirables (scripts, styles, menus de nav répétés)
            for element in soup(["script", "style", "nav", "footer"]):
                element.decompose()

            # Extraction propre avec séparateur d'espace garanti
            raw_text = soup.get_text(separator=" ", strip=True)
            cleaned_text = clean_text(raw_text)

            if len(cleaned_text) < 50:
                print(f"Contenu trop court ou vide pour {url}")
                continue

            # Découpage du texte en segments de ~1000 caractères
            chunk_size = 1000
            chunks = [cleaned_text[i:i+chunk_size] for i in range(0, len(cleaned_text), chunk_size)]

            title = soup.title.string.strip() if soup.title and soup.title.string else "HEL"

            for idx, chunk in enumerate(chunks[:3]):  # Limite aux 3 premiers blocs significatifs par page
                if len(chunk) < 100:
                    continue
                
                print(f"Génération de l'embedding (bloc {idx+1}/{len(chunks[:3])})...")
                vector = get_embedding(chunk)

                if vector:
                    data = {
                        "content": chunk,
                        "source_url": url,
                        "metadata": {"title": f"{title} - Part {idx+1}"},
                        "embedding": vector
                    }
                    supabase.table("hel_documents").insert(data).execute()
                    print(f"Succès : Bloc {idx+1} inséré pour {url}")

        except Exception as e:
            print(f"Erreur lors du traitement de {url}: {e}")

if __name__ == "__main__":
    scrape_and_store()