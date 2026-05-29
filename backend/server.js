require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const PORT = process.env.PORT || 5001;

// Enable CORS for frontend communication
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());

// Terraform JSON Mapping Logic with Customizations
function mapToTerraform(payload) {
  const { 
    projectName, 
    targetRegion, 
    environmentTier,
    rgName,
    planName,
    osType,
    skuName,
    workerCount 
  } = payload;
  
  // Set fallback values matching defaults or computing based on environment
  const finalRgName = rgName || `${projectName || 'unnamed'}-rg`;
  const finalPlanName = planName || `${projectName || 'unnamed'}-plan`;
  const finalOsType = osType || 'Linux';
  const finalSkuName = skuName || (String(environmentTier).toLowerCase() === 'development' ? 'B1' : 'P1v2');
  const finalWorkerCount = parseInt(workerCount, 10) || 1;
  
  return {
    provider: {
      azurerm: { features: {} }
    },
    resource: {
      azurerm_resource_group: {
        app_rg: {
          name: finalRgName,
          location: targetRegion || 'East US'
        }
      },
      azurerm_service_plan: {
        app_plan: {
          name: finalPlanName,
          location: targetRegion || 'East US',
          resource_group_name: "${azurerm_resource_group.app_rg.name}",
          os_type: finalOsType,
          sku_name: finalSkuName,
          worker_count: finalWorkerCount
        }
      }
    }
  };
}

// Endpoint to generate & deploy infrastructure schema
app.post('/api/deploy', (req, res) => {
  try {
    const payload = req.body;
    
    console.log('[Backend] Received deploy payload:', JSON.stringify(payload, null, 2));
    
    if (!payload || !payload.projectName) {
      return res.status(400).json({
        success: false,
        message: 'Missing required configuration parameters: projectName is required.'
      });
    }

    // Map payload with customization options to Terraform structure
    const tfJson = mapToTerraform(payload);
    
    // Resolve the workspace directory and main.tf.json path
    const workspaceDir = path.join(__dirname, 'workspace');
    const filePath = path.join(workspaceDir, 'main.tf.json');
    
    // Create workspace directory if it doesn't exist
    if (!fs.existsSync(workspaceDir)) {
      fs.mkdirSync(workspaceDir, { recursive: true });
    }
    
    // Write mapped Terraform JSON to the file
    fs.writeFileSync(filePath, JSON.stringify(tfJson, null, 2), 'utf-8');
    console.log(`[Backend] Terraform JSON successfully written to: ${filePath}`);
    
    // Return success response with generated content
    return res.status(200).json({
      success: true,
      message: 'Infrastructure configurations generated successfully.',
      filePath: filePath,
      tfJson: tfJson
    });
  } catch (error) {
    console.error('[Backend] Configuration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate configuration.',
      error: error.message
    });
  }
});

