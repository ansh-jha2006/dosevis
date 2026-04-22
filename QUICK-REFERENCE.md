# Quick Docker Reference Card

## 🚀 **Fastest Way to Start**

```bash
# Option 1: One Command
cd /home/vishwakarma/Desktop/dosevis && docker compose up -d

# Option 2: Using the Automation Script
cd /home/vishwakarma/Desktop/dosevis
./setup-docker.sh        # Interactive menu
./setup-docker.sh start  # Direct command
```

---

## 📋 **Most Used Commands**

| Task | Command |
|------|---------|
| **Start System** | `docker compose up -d` |
| **Stop System** | `docker compose stop` |
| **View Status** | `docker compose ps` |
| **See Logs** | `docker compose logs -f` |
| **Backend Logs** | `docker compose logs backend` |
| **Frontend Logs** | `docker compose logs frontend` |
| **Restart All** | `docker compose restart` |
| **Clean Everything** | `docker compose down -v` |

---

## 🌐 **Access Points**

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:3000 | Web UI - DoseVis Dashboard |
| **Backend** | http://localhost:8000 | API Server |
| **Health Check** | http://localhost:8000/health | Backend Status |
| **API Docs** | http://localhost:8000/docs | FastAPI Documentation |

---

## 📊 **Docker Compose Structure**

```yaml
Main Containers:
├── predictaquant-backend (Port 8000)
│   ├── Python 3.10
│   ├── FastAPI + Uvicorn
│   └── Mounts: ./backend:/app, backend-data:/app/data
│
└── predictaquant-frontend (Port 3000)
    ├── Node.js 20
    ├── React + Express
    └── No volume mounts (built-in prod)

Volumes:
└── backend-data → Persists engine predictions
```

---

## ✅ **System Health Checks**

```bash
# Test Backend
curl http://localhost:8000/health

# Test Frontend
curl http://localhost:3000

# View Running Containers
docker compose ps

# View Resource Usage
docker stats
```

---

## ⚡ **Common Issues & Fixes**

### Issue: "Port already in use"
```bash
# Find and stop conflicting process
sudo lsof -i :3000
kill -9 <PID>
```

### Issue: "Container exits immediately"
```bash
# Check logs
docker compose logs backend
docker compose logs frontend

# Rebuild from scratch
docker compose down -v
docker compose up -d --build
```

### Issue: "Cannot connect to localhost:3000"
```bash
# Verify containers are running
docker compose ps

# Check frontend is serving (may take 10-15s)
sleep 15 && curl http://localhost:3000
```

### Issue: "Backend responding but Frontend not loading"
```bash
# Check if frontend build succeeded
docker compose exec frontend ls -la dist/

# Rebuild frontend
docker compose restart frontend
```

---

## 🔧 **Interactive Management**

```bash
# Use the automation script for interactive menu
./setup-docker.sh

# Then choose options:
# 1) Start System
# 2) Stop System
# 3) View Logs
# 4) Check Status
# ... and more
```

---

## 📝 **Docker Compose File Location**

```
/home/vishwakarma/Desktop/dosevis/docker-compose.yml
```

**Key configurations:**
- Backend: Rebuilds from `./backend/Dockerfile`
- Frontend: Rebuilds from `./Dockerfile`
- Network: `dosevis_default`
- Volumes: `backend-data` (persistent storage)

---

## 🎯 **Full Workflow from Scratch**

```bash
# 1. Navigate to project
cd /home/vishwakarma/Desktop/dosevis

# 2. Verify Docker is installed
docker --version
docker compose version

# 3. Build and start everything
docker compose up -d --build

# 4. Wait 5-10 seconds for startup
sleep 10

# 5. Verify it's working
docker compose ps                          # Check containers
curl http://localhost:8000/health          # Test backend
curl http://localhost:3000 | head -20     # Test frontend

# 6. Open in browser
# Frontend: http://localhost:3000
# Backend: http://localhost:8000/docs
```

---

## 📞 **Automation Script Usage**

```bash
# Permission (one time)
chmod +x setup-docker.sh

# Run with interactive menu
./setup-docker.sh

# Run with direct commands
./setup-docker.sh start    # Start system
./setup-docker.sh stop     # Stop system
./setup-docker.sh status   # Check status
./setup-docker.sh logs     # View logs live
./setup-docker.sh rebuild  # Rebuild from scratch
```

---

**Last Updated**: March 27, 2026
**Status**: ✅ Production Ready
**Tested On**: Ubuntu 22.04+, Docker 29.2+
