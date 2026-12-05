import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  CloudUpload,
  FileText,
  FileUp,
  Layers,
  BrainCircuit,
  Database,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { uploadDocument } from "../services/api";
import type { Document } from "../types";

interface Props {
  onClose: () => void;
  onSuccess: (document: Document) => void;
}

const pipeline = [
  { name: "Extract", icon: FileText },
  { name: "Chunk", icon: Layers },
  { name: "Embed", icon: BrainCircuit },
  { name: "Index", icon: Database },
];

export default function UploadModal({
  onClose,
  onSuccess,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function validateFile(selectedFile: File) {
    setError("");
    setFile(null);

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Maximum file size is 10 MB.");
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload() {
    if (!file || uploading) return;

    setUploading(true);
    setError("");

    try {
      const response = await uploadDocument(file);
      onSuccess(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Document upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center
      justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={() => !uploading && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-surface border
        border-line rounded-2xl shadow-2xl p-6
        max-h-[90dvh] overflow-y-auto"
      >
        {/* Header */}

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl
          bg-accent/10 flex items-center justify-center">
            <FileUp className="text-accent" size={24} />
          </div>

          <div>
            <h2 id="upload-title"
              className="text-xl font-display font-semibold">
              Import document
            </h2>

            <p className="text-sm text-muted mt-1">
              Add knowledge to your workspace.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={uploading}
            aria-label="Close upload modal"
            className="ml-auto text-muted hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        {/* Hidden file input */}

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const selectedFile = e.target.files?.[0];

            if (selectedFile) validateFile(selectedFile);

            e.target.value = "";
          }}
        />

        {/* Drop zone */}

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!uploading) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);

            if (uploading) return;

            const droppedFile = e.dataTransfer.files[0];

            if (droppedFile) validateFile(droppedFile);
          }}
          className={`w-full border-2 border-dashed
          rounded-xl p-8 text-center transition-all
          ${
            dragging
              ? "border-accent bg-accent/10"
              : "border-line bg-canvas hover:border-accent/50"
          }`}
        >
          <CloudUpload
            size={42}
            className="mx-auto text-accent mb-4"
          />

          <h3 className="font-medium">
            Drag and drop your PDF
          </h3>

          <p className="text-sm text-muted mt-2">
            or click to browse your files
          </p>

          <span className="inline-block mt-4 px-3 py-1
          rounded-md bg-accent/10 text-accent
          text-[10px] font-mono">
            PDF · MAX 10 MB
          </span>
        </button>

        {/* Selected file */}

        {file && (
          <div className="flex items-center gap-3
          mt-4 p-3 border border-line rounded-xl
          bg-panel">
            <FileText
              size={24}
              className="text-accent shrink-0"
            />

            <div className="flex-1 min-w-0">
              <p className="text-sm truncate">
                {file.name}
              </p>

              <p className="text-xs text-muted mt-1">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>

            <button
              disabled={uploading}
              aria-label="Remove selected file"
              onClick={() => setFile(null)}
              className="text-muted hover:text-red-400"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Error message */}

        {error && (
          <div role="alert"
            className="mt-4 flex items-center gap-2
            bg-red-500/10 text-red-400
            rounded-lg p-3 text-sm">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Processing pipeline */}

        <div className="mt-6">
          <p className="text-[10px] font-mono
          tracking-widest text-muted mb-4">
            DOCUMENT PROCESSING PIPELINE
          </p>

          <div className="grid grid-cols-4 gap-2">
            {pipeline.map((step, index) => (
              <motion.div
                key={step.name}
                animate={
                  uploading
                    ? { opacity: [0.4, 1, 0.4] }
                    : { opacity: 1 }
                }
                transition={
                  uploading
                    ? {
                        duration: 1.6,
                        repeat: Infinity,
                        delay: index * 0.25,
                      }
                    : { duration: 0.2 }
                }
                className="flex flex-col items-center
                gap-2 p-3 border border-line rounded-lg"
              >
                <step.icon
                  size={21}
                  className={
                    uploading ? "text-accent" : "text-muted"
                  }
                />

                <span className="text-xs text-muted">
                  {step.name}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Upload button */}

        <button
          disabled={!file || uploading}
          onClick={handleUpload}
          className="w-full mt-6 bg-accent text-canvas
          font-semibold rounded-xl py-3 flex items-center
          justify-center gap-2 hover:brightness-110
          transition-all"
        >
          {uploading ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
              Processing document...
            </>
          ) : (
            <>
              <CloudUpload size={19} />
              Import & index document
            </>
          )}
        </button>

        {/* Privacy note */}

        <div className="flex items-center justify-center
        gap-2 mt-4 text-xs text-muted">
          <ShieldCheck size={14} />
          Private processing. Your files stay local.
        </div>
      </motion.div>
    </motion.div>
  );
}