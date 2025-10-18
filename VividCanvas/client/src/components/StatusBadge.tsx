import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Circle } from "lucide-react";

interface StatusBadgeProps {
  status: "ready" | "running" | "stopping" | "error";
  message: string;
}

export default function StatusBadge({ status, message }: StatusBadgeProps) {
  const statusConfig = {
    ready: { color: "text-chart-4", bg: "bg-chart-4/20 border-chart-4/30", label: "Ready" },
    running: { color: "text-primary", bg: "bg-primary/20 border-primary/30", label: "Running" },
    stopping: { color: "text-chart-5", bg: "bg-chart-5/20 border-chart-5/30", label: "Stopping" },
    error: { color: "text-destructive", bg: "bg-destructive/20 border-destructive/30", label: "Error" }
  };

  const config = statusConfig[status];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-center justify-center gap-3"
      data-testid="status-badge"
    >
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Badge className={`${config.bg} ${config.color} border px-4 py-2 text-base font-semibold cursor-pointer`}>
          <motion.div
            animate={status === 'running' ? { 
              scale: [1, 1.3, 1],
              rotate: [0, 180, 360]
            } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Circle className="w-3 h-3 mr-2 fill-current" />
          </motion.div>
          {config.label}
        </Badge>
      </motion.div>
      <motion.span 
        className="text-foreground font-medium"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        {message}
      </motion.span>
    </motion.div>
  );
}
