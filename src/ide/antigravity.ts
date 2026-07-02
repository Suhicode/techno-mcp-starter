import * as os from 'os';
import { BaseClientAdapter } from './base.js';

export class AntigravityClientAdapter extends BaseClientAdapter {
  id = 'antigravity';
  name = 'Antigravity IDE';

  getConfigPath(): string {
    return this.resolveHomePath('~/.gemini/config/mcp_config.json');
  }
}
