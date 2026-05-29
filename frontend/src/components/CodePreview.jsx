import React from 'react';
import { Code2, FileCode } from 'lucide-react';
import HighlightedJson from './HighlightedJson';

export default function CodePreview({ frontendPayload, backendTerraformPreview }) {
  return (
    <div className="">
      
      {/* Live Preview Panel 1: Frontend Payload */}
      {/* <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl flex flex-col">
        <div className="bg-zinc-900/60 border-b border-zinc-800/80 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-500/10 p-1 rounded-lg border border-indigo-500/25">
              <Code2 className="h-3.5 w-3.5 text-indigo-400" />
            </div>
            <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider font-mono">
              FE Payload JSON
            </span>
          </div>
          <span className="text-[9px] text-indigo-500/80 font-mono">POST payload</span>
        </div>
        <div className="bg-zinc-950 overflow-y-auto h-[240px] border-b border-zinc-900">
          <HighlightedJson data={frontendPayload} />
        </div>
      </div> */}

      {/* Live Preview Panel 2: Mapped Backend tf.json */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl flex flex-col">
        <div className="bg-zinc-900/60 border-b border-zinc-800/80 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-purple-500/10 p-1 rounded-lg border border-purple-500/25">
              <FileCode className="h-3.5 w-3.5 text-purple-400" />
            </div>
            <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wider font-mono">
              Mapped main.tf.json
            </span>
          </div>
          <span className="text-[9px] text-purple-500/80 font-mono">Terraform Config</span>
        </div>
        <div className="bg-zinc-950 overflow-y-auto h-[240px] border-b border-zinc-900">
          <HighlightedJson data={backendTerraformPreview} />
        </div>
      </div>

    </div>
  );
}
