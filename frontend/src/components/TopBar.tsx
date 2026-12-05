import { BrainCircuit, Cpu, ShieldCheck } from "lucide-react";

export default function TopBar() {
  return (
    <header className="h-16 shrink-0 border-b border-line bg-surface flex items-center justify-between px-6">

      <div className="flex items-center gap-3">

        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-canvas">
          <BrainCircuit size={24} />
        </div>

        <div>
          <h1 className="font-display text-xl font-bold tracking-tight">
            documind<span className="text-accent">.</span>
          </h1>

          <p className="text-[9px] tracking-[0.2em] text-muted uppercase">
            Document Intelligence
          </p>
        </div>

      </div>

      <div className="hidden md:flex items-center gap-2 text-xs text-muted font-mono">
        WORKSPACE
        <span>/</span>
        <span className="text-foreground">DOCUMENT LAB</span>
      </div>

      <div className="flex items-center gap-5">

        <div className="hidden sm:flex items-center gap-2 text-xs text-muted">
          <Cpu size={15} />
          Granite 3.3 2B
        </div>

        <div className="flex items-center gap-2 bg-accent/5 border border-accent/20 rounded-full px-3 py-2">
          <ShieldCheck size={14} className="text-accent" />
          <span className="text-xs text-accent">
            Local AI
          </span>
        </div>

      </div>

    </header>
  );
}