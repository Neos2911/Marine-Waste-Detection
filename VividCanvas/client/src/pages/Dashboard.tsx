import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import HeroSection from "@/components/HeroSection";
import ModelInfo from "@/components/ModelInfo";
import TechnicalSpecs from "@/components/TechnicalSpecs";
import GlassCard from "@/components/GlassCard";
import LiveFeedDisplay from "@/components/LiveFeedDisplay";
import ControlPanel from "@/components/ControlPanel";
import StatCard from "@/components/StatCard";
import ProgressBar from "@/components/ProgressBar";
import SystemLog from "@/components/SystemLog";
import StatusBadge from "@/components/StatusBadge";
import { Activity, Trash2, Zap, UploadCloud } from "lucide-react";
import { useRef } from "react";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface LogEntry {
  id: string;
  message: string;
  timestamp: string;
}

export default function Dashboard() {
  const [isRunning, setIsRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fps, setFps] = useState(0);
  const [detections, setDetections] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: '1', message: 'System initialized, ready to start detection', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [frameData, setFrameData] = useState<string>("");
  const [imageDetecting, setImageDetecting] = useState(false);
  const [imageDetections, setImageDetections] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>("");
  const [confThreshold, setConfThreshold] = useState<number>(0.3);
  const [maxObjects, setMaxObjects] = useState<number>(25);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
    };
    // run twice to catch immediate layout
    requestAnimationFrame(update);
    setTimeout(update, 0);
    const obs = new ResizeObserver(update);
    obs.observe(el);
    window.addEventListener('resize', update);
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const addLog = (message: string) => {
    const newLog: LogEntry = {
      id: Date.now().toString(),
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setLogs(prev => [...prev, newLog]);
  };

  // Real camera feed polling
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning) {
      // Poll for camera frame data
      const pollFrames = async () => {
        try {
          const response = await fetch('/api/get-frame');
          const data = await response.json();
          
          if (data.success && data.frame) {
            setFrameData(data.frame);
            setFps(data.fps || 0);
            setDetections(data.detections || 0);
          }
        } catch (error) {
          console.error('Error fetching frame:', error);
        }
      };

      // Initial frame fetch
      pollFrames();
      
      // Poll for frames every 16.67ms for 60Hz smooth video
      interval = setInterval(pollFrames, 16.67);
    }

    return () => clearInterval(interval);
  }, [isRunning]);

  // Status polling
  useEffect(() => {
    let statusInterval: NodeJS.Timeout;
    
    if (isRunning) {
      const pollStatus = async () => {
        try {
          const response = await fetch('/api/detection-status');
          const data = await response.json();
          
          if (data.success) {
            setFps(data.fps || 0);
            setDetections(data.detections || 0);
            
            if (data.detections > 0) {
              addLog(`Objects detected: ${data.detections} at ${data.fps} FPS`);
            }
          }
        } catch (error) {
          console.error('Error fetching status:', error);
        }
      };

      statusInterval = setInterval(pollStatus, 3000);
    }

    return () => clearInterval(statusInterval);
  }, [isRunning]);

  // No automatic scrolling - let user control the page position

  const handleStart = async () => {
    setIsLoading(true);
    addLog('Initializing camera feed...');
    
    try {
      const response = await fetch('/api/start-detection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (data.success) {
        setIsLoading(false);
        setIsRunning(true);
        setDetections(0);
        addLog('Detection started successfully');
      } else {
        setIsLoading(false);
        addLog(`Failed to start detection: ${data.message}`);
      }
    } catch (error) {
      setIsLoading(false);
      addLog(`Error starting detection: ${error}`);
    }
  };

  const handleStop = async () => {
    try {
      const response = await fetch('/api/stop-detection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (data.success) {
        setIsRunning(false);
        setFps(0);
        setFrameData("");
        addLog('Detection stopped successfully');
      } else {
        addLog(`Failed to stop detection: ${data.message}`);
      }
    } catch (error) {
      setIsRunning(false);
      setFrameData("");
      addLog(`Error stopping detection: ${error}`);
    }
  };

  const startFastApi = async () => {
    try {
      await fetch('/api/start-fastapi', { method: 'POST' });
    } catch {}
  };

  useEffect(() => {
    // Ensure FastAPI server is started for image detection
    startFastApi();
  }, []);

  const handleChooseImage = () => fileInputRef.current?.click();

  const handleImageSelected: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageDetecting(true);
    setImageDetections(null);
    setImagePreviewUrl(URL.createObjectURL(file));
    addLog(`Uploading image: ${file.name}`);
    try {
      const form = new FormData();
      form.append('file', file);
      const resp = await fetch('/api/image-detect', { method: 'POST', body: form });
      const data = await resp.json();
      if (data.success) {
        setImageDetections(data);
        addLog(`Image detection complete: ${data.object_count} objects`);
      } else {
        addLog(`Image detection failed: ${data.message || 'Unknown error'}`);
        // Show helpful error message for common issues
        if (data.message?.includes('Python dependencies')) {
          addLog('💡 Tip: Run "pip install -r requirements.txt" to install required packages');
        } else if (data.message?.includes('FastAPI')) {
          addLog('💡 Tip: Ensure Python is installed and accessible from command line');
        }
      }
    } catch (err) {
      addLog(`Image detection error: ${err}`);
      addLog('💡 Tip: Check browser console for more details');
    } finally {
      setImageDetecting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getStatus = (): "ready" | "running" | "stopping" | "error" => {
    if (isLoading) return "stopping";
    if (isRunning) return "running";
    return "ready";
  };

  const getStatusMessage = () => {
    if (isLoading) return "Initializing system...";
    if (isRunning) return "Detection active - Live feed streaming";
    return "Ready to start detection";
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <motion.div 
        className="max-w-7xl mx-auto space-y-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <HeroSection />
        </motion.div>

        <motion.div variants={itemVariants}>
          <ModelInfo />
        </motion.div>

        <motion.div variants={itemVariants}>
          <StatusBadge status={getStatus()} message={getStatusMessage()} />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <GlassCard
              header={{ title: "Analysis", subtitle: "Switch between real-time and image analysis" }}
            >
              <Tabs defaultValue="live" className="w-full">
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger value="live">Live</TabsTrigger>
                  <TabsTrigger value="image">Image Analysis</TabsTrigger>
                </TabsList>
                <TabsContent value="live" className="mt-4">
                  <LiveFeedDisplay 
                    isActive={isRunning}
                    isLoading={isLoading}
                    frameData={frameData}
                  />
                </TabsContent>
                <TabsContent value="image" className="mt-4 space-y-4">
                  <div>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelected} />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={imageDetecting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-secondary px-4 py-2 text-secondary-foreground hover:bg-secondary/90 transition"
                    >
                      <UploadCloud className="w-5 h-5" />
                      {imageDetecting ? 'Detecting...' : 'Choose image for detection'}
                    </button>
                  </div>

                  {imagePreviewUrl && (
                    <div ref={containerRef} className="relative aspect-video bg-black rounded-lg overflow-hidden border border-border">
                      <img 
                        src={imagePreviewUrl} 
                        alt="Uploaded"
                        className="w-full h-full object-contain"
                      />
                      {(() => {
                        const imgW = imageDetections?.image_width || 0;
                        const imgH = imageDetections?.image_height || 0;
                        let cw = containerSize.w;
                        let ch = containerSize.h;
                        if (!cw || !ch) {
                          const rect = containerRef.current?.getBoundingClientRect();
                          cw = Math.round(rect?.width || 0);
                          ch = Math.round(rect?.height || 0);
                        }
                        if (!imgW || !imgH || !cw || !ch) return null;
                        const scale = Math.min(cw / imgW, ch / imgH);
                        const displayW = imgW * scale;
                        const displayH = imgH * scale;
                        const offsetX = (cw - displayW) / 2;
                        const offsetY = (ch - displayH) / 2;
                        return (imageDetections?.detections || [])
                          .filter((d: any) => (d.confidence ?? 0) >= confThreshold)
                          .slice(0, Math.max(0, Math.floor(maxObjects)))
                          .map((d: any, idx: number) => {
                            const abs = d.box_absolute || { xmin: 0, ymin: 0, xmax: 0, ymax: 0 };
                            const left = offsetX + abs.xmin * scale;
                            const top = offsetY + abs.ymin * scale;
                            const width = (abs.xmax - abs.xmin) * scale;
                            const height = (abs.ymax - abs.ymin) * scale;
                            return (
                              <div
                                key={idx}
                                className="absolute border-2 rounded-sm"
                                style={{
                                  left: `${left}px`,
                                  top: `${top}px`,
                                  width: `${width}px`,
                                  height: `${height}px`,
                                  borderColor: "rgba(6,182,212,0.9)",
                                  boxShadow: "0 0 0 1px rgba(6,182,212,0.6)",
                                  zIndex: 10,
                                  pointerEvents: 'none',
                                }}
                              >
                                <div 
                                  className="absolute -top-6 left-0 px-2 py-0.5 text-xs font-semibold rounded bg-primary text-primary-foreground"
                                >
                                  {d.label} • {(d.confidence ?? 0).toFixed(2)}
                                </div>
                              </div>
                            );
                          });
                      })()}
                    </div>
                  )}

                  {imageDetections && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">Confidence threshold</div>
                        <div className="text-sm font-medium">{Math.round(confThreshold * 100)}%</div>
                      </div>
                      <Slider 
                        value={[confThreshold]}
                        min={0}
                        max={1}
                        step={0.01}
                        onValueChange={(vals) => setConfThreshold(vals[0] ?? 0.5)}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="text-sm text-muted-foreground mb-1">Max objects</div>
                          <input 
                            type="number" 
                            min={1} 
                            max={200} 
                            value={maxObjects} 
                            onChange={(e) => setMaxObjects(parseInt(e.target.value || '25', 10))}
                            className="w-full rounded border bg-background px-2 py-1 text-sm"
                          />
                        </div>
                      </div>
                      <div className="text-sm space-y-2">
                        <div>Detections: {imageDetections.object_count} • Image: {imageDetections.image_width}×{imageDetections.image_height}</div>
                        {(() => {
                          const filtered = (imageDetections.detections || [])
                            .filter((d: any) => (d.confidence ?? 0) >= confThreshold)
                            .slice(0, Math.max(0, Math.floor(maxObjects)));
                          if (filtered.length === 0) return <div className="text-muted-foreground">No detections at current threshold.</div>;
                          return (
                            <ul className="list-disc pl-5 space-y-1">
                              {filtered.map((d: any, idx: number) => (
                                <li key={idx}>
                                  <span className="font-medium">{d.label}</span> — conf {(d.confidence ?? 0).toFixed(2)} — box [{d.box_absolute?.xmin},{d.box_absolute?.ymin}]→[{d.box_absolute?.xmax},{d.box_absolute?.ymax}]
                                </li>
                              ))}
                            </ul>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </GlassCard>
          </motion.div>

          <motion.div variants={itemVariants} className="space-y-6">
            <GlassCard 
              header={{
                title: "Controls",
                subtitle: "Manage detection process"
              }}
            >
              <ControlPanel 
                isRunning={isRunning}
                isLoading={isLoading}
                onStart={handleStart}
                onStop={handleStop}
              />
            </GlassCard>

            <GlassCard 
              header={{
                title: "Detection Stats",
                subtitle: "Current performance metrics"
              }}
            >
              <div className="space-y-6">
                <ProgressBar 
                  label="Processing Speed"
                  value={fps}
                  displayValue={`${fps} FPS`}
                  max={60}
                  color={fps > 24 ? "success" : fps > 15 ? "warning" : "destructive"}
                />
                
                <ProgressBar 
                  label="Objects Detected"
                  value={detections}
                  displayValue={detections.toString()}
                  max={50}
                  color="primary"
                />
                
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <StatCard 
                    label="Waste Items"
                    value={detections}
                    icon={Trash2}
                    color="primary"
                  />
                  <StatCard 
                    label="FPS"
                    value={fps}
                    icon={Zap}
                    color={fps > 24 ? "success" : "warning"}
                  />
                </div>
              </div>
            </GlassCard>

            
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div variants={itemVariants}>
            <GlassCard 
              header={{
                title: "System Information",
                subtitle: "Debug and status messages"
              }}
            >
              <SystemLog logs={logs} />
            </GlassCard>
          </motion.div>

          <motion.div variants={itemVariants}>
            <TechnicalSpecs />
          </motion.div>
        </div>

        <motion.footer variants={itemVariants} className="text-center text-muted-foreground text-sm py-4">
          <p>Advanced Marine Waste Detection System v1.0 • Powered by YOLOv11x AI</p>
        </motion.footer>
      </motion.div>
    </div>
  );
}
