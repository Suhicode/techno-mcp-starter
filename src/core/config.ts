import { IClientAdapter } from '../types.js';
import { ClaudeClientAdapter } from '../ide/claude.js';
import { CursorClientAdapter } from '../ide/cursor.js';
import { VsCodeClientAdapter } from '../ide/vscode.js';
import { AntigravityClientAdapter } from '../ide/antigravity.js';

const adapters: Record<string, IClientAdapter> = {
  claude: new ClaudeClientAdapter(),
  cursor: new CursorClientAdapter(),
  vscode: new VsCodeClientAdapter(),
  antigravity: new AntigravityClientAdapter(),
};

export function getClientAdapter(id: string): IClientAdapter | undefined {
  return adapters[id];
}

export function getAllClientAdapters(): IClientAdapter[] {
  return Object.values(adapters);
}

export function validateMcpConfig(config: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (typeof config !== 'object' || config === null) {
    return { valid: false, errors: ['Configuration must be a JSON object'] };
  }

  if (config.mcpServers !== undefined) {
    if (typeof config.mcpServers !== 'object' || config.mcpServers === null) {
      errors.push('mcpServers must be a JSON object');
    } else {
      for (const [serverId, serverConfig] of Object.entries(config.mcpServers)) {
        if (typeof serverConfig !== 'object' || serverConfig === null) {
          errors.push(`mcpServers.${serverId} must be a JSON object`);
          continue;
        }

        const sc = serverConfig as any;
        if (typeof sc.command !== 'string') {
          errors.push(`mcpServers.${serverId}.command must be a string`);
        }
        if (sc.args !== undefined) {
          if (!Array.isArray(sc.args)) {
            errors.push(`mcpServers.${serverId}.args must be an array`);
          } else {
            sc.args.forEach((arg: any, index: number) => {
              if (typeof arg !== 'string') {
                errors.push(`mcpServers.${serverId}.args[${index}] must be a string`);
              }
            });
          }
        }
        if (sc.env !== undefined) {
          if (typeof sc.env !== 'object' || sc.env === null) {
            errors.push(`mcpServers.${serverId}.env must be a JSON object`);
          } else {
            for (const [envKey, envVal] of Object.entries(sc.env)) {
              if (typeof envVal !== 'string' && typeof envVal !== 'number' && typeof envVal !== 'boolean') {
                errors.push(`mcpServers.${serverId}.env.${envKey} must be a primitive value (string, number, boolean)`);
              }
            }
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
