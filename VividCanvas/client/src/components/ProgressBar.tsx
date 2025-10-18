import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  label: string;
  value: number;
  displayValue: string;
  max?: number;
  color?: "primary" | "success" | "warning" | "destructive";
}

export default function ProgressBar({ label, value, displayValue, max = 100, color = "primary" }: ProgressBarProps) {
  const percentage = Math.min((value / max) * 100, 100);
  
  const colorClasses = {
    primary: "from-primary to-chart-2",
    success: "from-chart-4 to-chart-4/80",
    warning: "from-chart-5 to-chart-5/80",
    destructive: "from-destructive to-destructive/80"
  };

  return (
    <div className="space-y-2" data-testid={`progress-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <div className="flex justify-between items-center">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="font-bold text-foreground">{displayValue}</span>
      </div>
      <div className="w-full bg-muted/30 rounded-full h-2.5 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={cn(
            "h-full rounded-full bg-gradient-to-r shadow-lg",
            colorClasses[color]
          )}
        />
      </div>
    </div>
  );
}
