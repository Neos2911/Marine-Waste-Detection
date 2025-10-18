import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { spawn } from "child_process";
import { writeFileSync, unlinkSync } from "fs";
import path from "path";
// remove duplicate Express type import
import multer from "multer";

// Global detection process
let detectionProcess: any = null;
let isDetectionRunning = false;
let fastApiProcess: any = null;
let isFastApiRunning = false;

export async function registerRoutes(app: Express): Promise<Server> {
  // API routes for marine waste detection
  const upload = multer({ storage: multer.memoryStorage() });

  // Start waste detection
  app.post("/api/start-detection", async (req, res) => {
    try {
      if (isDetectionRunning) {
        return res.json({ success: false, message: "Detection already running" });
      }

      // Start the Python waste detection script
      const marinePath = path.resolve(process.cwd(), "..");
      // Ensure any prior process is not lingering
      if (detectionProcess) {
        try { detectionProcess.kill(); } catch {}
        detectionProcess = null;
      }
      detectionProcess = spawn("python", ["simple_waste_detection.py"], {
        cwd: marinePath,
        stdio: ["ignore", "pipe", "pipe"]
      });

      detectionProcess.stdout?.on("data", (data: Buffer) => {
        console.log(`Detection: ${data.toString()}`);
      });

      detectionProcess.stderr?.on("data", (data: Buffer) => {
        console.error(`Detection Error: ${data.toString()}`);
      });

      detectionProcess.on("close", (code: number) => {
        console.log(`Detection process exited with code ${code}`);
        isDetectionRunning = false;
        detectionProcess = null;
      });

      // Wait for the server to start and initialize the detection
      setTimeout(async () => {
        try {
          // Start the detection first
          const fetch = (await import("node-fetch")).default;
          const startResponse = await fetch("http://localhost:5001/start_detection");
          const startData: any = await startResponse.json();
          
          if (startData.success) {
            isDetectionRunning = true;
            console.log("Detection service started successfully");
          } else {
            console.error("Failed to start detection:", startData.message);
          }
        } catch (error) {
          console.error("Error starting detection service:", error);
        }
      }, 3000);

      res.json({ success: true, message: "Detection started successfully" });
    } catch (error) {
      console.error("Error starting detection:", error);
      res.json({ success: false, message: `Error starting detection: ${error}` });
    }
  });

  // Stop waste detection
  app.post("/api/stop-detection", async (req, res) => {
    try {
      // Optimistically update running flag so UI switches state immediately
      isDetectionRunning = false;

      // Attempt graceful stop of the Python HTTP service with a short timeout
      try {
        const fetch = (await import("node-fetch")).default;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        try {
          const stopResponse = await fetch("http://localhost:5001/stop_detection", { 
            method: "POST",
            signal: controller.signal
          });
          clearTimeout(timeoutId);
          try {
            const stopData: any = await stopResponse.json();
            console.log("Detection service stopped:", stopData?.message ?? stopResponse.status);
          } catch {}
        } catch (e) {
          console.warn("Stop endpoint timed out or failed; forcing process termination.");
        }
      } catch (error) {
        console.error("Error stopping detection service:", error);
      }

      // Kill the Python process (force if needed on Windows)
      if (detectionProcess) {
        try {
          // Try a normal kill first
          detectionProcess.kill();
        } catch {}

        // If still not null/closed, force kill on Windows
        try {
          const pid = detectionProcess.pid;
          if (pid && process.platform === 'win32') {
            const { spawn } = await import('child_process');
            spawn('taskkill', ['/PID', String(pid), '/T', '/F']);
          }
        } catch {}

        detectionProcess = null;
      }
      res.json({ success: true, message: "Detection stopped successfully" });
    } catch (error) {
      console.error("Error stopping detection:", error);
      res.json({ success: false, message: `Error stopping detection: ${error}` });
    }
  });

  // Get detection status
  app.get("/api/detection-status", async (req, res) => {
    try {
      // Make request to the Python detection service
      const fetch = (await import("node-fetch")).default;
      const response = await fetch("http://localhost:5001/status");
      const data: any = await response.json();
      
      res.json({
        success: true,
        running: isDetectionRunning,
        detections: data.detections || 0,
        fps: data.fps || 0
      });
    } catch (error) {
      res.json({
        success: true,
        running: isDetectionRunning,
        detections: 0,
        fps: 0
      });
    }
  });

  // Get latest frame
  app.get("/api/get-frame", async (req, res) => {
    try {
      if (!isDetectionRunning) {
        return res.json({ success: false, message: "Detection not running" });
      }

      // Make request to get latest frame from detection service
      const fetch = (await import("node-fetch")).default;
      const response = await fetch("http://localhost:5001/get_frame");
      const data: any = await response.json();
      
      if (data.success && data.frame) {
        res.json({
          success: true,
          frame: `data:image/jpeg;base64,${data.frame}`,
          detections: data.detections,
          fps: data.fps
        });
      } else {
        res.json({ success: false, message: "No frame available" });
      }
    } catch (error) {
      res.json({ success: false, message: `Error getting frame: ${error}` });
    }
  });

  // ---------- FastAPI server.py management ----------
  app.post("/api/start-fastapi", async (_req, res) => {
    try {
      if (isFastApiRunning) {
        return res.json({ success: true, message: "FastAPI already running" });
      }

      const marinePath = path.resolve(process.cwd(), "..");
      // Use uvicorn to run server.py FastAPI app
      fastApiProcess = spawn("python", ["-m", "uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"], {
        cwd: marinePath,
        stdio: ["ignore", "pipe", "pipe"],
      });

      fastApiProcess.stdout?.on("data", (data: Buffer) => {
        console.log(`FastAPI: ${data.toString()}`);
      });

      fastApiProcess.stderr?.on("data", (data: Buffer) => {
        console.error(`FastAPI Error: ${data.toString()}`);
      });

      fastApiProcess.on("close", (code: number) => {
        console.log(`FastAPI process exited with code ${code}`);
        isFastApiRunning = false;
        fastApiProcess = null;
      });

      // Give it a moment to boot
      setTimeout(() => {
        isFastApiRunning = true;
        res.json({ success: true, message: "FastAPI started" });
      }, 1500);
    } catch (error) {
      console.error("Error starting FastAPI:", error);
      res.status(500).json({ success: false, message: `Error starting FastAPI: ${error}` });
    }
  });

  app.post("/api/stop-fastapi", async (_req, res) => {
    try {
      if (fastApiProcess) {
        fastApiProcess.kill();
        fastApiProcess = null;
      }
      isFastApiRunning = false;
      res.json({ success: true, message: "FastAPI stopped" });
    } catch (error) {
      console.error("Error stopping FastAPI:", error);
      res.status(500).json({ success: false, message: `Error stopping FastAPI: ${error}` });
    }
  });

  // Proxy image detection to FastAPI /api/vision/detect-image
  app.post("/api/image-detect", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: "No file uploaded" });
      }

      // Check if FastAPI is running by trying to connect
      const fetch = (await import("node-fetch")).default as any;
      
      try {
        // First check if FastAPI is responding
        const healthResponse = await fetch("http://localhost:8001/api/health", {
          method: "GET",
          timeout: 5000
        });
        
        if (!healthResponse.ok) {
          throw new Error(`FastAPI health check failed: ${healthResponse.status}`);
        }
      } catch (healthError) {
        console.log("FastAPI not responding, attempting to start...");
        // Try to start FastAPI
        try {
          const startResponse = await fetch("http://localhost:5000/api/start-fastapi", {
            method: "POST"
          });
          const startData = await startResponse.json();
          
          if (!startData.success) {
            return res.status(503).json({ 
              success: false, 
              message: "Failed to start FastAPI server. Please ensure Python dependencies are installed." 
            });
          }
          
          // Wait a bit for FastAPI to start
          await new Promise(resolve => setTimeout(resolve, 3000));
        } catch (startError) {
          return res.status(503).json({ 
            success: false, 
            message: "FastAPI server unavailable. Please install Python dependencies: pip install fastapi uvicorn google-genai pillow motor" 
          });
        }
      }

      // Build multipart form data manually
      const FormData = (await import("form-data")).default as any;
      const form = new FormData();
      form.append("file", req.file.buffer, {
        filename: req.file.originalname || "image.jpg",
        contentType: req.file.mimetype || "image/jpeg",
      });

      const url = new URL("http://localhost:8001/api/vision/detect-image");
      // forward optional tuning params from client
      const minConfidence = (req.query.min_confidence as string) ?? undefined;
      const maxObjects = (req.query.max_objects as string) ?? undefined;
      if (minConfidence) url.searchParams.set("min_confidence", minConfidence);
      if (maxObjects) url.searchParams.set("max_objects", maxObjects);

      const response = await fetch(url.toString(), {
        method: "POST",
        headers: form.getHeaders(),
        body: form as any,
        timeout: 30000 // 30 second timeout for AI processing
      });

      const text = await response.text();
      
      // Check if response is HTML (error page)
      if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
        return res.status(502).json({ 
          success: false, 
          message: "FastAPI server returned HTML error page. Server may not be properly configured." 
        });
      }
      
      let json: any;
      try { 
        json = JSON.parse(text); 
      } catch (parseError) {
        console.error("Failed to parse FastAPI response:", text.substring(0, 200));
        return res.status(502).json({ 
          success: false, 
          message: "Invalid response from FastAPI server", 
          raw: text.substring(0, 200) 
        });
      }

      if (!response.ok) {
        return res.status(response.status).json({ success: false, ...json });
      }

      res.json({ success: true, ...json });
    } catch (error) {
      console.error("Error proxying image detect:", error);
      res.status(500).json({ success: false, message: `Error proxying image detect: ${error}` });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}