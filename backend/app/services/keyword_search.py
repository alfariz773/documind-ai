import re

from rank_bm25 import BM25Okapi
from app.services.vector_store import collection
from nltk.stem import PorterStemmer



stemmer = PorterStemmer()

STOP_WORDS = {
    "a", "an", "the", "is", "are",
    "was", "were", "of", "in", "on",
    "to", "and", "for", "how", "many",
    "what", "who", "which", "does",
    "do", "did", "can", "be"
}

def tokenize(text):

    words = re.findall(r"\b\w+\b", text.lower())

    tokens = []

    for word in words:

        if word not in STOP_WORDS:

            tokens.append(stemmer.stem(word))

    return tokens

def keyword_search(query, document_id=None, top_k=5):

    if top_k <= 0:
        return []

    params = {
        "include": ["documents", "metadatas"]
    }

    if document_id:
        params["where"] = {
            "document_id": document_id
        }

    results = collection.get(**params)

    documents = results["documents"]
    metadatas = results["metadatas"]
    ids = results["ids"]

    if not documents:
        return []

    tokenized_documents = [
        tokenize(document)
        for document in documents
    ]

    tokenized_query = tokenize(query)

    if not tokenized_query:
        return []

    if not any(tokenized_documents):
        return []

    bm25 = BM25Okapi(tokenized_documents)

    scores = bm25.get_scores(tokenized_query)

    query_terms = set(tokenized_query)

    matching_indices = [
        index
        for index, tokens in enumerate(tokenized_documents)
        if query_terms.intersection(tokens)
    ]

    ranked_indices = sorted(
        matching_indices,
        key=lambda index: scores[index],
        reverse=True
    )[:top_k]

    retrieved_chunks = []

    for index in ranked_indices:

        retrieved_chunks.append({
            "id": ids[index],
            "text": documents[index],
            "metadata": metadatas[index],
            "keyword_score": float(scores[index])
        })

    return retrieved_chunks