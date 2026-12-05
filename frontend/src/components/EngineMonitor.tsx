
import { useEffect, useState } from "react";

import {
  Activity,
  Cpu,
  BrainCircuit,
  Database,
  Layers,
  RefreshCw,
  LoaderCircle
} from "lucide-react";

import { getEngineStatus } from "../services/api";
import type { EngineStatus } from "../types";


export default function EngineMonitor() {

  const [engine, setEngine] =
    useState<EngineStatus | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {

    const controller = new AbortController();
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    async function checkEngine() {

      try {

        const result = await getEngineStatus(
          controller.signal
        );

        if (!active) return;

        setEngine(result);
        setError("");

      } catch {

        if (!active) return;

        setEngine(null);
        setError("Backend unavailable");

      } finally {

        if (active) {

          setLoading(false);

          timer = setTimeout(
            checkEngine,
            10000
          );

        }
      }
    }

    checkEngine();

    return () => {

      active = false;
      controller.abort();
      clearTimeout(timer);

    };

  }, []);


  const healthy = engine?.status === "healthy";

  const graniteInstalled =
    engine?.ollama.installed_models.includes(
      "granite3.3:2b"
    ) ?? false;

  const embeddingInstalled =
    engine?.ollama.installed_models.includes(
      "nomic-embed-text:latest"
    ) ?? false;


  const services = [
    {
      name: "Ollama Engine",
      icon: Cpu,
      ready: engine?.ollama.connected ?? false,
      label: "Connected"
    },
    {
      name: "Granite 3.3 2B",
      icon: BrainCircuit,
      ready: graniteInstalled,
      label: "Installed"
    },
    {
      name: "Nomic Embeddings",
      icon: Layers,
      ready: embeddingInstalled,
      label: "Installed"
    },
    {
      name: "ChromaDB",
      icon: Database,
      ready: engine?.vector_database.connected ?? false,
      label: "Connected"
    }
  ];


  return (

    <div className="border border-line rounded-xl
      bg-surface p-4 space-y-4">

      {/* Header */}

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-2">

          <Activity
            size={16}
            className="text-accent"
          />

          <span className="text-[10px] font-mono
            tracking-widest text-muted">
            ENGINE MONITOR
          </span>

        </div>

        <span className={`text-[10px] px-2 py-1
          rounded-full ${
            loading
              ? "bg-yellow-500/10 text-yellow-400"
              : healthy
                ? "bg-accent/10 text-accent"
                : "bg-red-500/10 text-red-400"
          }`}>

          {loading
            ? "Checking"
            : healthy
              ? "Healthy"
              : "Unavailable"}

        </span>

      </div>


      {loading ? (

        <div className="flex items-center
          gap-2 text-xs text-muted">

          <LoaderCircle
            size={14}
            className="animate-spin"
          />

          Checking AI services...

        </div>

      ) : (

        <>

          {error && (

            <p className="text-xs text-red-400">
              {error}
            </p>

          )}


          {/* Service status */}

          <div className="space-y-3">

            {services.map(service => {

              const Icon = service.icon;

              return (

                <div
                  key={service.name}
                  className="flex items-center gap-2"
                >

                  <Icon
                    size={14}
                    className="text-muted shrink-0"
                  />

                  <span className="text-xs text-muted">
                    {service.name}
                  </span>

                  <span className={`ml-auto text-[10px]
                    ${
                      service.ready
                        ? "text-accent"
                        : "text-red-400"
                    }`}>

                    {!engine
                      ? "Unknown"
                      : service.ready
                        ? service.label
                        : "Unavailable"}

                  </span>

                </div>

              );

            })}

          </div>


          {/* Vector database statistics */}

          <div className="border-t border-line pt-3
            flex items-center justify-between">

            <div>

              <p className="text-[10px] text-muted">
                INDEXED CHUNKS
              </p>

              <p className="text-xl font-mono mt-1">

                {engine?.vector_database.total_chunks
                  ?? "—"}

              </p>

            </div>

            <Database
              size={24}
              className="text-accent/40"
            />

          </div>


          {/* Loaded models */}

          {engine?.runtime.available && (

            <div className="border-t border-line pt-3">

              <p className="text-[10px] text-muted mb-2">
                LOADED MODELS
              </p>

              {engine.runtime.loaded_models.length === 0
                ? (

                  <p className="text-xs text-muted">
                    No models currently loaded
                  </p>

                ) : (

                  engine.runtime.loaded_models.map(model => (

                    <div
                      key={model.name}
                      className="flex justify-between
                      gap-2 text-[10px] mb-2"
                    >

                      <span className="text-accent truncate">
                        {model.name}
                      </span>

                      <span className="text-muted shrink-0">
                        {model.size_mb.toFixed(0)} MB
                      </span>

                    </div>

                  ))

                )}

            </div>

          )}

        </>

      )}


      <div className="flex items-center gap-2
        text-[9px] text-muted border-t border-line pt-3">

        <RefreshCw size={11} />

        Refreshes every 10 seconds

      </div>

    </div>

  );

}
