# Windows Bootstrapper for techno-mcp-starter
# Automatically detects and sets up Node.js runtime, installs dependencies, and runs the installer CLI.

$ErrorActionPreference = "Stop"

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "        techno-mcp-starter Bootstrapper      " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

$localRuntimeDir = Join-Path $PSScriptRoot ".node-runtime"
$localNodeBin = Join-Path $localRuntimeDir "node.exe"
$localNpmBin = Join-Path $localRuntimeDir "npm.cmd"

$globalNodeExists = $false
$nodeCmd = "node"
$npmCmd = "npm"

# 1. Check if Node.js is already installed globally
try {
    $nodeVersion = & node --version 2>$null
    if ($nodeVersion -match "v\d+") {
        Write-Host "Detected global Node.js version: $nodeVersion" -ForegroundColor Green
        $globalNodeExists = $true
    }
} catch {
    # Node not found globally
}

# 2. Setup local runtime if not found globally and not already downloaded
if (-not $globalNodeExists) {
    if (-not (Test-Path $localNodeBin)) {
        Write-Host "Global Node.js not detected. Setting up local Node.js runtime..." -ForegroundColor Yellow
        
        $nodeZipUrl = "https://nodejs.org/dist/v20.11.0/node-v20.11.0-win-x64.zip"
        $tempZipPath = Join-Path $PSScriptRoot "node-temp.zip"
        
        if (-not (Test-Path $localRuntimeDir)) {
            New-Item -ItemType Directory -Path $localRuntimeDir -Force | Out-Null
        }
        
        Write-Host "Downloading portable Node.js v20.11.0..." -ForegroundColor Gray
        [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
        Invoke-WebRequest -Uri $nodeZipUrl -OutFile $tempZipPath
        
        Write-Host "Extracting runtime..." -ForegroundColor Gray
        Expand-Archive -Path $tempZipPath -DestinationPath $localRuntimeDir -Force
        
        # Move files up from nested folder
        $extractedFolder = Join-Path $localRuntimeDir "node-v20.11.0-win-x64"
        if (Test-Path $extractedFolder) {
            Get-ChildItem -Path $extractedFolder | Move-Item -Destination $localRuntimeDir -Force
            Remove-Item $extractedFolder -Recurse -Force
        }
        
        Remove-Item $tempZipPath -Force
        Write-Host "Local Node.js runtime ready." -ForegroundColor Green
    } else {
        Write-Host "Using existing local Node.js runtime." -ForegroundColor Green
    }
    
    $nodeCmd = $localNodeBin
    $npmCmd = $localNpmBin
}

# 3. Verify git is available (optional but recommended)
$gitExists = $false
try {
    $gitVersion = & git --version 2>$null
    if ($gitVersion -match "git version") {
        Write-Host "Detected git version: $gitVersion" -ForegroundColor Green
        $gitExists = $true
    }
} catch {
    Write-Host "Warning: Git is not detected in your PATH. Some MCP installs may require Git." -ForegroundColor Yellow
}

# 4. Install Node dependencies
Write-Host "Installing installer dependencies..." -ForegroundColor Gray
& $npmCmd install

# 5. Run the TypeScript CLI
Write-Host "Starting interactive installer..." -ForegroundColor Cyan
Write-Host "---------------------------------------------" -ForegroundColor Gray

& $nodeCmd --import=tsx src/index.ts

Write-Host "---------------------------------------------" -ForegroundColor Gray
Write-Host "Installer process completed." -ForegroundColor Cyan
