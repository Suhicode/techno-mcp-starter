import * as os from 'os';
import { BaseClientAdapter } from './base.js';

export class VsCodeClientAdapter extends BaseClientAdapter {
  id = 'vscode';
  name = 'VS Code (Continue Extension)';

  getConfigPath(): string {
    return this.resolveHomePath('~/.continue/config.json');
  }
}
