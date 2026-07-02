import { describe, it, expect } from 'vitest';
import { detectEnvironment } from '../src/core/env.js';

describe('Environment Validator', () => {
  it('should detect os, arch and basic shell commands', async () => {
    const env = await detectEnvironment();
    
    expect(env).toBeDefined();
    expect(env.os).toMatch(/win32|darwin|linux/);
    expect(env.arch).toBeTypeOf('string');
    
    // Node should be detected (since tests run inside Node)
    expect(env.node.installed).toBe(true);
    expect(env.node.version).toMatch(/^v\d+/);
    
    // npm should be detected
    expect(env.npm.installed).toBe(true);
    expect(env.npm.version).toMatch(/^v\d+/);

    // Other properties should at least have structural shape
    expect(env.python).toBeTypeOf('object');
    expect(env.python.installed).toBeTypeOf('boolean');
    expect(env.aws).toBeTypeOf('object');
    expect(env.aws.installed).toBeTypeOf('boolean');
  });
});
