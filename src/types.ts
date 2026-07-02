export interface DependencyInfo {
  installed: boolean;
  version: string | null;
  command?: string;
}

export interface EnvironmentInfo {
  os: 'win32' | 'darwin' | 'linux';
  arch: string;
  node: DependencyInfo;
  npm: DependencyInfo;
  python: DependencyInfo;
  pip: DependencyInfo;
  aws: DependencyInfo;
  git: DependencyInfo;
}

export interface McpCredential {
  key: string;
  label: string;
  placeholder?: string;
  secret?: boolean;
}

export interface IMcpModule {
  id: string;
  name: string;
  description: string;
  dependencies: ('node' | 'python' | 'playwright' | 'aws')[];
  requiredCredentials: McpCredential[];
  install(env: EnvironmentInfo): Promise<boolean>;
  generateConfig(credentials: Record<string, string>): Record<string, any>;
  verify(credentials: Record<string, string>): Promise<{ success: boolean; message: string }>;
}

export interface IClientAdapter {
  id: string;
  name: string;
  getConfigPath(): string;
  readConfig(): Promise<Record<string, any>>;
  writeConfig(config: Record<string, any>): Promise<void>;
  backupConfig(): Promise<string | null>;
  mergeMcpConfig(mcpConfigs: Record<string, any>): Promise<void>;
}
