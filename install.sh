#!/usr/bin/env bash
# macOS and Linux Bootstrapper for techno-mcp-starter
# Automatically detects and sets up Node.js runtime, installs dependencies, and runs the installer CLI.

set -e

echo -e "\033[36m=============================================\033[0m"
echo -e "\033[36m        techno-mcp-starter Bootstrapper      \033[0m"
echo -e "\033[36m=============================================\033[0m"
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOCAL_RUNTIME_DIR="$SCRIPT_DIR/.node-runtime"
LOCAL_NODE_BIN="$LOCAL_RUNTIME_DIR/bin/node"
LOCAL_NPM_BIN="$LOCAL_RUNTIME_DIR/bin/npm"

GLOBAL_NODE_EXISTS=false
NODE_CMD="node"
NPM_CMD="npm"

# 1. Check if Node.js is already installed globally
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version)
    echo -e "\033[32mDetected global Node.js version: $NODE_VERSION\033[0m"
    GLOBAL_NODE_EXISTS=true
fi

# 2. Setup local runtime if not found globally and not already downloaded
if [ "$GLOBAL_NODE_EXISTS" = false ]; then
    if [ ! -f "$LOCAL_NODE_BIN" ]; then
        echo -e "\033[33mGlobal Node.js not detected. Setting up local Node.js runtime...\033[0m"
        
        # Detect OS & Architecture
        OS_TYPE="$(uname -s)"
        ARCH_TYPE="$(uname -m)"
        
        NODE_VER="v20.11.0"
        
        if [ "$OS_TYPE" = "Darwin" ]; then
            if [ "$ARCH_TYPE" = "arm64" ]; then
                NODE_TAR_NAME="node-$NODE_VER-darwin-arm64.tar.gz"
            else
                NODE_TAR_NAME="node-$NODE_VER-darwin-x64.tar.gz"
            fi
        elif [ "$OS_TYPE" = "Linux" ]; then
            if [ "$ARCH_TYPE" = "aarch64" ] || [ "$ARCH_TYPE" = "arm64" ]; then
                NODE_TAR_NAME="node-$NODE_VER-linux-arm64.tar.xz"
            else
                NODE_TAR_NAME="node-$NODE_VER-linux-x64.tar.xz"
            fi
        else
            echo -e "\033[31mUnsupported Operating System: $OS_TYPE\033[0m"
            exit 1
        fi
        
        NODE_TAR_URL="https://nodejs.org/dist/$NODE_VER/$NODE_TAR_NAME"
        TEMP_TAR_PATH="$SCRIPT_DIR/node-temp.tar.gz"
        
        mkdir -p "$LOCAL_RUNTIME_DIR"
        
        echo -e "\033[90mDownloading portable Node.js $NODE_VER...\033[0m"
        curl -sSL "$NODE_TAR_URL" -o "$TEMP_TAR_PATH"
        
        echo -e "\033[90mExtracting runtime...\033[0m"
        if [[ "$NODE_TAR_NAME" == *.tar.xz ]]; then
            tar -xJf "$TEMP_TAR_PATH" -C "$LOCAL_RUNTIME_DIR" --strip-components=1
        else
            tar -xzf "$TEMP_TAR_PATH" -C "$LOCAL_RUNTIME_DIR" --strip-components=1
        fi
        
        rm -f "$TEMP_TAR_PATH"
        echo -e "\033[32mLocal Node.js runtime ready.\033[0m"
    else
        echo -e "\033[32mUsing existing local Node.js runtime.\033[0m"
    fi
    
    NODE_CMD="$LOCAL_NODE_BIN"
    NPM_CMD="$LOCAL_NPM_BIN"
fi

# 3. Verify git is available
if command -v git >/dev/null 2>&1; then
    GIT_VERSION=$(git --version)
    echo -e "\033[32mDetected git version: $GIT_VERSION\033[0m"
else
    echo -e "\033[33mWarning: Git is not detected in your PATH. Some MCP installs may require Git.\033[0m"
fi

# 4. Install Node dependencies
echo -e "\033[90mInstalling installer dependencies...\033[0m"
"$NPM_CMD" install

# 5. Run the TypeScript CLI
echo -e "\033[36mStarting interactive installer...\033[0m"
echo -e "\033[90m---------------------------------------------\033[0m"

"$NODE_CMD" --import=tsx src/index.ts

echo -e "\033[90m---------------------------------------------\033[0m"
echo -e "\033[36mInstaller process completed.\033[0m"
