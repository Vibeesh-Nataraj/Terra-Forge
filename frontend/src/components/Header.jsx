import React from 'react';
import { Cloud, ToggleLeft, ToggleRight } from 'lucide-react';

export default function Header({ dryRun, setDryRun, currentStep }) {
  return (
    <header className="border-b border-zinc-900 bg-zinc-950/60 backdrop-blur-md sticky top-0 z-50 px-8 py-4">
      <div className="mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
            <Cloud className="h-6 w-6 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent m-0">
              Terra Forge
            </h1>
            <p className="text-[11px] text-zinc-500 font-medium">Internal Developer Infrastructure Provisioner</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          {/* Dry Run / Simulated Switch */}
          <div className="flex items-center gap-2.5 bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Dry Run Simulator</span>
            <button 
              type="button"
              onClick={() => setDryRun(!dryRun)}
              className="text-indigo-400 hover:text-indigo-300 focus:outline-none transition-colors"
              title="Mock execution output if you don't have local Terraform CLI installed"
            >
              {dryRun ? (
                <ToggleRight className="h-6 w-6 text-indigo-500 fill-indigo-500/20" />
              ) : (
                <ToggleLeft className="h-6 w-6 text-zinc-600" />
              )}
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <span className="flex h-2 w-2 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                currentStep === 'executing' || currentStep === 'generating' ? 'bg-amber-400' : 'bg-emerald-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                currentStep === 'executing' || currentStep === 'generating' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}></span>
            </span>
            <span className="text-xs text-zinc-400 font-mono">Backend: Connected</span>
          </div>
        </div>
      </div>
    </header>
  );
}
