import { describe, it, expect } from 'vitest';
import { validateMcpConfig } from '../src/core/config.js';

describe('Configuration Manager', () => {
  it('should validate correct mcp configurations', () => {
    const validConfig = {
      mcpServers: {
        github: {
          command: 'npx',
          args: ['-y', '@modelcontextprotocol/server-github'],
          env: {
            GITHUB_PERSONAL_ACCESS_TOKEN: 'token'
          }
        }
      }
    };
    
    const result = validateMcpConfig(validConfig);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject invalid mcp configurations', () => {
    const invalidConfig = {
      mcpServers: {
        github: {
          // command is missing
          args: 'not-an-array',
          env: {
            INVALID_VAR: {} // env values must be primitives
          }
        }
      }
    };

    const result = validateMcpConfig(invalidConfig);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