// Endpoint to execute Terraform commands with real-time log streaming (SSE / Chunked Transfer Encoding)
app.post('/api/execute', async (req, res) => {
  const payload = req.body || {};
  const { 
    projectName,
    targetRegion,
    environmentTier,
    rgName,
    planName,
    osType,
    skuName,
    workerCount,
    dryRun 
  } = payload;

  // Set headers for chunked streaming response
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Transfer-Encoding', 'chunked');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  if (dryRun) {
    // Generate simulated realistic Terraform CLI logs
    const finalRg = rgName || `${projectName || 'unnamed'}-rg`;
    const finalPlan = planName || `${projectName || 'unnamed'}-plan`;
    const finalSku = skuName || (environmentTier === 'Development' ? 'B1' : 'P1v2');
    const finalOs = osType || 'Linux';
    const finalWorkers = workerCount || 1;
    const finalRegion = targetRegion || 'East US';

    const mockLogs = [
      `[Terraform Dry Run] Initializing deployment workspace...`,
      `$ terraform init`,
      `Initializing the backend...`,
      `Initializing provider plugins...`,
      `- Finding hashicorp/azurerm versions matching "~> 3.0"...`,
      `- Installing hashicorp/azurerm v3.102.0...`,
      `- Installed hashicorp/azurerm v3.102.0 (signed by HashiCorp)`,
      `\nTerraform has been successfully initialized!`,
      `The databases and provider features have been configured.`,
      `\n[Terraform Dry Run] Analyzing dependencies & launching plan...`,
      `$ terraform apply -auto-approve`,
      `Terraform used the selected providers to generate the following execution plan.`,
      `Resource actions are indicated with the following symbols:`,
      `  + create`,
      `\nTerraform will perform the following actions:`,
      `\n  # azurerm_resource_group.app_rg will be created`,
      `  + resource "azurerm_resource_group" "app_rg" {`,
      `      + id       = (known after apply)`,
      `      + location = "${finalRegion}"`,
      `      + name     = "${finalRg}"`,
      `      + tags     = {`,
      `          + "ManagedBy" = "Terra Forge"`,
      `        }`,
      `    }`,
      `\n  # azurerm_service_plan.app_plan will be created`,
      `  + resource "azurerm_service_plan" "app_plan" {`,
      `      + id                  = (known after apply)`,
      `      + location            = "${finalRegion}"`,
      `      + name                = "${finalPlan}"`,
      `      + os_type             = "${finalOs}"`,
      `      + resource_group_name = "${finalRg}"`,
      `      + sku_name            = "${finalSku}"`,
      `      + worker_count        = ${finalWorkers}`,
      `    }`,
      `\nPlan: 2 to add, 0 to change, 0 to destroy.`,
      `\nazurerm_resource_group.app_rg: Creating...`,
      `azurerm_resource_group.app_rg: Still creating... (1s elapsed)`,
      `azurerm_resource_group.app_rg: Creation complete after 1.8s [id=/subscriptions/e75c-41c-8b83/resourceGroups/${finalRg}]`,
      `azurerm_service_plan.app_plan: Creating...`,
      `azurerm_service_plan.app_plan: Still creating... (1s elapsed)`,
      `azurerm_service_plan.app_plan: Still creating... (3s elapsed)`,
      `azurerm_service_plan.app_plan: Creation complete after 3.7s [id=/subscriptions/e75c-41c-8b83/resourceGroups/${finalRg}/providers/Microsoft.Web/serverfarms/${finalPlan}]`,
      `\nApply complete! Resources: 2 added, 0 changed, 0 destroyed.`,
      `\n[Dry Run Success] Infrastructure provisioned successfully! Terraform state created locally.`
    ];

    for (const logLine of mockLogs) {
      res.write(logLine + '\n');
      // Simulate real-world delay between command outputs
      await new Promise(resolve => setTimeout(resolve, 400));
    }
    res.end();
    return;
  }

  // Real CLI Execution Mode
  const workspaceDir = path.join(__dirname, 'workspace');
  
  // Verify if terraform CLI is installed on system path
  exec('terraform -version', (err, stdout, stderr) => {
    if (err) {
      res.write(`[Error] Terraform CLI not found on this system.\n`);
      res.write(`Please download and install Terraform CLI to run in live mode: https://www.terraform.io/downloads\n`);
      res.write(`Or, use "Dry Run" mode to test portal features.\n`);
      res.write(`Details: ${stderr || err.message}\n`);
      res.end();
      return;
    }

    res.write(`[Terraform CLI Verified] ${stdout.split('\n')[0]}\n`);
    res.write(`Starting Workspace Deployment: ${workspaceDir}\n`);
    res.write(`$ terraform init -no-color\n`);

    const initProcess = exec('terraform init -no-color', { cwd: workspaceDir });

    initProcess.stdout.on('data', (chunk) => res.write(chunk));
    initProcess.stderr.on('data', (chunk) => res.write(chunk));

    initProcess.on('close', (initCode) => {
      if (initCode !== 0) {
        res.write(`\n[Error] 'terraform init' failed with exit code ${initCode}.\n`);
        res.end();
        return;
      }

      res.write(`\n[Success] 'terraform init' succeeded. Running 'terraform apply'...\n`);
      res.write(`$ terraform apply -auto-approve -no-color\n`);

      const applyProcess = exec('terraform apply -auto-approve -no-color', { cwd: workspaceDir });

      applyProcess.stdout.on('data', (chunk) => res.write(chunk));
      applyProcess.stderr.on('data', (chunk) => res.write(chunk));

      applyProcess.on('close', (applyCode) => {
        if (applyCode !== 0) {
          res.write(`\n[Error] 'terraform apply' failed with exit code ${applyCode}.\n`);
        } else {
          res.write(`\n[Success] 'terraform apply' complete. Resources provisioned successfully.\n`);
        }
        res.end();
      });
    });
  });
});

// Start backend server
app.listen(PORT, () => {
  console.log(`[Backend Server] Running on http://localhost:${PORT}`);
});
