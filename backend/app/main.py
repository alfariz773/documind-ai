from fastapi import FastAPI, UploadFile, File, HTTPException
from pathlib import Path
from uuid import uuid4
from fastapi.middleware.cors import CORSMiddleware

from app.services.pdf_processor import extract_text_from_pdf
from app.services.chunking import split_into_chunks
from app.services.vector_store import store_chunks, collection
from app.schemas import ChatRequest
from app.services.rag import generate_answer
from fastapi.responses import FileResponse
from uuid import UUID
from app.database import init_db
from app.services.engine_monitor import get_engine_status
from fastapi.responses import JSONResponse
import json

from fastapi.responses import StreamingResponse

import logging

from app.services.file_security import (
    validate_pdf,
    FileValidationError,
    MAX_FILE_SIZE
)

logger = logging.getLogger(__name__)

from app.services.rag_streaming import (
    generate_streaming_answer
)

from app.services.chat_history import (
    save_conversation,
    get_chat_history,
    clear_chat_history
)


app = FastAPI(
    title="DocuMind AI",
    description="AI-powered document intelligence system",
    version="1.0.0"
)
init_db()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

MAX_FILE_SIZE = 10 * 1024 * 1024


@app.get("/")
def home():
    return {
        "message": "Welcome to DocuMind AI",
        "status": "running"
    }

@app.get("/health")
def health_check():

    result = get_engine_status()

    status_code = (
        200 if result["status"] == "healthy"
        else 503
    )

    return JSONResponse(
        content=result,
        status_code=status_code
    )


@app.post("/upload")
def upload_pdf(file: UploadFile = File(...)):

    filename = file.filename or "document.pdf"
    document_id = str(uuid4())
    file_path = UPLOAD_DIR / f"{document_id}.pdf"

    try:

        content = file.file.read(MAX_FILE_SIZE + 1)

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Maximum file size is 10 MB."
            )

        # Validate and extract PDF text
        pages = validate_pdf(filename, content)

        # Split extracted text
        chunks = split_into_chunks(pages)

        # Save validated PDF
        file_path.write_bytes(content)

        # Store embeddings and metadata
        total_chunks = store_chunks(
            chunks,
            document_id,
            filename
        )

        return {
            "message": "PDF uploaded successfully",
            "document_id": document_id,
            "filename": filename,
            "pages": len(pages),
            "chunks": total_chunks,
            "status": "processed"
        }

    except FileValidationError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except HTTPException:
        raise

    except Exception as error:

        # Remove incomplete PDF
        try:
            file_path.unlink(missing_ok=True)
        except OSError:
            logger.error("PDF cleanup failed.")

        # Remove incomplete vector records
        try:
            collection.delete(
                where={"document_id": document_id}
            )
        except Exception:
            logger.error("Vector cleanup failed.")

        logger.error(
            "PDF processing failed: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="PDF processing failed."
        ) from error

    finally:
        file.file.close()

        
        

@app.post("/chat")
def chat(request: ChatRequest):

    document_id = request.document_id.strip()
    question = request.question.strip()

    if not document_id or not question:
        raise HTTPException(
            status_code=400,
            detail="Document ID and question are required."
        )

    document = collection.get(
        where={"document_id": document_id},
        limit=1,
        include=["metadatas"]
    )

    if not document["ids"]:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    try:
        result = generate_answer(
            question=question,
            document_id=document_id
        )

        save_conversation(
            document_id=document_id,
            question=question,
            answer=result["answer"],
            sources=result["sources"]
        )

        return {
            "document_id": document_id,
            "question": question,
            "answer": result["answer"],
            "sources": result["sources"]
        }

    except Exception as error:
        print("Chat error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to generate or save answer."
        ) from error

        

@app.post("/chat/stream")
def chat_stream(request: ChatRequest):

    document_id = request.document_id.strip()
    question = request.question.strip()

    # Validate input

    if not document_id or not question:
        raise HTTPException(
            status_code=400,
            detail="Document ID and question are required."
        )

    # Verify document exists

    document = collection.get(
        where={"document_id": document_id},
        limit=1,
        include=["metadatas"]
    )

    if not document["ids"]:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    # Create event generator

    def event_generator():

        try:

            for event in generate_streaming_answer(
                question=question,
                document_id=document_id
            ):

                if event["type"] == "final":

                    save_conversation(
                        document_id=document_id,
                        question=question,
                        answer=event["answer"],
                        sources=event["sources"]
                    )

                yield json.dumps(
                    event,
                    ensure_ascii=False
                ) + "\n"

        except Exception as error:

            print("Streaming error:", error)

            yield json.dumps({
                "type": "error",
                "message": "Failed to generate or save answer."
            }) + "\n"

    return StreamingResponse(
        event_generator(),
        media_type="application/x-ndjson",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )

        
@app.get("/documents")
def list_documents():

    results = collection.get(
        include=["metadatas"]
    )

    documents = {}

    for metadata in results["metadatas"]:

        document_id = metadata["document_id"]

        if document_id not in documents:

            documents[document_id] = {
                "document_id": document_id,
                "filename": metadata["filename"],
                "pages": set(),
                "chunks": 0
            }

        documents[document_id]["pages"].add(
            metadata["page"]
        )

        documents[document_id]["chunks"] += 1

    document_list = []

    for document in documents.values():

        document["pages"] = len(document["pages"])

        document_list.append(document)

    return {
        "total_documents": len(document_list),
        "documents": document_list
    }
    
@app.delete("/documents/{document_id}")
def delete_document(document_id: str):

    document = collection.get(
        where={"document_id": document_id},
        limit=1,
        include=["metadatas"]
    )

    if not document["ids"]:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    # Delete document embeddings
    collection.delete(
        where={"document_id": document_id}
    )
    
    clear_chat_history(document_id)

    # Delete uploaded PDF
    file_path = UPLOAD_DIR / f"{document_id}.pdf"

    file_path.unlink(missing_ok=True)

    return {
        "message": "Document deleted successfully",
        "document_id": document_id
    }

@app.get("/documents/{document_id}/pdf")
def view_document(document_id: UUID):

    file_path = UPLOAD_DIR / f"{document_id}.pdf"

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="PDF file not found."
        )

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "inline"
        }
    )    
    
    
@app.get("/documents/{document_id}/history")
def document_chat_history(document_id: str):

    document = collection.get(
        where={"document_id": document_id},
        limit=1,
        include=["metadatas"]
    )

    if not document["ids"]:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    messages = get_chat_history(document_id)

    return {
        "document_id": document_id,
        "total_messages": len(messages),
        "messages": messages
    }
    
    
@app.delete("/documents/{document_id}/history")
def delete_chat_history(document_id: str):

    document = collection.get(
        where={"document_id": document_id},
        limit=1,
        include=["metadatas"]
    )

    if not document["ids"]:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    deleted_count = clear_chat_history(document_id)

    return {
        "message": "Chat history cleared successfully.",
        "document_id": document_id,
        "deleted_messages": deleted_count
    }