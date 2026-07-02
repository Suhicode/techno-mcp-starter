import { execSync } from 'child_process';
import { os } from 'os'; // Let's use standard node libraries
import * as path from 'path';
import * as platform from 'os';
import { EnvironmentInfo, DependencyInfo } from '../types.js';

function runCommand(cmd: string): string | null {
  try {
    const stdout = execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000 });
    return stdout.toString().trim();
  } catch {
    return null;
  }
}

export async function detectEnvironment(): Promise<EnvironmentInfo> {
  const currentOs = platform.platform() as 'win32' | 'darwin' | 'linux';
  const arch = platform.arch();

  // 1. Check Node
  const nodeOutput = runCommand('node -v');
  const node: DependencyInfo = {
    installed: !!nodeOutput,
    version: nodeOutput ? nodeOutput : null
  };

  // 2. Check npm
  const npmOutput = runCommand('npm -v');
  const npm: DependencyInfo = {
    installed: !!npmOutput,
    version: npmOutput ? 'v' + npmOutput : null
  };

  // 3. Check Python (test 'python' then 'python3')
  let pythonCmd = 'python';
  let pythonOutput = runCommand('python --version');
  if (!pythonOutput) {
    pythonCmd = 'python3';
    pythonOutput = runCommand('python3 --version');
  }

  const python: DependencyInfo = {
    installed: !!pythonOutput,
    version: pythonOutput ? pythonOutput.replace('Python ', 'v') : null,
    command: pythonCmd
  };

  // 4. Check pip (test 'pip' then 'pip3' based on python command)
  let pipCmd = pythonCmd === 'python3' ? 'pip3' : 'pip';
  let pipOutput = runCommand(`${pipCmd} --version`);
  if (!pipOutput && pipCmd === 'pip') {
    pipCmd = 'pip3';
    pipOutput = runCommand('pip3 --version');
  }

  const pip: DependencyInfo = {
    installed: !!pipOutput,
    version: pipOutput ? 'v' + pipOutput.split(' ')[1] : null,
    command: pipCmd
  };

  // 5. Check AWS CLI
  const awsOutput = runCommand('aws --version');
  const aws: DependencyInfo = {
    installed: !!awsOutput,
    version: awsOutput ? 'v' + awsOutput.split(' ')[0].split('/')[1] : null
  };

  // 6. Check Git
  const gitOutput = runCommand('git --version');
  const git: DependencyInfo = {
    installed: !!gitOutput,
    version: gitOutput ? 'v' + gitOutput.split(' ')[2] : null
  };

  return {
    os: currentOs,
    arch,
    node,
    npm,
    python,
    pip,
    aws,
    git
  };
}
