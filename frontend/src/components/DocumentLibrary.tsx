
import { useState } from "react";

import {
  Plus,
  Search,
  FileText,
  Trash2,
} from "lucide-react";

import EngineMonitor from "./EngineMonitor";

import type { Document } from "../types";


interface Props {
  documents: Document[];
  selectedId: string | null;
  onSelect: (document: Document) => void;
  onUpload: () => void;
  onDelete: (id: string) => void;
}


export default function DocumentLibrary({
  documents,
  selectedId,
  onSelect,
  onUpload,
  onDelete,
}: Props) {

  const [search, setSearch] = useState("");

  const filteredDocuments = documents.filter((doc) =>
    doc.filename.toLowerCase().includes(search.toLowerCase())
  );

  return (

    <aside className="w-72 shrink-0 bg-surface
      border-r border-line flex flex-col min-h-0">

      {/* Library header */}

      <div className="p-5 shrink-0">

        <p className="text-[10px] font-mono
          tracking-[0.2em] text-muted mb-4">
          01 / DOCUMENT LIBRARY
        </p>

        <button
          onClick={onUpload}
          className="w-full flex items-center
          justify-center gap-2 bg-accent text-canvas
          font-semibold py-3 rounded-lg
          hover:brightness-110 transition"
        >
          <Plus size={18} />
          Import document
        </button>


        {/* Search documents */}

        <div className="mt-5 relative">

          <Search
            size={16}
            className="absolute left-3 top-3 text-muted"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find a document..."
            className="w-full bg-canvas border
            border-line rounded-lg py-2.5 pl-9 pr-3
            text-sm outline-none focus:border-accent/50"
          />

        </div>

      </div>


      {/* Document count */}

      <div className="px-5 flex items-center
        justify-between mb-3 shrink-0">

        <span className="text-xs text-muted">
          Indexed documents
        </span>

        <span className="text-xs font-mono text-accent">
          {String(documents.length).padStart(2, "0")}
        </span>

      </div>


      {/* Document list */}

      <div className="flex-1 min-h-0 overflow-y-auto
        px-3 space-y-2">

        {filteredDocuments.map((doc) => (

          <div
            key={doc.document_id}
            className={`group flex items-center
              rounded-lg border transition ${
                selectedId === doc.document_id
                  ? "bg-accent/10 border-accent/30"
                  : "bg-panel border-transparent hover:border-line"
              }`}
          >

            <button
              onClick={() => onSelect(doc)}
              className="flex items-center gap-3
              flex-1 min-w-0 p-3 text-left"
            >

              <div className="p-2 bg-accent/10
                rounded-lg text-accent">

                <FileText size={20} />

              </div>

              <div className="min-w-0">

                <p className="text-sm font-medium truncate">
                  {doc.filename}
                </p>

                <p className="text-[10px] text-muted mt-1">
                  {doc.pages} pages · {doc.chunks} chunks
                </p>

              </div>

            </button>


            {/* Delete document */}

            <button
              onClick={() => onDelete(doc.document_id)}
              title="Delete document"
              aria-label={`Delete ${doc.filename}`}
              className="p-2 mr-1 text-muted
              hover:text-red-400"
            >
              <Trash2 size={15} />
            </button>

          </div>

        ))}


        {/* Empty state */}

        {filteredDocuments.length === 0 && (

          <p className="text-sm text-muted
            text-center py-8">

            No documents found.

          </p>

        )}

      </div>


      {/* Live engine monitoring */}

      <div className="p-3 border-t border-line
        shrink-0 max-h-[45%] overflow-y-auto">

        <EngineMonitor />

      </div>

    </aside>

  );

}
