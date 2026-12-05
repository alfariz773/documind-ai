from app.services.vector_store import search_chunks
from app.services.keyword_search import keyword_search

def hybrid_search(query, document_id=None, top_k=3):

    semantic_results = search_chunks(
        query=query,
        document_id=document_id,
        top_k=10
    )

    keyword_results = keyword_search(
        query=query,
        document_id=document_id,
        top_k=10
    )

    combined_results = {}

    k = 60

    for results in [semantic_results, keyword_results]:

        for rank, chunk in enumerate(results, start=1):

            chunk_id = chunk["id"]

            if chunk_id not in combined_results:

                combined_results[chunk_id] = {
                    **chunk,
                    "rrf_score": 0.0
                }

            combined_results[chunk_id]["rrf_score"] += (
                1 / (k + rank)
            )

    ranked_results = sorted(
        combined_results.values(),
        key=lambda chunk: chunk["rrf_score"],
        reverse=True
    )

    return ranked_results[:top_k]