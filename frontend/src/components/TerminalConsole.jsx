import React, { useEffect, useRef } from 'react';
import { Terminal, Trash2 } from 'lucide-react';

export default function TerminalConsole({ terminalLogs, handleClearLogs, dryRun, currentStep }) {
  const terminalEndRef = useRef(null);

  // Auto scroll terminal logs on content change
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  return (
    <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl flex flex-col">
      <div className="bg-zinc-900/60 border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500/10 p-1 rounded-lg border border-emerald-500/25">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider font-mono">
            Terraform Console Output
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={handleClearLogs}
            className="flex items-center gap-1.5 text-[9px] font-bold font-mono text-zinc-500 hover:text-zinc-300 transition-colors uppercase focus:outline-none"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
          <div className="h-3 w-px bg-zinc-800"></div>
          <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 px-2 py-0.5 rounded text-[9px] font-mono text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            {dryRun ? 'DRYRUN_SIM' : 'REAL_CLI'}
          </div>
        </div>
      </div>
      <div className="bg-zinc-950/90 font-mono text-xs md:text-xs text-zinc-300 p-4 h-[350px] overflow-y-auto flex flex-col text-left leading-relaxed">
        <pre className="whitespace-pre-wrap flex-1 select-text selection:bg-zinc-800">
          {terminalLogs}
          {/* Cursor blink */}
          {(currentStep === 'executing' || currentStep === 'generating') && (
            <span className="inline-block w-2 h-4 bg-indigo-500 ml-1 animate-ping"></span>
          )}
        </pre>
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
