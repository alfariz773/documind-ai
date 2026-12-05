import { useEffect, useState } from "react";


import TopBar from "./components/TopBar";
import DocumentLibrary from "./components/DocumentLibrary";
import DocumentCanvas from "./components/DocumentCanvas";
import { AnimatePresence } from "framer-motion";
import UploadModal from "./components/UploadModal";
import IntelligencePanel from "./components/IntelligencePanel";

import {
  getDocuments,
  deleteDocument,
} from "./services/api";

import type { Document } from "./types";

function App() {

  const [activePage, setActivePage] = useState(1);
  const [navigationId, setNavigationId] = useState(0);

  const [showUploadModal, setShowUploadModal] =
    useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);

  const [selectedDocument, setSelectedDocument] =
    useState<Document | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {

    getDocuments()
      .then((data) => {

        setDocuments(data.documents);

        if (data.documents.length > 0) {
          setSelectedDocument(data.documents[0]);
        }

      })
      .catch((err) => setError(err.message));

  }, []);

  async function handleDelete(id: string) {

    if (!window.confirm("Delete this document permanently?")) {
      return;
    }

    try {

      await deleteDocument(id);

      const remaining = documents.filter(
        (doc) => doc.document_id !== id
      );

      setDocuments(remaining);

      if (selectedDocument?.document_id === id) {
        setSelectedDocument(remaining[0] || null);
      }

      setError("");

    } catch (err) {

      setError(
        err instanceof Error ? err.message : "Deletion failed."
      );

    }

  }
  async function handleUploadClose() {
    setShowUploadModal(false);

    try {
      const data = await getDocuments();
      setDocuments(data.documents);

      const newlyAdded = data.documents.find(
        (document) => !documents.some((existing) => existing.document_id === document.document_id)
      );

      if (newlyAdded) {
        setSelectedDocument(newlyAdded);
      } else if (
        selectedDocument &&
        !data.documents.some((document) => document.document_id === selectedDocument.document_id)
      ) {
        setSelectedDocument(data.documents[0] || null);
      }

      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to refresh documents.");
    }
  }

  function handleUploadSuccess(document: Document) {
  setDocuments((previous) => [
    ...previous.filter(
      (item) => item.document_id !== document.document_id
    ),
    document,
  ]);

  setSelectedDocument(document);
  setShowUploadModal(false);
  setError("");
  }

  function handleSourceClick(page: number) {
  setActivePage(page);
  setNavigationId((previous) => previous + 1);
}

function handleDocumentSelect(document: Document) {
  setSelectedDocument(document);
  setActivePage(1);
}

  return (

    <div className="h-dvh flex flex-col overflow-hidden bg-canvas text-foreground">
      <AnimatePresence>
  {showUploadModal && (
   <UploadModal
  onClose={handleUploadClose}
  onSuccess={handleUploadSuccess}
/>
  )}
</AnimatePresence>
      <TopBar />

      {error && (
        <div className="bg-red-500/10 text-red-400 text-sm px-5 py-3">
          {error}
        </div>
      )}

      <main className="flex flex-1 min-h-0">

        <DocumentLibrary
          documents={documents}
          selectedId={selectedDocument?.document_id || null}
          onSelect={handleDocumentSelect}
          onUpload={() => setShowUploadModal(true)}
          onDelete={handleDelete}
        />

        <DocumentCanvas
          document={selectedDocument}
          activePage={activePage}
          navigationId={navigationId}
        />

        <IntelligencePanel
          key={selectedDocument?.document_id || "empty"}
          document={selectedDocument}
          onSourceClick={handleSourceClick}
        />

      </main>

    </div>

  );
}

export default App;