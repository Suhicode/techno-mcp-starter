import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs/promises';
import { IMcpModule } from '../types.js';

export const filesystemModule: IMcpModule = {
  id: 'filesystem',
  name: 'Filesystem MCP',
  description: 'Gives the AI agent safe read/write access to specified local directories.',
  dependencies: ['node'],
  requiredCredentials: [
    {
      key: 'ALLOWED_DIRECTORIES',
      label: 'Allowed Directories (comma-separated)',
      placeholder: '~/Desktop, ~/Projects',
      secret: false
    }
  ],
  async install(env) {
    return true;
  },
  generateConfig(credentials) {
    const rawPaths = credentials.ALLOWED_DIRECTORIES || '';
    const resolvedPaths = rawPaths
      .split(',')
      .map(p => p.trim())
      .filter(p => p.length > 0)
      .map(p => {
        if (p.startsWith('~')) {
          return path.join(os.homedir(), p.slice(1));
        }
        return path.resolve(p);
      });

    // If empty, fall back to home directory for safety
    if (resolvedPaths.length === 0) {
      resolvedPaths.push(os.homedir());
    }

    return {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-filesystem', ...resolvedPaths]
    };
  },
  async verify(credentials) {
    const rawPaths = credentials.ALLOWED_DIRECTORIES || '';
    const paths = rawPaths
      .split(',')
      .map(p => p.trim())
      .filter(p => p.length > 0)
      .map(p => (p.startsWith('~') ? path.join(os.homedir(), p.slice(1)) : path.resolve(p)));

    if (paths.length === 0) {
      paths.push(os.homedir());
    }

    const failedPaths: string[] = [];
    for (const p of paths) {
      try {
        await fs.access(p);
      } catch {
        failedPaths.push(p);
      }
    }

    if (failedPaths.length > 0) {
      return {
        success: false,
        message: `Following directories are inaccessible or do not exist: ${failedPaths.join(', ')}`
      };
    }

    return { success: true, message: `All ${paths.length} allowed directories verified successfully.` };
  }
};
