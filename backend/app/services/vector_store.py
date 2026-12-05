import chromadb

from app.services.embeddings import generate_embedding

client = chromadb.PersistentClient(
    path="./chroma_db"
)

collection = client.get_or_create_collection(
    name="documind_documents",
    configuration={
        "hnsw": {
            "space": "cosine"
        }
    }
)


def store_chunks(chunks, document_id, filename):

    for index, chunk in enumerate(chunks):

        embedding = generate_embedding(chunk["text"])

        collection.upsert(
            ids=[f"{document_id}_{index}"],
            documents=[chunk["text"]],
            embeddings=[embedding],
            metadatas=[{
                "document_id": document_id,
                "filename": filename,
                "page": chunk["page"]
            }]
        )

        print(f"Stored chunk {index + 1}")

    return len(chunks)


def search_chunks(query, top_k=3, document_id=None):

    if collection.count() == 0:
        return []

    query_embedding = generate_embedding(
        query,
        is_query=True
    )

    query_params = {
        "query_embeddings": [query_embedding],
        "n_results": min(top_k, collection.count()),
        "include": [
            "documents",
            "metadatas",
            "distances"
        ]
    }

    # Search only the selected document
    if document_id:
        query_params["where"] = {
            "document_id": document_id
        }

    results = collection.query(**query_params)

    retrieved_chunks = []

    for index, text in enumerate(results["documents"][0]):

       retrieved_chunks.append({
    "id": results["ids"][0][index],
    "text": text,
    "metadata": results["metadatas"][0][index],
    "distance": results["distances"][0][index]
})

    return retrieved_chunks
