#!/bin/bash

# OKX MCP Server - Development Daemon Runner
# This script starts the OKX MCP server as a background daemon process

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PID_FILE="$SCRIPT_DIR/.okx-mcp.pid"
LOG_FILE="$SCRIPT_DIR/okx-mcp.log"
ERR_LOG_FILE="$SCRIPT_DIR/okx-mcp.error.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if server is running
is_running() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if ps -p "$PID" > /dev/null 2>&1; then
            return 0
        fi
    fi
    return 1
}

# Function to stop the server
stop_server() {
    if [ -f "$PID_FILE" ]; then
        PID=$(cat "$PID_FILE")
        if ps -p "$PID" > /dev/null 2>&1; then
            echo -e "${YELLOW}Stopping OKX MCP server (PID: $PID)...${NC}"
            kill "$PID"
            
            # Wait for process to stop (max 10 seconds)
            for i in {1..10}; do
                if ! ps -p "$PID" > /dev/null 2>&1; then
                    break
                fi
                sleep 1
            done
            
            # Force kill if still running
            if ps -p "$PID" > /dev/null 2>&1; then
                echo -e "${YELLOW}Force stopping...${NC}"
                kill -9 "$PID"
            fi
            
            rm -f "$PID_FILE"
            echo -e "${GREEN}Server stopped${NC}"
        else
            rm -f "$PID_FILE"
            echo -e "${YELLOW}Server was not running (stale PID file removed)${NC}"
        fi
    else
        echo -e "${YELLOW}Server is not running${NC}"
    fi
}

# Function to show server status
show_status() {
    if is_running; then
        PID=$(cat "$PID_FILE")
        echo -e "${GREEN}OKX MCP server is running (PID: $PID)${NC}"
        echo "Log file: $LOG_FILE"
        echo "Error log: $ERR_LOG_FILE"
        echo ""
        echo "Recent logs:"
        tail -n 20 "$LOG_FILE" 2>/dev/null || echo "No logs available yet"
    else
        echo -e "${RED}OKX MCP server is not running${NC}"
    fi
}

# Function to show logs
show_logs() {
    if [ -f "$LOG_FILE" ]; then
        echo -e "${GREEN}=== OKX MCP Server Logs ===${NC}"
        tail -f "$LOG_FILE"
    else
        echo -e "${YELLOW}No log file found${NC}"
    fi
}

# Function to start the server
start_server() {
    # Check if already running
    if is_running; then
        PID=$(cat "$PID_FILE")
        echo -e "${YELLOW}Server is already running (PID: $PID)${NC}"
        exit 1
    fi
    
    # Check if node_modules exists
    if [ ! -d "$SCRIPT_DIR/node_modules" ]; then
        echo -e "${YELLOW}node_modules not found. Installing dependencies...${NC}"
        cd "$SCRIPT_DIR"
        npm install
    fi
    
    # Check if dist directory exists
    if [ ! -d "$SCRIPT_DIR/dist" ]; then
        echo -e "${YELLOW}dist directory not found. Building project...${NC}"
        cd "$SCRIPT_DIR"
        npm run build
    fi
    
    # Load environment variables if .env exists
    if [ -f "$SCRIPT_DIR/.env" ]; then
        echo -e "${GREEN}Loading environment variables from .env${NC}"
        export $(grep -v '^#' "$SCRIPT_DIR/.env" | xargs)
    else
        echo -e "${YELLOW}Warning: .env file not found. Make sure environment variables are set.${NC}"
    fi
    
    # Start the server in background
    echo -e "${GREEN}Starting OKX MCP server...${NC}"
    cd "$SCRIPT_DIR"
    
    # Run in development mode with output redirected to log files
    nohup npm run dev > "$LOG_FILE" 2> "$ERR_LOG_FILE" &
    
    # Save PID
    echo $! > "$PID_FILE"
    
    # Wait a moment and check if it's still running
    sleep 2
    
    if is_running; then
        PID=$(cat "$PID_FILE")
        echo -e "${GREEN}✓ OKX MCP server started successfully (PID: $PID)${NC}"
        echo "Log file: $LOG_FILE"
        echo "Error log: $ERR_LOG_FILE"
        echo ""
        echo "Commands:"
        echo "  ./run_dev.sh stop    - Stop the server"
        echo "  ./run_dev.sh status  - Check server status"
        echo "  ./run_dev.sh logs    - Follow server logs"
        echo "  ./run_dev.sh restart - Restart the server"
    else
        echo -e "${RED}✗ Failed to start server. Check error log:${NC}"
        cat "$ERR_LOG_FILE"
        rm -f "$PID_FILE"
        exit 1
    fi
}

# Function to restart the server
restart_server() {
    echo -e "${YELLOW}Restarting OKX MCP server...${NC}"
    stop_server
    sleep 2
    start_server
}

# Main script logic
case "${1:-start}" in
    start)
        start_server
        ;;
    stop)
        stop_server
        ;;
    restart)
        restart_server
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs
        ;;
    *)
        echo "Usage: $0 {start|stop|restart|status|logs}"
        echo ""
        echo "Commands:"
        echo "  start   - Start the OKX MCP server as a background daemon (default)"
        echo "  stop    - Stop the running server"
        echo "  restart - Restart the server"
        echo "  status  - Show server status and recent logs"
        echo "  logs    - Follow server logs in real-time"
        exit 1
        ;;
esac
