# DocuMind AI

**Local AI-Powered Document Intelligence System**

DocuMind AI is a full-stack document intelligence application that enables users to upload PDF documents, ask natural-language questions, and receive context-aware answers with page-level source citations.

The application implements a custom Retrieval-Augmented Generation (RAG) pipeline without LangChain or paid AI APIs. All AI inference runs locally through Ollama.

## Key Features

- PDF document upload, validation and text extraction
- Custom text chunking and embedding pipeline
- Persistent ChromaDB vector storage
- Hybrid search combining semantic retrieval and BM25
- Reciprocal Rank Fusion (RRF)
- Conversational memory and contextual query rewriting
- Structured AI responses with page-level citations
- Real-time answer streaming
- Client-side stop generation control
- Persistent SQLite chat history
- Interactive PDF preview and citation navigation
- Live AI engine health monitoring
- Modern Neural Workspace interface

## Technology Stack

| Category | Technologies |
|---|---|
| Backend | Python, FastAPI, Uvicorn |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, Framer Motion |
| AI Runtime | Ollama |
| Language Model | IBM Granite 3.3 2B |
| Embedding Model | Nomic Embed Text |
| Vector Database | ChromaDB |
| Chat Storage | SQLite |
| PDF Processing | PyMuPDF |
| Retrieval | Semantic Search, BM25, RRF |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[FastAPI Backend]
    B --> C[PDF Processing]
    C --> D[Text Chunking]
    D --> E[Nomic Embeddings]
    E --> F[ChromaDB]
    B --> G[Query Rewriting]
    G --> H[Hybrid Search]
    F --> H
    H --> I[Context Construction]
    I --> J[Granite LLM]
    J --> K[Response and Citation Validation]
    K --> L[Streaming Response]
    L --> A
    B <--> M[SQLite Chat History]
```

## How RAG Works

1. The user uploads a PDF document.
2. PyMuPDF extracts text with page metadata.
3. Extracted text is divided into overlapping chunks.
4. Nomic Embed Text converts chunks into vector embeddings.
5. ChromaDB stores embeddings, text and metadata.
6. User questions are resolved using conversation history when necessary.
7. Semantic search and BM25 retrieve relevant chunks.
8. Reciprocal Rank Fusion combines retrieval rankings.
9. Retrieved context is supplied to the local language model.
10. The generated answer is streamed to the frontend and supporting source IDs are resolved into page-level citations.

## Getting Started

### Prerequisites

- Python 3.12
- Node.js and npm compatible with the frontend dependencies
- Ollama
- Git
- Sufficient RAM and storage for local AI inference

### Clone the Repository

```bash
git clone https://github.com/alfariz773/documind-ai.git
cd documind-ai
```

### Install AI Models

```bash
ollama pull granite3.3:2b
ollama pull nomic-embed-text
```

Start Ollama if it is not already running:

```bash
ollama serve
```

### Backend Setup (Windows)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend URL: http://127.0.0.1:8000

Swagger API documentation: http://127.0.0.1:8000/docs

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Frontend URL: http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API status |
| GET | /health | Engine health monitoring |
| POST | /upload | Upload and index a PDF |
| POST | /chat | Generate an answer |
| POST | /chat/stream | Stream an AI response |
| GET | /documents | List indexed documents |
| DELETE | /documents/{id} | Delete a document |
| GET | /documents/{id}/pdf | Preview a PDF |
| GET | /documents/{id}/history | Retrieve conversation history |
| DELETE | /documents/{id}/history | Clear conversation history |

## Project Structure

```text
documind-ai/
├── backend/
│   ├── app/
│   │   ├── services/
│   │   ├── main.py
│   │   ├── database.py
│   │   └── schemas.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
├── .gitignore
└── README.md
```

## Privacy and Validation

- Local AI inference without paid external LLM APIs
- PDF file signature validation
- Maximum upload size of 10 MB
- Maximum document length of 100 pages
- Password-protected and unreadable PDF rejection
- Uploaded documents and local databases excluded from version control
- Document-scoped retrieval and conversation history

## Testing and Evaluation

Development testing included:

- Retrieval benchmark: 7/7 test questions
- Answer and citation benchmark: 9/9 test cases
- Persistent chat history: 6/6 manual tests
- Engine monitoring: 7/7 manual tests
- Final end-to-end acceptance testing: 15/15 manual tests
- Successful TypeScript and Vite production build
- Successful Python dependency compatibility check

These results represent limited development benchmarks and manual acceptance tests, not comprehensive accuracy or security guarantees.

## Current Limitations

- Text-based PDFs only; scanned documents require OCR support.
- AI response speed depends on available hardware.
- Small local language models may produce inaccurate answers.
- Source validation does not guarantee complete factual accuracy.
- Client-side cancellation may not immediately terminate backend inference.
- Authentication and multi-user access controls are not implemented.

DocuMind AI is designed as a local development and portfolio application, not a production-ready public SaaS service.

## Future Improvements

- OCR support for scanned documents
- Multi-document question answering
- Advanced retrieval and reranking
- Automated evaluation and regression testing
- Authentication and access control
- Docker-based deployment
- Improved inference performance

## Author

**Alfariz A**

Software Developer | Applied AI and RAG Development

GitHub: https://github.com/alfariz773

---

Built as a hands-on AI engineering project exploring local LLMs, retrieval systems, vector databases and full-stack application development.
