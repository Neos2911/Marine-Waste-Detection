import { Button } from "@/components/ui/button";
import { Play, Square } from "lucide-react";
import { motion } from "framer-motion";

interface ControlPanelProps {
  isRunning: boolean;
  isLoading: boolean;
  onStart: () => void;
  onStop: () => void;
}

export default function ControlPanel({ isRunning, isLoading, onStart, onStop }: ControlPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button 
          onClick={onStart}
          disabled={isRunning || isLoading}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg shadow-primary/20 transition-all duration-300 relative overflow-hidden group"
          size="lg"
          data-testid="button-start-detection"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            initial={{ x: "-100%" }}
            whileHover={{ x: "100%" }}
            transition={{ duration: 0.6 }}
          />
          <motion.div
            animate={isRunning ? {} : { 
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.5 }}
          >
            <Play className="w-5 h-5 mr-2" />
          </motion.div>
          Start Detection
        </Button>
      </motion.div>
      
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button 
          onClick={onStop}
          disabled={!isRunning}
          variant="destructive"
          className="w-full font-bold shadow-lg shadow-destructive/20 transition-all duration-300 relative overflow-hidden group"
          size="lg"
          data-testid="button-stop-detection"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            initial={{ x: "-100%" }}
            whileHover={{ x: "100%" }}
            transition={{ duration: 0.6 }}
          />
          {isRunning && (
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
              }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <Square className="w-5 h-5 mr-2" />
            </motion.div>
          )}
          {!isRunning && <Square className="w-5 h-5 mr-2" />}
          Stop Detection
        </Button>
      </motion.div>
    </div>
  );
}
