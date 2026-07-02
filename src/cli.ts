import {
  intro,
  outro,
  spinner,
  multiselect,
  text,
  password,
  isCancel,
  cancel,
  note,
  confirm
} from '@clack/prompts';
import picocolors from 'picocolors';
import { detectEnvironment } from './core/env.js';
import { getAllMcpModules, getMcpModule } from './registry.js';
import { getClientAdapter } from './core/config.js';
import { EnvironmentInfo } from './types.js';

export async function runCli(): Promise<void> {
  const c = picocolors;

  intro(c.bold(c.cyan('techno-mcp-starter - Advanced MCP Server Installer')));

  // 1. Environment Analysis
  const envSpinner = spinner();
  envSpinner.start('Analyzing system environment...');
  
  const env: EnvironmentInfo = await detectEnvironment();
  
  envSpinner.stop('System environment analyzed.');

  // Print system status
  let envReport = `${c.bold('OS:')} ${env.os} (${env.arch})\n`;
  envReport += `${c.bold('Node.js:')} ${env.node.installed ? c.green(env.node.version) : c.red('Not Found')}\n`;
  envReport += `${c.bold('npm:')} ${env.npm.installed ? c.green(env.npm.version) : c.red('Not Found')}\n`;
  envReport += `${c.bold('Python:')} ${env.python.installed ? c.green(env.python.version) : c.yellow('Not Found (Optional)')}\n`;
  envReport += `${c.bold('pip:')} ${env.pip.installed ? c.green(env.pip.version) : c.yellow('Not Found (Optional)')}\n`;
  envReport += `${c.bold('AWS CLI:')} ${env.aws.installed ? c.green(env.aws.version) : c.yellow('Not Found (Optional)')}\n`;
  envReport += `${c.bold('Git:')} ${env.git.installed ? c.green(env.git.version) : c.yellow('Not Found (Optional)')}`;

  note(envReport, 'Detected Environment');

  if (!env.node.installed) {
    cancel('Node.js is required to run the installer CLI. Please install Node.js first.');
    process.exit(1);
  }

  // 2. Select MCP Servers to install
  const mcpOptions = getAllMcpModules().map((m) => ({
    value: m.id,
    label: m.name,
    hint: m.description,
  }));

  const selectedMcpIds = await multiselect({
    message: 'Select MCP servers to install and configure:',
    options: mcpOptions,
    required: true,
  });

  if (isCancel(selectedMcpIds)) {
    cancel('Installation cancelled.');
    process.exit(0);
  }

  const selectedMcps = (selectedMcpIds as string[]).map((id) => getMcpModule(id)!);

  // 3. Select IDE Clients
  const clientOptions = [
    { value: 'antigravity', label: 'Antigravity IDE', hint: 'Auto-detects config path' },
    { value: 'cursor', label: 'Cursor', hint: 'Auto-detects config path' },
    { value: 'claude', label: 'Claude Desktop', hint: 'Auto-detects config path' },
    { value: 'vscode', label: 'VS Code (Continue)', hint: 'Configures Continue extension' },
  ];

  const selectedClientIds = await multiselect({
    message: 'Select IDE clients to configure:',
    options: clientOptions,
    required: true,
  });

  if (isCancel(selectedClientIds)) {
    cancel('Installation cancelled.');
    process.exit(0);
  }

  // 4. Gather Credentials Interactively
  const credentials: Record<string, string> = {};
  
  for (const mcp of selectedMcps) {
    if (mcp.requiredCredentials.length > 0) {
      note(`Configure credentials for ${c.bold(mcp.name)}`, mcp.name);
      
      for (const cred of mcp.requiredCredentials) {
        let value: string | symbol;
        const promptMsg = `${cred.label}:`;
        
        if (cred.secret) {
          value = await password({
            message: promptMsg,
            placeholder: cred.placeholder,
          });
        } else {
          value = await text({
            message: promptMsg,
            placeholder: cred.placeholder,
            defaultValue: cred.placeholder,
          });
        }

        if (isCancel(value)) {
          cancel('Installation cancelled.');
          process.exit(0);
        }

        credentials[cred.key] = value as string;
      }
    }
  }

  // 5. Run Installer Tasks for Selected MCPs
  const installSpinner = spinner();
  installSpinner.start('Installing selected MCP servers and dependencies...');

  for (const mcp of selectedMcps) {
    installSpinner.message(`Installing ${mcp.name}...`);
    try {
      await mcp.install(env);
    } catch (err: any) {
      installSpinner.stop(`Error installing ${mcp.name}: ${err.message}`);
      const proceed = await confirm({
        message: `Installation for ${mcp.name} failed. Do you want to continue with other servers?`,
      });
      if (isCancel(proceed) || !proceed) {
        cancel('Installation cancelled.');
        process.exit(1);
      }
      installSpinner.start('Resuming installation...');
    }
  }
  installSpinner.stop('All selected MCP servers installed successfully.');

  // 6. Generate Configuration and Merge into selected IDEs
  const configSpinner = spinner();
  configSpinner.start('Updating IDE configurations...');
  
  // Build combined MCP configuration block
  const mcpConfigs: Record<string, any> = {};
  for (const mcp of selectedMcps) {
    mcpConfigs[mcp.id] = mcp.generateConfig(credentials);
  }

  const generatedConfigReports: string[] = [];

  for (const clientId of selectedClientIds as string[]) {
    const adapter = getClientAdapter(clientId);
    if (!adapter) continue;

    configSpinner.message(`Configuring ${adapter.name}...`);
    try {
      await adapter.mergeMcpConfig(mcpConfigs);
      generatedConfigReports.push(`${c.green('✓')} ${c.bold(adapter.name)} updated successfully.`);
    } catch (err: any) {
      generatedConfigReports.push(`${c.red('✗')} ${c.bold(adapter.name)} config failed: ${err.message}`);
    }
  }
  configSpinner.stop('IDE configurations updated.');

  // Print configuration update status
  note(generatedConfigReports.join('\n'), 'Configuration Report');

  // 7. Verify & Diagnoses Checks
  const verifySpinner = spinner();
  verifySpinner.start('Running diagnostic verification checks...');
  
  const verificationReports: string[] = [];

  for (const mcp of selectedMcps) {
    verifySpinner.message(`Verifying connection for ${mcp.name}...`);
    try {
      const result = await mcp.verify(credentials);
      if (result.success) {
        verificationReports.push(`${c.green('✓')} ${c.bold(mcp.name)}: ${result.message}`);
      } else {
        verificationReports.push(`${c.yellow('⚠')} ${c.bold(mcp.name)}: ${result.message}`);
      }
    } catch (err: any) {
      verificationReports.push(`${c.red('✗')} ${c.bold(mcp.name)}: Verification check failed with exception (${err.message})`);
    }
  }
  verifySpinner.stop('Diagnostics complete.');

  note(verificationReports.join('\n'), 'Verification & Diagnostics Report');

  // Success report
  outro(c.bold(c.green('Installation and Configuration completed successfully! 🚀')));
}
