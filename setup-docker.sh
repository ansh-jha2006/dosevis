#!/bin/bash

# 🐳 DoseVis Docker Automation Script
# This script simplifies Docker setup and management

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Print functions
print_header() {
    echo -e "\n${BLUE}════════════════════════════════════${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}════════════════════════════════════${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Check if Docker is installed
check_docker() {
    print_header "Checking Prerequisites"
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed"
        echo "Install Docker: https://docs.docker.com/engine/install/"
        exit 1
    fi
    print_success "Docker is installed: $(docker --version)"
    
    if ! command -v docker compose &> /dev/null; then
        print_error "Docker Compose is not installed"
        echo "Install Docker Compose: https://docs.docker.com/compose/install/"
        exit 1
    fi
    print_success "Docker Compose is installed: $(docker compose version)"
}

# Navigate to project root
navigate_to_project() {
    SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
    cd "$SCRIPT_DIR"
    print_success "Working directory: $(pwd)"
}

# Display menu
show_menu() {
    print_header "DoseVis Docker Management"
    echo "1) Start System (Build & Run)"
    echo "2) Stop System"
    echo "3) View Logs (follow mode)"
    echo "4) Check Status"
    echo "5) View Backend Logs"
    echo "6) View Frontend Logs"
    echo "7) Execute Command in Backend"
    echo "8) Execute Command in Frontend"
    echo "9) Clean Up Everything"
    echo "10) Restart System"
    echo "0) Exit"
    echo ""
}

# Start system
start_system() {
    print_header "Starting DoseVis System"
    docker compose down 2>/dev/null || true
    docker compose up -d --build
    print_success "System started!"
    sleep 2
    docker compose ps
}

# Stop system
stop_system() {
    print_header "Stopping DoseVis System"
    docker compose stop
    print_success "System stopped!"
}

# View logs
view_logs() {
    print_header "Following Docker Logs (Press Ctrl+C to exit)"
    docker compose logs -f
}

# Check status
check_status() {
    print_header "System Status"
    docker compose ps
    
    echo ""
    print_header "Testing Endpoints"
    
    echo "Testing Backend (http://localhost:8000/health):"
    curl -s http://localhost:8000/health | python3 -m json.tool 2>/dev/null || print_warning "Backend not responding"
    
    echo ""
    echo "Testing Frontend (http://localhost:3000):"
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        print_success "Frontend is responding"
    else
        print_warning "Frontend not responding"
    fi
}

# View backend logs
view_backend_logs() {
    print_header "Backend Logs (Last 50 lines)"
    docker compose logs backend --tail 50
}

# View frontend logs
view_frontend_logs() {
    print_header "Frontend Logs (Last 50 lines)"
    docker compose logs frontend --tail 50
}

# Execute command in backend
exec_backend() {
    read -p "Enter command to run in backend: " cmd
    print_header "Executing in Backend"
    docker compose exec backend $cmd
}

# Execute command in frontend
exec_frontend() {
    read -p "Enter command to run in frontend: " cmd
    print_header "Executing in Frontend"
    docker compose exec frontend $cmd
}

# Clean up
cleanup() {
    print_warning "This will remove all containers, networks, and volumes!"
    read -p "Are you sure? (y/n): " confirm
    
    if [ "$confirm" = "y" ]; then
        print_header "Cleaning Up"
        docker compose down -v
        docker image rm dosevis-backend dosevis-frontend 2>/dev/null || true
        print_success "Cleanup complete!"
    else
        print_warning "Cleanup cancelled"
    fi
}

# Restart system
restart_system() {
    print_header "Restarting System"
    docker compose restart
    print_success "System restarted!"
    sleep 2
    docker compose ps
}

# Main loop
main() {
    check_docker
    navigate_to_project
    
    while true; do
        show_menu
        read -p "Select option: " choice
        
        case $choice in
            1) start_system ;;
            2) stop_system ;;
            3) view_logs ;;
            4) check_status ;;
            5) view_backend_logs ;;
            6) view_frontend_logs ;;
            7) exec_backend ;;
            8) exec_frontend ;;
            9) cleanup ;;
            10) restart_system ;;
            0) print_success "Goodbye!"; exit 0 ;;
            *) print_error "Invalid option" ;;
        esac
        
        read -p "Press Enter to continue..."
    done
}

# Check if running in interactive mode or with arguments
if [ $# -eq 0 ]; then
    main
else
    # Support command line arguments
    case "$1" in
        start)   check_docker; navigate_to_project; start_system ;;
        stop)    navigate_to_project; stop_system ;;
        status)  navigate_to_project; check_status ;;
        logs)    navigate_to_project; view_logs ;;
        rebuild) navigate_to_project; start_system ;;
        *)       echo "Usage: $0 {start|stop|status|logs|rebuild}"; exit 1 ;;
    esac
fi
