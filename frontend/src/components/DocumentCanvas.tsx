import {
  FileText,
  ExternalLink,
  ScanLine,
  LocateFixed,
} from "lucide-react";

import type { Document } from "../types";

interface Props {
  document: Document | null;
  activePage: number;
  navigationId: number;
}

export default function DocumentCanvas({
  document,
  activePage,
  navigationId,
}: Props) {
  const pdfUrl = document
    ? `http://127.0.0.1:8000/documents/${encodeURIComponent(
        document.document_id
      )}/pdf`
    : "";

  const canPreview =
    document && document.document_id !== "sample_document";

  const viewerUrl =
    `${pdfUrl}#page=${activePage}&toolbar=0`;

  return (
    <section className="flex-1 min-w-0 min-h-0
      flex flex-col bg-canvas">

      {/* Canvas header */}

      <div className="h-16 shrink-0 border-b
        border-line px-5 flex items-center
        justify-between gap-3">

        <div className="min-w-0">

          <p className="text-[10px] tracking-[0.2em]
            font-mono text-muted">
            02 / DOCUMENT CANVAS
          </p>

          <h2 className="text-sm font-medium mt-1 truncate">
            {document?.filename || "No document selected"}
          </h2>

        </div>

        {canPreview && (
          <a
            href={`${pdfUrl}#page=${activePage}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Open PDF"
            className="p-2 border border-line rounded-lg
            text-muted hover:text-accent"
          >
            <ExternalLink size={17} />
          </a>
        )}

      </div>

      {/* Source navigation status */}

      {canPreview && (
        <div className="flex items-center gap-2
          px-5 py-2 border-b border-line
          bg-surface shrink-0">

          <LocateFixed
            size={14}
            className="text-accent"
          />

          <span className="text-xs text-muted">
            Target page
          </span>

          <span className="text-xs text-accent
            font-mono">
            {String(activePage).padStart(2, "0")}
          </span>

          <span className="ml-auto text-[9px]
            tracking-widest font-mono text-muted">
            SOURCE NAVIGATION
          </span>

        </div>
      )}

      {/* PDF viewer */}

      <div className="flex-1 min-h-0 p-5 relative
        bg-[radial-gradient(#26332c_1px,transparent_1px)]
        bg-size-[20px_20px]">

        {canPreview ? (

          <iframe
            key={`${document.document_id}-${activePage}-${navigationId}`}
            src={viewerUrl}
            title={document.filename}
            className="w-full h-full rounded-lg
            border border-line bg-white"
          />

        ) : (

          <div className="h-full flex flex-col
            items-center justify-center text-center">

            <div className="w-24 h-24 border
              border-line rounded-3xl flex
              items-center justify-center
              bg-surface relative">

              <FileText
                size={38}
                className="text-muted"
              />

              <ScanLine
                size={24}
                className="absolute -bottom-2
                -right-2 text-accent"
              />

            </div>

            <h3 className="mt-6 text-lg font-display">
              {document
                ? "Preview unavailable"
                : "Your document canvas"}
            </h3>

            <p className="mt-2 text-sm text-muted
              max-w-xs">

              {document
                ? "Upload this PDF through the application to enable preview."
                : "Select a document from your library to begin exploring."}

            </p>

          </div>

        )}

      </div>

      {/* Document statistics */}

      {document && (
        <div className="border-t border-line px-5
          py-3 flex items-center gap-4
          text-xs font-mono text-muted">

          <span>PAGES: {document.pages}</span>

          <span>CHUNKS: {document.chunks}</span>

          <span className="ml-auto text-accent">
            INDEXED
          </span>

        </div>
      )}

    </section>
  );
}