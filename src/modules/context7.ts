import { IMcpModule } from '../types.js';

export const context7Module: IMcpModule = {
  id: 'context7',
  name: 'Context7 MCP (Upstash)',
  description: 'Accesses up-to-date documentation and code snippets for libraries and APIs.',
  dependencies: ['node'],
  requiredCredentials: [
    {
      key: 'CONTEXT7_API_KEY',
      label: 'Context7 API Key (Optional but recommended)',
      placeholder: 'Enter your API key or press Enter to skip',
      secret: true
    }
  ],
  async install(env) {
    return true;
  },
  generateConfig(credentials) {
    const key = credentials.CONTEXT7_API_KEY;
    const args = ['-y', '@upstash/context7-mcp'];
    if (key && key.trim().length > 0) {
      args.push('--api-key', key.trim());
    }

    return {
      command: 'npx',
      args
    };
  },
  async verify(credentials) {
    const key = credentials.CONTEXT7_API_KEY;
    if (!key || key.trim().length === 0) {
      return { success: true, message: 'Context7 configured without API key (rate-limited mode).' };
    }
    
    try {
      // Basic ping/validation request to context7
      const response = await fetch('https://mcp.context7.com/mcp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CONTEXT7_API_KEY': key.trim()
        },
        body: JSON.stringify({
          method: 'initialize',
          params: {
            protocolVersion: '2024-11-05',
            capabilities: {},
            clientInfo: { name: 'techno-mcp-starter', version: '1.0.0' }
          },
          id: 1
        })
      });
      if (response.status === 200) {
        return { success: true, message: 'Context7 API Key validated successfully.' };
      }
      return { success: false, message: `Context7 API returned status ${response.status}` };
    } catch (err: any) {
      return { success: false, message: `Connection to Context7 failed: ${err.message}` };
    }
  }
};
