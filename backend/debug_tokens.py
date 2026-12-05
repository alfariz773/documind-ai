from app.services.keyword_search import tokenize
from app.services.vector_store import collection

DOCUMENT_ID = "cec43de4-dd87-48eb-b8ca-1f0a841acc7e"

print("Debugging started...")
print("Total stored chunks:", collection.count())

results = collection.get(
    where={"document_id": DOCUMENT_ID},
    include=["documents", "metadatas"]
)

print("Document chunks:", len(results["ids"]))

question = "How many engineers are involved?"

print("Question tokens:", tokenize(question))

for text, metadata in zip(
    results["documents"],
    results["metadatas"]
):
    if metadata["page"] in [2, 6]:
        print("\nPage:", metadata["page"])
        print("Text:", text)
        print("Tokens:", tokenize(text))