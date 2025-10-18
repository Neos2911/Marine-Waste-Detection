import { Camera, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface LiveFeedDisplayProps {
  isActive: boolean;
  isLoading: boolean;
  frameData?: string;
}

export default function LiveFeedDisplay({ isActive, isLoading, frameData }: LiveFeedDisplayProps) {
  return (
    <motion.div 
      className={cn(
        "relative aspect-video bg-black rounded-lg overflow-hidden",
        "border-2 transition-all duration-500",
        isActive ? "border-primary shadow-lg shadow-primary/20" : "border-border"
      )}
      animate={isActive ? {
        boxShadow: [
          "0 0 20px rgba(6,182,212,0.3)",
          "0 0 40px rgba(6,182,212,0.5)",
          "0 0 20px rgba(6,182,212,0.3)"
        ]
      } : {}}
      transition={{ duration: 2, repeat: Infinity }}
    >
      {isActive && (
        <motion.div
          className="absolute top-2 right-2 z-20"
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <div className="px-3 py-1 bg-primary/80 backdrop-blur-sm rounded-full text-xs font-bold text-primary-foreground flex items-center gap-2">
            <div className="w-2 h-2 bg-primary-foreground rounded-full animate-pulse" />
            LIVE
          </div>
        </motion.div>
      )}
      
      {isLoading && (
        <motion.div 
          className="absolute inset-0 flex flex-col items-center justify-center z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="w-16 h-16 text-primary mb-4" />
          </motion.div>
          <motion.p 
            className="text-primary font-semibold"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            Initializing camera feed...
          </motion.p>
        </motion.div>
      )}
      
      {frameData && !isLoading && (
        <img 
          src={frameData} 
          alt="Live waste detection feed"
          className="w-full h-full object-contain"
          data-testid="img-live-feed"
        />
      )}
      
      {!frameData && !isLoading && (
        <motion.div 
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            animate={{ 
              y: [0, -10, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Camera className="w-20 h-20 text-muted-foreground mb-4" />
          </motion.div>
          <p className="text-muted-foreground">Camera feed will appear here when detection is active</p>
        </motion.div>
      )}
    </motion.div>
  );
}
