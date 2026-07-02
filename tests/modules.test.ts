import { describe, it, expect } from 'vitest';
import { getAllMcpModules, getMcpModule } from '../src/registry.js';

describe('MCP Modules Registry', () => {
  it('should load all 8 required modules', () => {
    const modules = getAllMcpModules();
    expect(modules).toHaveLength(8);

    const ids = modules.map(m => m.id);
    expect(ids).toContain('github');
    expect(ids).toContain('aws');
    expect(ids).toContain('playwright');
    expect(ids).toContain('filesystem');
    expect(ids).toContain('context7');
    expect(ids).toContain('supabase');
    expect(ids).toContain('postgres');
    expect(ids).toContain('sentry');
  });

  it('should generate valid configurations with placeholders', () => {
    const github = getMcpModule('github')!;
    const config = github.generateConfig({ GITHUB_PERSONAL_ACCESS_TOKEN: 'test-token' });
    
    expect(config.command).toBe('npx');
    expect(config.args).toContain('@modelcontextprotocol/server-github');
    expect(config.env.GITHUB_PERSONAL_ACCESS_TOKEN).toBe('test-token');
  });

  it('should support Neon key and standard database URI for postgres', () => {
    const postgres = getMcpModule('postgres')!;
    
    // Test Neon path
    const neonConfig = postgres.generateConfig({ NEON_API_KEY: 'neon-key' });
    expect(neonConfig.args).toContain('@neondatabase/mcp-server-neon');
    expect(neonConfig.args).toContain('neon-key');

    // Test generic Postgres URI path
    const genericConfig = postgres.generateConfig({ POSTGRES_DATABASE_URL: 'postgresql://localhost/db' });
    expect(genericConfig.args).toContain('@modelcontextprotocol/server-postgres');
    expect(genericConfig.args).toContain('postgresql://localhost/db');
  });
});
