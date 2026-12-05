
from app.services.streaming_service import stream_ollama
from app.services.rag import RESPONSE_SCHEMA
from app.services.citation_service import parse_ai_response

messages = [
    {
        "role": "system",
        "content": (
            "Answer using only the supplied context. "
            "Return answer and source_ids as JSON."
        )
    },
    {
        "role": "user",
        "content": (
            "Source ID: 1\n"
            "The project director is Maya Chen.\n\n"
            "Question: Who is the project director?"
        )
    }
]

raw_response = ""

print("\n--- STREAMING SERVICE TEST ---\n")

for content in stream_ollama(
    messages,
    RESPONSE_SCHEMA
):

    print(content, end="", flush=True)

    raw_response += content

answer, source_ids = parse_ai_response(raw_response)

print("\n\nAnswer:", answer)
print("Source IDs:", source_ids)

assert "Maya Chen" in answer
assert source_ids == [1]

print("\nStreaming service test PASSED!")