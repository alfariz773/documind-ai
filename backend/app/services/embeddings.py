import requests

OLLAMA_URL = "http://localhost:11434/api/embed"

MODEL_NAME = "nomic-embed-text"


def generate_embedding(text, is_query=False):

    prefix = (
        "search_query: "
        if is_query
        else "search_document: "
    )

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL_NAME,
            "input": prefix + text
        },
        timeout=180
    )

    response.raise_for_status()

    return response.json()["embeddings"][0]