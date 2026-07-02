import { execSync } from 'child_process';
import { IMcpModule } from '../types.js';

export const awsModule: IMcpModule = {
  id: 'aws',
  name: 'AWS API MCP',
  description: 'Enables querying and management of AWS resources via AWS CLI endpoints.',
  dependencies: ['node', 'aws'],
  requiredCredentials: [
    {
      key: 'AWS_PROFILE',
      label: 'AWS Profile',
      placeholder: 'default',
      secret: false
    },
    {
      key: 'AWS_REGION',
      label: 'AWS Region',
      placeholder: 'us-east-1',
      secret: false
    }
  ],
  async install(env) {
    if (!env.aws.installed) {
      throw new Error('AWS CLI is required for the AWS MCP server but was not found.');
    }
    return true;
  },
  generateConfig(credentials) {
    return {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-aws'],
      env: {
        AWS_PROFILE: credentials.AWS_PROFILE || 'default',
        AWS_REGION: credentials.AWS_REGION || 'us-east-1'
      }
    };
  },
  async verify(credentials) {
    const profile = credentials.AWS_PROFILE || 'default';
    try {
      // Use AWS CLI to test connection/profile
      const cmd = `aws sts get-caller-identity --profile ${profile}`;
      execSync(cmd, { stdio: 'ignore', timeout: 5000 });
      return { success: true, message: `Successfully authenticated using AWS Profile: ${profile}` };
    } catch (err: any) {
      return {
        success: false,
        message: `AWS authentication test failed: ensure credentials for profile "${profile}" are valid.`
      };
    }
  }
};
