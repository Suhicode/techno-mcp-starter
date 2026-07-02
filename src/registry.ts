import { IMcpModule } from './types.js';
import { githubModule } from './modules/github.js';
import { awsModule } from './modules/aws.js';
import { playwrightModule } from './modules/playwright.js';
import { filesystemModule } from './modules/filesystem.js';
import { context7Module } from './modules/context7.js';
import { supabaseModule } from './modules/supabase.js';
import { postgresModule } from './modules/postgres.js';
import { sentryModule } from './modules/sentry.js';

const registry: Record<string, IMcpModule> = {
  github: githubModule,
  aws: awsModule,
  playwright: playwrightModule,
  filesystem: filesystemModule,
  context7: context7Module,
  supabase: supabaseModule,
  postgres: postgresModule,
  sentry: sentryModule,
};

export function getMcpModule(id: string): IMcpModule | undefined {
  return registry[id];
}

export function getAllMcpModules(): IMcpModule[] {
  return Object.values(registry);
}
