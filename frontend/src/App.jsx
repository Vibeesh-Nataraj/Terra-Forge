import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Layers
} from 'lucide-react';

// Import child components
import Header from './components/Header';
import ConfiguratorForm from './components/ConfiguratorForm';
import CodePreview from './components/CodePreview';
import TerminalConsole from './components/TerminalConsole';

function App() {
  // Form State Inputs
  const [projectName, setProjectName] = useState('cloud-app-prod');
  const [targetRegion, setTargetRegion] = useState('East US');
  const [environmentTier, setEnvironmentTier] = useState('Production');
  const [appName, setAppName] = useState('web-portal');
  const [runtimeStack, setRuntimeStack] = useState('Node.js');
  
  // Custom plan fields (controlled with touched states for intelligent auto-populating)
  const [rgName, setRgName] = useState('cloud-app-prod-rg');
  const [rgTouched, setRgTouched] = useState(false);
  
  const [planName, setPlanName] = useState('cloud-app-prod-plan');
  const [planTouched, setPlanTouched] = useState(false);
  
  const [osType, setOsType] = useState('Linux');
  
  const [skuName, setSkuName] = useState('P1v2');
  const [skuTouched, setSkuTouched] = useState(false);
  
  const [workerCount, setWorkerCount] = useState(1);

  // Database Settings
  const [databaseEngine, setDatabaseEngine] = useState('PostgreSQL');
  const [databaseName, setDatabaseName] = useState('portal_db');

  // Dry Run Mode (Default to true for easy demo out of the box)
  const [dryRun, setDryRun] = useState(true);

  // Auto Execution Pipeline Option
  const [autoExecute, setAutoExecute] = useState(true);

  // Pipeline execution state
  const [currentStep, setCurrentStep] = useState('idle'); // idle | generating | execute_ready | executing | success | error
  const [statusMessage, setStatusMessage] = useState('');
  const [generatedFilePath, setGeneratedFilePath] = useState('');
  const [terminalLogs, setTerminalLogs] = useState('Terra Forge CLI ready. Configure your infrastructure to deploy.\n');

  // Sync Resource Group & App Plan Name when Project Name changes (unless overridden by user)
  const handleProjectNameChange = (val) => {
    const cleanVal = val.replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
    setProjectName(cleanVal);
    
    if (!rgTouched) {
      setRgName(cleanVal ? `${cleanVal}-rg` : '');
    }
    if (!planTouched) {
      setPlanName(cleanVal ? `${cleanVal}-plan` : '');
    }
  };

  // Sync default SKU when Environment changes (unless overridden by user)
  const handleEnvTierChange = (tier) => {
    setEnvironmentTier(tier);
    if (!skuTouched) {
      setSkuName(tier === 'Development' ? 'B1' : 'P1v2');
    }
  };

  // Compile Frontend Payload
  const frontendPayload = useMemo(() => {
    return {
      projectName,
      targetRegion,
      environmentTier,
      appName,
      runtimeStack,
      rgName,
      planName,
      osType,
      skuName,
      workerCount,
      databaseEngine,
      databaseName
    };
  }, [
    projectName, targetRegion, environmentTier, appName, runtimeStack,
    rgName, planName, osType, skuName, workerCount, databaseEngine, databaseName
  ]);

  // Compile Backend Terraform Preview
  const backendTerraformPreview = useMemo(() => {
    const finalRg = rgName || `${projectName || 'unnamed'}-rg`;
    const finalPlan = planName || `${projectName || 'unnamed'}-plan`;
    const finalSku = skuName || (environmentTier === 'Development' ? 'B1' : 'P1v2');
    const finalOs = osType || 'Linux';
    const finalWorkers = parseInt(workerCount, 10) || 1;

    return {
      provider: {
        azurerm: { features: {} }
      },
      resource: {
        azurerm_resource_group: {
          app_rg: {
            name: finalRg,
            location: targetRegion || 'East US'
          }
        },
        azurerm_service_plan: {
          app_plan: {
            name: finalPlan,
            location: targetRegion || 'East US',
            resource_group_name: "${azurerm_resource_group.app_rg.name}",
            os_type: finalOs,
            sku_name: finalSku,
            worker_count: finalWorkers
          }
        }
      }
    };
  }, [projectName, targetRegion, environmentTier, rgName, planName, osType, skuName, workerCount]);

  // Step 1: Generate Configuration File
  const generateConfiguration = async () => {
    setCurrentStep('generating');
    setStatusMessage('Generating Terraform JSON configuration schema...');
    setTerminalLogs(prev => prev + `\n[System] Generating main.tf.json for project "${projectName}"...\n`);

    try {
      const response = await fetch('http://localhost:5001/api/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(frontendPayload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setGeneratedFilePath(data.filePath);
        setTerminalLogs(prev => prev + `[System Success] Mapped schema saved to backend local workspace:\n-> ${data.filePath}\n`);
        
        if (autoExecute) {
          await executeTerraform();
        } else {
          setCurrentStep('execute_ready');
          setStatusMessage('Configuration generated successfully. Ready to execute Terraform.');
        }
      } else {
        setCurrentStep('error');
        setStatusMessage(data.message || 'Generation failed.');
        setTerminalLogs(prev => prev + `[System Error] Generation failed: ${data.message}\n`);
      }
    } catch (err) {
      setCurrentStep('error');
      setStatusMessage('Network error generating configuration.');
      setTerminalLogs(prev => prev + `[System Error] Failed to connect to server: ${err.message}\n`);
    }
  };

  // Step 2: Execute Terraform (init & apply) with Chunked Log Streaming
  const executeTerraform = async () => {
    setCurrentStep('executing');
    setStatusMessage(dryRun ? 'Simulating Terraform CLI provision...' : 'Running Terraform CLI provision on backend...');
    setTerminalLogs(prev => prev + `\n[System] Connecting stream to CLI execution API...\n`);

    try {
      const response = await fetch('http://localhost:5001/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...frontendPayload,
          dryRun
        })
      });

      if (!response.body) {
        throw new Error('ReadableStream not supported by backend response.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      
      setTerminalLogs(prev => prev + `[System] Stream opened. Capturing output...\n`);

      let exitWithError = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        
        setTerminalLogs(prev => {
          const updated = prev + chunk;
          if (updated.includes('[Error]')) {
            exitWithError = true;
          }
          return updated;
        });
      }

      if (exitWithError) {
        setCurrentStep('error');
        setStatusMessage('Terraform execution completed with errors.');
      } else {
        setCurrentStep('success');
        setStatusMessage('Infrastructure provisioned successfully.');
      }

    } catch (err) {
      setCurrentStep('error');
      setStatusMessage('Failed to execute Terraform command.');
      setTerminalLogs(prev => prev + `[System Error] Stream failure: ${err.message}\n`);
    }
  };

  // Clear Terminal Output
  const handleClearLogs = () => {
    setTerminalLogs('Terra Forge CLI logs cleared.\n');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-indigo-500 selection:text-white antialiased font-sans">
      
      {/* Top Header Section */}
      <Header 
        dryRun={dryRun} 
        setDryRun={setDryRun} 
        currentStep={currentStep} 
      />

      {/* Main Grid Content */}
      <main className="flex-1 px-8 w-full mx-auto p-4 space-y-8">
        
        {/* Banner/Notification Area */}
        {currentStep === 'success' && (
          <div className="bg-emerald-950/40 border border-emerald-800/80 rounded-2xl p-4 flex items-start gap-3 text-emerald-200 shadow-lg shadow-emerald-950/10 animate-fadeIn">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-emerald-300">Deployment Complete!</h3>
              <p className="text-xs text-emerald-200/85 mt-1">{statusMessage}</p>
              <div className="mt-2.5 bg-black/40 border border-emerald-900/60 rounded px-2.5 py-1 text-[11px] font-mono text-emerald-400 select-all max-w-full overflow-x-auto">
                Terraform Configuration saved to: {generatedFilePath}
              </div>
            </div>
          </div>
        )}

        {currentStep === 'error' && (
          <div className="bg-red-950/40 border border-red-800/80 rounded-2xl p-4 flex items-start gap-3 text-red-200 shadow-lg shadow-red-950/10 animate-fadeIn">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-red-300">Deployment/Execution Error</h3>
              <p className="text-xs text-red-200/85 mt-1">{statusMessage}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Configurator Form */}
          <ConfiguratorForm
            projectName={projectName}
            appName={appName}
            rgName={rgName}
            planName={planName}
            targetRegion={targetRegion}
            environmentTier={environmentTier}
            osType={osType}
            skuName={skuName}
            workerCount={workerCount}
            runtimeStack={runtimeStack}
            databaseEngine={databaseEngine}
            databaseName={databaseName}
            autoExecute={autoExecute}
            currentStep={currentStep}
            
            handleProjectNameChange={handleProjectNameChange}
            setAppName={setAppName}
            setRgName={setRgName}
            setRgTouched={setRgTouched}
            setPlanName={setPlanName}
            setPlanTouched={setPlanTouched}
            setTargetRegion={setTargetRegion}
            handleEnvTierChange={handleEnvTierChange}
            setOsType={setOsType}
            setSkuName={setSkuName}
            setSkuTouched={setSkuTouched}
            setWorkerCount={setWorkerCount}
            setRuntimeStack={setRuntimeStack}
            setDatabaseEngine={setDatabaseEngine}
            setDatabaseName={setDatabaseName}
            setAutoExecute={setAutoExecute}
            
            generateConfiguration={generateConfiguration}
            executeTerraform={executeTerraform}
          />

          {/* RIGHT COLUMN: Live Previews & Terminal Console */}
          <section className="lg:col-span-7 space-y-6">
            
            {/* Side-by-Side Payload and Schema Previews */}
            <CodePreview 
              frontendPayload={frontendPayload} 
              backendTerraformPreview={backendTerraformPreview} 
            />

            {/* Live Streaming Log Console */}
            <TerminalConsole 
              terminalLogs={terminalLogs}
              handleClearLogs={handleClearLogs}
              dryRun={dryRun}
              currentStep={currentStep}
            />

          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 px-6 mt-12 bg-zinc-950/20 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-zinc-600" />
            <p className="text-xs text-zinc-500 font-mono">Modular React Component Architecture. Clean & structured layout.</p>
          </div>
          <p className="text-[11px] text-zinc-600">© 2026 Terra Forge Systems. Senior Platform Engineering Dashboard.</p>
        </div>
      </footer>

    </div>
  );
}

export default App;
