import React from 'react';
import { 
  Settings, 
  Database, 
  Play, 
  Loader2, 
  TerminalSquare 
} from 'lucide-react';

export default function ConfiguratorForm({
  projectName,
  appName,
  rgName,
  planName,
  targetRegion,
  environmentTier,
  osType,
  skuName,
  workerCount,
  runtimeStack,
  databaseEngine,
  databaseName,
  autoExecute,
  currentStep,
  
  handleProjectNameChange,
  setAppName,
  setRgName,
  setRgTouched,
  setPlanName,
  setPlanTouched,
  setTargetRegion,
  handleEnvTierChange,
  setOsType,
  setSkuName,
  setSkuTouched,
  setWorkerCount,
  setRuntimeStack,
  setDatabaseEngine,
  setDatabaseName,
  setAutoExecute,
  
  generateConfiguration,
  executeTerraform
}) {
  return (
    <section className="lg:col-span-5 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-xl shadow-xl h-[704px] flex flex-col">
      
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4 shrink-0">
        <div className="flex items-center gap-2">
          <Settings className="h-4.5 w-4.5 text-indigo-400" />
          <h2 className="text-xs font-bold text-zinc-100 uppercase tracking-wider">
            Configurator Form
          </h2>
        </div>
        <div className="text-[10px] text-zinc-500 font-mono bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
          Azure Provider v3
        </div>
      </div>

      <div className="space-y-5 flex-1 overflow-y-auto pr-3 mt-4">
        
        {/* SECTION 1: Core Identifiers */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="h-1 w-1 bg-zinc-600 rounded-full"></span> 1. Core Identifiers
          </h3>

          {/* Project Name */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Project Name
            </label>
            <input 
              type="text" 
              value={projectName}
              onChange={(e) => handleProjectNameChange(e.target.value)}
              required
              placeholder="e.g. cloud-service-prod"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-mono"
            />
          </div>

          {/* App Name */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              App Name
            </label>
            <input 
              type="text" 
              value={appName}
              onChange={(e) => setAppName(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase())}
              required
              placeholder="e.g. backend-api"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-mono"
            />
          </div>
        </div>

        {/* SECTION 2: Custom Resource Naming */}
        <div className="pt-2 border-t border-zinc-800/60 space-y-4">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="h-1 w-1 bg-zinc-600 rounded-full"></span> 2. Custom Naming Override
          </h3>

          <div className="grid grid-cols-2 gap-4">
            {/* Resource Group Name */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Resource Group
              </label>
              <input 
                type="text" 
                value={rgName}
                onChange={(e) => {
                  setRgName(e.target.value);
                  setRgTouched(true);
                }}
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-mono"
              />
            </div>

            {/* App Plan Name */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                App Service Plan
              </label>
              <input 
                type="text" 
                value={planName}
                onChange={(e) => {
                  setPlanName(e.target.value);
                  setPlanTouched(true);
                }}
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-mono"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Service Plan Settings */}
        <div className="pt-2 border-t border-zinc-800/60 space-y-4">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="h-1 w-1 bg-zinc-600 rounded-full"></span> 3. Service Plan Properties
          </h3>

          {/* Target Region */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Target Region
            </label>
            <div className="relative">
              <select 
                value={targetRegion}
                onChange={(e) => setTargetRegion(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
              >
                <option value="East US">East US</option>
                <option value="West Europe">West Europe</option>
                <option value="Central India">Central India</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500">
                <svg className="fill-current h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Environment Tier */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Environment Tier
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleEnvTierChange('Development')}
                className={`relative flex items-center justify-center p-2.5 rounded-xl border text-[11px] font-bold uppercase cursor-pointer select-none transition-all focus:outline-none ${
                  environmentTier === 'Development' 
                    ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                    : 'bg-zinc-950 border-zinc-800/80 text-zinc-500 hover:border-zinc-700'
                }`}
              >
                Development
              </button>
              <button
                type="button"
                onClick={() => handleEnvTierChange('Production')}
                className={`relative flex items-center justify-center p-2.5 rounded-xl border text-[11px] font-bold uppercase cursor-pointer select-none transition-all focus:outline-none ${
                  environmentTier === 'Production' 
                    ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                    : 'bg-zinc-950 border-zinc-800/80 text-zinc-500 hover:border-zinc-700'
                }`}
              >
                Production
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* OS Type */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                OS Type
              </label>
              <div className="relative">
                <select 
                  value={osType}
                  onChange={(e) => setOsType(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="Linux">Linux</option>
                  <option value="Windows">Windows</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-500">
                  <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* SKU Pricing Override */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Service Plan SKU
              </label>
              <div className="relative">
                <select 
                  value={skuName}
                  onChange={(e) => {
                    setSkuName(e.target.value);
                    setSkuTouched(true);
                  }}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="F1">F1 (Free)</option>
                  <option value="B1">B1 (Basic Dev)</option>
                  <option value="S1">S1 (Standard)</option>
                  <option value="P1v2">P1v2 (Premium v2)</option>
                  <option value="P2v2">P2v2 (Premium v2 L)</option>
                  <option value="P3v2">P3v2 (Premium v3 XL)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-500">
                  <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Worker Count slider */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                Worker (Instance) Count
              </label>
              <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                {workerCount} {workerCount === 1 ? 'instance' : 'instances'}
              </span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={workerCount}
              onChange={(e) => setWorkerCount(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[9px] text-zinc-600 font-mono mt-1 px-0.5">
              <span>1 (Min)</span>
              <span>5</span>
              <span>10 (Max)</span>
            </div>
          </div>
        </div>

        {/* SECTION 4: Database / Runtime */}
        <div className="pt-2 border-t border-zinc-800/60 space-y-4">
          <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="h-1 w-1 bg-zinc-600 rounded-full"></span> 4. Additional Parameters
          </h3>

          <div className="grid grid-cols-2 gap-4">
            {/* Runtime Stack */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Runtime Stack
              </label>
              <div className="relative">
                <select 
                  value={runtimeStack}
                  onChange={(e) => setRuntimeStack(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="Node.js">Node.js</option>
                  <option value="Python">Python</option>
                  <option value="Docker">Docker</option>
                  <option value=".NET">.NET</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-500">
                  <svg className="fill-current h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Database Engine */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                DB Engine
              </label>
              <div className="relative">
                <select 
                  value={databaseEngine}
                  onChange={(e) => setDatabaseEngine(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  <option value="PostgreSQL">PostgreSQL</option>
                  <option value="MySQL">MySQL</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-500">
                  <svg className="fill-current h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Database Name */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
              Database Name
            </label>
            <input 
              type="text" 
              value={databaseName}
              onChange={(e) => setDatabaseName(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
              required
              placeholder="database name"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-mono"
            />
          </div>
        </div>

        {/* Execution Config */}
        <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] font-medium text-zinc-400">
            <input 
              type="checkbox" 
              checked={autoExecute}
              onChange={(e) => setAutoExecute(e.target.checked)}
              className="rounded border-zinc-800 bg-zinc-950 text-indigo-600 focus:ring-0 cursor-pointer h-3.5 w-3.5"
            />
            Auto-Execute Terraform Plan
          </label>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col gap-2">
          
          {/* Primary Pipeline Action */}
          <button 
            type="button"
            onClick={generateConfiguration}
            disabled={currentStep === 'generating' || currentStep === 'executing'}
            className="w-full relative overflow-hidden group flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-lg hover:shadow-indigo-500/25 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-xs focus:outline-none"
          >
            {currentStep === 'generating' || currentStep === 'executing' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing Pipeline...</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{autoExecute ? "Generate & Execute Plan" : "1. Generate Configuration"}</span>
              </>
            )}
          </button>

          {/* Secondary Execution Action (Available if file is generated and auto-execute is off) */}
          {!autoExecute && (
            <button 
              type="button"
              onClick={executeTerraform}
              disabled={currentStep !== 'execute_ready' && currentStep !== 'success' && currentStep !== 'error'}
              className="w-full flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-800/80 hover:text-white font-bold py-2 px-4 rounded-xl transition-all disabled:opacity-30 disabled:pointer-events-none text-xs focus:outline-none"
            >
              <TerminalSquare className="h-3.5 w-3.5 text-purple-400" />
              <span>2. Execute Terraform Apply</span>
            </button>
          )}

        </div>

      </div>
    </section>
  );
}
