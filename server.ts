
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import os from "os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const USERS_FILE = path.join(__dirname, "users.json");
const LOGS_FILE = path.join(__dirname, "login_logs.json");

// Ensure logs file exists
if (!fs.existsSync(LOGS_FILE)) {
  fs.writeFileSync(LOGS_FILE, JSON.stringify([]));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    
    try {
      const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
      const user = users.find((u: any) => u.username === username && u.password === password);
      
      const logEntry = {
        username,
        timestamp: new Date().toISOString(),
        success: !!user,
        role: user ? user.role : "none"
      };
      
      const logs = JSON.parse(fs.readFileSync(LOGS_FILE, "utf-8"));
      logs.push(logEntry);
      fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2));

      if (user) {
        res.json({ success: true, user: { username: user.username, role: user.role } });
      } else {
        res.status(401).json({ success: false, message: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Server error during login" });
    }
  });

  app.get("/api/logs", (req, res) => {
    try {
      const logs = JSON.parse(fs.readFileSync(LOGS_FILE, "utf-8"));
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  // API Routes
  const ANALYTICS_BACKEND_URL = process.env.ANALYTICS_BACKEND_URL || "http://localhost:8000";

  app.get("/api/health", async (req, res) => {
    try {
      const response = await fetch(`${ANALYTICS_BACKEND_URL}/health`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.json({ 
        status: "offline",
        container: "predictaquant-node-express",
        engine_version: "v1.3",
        timestamp: new Date().toISOString()
      });
    }
  });

  app.get("/api/metrics", (req, res) => {
    try {
      const uptime = process.uptime();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      const cpus = os.cpus();
      
      const cpuUsage = cpus.reduce((acc, cpu) => {
        const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
        const idle = cpu.times.idle;
        return acc + (1 - (idle / total)) * 100;
      }, 0) / cpus.length;
      
      const memUsagePercent = (usedMem / totalMem) * 100;
      const uptimeHours = Math.floor(uptime / 3600);
      const uptimeMinutes = Math.floor((uptime % 3600) / 60);

      res.json({
        cpuUsage: Math.round(cpuUsage * 10) / 10 + '%',
        ramUsage: Math.round(memUsagePercent * 10) / 10 + '%',
        ramUsedMB: Math.round(usedMem / 1024 / 1024),
        ramTotalMB: Math.round(totalMem / 1024 / 1024),
        uptime: uptimeHours > 0 ? `${uptimeHours}h ${uptimeMinutes}m` : `${uptimeMinutes}m`,
        processes: cpus.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch metrics" });
    }
  });

  const forwardPost = async (req: express.Request, res: express.Response, endpoint: string) => {
    try {
      const response = await fetch(`${ANALYTICS_BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body)
      });
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to connect to analytics service" });
    }
  };

  app.post("/api/forecast", (req, res) => forwardPost(req, res, "/forecast"));
  app.post("/api/dashboard-metrics", (req, res) => forwardPost(req, res, "/dashboard-metrics"));
  app.post("/api/analytics-factors", (req, res) => forwardPost(req, res, "/analytics-factors"));
  app.post("/api/capacity-advisor", (req, res) => forwardPost(req, res, "/capacity-advisor"));
  app.post("/api/settings", (req, res) => forwardPost(req, res, "/settings"));

  app.get("/api/settings", async (req, res) => {
    try {
      const response = await fetch(`${ANALYTICS_BACKEND_URL}/settings`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to connect" });
    }
  });

  app.post("/api/upload", async (req, res) => {
    try {
      // Get the raw body as buffer for multipart data (not string!)
      const chunks: Buffer[] = [];
      
      req.on('data', chunk => {
        chunks.push(chunk);
      });
      
      req.on('end', async () => {
        try {
          // Concatenate buffers properly for binary data
          const bodyBuffer = Buffer.concat(chunks);
          
          console.log(`Upload received: ${bodyBuffer.length} bytes, Content-Type: ${req.get("Content-Type")}`);
          
          // Forward multipart data to backend with proper binary handling
          const response = await fetch(`${ANALYTICS_BACKEND_URL}/upload`, {
            method: "POST",
            headers: {
              "Content-Type": req.get("Content-Type") || "multipart/form-data"
            },
            body: bodyBuffer
          });
          
          if (!response.ok) {
            const error = await response.text();
            console.error(`Backend error: ${response.status} - ${error}`);
            return res.status(response.status).json({ error });
          }
          
          const data = await response.json();
          console.log(`Upload successful: ${data.row_count} rows processed`);
          res.json(data);
        } catch (error) {
          console.error("Upload processing error:", error);
          res.status(500).json({ error: "Upload processing failed", details: String(error) });
        }
      });
    } catch (error) {
      console.error("Upload endpoint error:", error);
      res.status(500).json({ error: "Upload failed" });
    }
  });

  // Dual-mode static vs dynamic serving
  if (process.env.DOCKER_ENV === "true") {
    // In Docker, serve the statically built production frontend bundle
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      express.static(path.join(__dirname, "dist"))(req, res, next);
    });
    
    // Catch-all SPA routing
    app.get(/.*/, (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
    console.log("Running in Docker Production Mode: Serving static /dist assets");
  } else {
    // In local development, forcefully bypass cache and run live Vite middleware natively
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Running in Local Hot-Reload Mode: Serving live application tree via Vite middleware");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
