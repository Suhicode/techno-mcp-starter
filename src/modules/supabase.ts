import { IMcpModule } from '../types.js';

export const supabaseModule: IMcpModule = {
  id: 'supabase',
  name: 'Supabase MCP',
  description: 'Manage databases, edge functions, migrations, and settings in Supabase.',
  dependencies: ['node'],
  requiredCredentials: [
    {
      key: 'SUPABASE_PROJECT_REF',
      label: 'Supabase Project Reference ID',
      placeholder: 'abcdefghijklmnopqrst',
      secret: false
    },
    {
      key: 'SUPABASE_ACCESS_TOKEN',
      label: 'Supabase Personal Access Token (PAT)',
      placeholder: 'sbp_xxxxxxxxxxxxxxxxxxxxxxxx',
      secret: true
    }
  ],
  async install(env) {
    return true;
  },
  generateConfig(credentials) {
    const ref = credentials.SUPABASE_PROJECT_REF;
    return {
      command: 'npx',
      args: ['-y', '@supabase/mcp-server-supabase@latest', `--project-ref=${ref}`],
      env: {
        SUPABASE_ACCESS_TOKEN: credentials.SUPABASE_ACCESS_TOKEN
      }
    };
  },
  async verify(credentials) {
    const ref = credentials.SUPABASE_PROJECT_REF;
    const token = credentials.SUPABASE_ACCESS_TOKEN;

    if (!ref) {
      return { success: false, message: 'Missing SUPABASE_PROJECT_REF' };
    }
    if (!token) {
      return { success: false, message: 'Missing SUPABASE_ACCESS_TOKEN' };
    }

    try {
      // Fetch project info from Supabase Management API to verify credentials
      const response = await fetch(`https://api.supabase.com/v1/projects/${ref}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': 'techno-mcp-starter-verifier'
        }
      });
      if (response.status === 200) {
        return { success: true, message: `Successfully validated Supabase project: ${ref}` };
      }
      if (response.status === 401 || response.status === 403) {
        return { success: false, message: 'Invalid Supabase Personal Access Token.' };
      }
      if (response.status === 404) {
        return { success: false, message: `Supabase project "${ref}" not found under this account.` };
      }
      return { success: false, message: `Supabase API returned status ${response.status}` };
    } catch (err: any) {
      return { success: false, message: `Connection to Supabase failed: ${err.message}` };
    }
  }
};
