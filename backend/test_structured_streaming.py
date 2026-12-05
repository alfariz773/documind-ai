
import requests
import json
import time

from app.services.rag import RESPONSE_SCHEMA
from app.services.citation_service import parse_ai_response


OLLAMA_URL = "http://localhost:11434/api/chat"

raw_response = ""
completed = False

start = time.perf_counter()

with requests.post(
    OLLAMA_URL,
    json={
        "model": "granite3.3:2b",
        "messages": [
            {
                "role": "system",
                "content": (
                    "Answer using only the provided context. "
                    "Return answer and source_ids as JSON."
                )
            },
            {
                "role": "user",
                "content": (
                    "Source ID: 1\n"
                    "The project budget is 480,000 euros.\n\n"
                    "Question: What is the project budget?"
                )
            }
        ],
        "format": RESPONSE_SCHEMA,
        "stream": True,
        "options": {
            "temperature": 0.0,
            "num_ctx": 4096,
            "num_predict": 150
        }
    },
    stream=True,
    timeout=300
) as response:

    response.raise_for_status()

    print("\n--- LIVE JSON STREAM ---\n")

    for line in response.iter_lines():

        if not line:
            continue

        data = json.loads(line)

        if data.get("error"):
            raise RuntimeError(data["error"])

        content = data.get(
            "message", {}
        ).get("content", "")

        raw_response += content

        print(content, end="", flush=True)

        if data.get("done"):
            completed = True
            break


if not completed:
    raise RuntimeError("Incomplete streaming response.")


answer, source_ids = parse_ai_response(raw_response)

print("\n\n--- PARSED RESPONSE ---")

print("Answer:", answer)
print("Source IDs:", source_ids)

print(
    "Total time:",
    round(time.perf_counter() - start, 2),
    "seconds"
)

assert "480,000" in answer or "480000" in answer
assert source_ids == [1]

print("\nStructured streaming test PASSED!")
