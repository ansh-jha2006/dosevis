# 🐳 DoseVis Docker Setup Guide

## Quick Start (One Command)

```bash
# Navigate to project directory
cd /home/vishwakarma/Desktop/dosevis

# Start the entire system
docker compose up -d
```

---

## Step-by-Step Setup

### Step 1️⃣: Prerequisites Check
```bash
# Verify Docker is installed
docker --version

# Verify Docker Compose is installed
docker compose version
```

### Step 2️⃣: Navigate to Project
```bash
cd /home/vishwakarma/Desktop/dosevis
```

### Step 3️⃣: Start Containers
```bash
# Build and start containers in background
docker compose up -d
http://localhost:3000

# OR rebuild from scratch
docker compose up -d --build
```

### Step 4️⃣: Verify System is Running
```bash
# Check container status
docker compose ps

# Expected output:
# - predictaquant-backend: Up
# - predictaquant-frontend: Up
```

### Step 5️⃣: Access the System
```
Frontend:  http://localhost:3000
Backend:   http://localhost:8000/health
```

---

## Common Commands

### View Logs
```bash
# Backend logs
docker compose logs backend

# Frontend logs
docker compose logs frontend

# Combined logs (follow in real-time)
docker compose logs -f
```

### Stop Containers
```bash
# Stop without removing
docker compose stop

# Stop and remove containers (keeps volumes)
docker compose down
```

### Restart Containers
```bash
# Restart all containers
docker compose restart

# Restart specific container
docker compose restart backend
```

### Execute Commands Inside Containers
```bash
# Access backend shell
docker compose exec backend sh

# Access frontend shell
docker compose exec frontend sh

# Run specific command
docker compose exec backend python -c "import sys; print(sys.version)"
```

### View Container Resources
```bash
# Real-time resource usage
docker stats

# Detailed container info
docker compose ps -a
```

### Clean Up Everything
```bash
# Stop and remove all containers, networks
docker compose down

# Also remove volumes
docker compose down -v

# Remove all images
docker rmi dosevis-backend dosevis-frontend
```

---

## System Architecture

```
┌─────────────────────────────────┐
│   Ubuntu System (Port 3000)    │
│   ┌───────────────────────┐    │
│   │   Frontend Container  │    │
│   │  (Node.js + React)    │    │
│   │  dosevis-frontend     │    │
│   └───────────────────────┘    │
│            ↓                    │
│   ┌───────────────────────┐    │
│   │   Backend Container   │    │
│   │  (Python + FastAPI)   │    │
│   │   dosevis-backend     │    │
│   │  (Port 8000)          │    │
│   └───────────────────────┘    │
│            ↓                    │
│   ┌───────────────────────┐    │
│   │  Persistent Volume    │    │
│   │   backend-data:/app   │    │
│   │   (Engine Data)       │    │
│   └───────────────────────┘    │
└─────────────────────────────────┘
```

---

## Troubleshooting

### Issue: Containers won't start
```bash
# Check logs
docker compose logs backend
docker compose logs frontend

# Clean and rebuild
docker compose down -v
docker compose up -d --build
```

### Issue: Port already in use (3000 or 8000)
```bash
# Find process using port
sudo lsof -i :3000
sudo lsof -i :8000

# Kill process
kill -9 <PID>

# Or change ports in docker-compose.yml
```

### Issue: Container exits immediately
```bash
# Check detailed logs
docker compose logs backend

# Check image is built correctly
docker images | grep dosevis
```

### Issue: Frontend shows 404
```bash
# Verify dist folder was built
docker compose exec frontend ls -la dist/

# Rebuild frontend
docker compose down
docker compose up -d --build
```

---

## System Details

### Frontend (Port 3000)
- **Technology**: Node.js 20 Alpine, React 19, TypeScript 5
- **Stack**: Vite, Express, Tailwind CSS
- **Build**: `npm run build` → `dist/` folder
- **Container**: dosevis-frontend

### Backend (Port 8000)
- **Technology**: Python 3.10 Alpine, FastAPI, Uvicorn
- **Stack**: Scikit-learn, Pandas, NumPy
- **API**: RESTful with CORS enabled
- **Health Check**: `GET /health`
- **Container**: predictaquant-backend

### Volumes
- `backend-data`: Persists Python engine data (`/app/data`)
- `node_modules`: Node.js dependencies (cached)

---

## Performance Tips

1. **First start** takes longer (builds images)
2. **Subsequent starts** are faster (uses cached layers)
3. **Monitor resources**: `docker stats`
4. **Clean up unused images**: `docker image prune`
5. **Update dependencies**: `docker compose up -d --build`

---

## Contact & Support

For issues or questions:
1. Check the logs: `docker compose logs`
2. Verify containers are running: `docker compose ps`
3. Test endpoints: `curl http://localhost:8000/health`
4. Check volumes: `docker volume ls`

---

**System Status**: ✅ Production Ready
**Last Updated**: Mar 27, 2026
