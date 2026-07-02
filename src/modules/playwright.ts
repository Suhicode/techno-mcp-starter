import { execSync } from 'child_process';
import { IMcpModule } from '../types.js';

export const playwrightModule: IMcpModule = {
  id: 'playwright',
  name: 'Playwright MCP',
  description: 'Browser automation and web scraping capabilities (headless Chromium).',
  dependencies: ['node', 'playwright'],
  requiredCredentials: [],
  async install(env) {
    console.log('Installing Playwright browser binaries (Chromium only)...');
    try {
      execSync('npx -y playwright install chromium', { stdio: 'inherit' });
      return true;
    } catch (err: any) {
      console.warn('Playwright browser install command failed. You may need to run "npx playwright install" manually later.');
      return true; // We return true to allow installation to complete
    }
  },
  generateConfig() {
    return {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-playwright']
    };
  },
  async verify() {
    try {
      // Basic dry run execution of the server binary to check it exists/resolves
      execSync('npx -y @modelcontextprotocol/server-playwright --help', { stdio: 'ignore', timeout: 3000 });
      return { success: true, message: 'Playwright server executable resolved successfully.' };
    } catch {
      return { success: false, message: 'Failed to execute Playwright help check.' };
    }
  }
};
