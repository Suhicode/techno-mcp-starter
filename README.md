# techno-mcp-starter 🚀

> A production-quality, cross-platform installer and configuration manager that automatically installs, configures, and manages Model Context Protocol (MCP) servers for AI IDEs.

## Supported IDE Clients

- **Antigravity**
- **Cursor**
- **Claude Desktop**
- **VS Code**
- *Future clients (Gemini CLI, Windsurf, OpenAI Codex)*

## Supported MCP Servers

- **GitHub MCP**: Access repos, issues, pull requests, and file contents.
- **AWS API MCP**: Interact with AWS resources using the AWS API.
- **Playwright MCP**: Web scraping and browser automation.
- **Filesystem MCP**: Safe and structured directory/file access.
- **Context7 MCP**: Query external library documentation.
- **Supabase MCP**: Manage Supabase projects and databases.
- **PostgreSQL / Neon MCP**: Direct database access and schema querying.
- **Sentry MCP**: Query issues, releases, and errors.

---

## Installation & Getting Started

### Windows (PowerShell)
Open PowerShell as Administrator/User and run:
```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
iex ((New-Object System.Net.WebClient).DownloadString('https://raw.githubusercontent.com/username/techno-mcp-starter/main/install.ps1'))
```
Alternatively, download and run the script locally:
```powershell
.\install.ps1
```

### macOS / Linux (Bash)
Open your terminal and run:
```bash
curl -sSL https://raw.githubusercontent.com/username/techno-mcp-starter/main/install.sh | bash
```
Alternatively, download and run the script locally:
```bash
chmod +x install.sh
./install.sh
```

---

## Project Structure

```
techno-mcp-starter/
├── package.json         # CLI dependency definitions
├── tsconfig.json        # TypeScript setup
├── requirements.txt     # Python dependency definition
├── install.ps1          # Windows bootstrapper script
├── install.sh           # macOS & Linux bootstrapper script
├── src/                 # CLI Engine Source Code
│   ├── index.ts         # Bootstrapper entry
│   ├── cli.ts           # Interactive prompts & CLI loop
│   ├── registry.ts      # Registered MCP server definition list
│   ├── core/            # Environment checks & config generators
│   ├── ide/             # Adapters for Cursor, VS Code, Claude, Antigravity
│   └── modules/         # Modular MCP installer engines
├── templates/           # Config templates for client IDEs
└── tests/               # Unit and integration test suite
```

---

## How It Works

1. **Bootstrapping**: The minimal shell scripts (`install.ps1`/`install.sh`) detect whether Node.js is installed. If not, they download and configure the Node runtime locally.
2. **Environment Analysis**: The CLI checks for standard runtimes (Node, npm, Python, pip, git, AWS CLI).
3. **Interactive Configuration**: You select which MCP servers to install and which IDEs to target. 
4. **Credential Gathering**: You are prompted for required credentials (e.g., GitHub tokens, Sentry organizations, Supabase project references) using secure masked prompts.
5. **Merging Configuration**: Configs are safely merged into your IDEs' respective settings files. A backup is automatically created under `~/.techno-mcp-starter/backups/`.
6. **Verification**: The tool performs test connection calls (e.g., running `npx` or querying versions) to ensure all services are operational.

---

## Contributing & Extensibility

Adding a new MCP server is simple. Implement the `IMcpModule` interface in `src/types.ts` and add your module configuration under `src/modules/`:

```typescript
import { IMcpModule } from '../types';

export const myNewMcpModule: IMcpModule = {
  id: 'my-new-mcp',
  name: 'My New MCP',
  description: 'Connects to My New API',
  dependencies: ['node'],
  requiredCredentials: [
    { key: 'API_KEY', label: 'API Key', placeholder: 'Enter API key', secret: true }
  ],
  async install(env) {
    // custom installation logic
    return true;
  },
  generateConfig(credentials) {
    return {
      command: 'npx',
      args: ['-y', 'my-new-mcp-server'],
      env: { API_KEY: credentials.API_KEY }
    };
  },
  async verify() {
    // diagnostic verification check
    return true;
  }
};
```

Register it in `src/registry.ts` and it will automatically be offered as an installation option in the interactive CLI.

---

## License

This project is licensed under the MIT License - see the LICENSE file for details.
