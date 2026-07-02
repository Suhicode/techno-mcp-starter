import { IMcpModule } from '../types.js';

export const sentryModule: IMcpModule = {
  id: 'sentry',
  name: 'Sentry MCP',
  description: 'Inspect Sentry issues, releases, errors, and projects.',
  dependencies: ['node'],
  requiredCredentials: [
    {
      key: 'SENTRY_AUTH_TOKEN',
      label: 'Sentry Integration Auth Token',
      placeholder: 'sntryu_xxxxxxxxxxxxxxxxxxxxxxxx',
      secret: true
    },
    {
      key: 'SENTRY_ORG_SLUG',
      label: 'Sentry Organization Slug',
      placeholder: 'my-org-slug',
      secret: false
    }
  ],
  async install(env) {
    return true;
  },
  generateConfig(credentials) {
    return {
      command: 'npx',
      args: ['-y', '@sentry/mcp-server@latest'],
      env: {
        SENTRY_AUTH_TOKEN: credentials.SENTRY_AUTH_TOKEN,
        SENTRY_ORG_SLUG: credentials.SENTRY_ORG_SLUG,
        SENTRY_URL: 'https://sentry.io'
      }
    };
  },
  async verify(credentials) {
    const token = credentials.SENTRY_AUTH_TOKEN;
    const org = credentials.SENTRY_ORG_SLUG;

    if (!token) {
      return { success: false, message: 'Missing SENTRY_AUTH_TOKEN' };
    }
    if (!org) {
      return { success: false, message: 'Missing SENTRY_ORG_SLUG' };
    }

    try {
      const response = await fetch(`https://sentry.io/api/0/organizations/${org}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': 'techno-mcp-starter-verifier'
        }
      });

      if (response.status === 200) {
        return { success: true, message: `Successfully connected to Sentry organization: ${org}` };
      }
      if (response.status === 401 || response.status === 403) {
        return { success: false, message: 'Invalid Sentry Auth Token or insufficient permissions.' };
      }
      if (response.status === 404) {
        return { success: false, message: `Sentry organization slug "${org}" not found.` };
      }
      return { success: false, message: `Sentry API returned status ${response.status}` };
    } catch (err: any) {
      return { success: false, message: `Connection to Sentry failed: ${err.message}` };
    }
  }
};
