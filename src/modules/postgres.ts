import { IMcpModule } from '../types.js';

export const postgresModule: IMcpModule = {
  id: 'postgres',
  name: 'PostgreSQL & Neon MCP',
  description: 'Connects directly to Neon PostgreSQL or any generic Postgres instance to read schemas and query data.',
  dependencies: ['node'],
  requiredCredentials: [
    {
      key: 'NEON_API_KEY',
      label: 'Neon API Key (for Neon OAuth/Console integration) - Optional',
      placeholder: 'Enter API key or press Enter to skip and use database URI instead',
      secret: true
    },
    {
      key: 'POSTGRES_DATABASE_URL',
      label: 'Postgres Database URI (e.g. postgresql://user:pass@host/db) - Optional',
      placeholder: 'postgresql://username:password@ep-xxxx.neon.tech/neondb',
      secret: true
    }
  ],
  async install(env) {
    return true;
  },
  generateConfig(credentials) {
    const neonKey = credentials.NEON_API_KEY;
    const dbUrl = credentials.POSTGRES_DATABASE_URL;

    if (neonKey && neonKey.trim().length > 0) {
      return {
        command: 'npx',
        args: ['-y', '@neondatabase/mcp-server-neon', 'start', neonKey.trim()]
      };
    } else if (dbUrl && dbUrl.trim().length > 0) {
      return {
        command: 'npx',
        args: ['-y', '@modelcontextprotocol/server-postgres', dbUrl.trim()]
      };
    }

    // Default fallback if neither is supplied (uses placeholder)
    return {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-postgres', 'YOUR_NEON_DATABASE_URL']
    };
  },
  async verify(credentials) {
    const neonKey = credentials.NEON_API_KEY;
    const dbUrl = credentials.POSTGRES_DATABASE_URL;

    if (neonKey && neonKey.trim().length > 0) {
      try {
        const response = await fetch('https://console.neon.tech/api/v2/api_keys', {
          headers: {
            Authorization: `Bearer ${neonKey.trim()}`,
            'User-Agent': 'techno-mcp-starter-verifier'
          }
        });
        if (response.status === 200 || response.status === 201) {
          return { success: true, message: 'Neon API Key validated successfully.' };
        }
        return { success: false, message: `Neon API validation returned status ${response.status}` };
      } catch (err: any) {
        return { success: false, message: `Connection to Neon API failed: ${err.message}` };
      }
    } else if (dbUrl && dbUrl.trim().length > 0) {
      // Basic syntax check for postgresql connection string
      if (/^postgresql?:\/\/.+/.test(dbUrl.trim())) {
        return { success: true, message: 'Database URI syntax check passed.' };
      }
      return { success: false, message: 'Invalid Postgres Connection URI format.' };
    }

    return { success: false, message: 'Neither Neon API Key nor Postgres Database URI was provided.' };
  }
};
