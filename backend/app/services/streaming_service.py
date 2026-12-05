
import requests
import json

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "granite3.3:2b"

def stream_ollama(messages, response_schema=None):

    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "stream": True,
        "options": {
            "temperature": 0.0,
            "num_ctx": 4096,
            "num_predict": 512
        }
    }

    if response_schema is not None:
        payload["format"] = response_schema

    completed = False

    with requests.post(
        OLLAMA_URL,
        json=payload,
        stream=True,
        timeout=300
    ) as response:

        response.raise_for_status()

        for line in response.iter_lines():

            if not line:
                continue

            data = json.loads(line)

            if data.get("error"):
                raise RuntimeError(data["error"])

            content = data.get(
                "message", {}
            ).get("content", "")

            if content:
                yield content

            if data.get("done"):
                completed = True
                break

    if not completed:
        raise RuntimeError(
            "AI streaming response was interrupted."
        )