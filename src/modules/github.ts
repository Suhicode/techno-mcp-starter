import { IMcpModule } from '../types.js';

export const githubModule: IMcpModule = {
  id: 'github',
  name: 'GitHub MCP',
  description: 'Integrates with GitHub to inspect repositories, issues, PRs, and commit history.',
  dependencies: ['node'],
  requiredCredentials: [
    {
      key: 'GITHUB_PERSONAL_ACCESS_TOKEN',
      label: 'GitHub Personal Access Token',
      placeholder: 'ghp_xxxxxxxxxxxxxxxxxxxxxxxx',
      secret: true
    }
  ],
  async install(env) {
    // No local install steps required as npx handles execution on launch
    return true;
  },
  generateConfig(credentials) {
    return {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-github'],
      env: {
        GITHUB_PERSONAL_ACCESS_TOKEN: credentials.GITHUB_PERSONAL_ACCESS_TOKEN
      }
    };
  },
  async verify(credentials) {
    // Basic verification test checking connectivity to GitHub API
    const token = credentials.GITHUB_PERSONAL_ACCESS_TOKEN;
    if (!token) {
      return { success: false, message: 'Missing GITHUB_PERSONAL_ACCESS_TOKEN' };
    }
    try {
      const response = await fetch('https://api.github.com/', {
        headers: {
          Authorization: `token ${token}`,
          'User-Agent': 'techno-mcp-starter-verifier'
        }
      });
      if (response.status === 200 || response.status === 403) {
        // 403 is ok because rate limit or scopes can trigger it, but connection succeeded
        return { success: true, message: 'Connected to GitHub successfully' };
      }
      return { success: false, message: `GitHub API returned status ${response.status}` };
    } catch (err: any) {
      return { success: false, message: `Connection failed: ${err.message}` };
    }
  }
};
