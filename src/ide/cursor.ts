import * as os from 'os';
import { BaseClientAdapter } from './base.js';

export class CursorClientAdapter extends BaseClientAdapter {
  id = 'cursor';
  name = 'Cursor';

  getConfigPath(): string {
    return this.resolveHomePath('~/.cursor/mcp.json');
  }
}
