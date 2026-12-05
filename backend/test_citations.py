
from app.services.citation_service import (
    build_numbered_context,
    parse_ai_response,
    resolve_sources
)


chunks = [
    {
        "text": "The project budget is 480,000 euros.",
        "metadata": {
            "filename": "project.pdf",
            "page": 3
        }
    },
    {
        "text": "The project director is Maya Chen.",
        "metadata": {
            "filename": "project.pdf",
            "page": 1
        }
    },
    {
        "text": "The engineering team has 14 members.",
        "metadata": {
            "filename": "project.pdf",
            "page": 2
        }
    }
]


print("--- NUMBERED CONTEXT ---")

context = build_numbered_context(chunks)

print(context)


print("\n--- RESPONSE PARSING ---")

raw_response = """
{
    "answer": "The project budget is 480,000 euros.",
    "source_ids": [1]
}
"""

answer, source_ids = parse_ai_response(raw_response)

print("Answer:", answer)
print("Source IDs:", source_ids)


print("\n--- CITATION VALIDATION ---")

sources = resolve_sources(source_ids, chunks)

print("Sources:", sources)

assert sources == [
    {"filename": "project.pdf", "page": 3}
]


print("\n--- INVALID SOURCE TEST ---")

sources = resolve_sources(
    [1, 1, 99, 0, -1, "2", True],
    chunks
)

print("Sources:", sources)

assert sources == [
    {"filename": "project.pdf", "page": 3}
]


print("\n--- ALL TESTS PASSED ---")
