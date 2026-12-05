export interface Document {
  document_id: string;
  filename: string;
  pages: number;
  chunks: number;
}

export interface Source {
  filename: string;
  page: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export interface ChatResponse {
  document_id: string;
  question: string;
  answer: string;
  sources: Source[];
}

export interface DocumentListResponse {
  total_documents: number;
  documents: Document[];
}

export interface UploadResponse extends Document {
  message: string;
  status: string;
}


export type StreamEvent =
  | {
      type: "status";
      message: string;
    }
  | {
      type: "delta";
      content: string;
    }
  | {
      type: "final";
      answer: string;
      sources: Source[];
    }
  | {
      type: "error";
      message: string;
    };

export interface ChatHistoryResponse {
  document_id: string;
  total_messages: number;
  messages: Message[];
}

export interface ClearHistoryResponse {
  message: string;
  document_id: string;
  deleted_messages: number;
}


export interface EngineStatus {
  status: "healthy" | "unhealthy";

  ollama: {
    connected: boolean;
    ready: boolean;
    installed_models: string[];
    missing_models: string[];
  };

  runtime: {
    available: boolean;
    loaded_models: {
      name: string;
      size_mb: number;
      expires_at: string | null;
    }[];
  };

  vector_database: {
    connected: boolean;
    total_chunks: number | null;
  };
}
