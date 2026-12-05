from app.services.pdf_processor import extract_text_from_pdf
from app.services.chunking import split_into_chunks
from app.services.vector_store import store_chunks, collection


pages = extract_text_from_pdf("uploads/sample.pdf")

chunks = split_into_chunks(pages)

print("Total pages:", len(pages))
print("Total chunks:", len(chunks))

total = store_chunks(
    chunks,
    document_id="sample_document",
    filename="sample.pdf"
)

print("\nTotal stored chunks:", total)
print("Database records:", collection.count())