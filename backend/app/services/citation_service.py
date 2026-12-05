
import json


def build_numbered_context(chunks):

    context_parts = []

    for index, chunk in enumerate(chunks, start=1):

        filename = chunk["metadata"]["filename"]
        page = chunk["metadata"]["page"]

        context_parts.append(
            f"Source ID: {index}\n"
            f"Filename: {filename}\n"
            f"Page: {page}\n"
            f"Content:\n{chunk['text']}"
        )

    return "\n\n".join(context_parts)


def parse_ai_response(raw_response):

    data = json.loads(raw_response)

    if not isinstance(data, dict):
        raise ValueError("Invalid AI response.")

    answer = data.get("answer")
    source_ids = data.get("source_ids", [])

    if not isinstance(answer, str):
        raise ValueError("Invalid answer.")

    if not isinstance(source_ids, list):
        raise ValueError("Invalid source IDs.")

    return answer.strip(), source_ids


def resolve_sources(source_ids, chunks):

    sources = []

    for source_id in source_ids:

        if type(source_id) is not int:
            continue

        if source_id < 1 or source_id > len(chunks):
            continue

        chunk = chunks[source_id - 1]

        source = {
            "filename": chunk["metadata"]["filename"],
            "page": chunk["metadata"]["page"]
        }

        if source not in sources:
            sources.append(source)

    return sources
