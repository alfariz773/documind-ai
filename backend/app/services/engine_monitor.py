
import requests

from app.services.vector_store import collection


OLLAMA_BASE_URL = "http://localhost:11434"

REQUIRED_MODELS = [
    "granite3.3:2b",
    "nomic-embed-text:latest"
]


def check_ollama():

    try:

        response = requests.get(
            f"{OLLAMA_BASE_URL}/api/tags",
            timeout=5
        )

        response.raise_for_status()

        data = response.json()

        installed_models = [
            model["name"]
            for model in data["models"]
        ]

        missing_models = [
            model
            for model in REQUIRED_MODELS
            if model not in installed_models
        ]

        return {
            "connected": True,
            "ready": not missing_models,
            "installed_models": installed_models,
            "missing_models": missing_models
        }

    except (
        requests.RequestException,
        ValueError,
        KeyError,
        TypeError
    ):

        return {
            "connected": False,
            "ready": False,
            "installed_models": [],
            "missing_models": REQUIRED_MODELS.copy()
        }


def check_loaded_models():

    try:

        response = requests.get(
            f"{OLLAMA_BASE_URL}/api/ps",
            timeout=5
        )

        response.raise_for_status()

        data = response.json()

        loaded_models = []

        for model in data["models"]:

            loaded_models.append({
                "name": model["name"],
                "size_mb": round(
                    model.get("size", 0) / (1024 ** 2),
                    2
                ),
                "expires_at": model.get("expires_at")
            })

        return {
            "available": True,
            "loaded_models": loaded_models
        }

    except (
        requests.RequestException,
        ValueError,
        KeyError,
        TypeError
    ):

        return {
            "available": False,
            "loaded_models": []
        }


def check_vector_database():

    try:

        total_chunks = collection.count()

        return {
            "connected": True,
            "total_chunks": total_chunks
        }

    except Exception as error:

        print("ChromaDB health error:", error)

        return {
            "connected": False,
            "total_chunks": None
        }


def get_engine_status():

    ollama = check_ollama()

    loaded_models = check_loaded_models()

    vector_database = check_vector_database()

    healthy = (
        ollama["connected"]
        and ollama["ready"]
        and vector_database["connected"]
    )

    return {
        "status": "healthy" if healthy else "unhealthy",
        "ollama": ollama,
        "runtime": loaded_models,
        "vector_database": vector_database
    }
