import * as os from 'os';
import { BaseClientAdapter } from './base.js';

export class ClaudeClientAdapter extends BaseClientAdapter {
  id = 'claude';
  name = 'Claude Desktop';

  getConfigPath(): string {
    const platform = os.platform();
    if (platform === 'win32') {
      return this.resolveHomePath('%APPDATA%/Claude/claude_desktop_config.json');
    } else if (platform === 'darwin') {
      return this.resolveHomePath('~/Library/Application Support/Claude/claude_desktop_config.json');
    } else {
      // Fallback for Linux or others
      return this.resolveHomePath('~/.config/Claude/claude_desktop_config.json');
    }
  }
}
