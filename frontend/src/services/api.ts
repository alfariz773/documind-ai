import type { StreamEvent } from "../types";
import type { EngineStatus } from "../types";
import type {
  ChatHistoryResponse,
  ClearHistoryResponse
} from "../types";
import type {
  DocumentListResponse,
  ChatResponse,
  UploadResponse,
} from "../types";

const API_URL = "http://127.0.0.1:8000";

// Handle API responses
async function handleResponse<T>(
  response: Response
): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      typeof error?.detail === "string"
        ? error.detail
        : "Something went wrong."
    );
  }

  return response.json();
}

// Get all documents
export async function getDocuments() {
  const response = await fetch(`${API_URL}/documents`);

  return handleResponse<DocumentListResponse>(response);
}

// Upload PDF
export async function uploadDocument(file: File) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  return handleResponse<UploadResponse>(response);
}

// Ask AI a question
export async function sendMessage(
  documentId: string,
  question: string
) {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      document_id: documentId,
      question: question,
    }),
  });

  return handleResponse<ChatResponse>(response);
}

// Delete document
export async function deleteDocument(documentId: string) {
  const response = await fetch(
    `${API_URL}/documents/${encodeURIComponent(documentId)}`,
    {
      method: "DELETE",
    }
  );

  return handleResponse<{
    message: string;
    document_id: string;
  }>(response);
}


export async function getEngineStatus(
  signal?: AbortSignal
): Promise<EngineStatus> {

  const response = await fetch(
    `${API_URL}/health`,
    { signal }
  );

  if (response.status !== 200 && response.status !== 503) {
    throw new Error("Unable to check engine status.");
  }

  return await response.json();
}


export async function streamMessage(
  documentId: string,
  question: string,
  onEvent: (event: StreamEvent) => void,
  signal?: AbortSignal
): Promise<void> {

  const response = await fetch(
    `${API_URL}/chat/stream`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        document_id: documentId,
        question: question,
      }),
      signal,
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(
      () => null
    );

    throw new Error(
      error?.detail || "Streaming request failed."
    );
  }

  if (!response.body) {
    throw new Error("Response stream unavailable.");
  }

  const reader = response.body.getReader();

  const decoder = new TextDecoder();

  let buffer = "";
  let completed = false;

  function processLine(line: string) {

    if (!line.trim()) return;

    const event: StreamEvent = JSON.parse(line);

    if (event.type === "error") {
      throw new Error(event.message);
    }

    onEvent(event);

    if (event.type === "final") {
      completed = true;
    }
  }

  try {

    while (true) {

      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, {
        stream: true,
      });

      const lines = buffer.split("\n");

      buffer = lines.pop() ?? "";

      for (const line of lines) {
        processLine(line);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processLine(buffer);
    }

    if (!completed) {
      throw new Error(
        "AI response was interrupted."
      );
    }

  } finally {

    try {
      await reader.cancel();
    } catch {
      // The stream may already be closed.
    }

    reader.releaseLock();
  }
}


export async function getChatHistory(
  documentId: string
): Promise<ChatHistoryResponse> {

  const response = await fetch(
    `${API_URL}/documents/${encodeURIComponent(documentId)}/history`
  );

  return handleResponse<ChatHistoryResponse>(response);
}


export async function clearChatHistory(
  documentId: string
): Promise<ClearHistoryResponse> {

  const response = await fetch(
    `${API_URL}/documents/${encodeURIComponent(documentId)}/history`,
    {
      method: "DELETE"
    }
  );

  return handleResponse<ClearHistoryResponse>(response);
}
