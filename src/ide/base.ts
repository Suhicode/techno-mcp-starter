import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import { IClientAdapter } from '../types.js';

export abstract class BaseClientAdapter implements IClientAdapter {
  abstract id: string;
  abstract name: string;
  abstract getConfigPath(): string;

  protected resolveHomePath(filePath: string): string {
    if (filePath.startsWith('~')) {
      return path.join(os.homedir(), filePath.slice(1));
    }
    // Replace %APPDATA% or %USERPROFILE% on Windows
    let resolved = filePath;
    if (os.platform() === 'win32') {
      resolved = resolved.replace(/%APPDATA%/gi, process.env.APPDATA || '');
      resolved = resolved.replace(/%USERPROFILE%/gi, process.env.USERPROFILE || '');
    }
    return path.resolve(resolved);
  }

  async readConfig(): Promise<Record<string, any>> {
    const configPath = this.getConfigPath();
    try {
      const content = await fs.readFile(configPath, 'utf8');
      return JSON.parse(content);
    } catch (err: any) {
      if (err.code === 'ENOENT') {
        // Return blank template if file doesn't exist
        return { mcpServers: {} };
      }
      throw new Error(`Failed to read config for ${this.name} at ${configPath}: ${err.message}`);
    }
  }

  async writeConfig(config: Record<string, any>): Promise<void> {
    const configPath = this.getConfigPath();
    try {
      await fs.mkdir(path.dirname(configPath), { recursive: true });
      await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf8');
    } catch (err: any) {
      throw new Error(`Failed to write config for ${this.name} at ${configPath}: ${err.message}`);
    }
  }

  async backupConfig(): Promise<string | null> {
    const configPath = this.getConfigPath();
    try {
      await fs.access(configPath);
      const backupDir = path.join(os.homedir(), '.techno-mcp-starter', 'backups');
      await fs.mkdir(backupDir, { recursive: true });
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(backupDir, `${this.id}-${timestamp}.json`);
      
      await fs.copyFile(configPath, backupPath);
      return backupPath;
    } catch {
      // If config path does not exist, no backup is needed
      return null;
    }
  }

  async mergeMcpConfig(mcpConfigs: Record<string, any>): Promise<void> {
    const backupPath = await this.backupConfig();
    const config = await this.readConfig();
    
    if (!config.mcpServers) {
      config.mcpServers = {};
    }

    // Merge new server configurations into mcpServers
    config.mcpServers = {
      ...config.mcpServers,
      ...mcpConfigs
    };

    await this.writeConfig(config);
  }
}
