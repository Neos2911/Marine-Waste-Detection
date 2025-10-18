import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  color?: "primary" | "success" | "warning" | "destructive";
}

export default function StatCard({ label, value, icon: Icon, color = "primary" }: StatCardProps) {
  const colorClasses = {
    primary: "from-primary/20 to-chart-2/20 border-primary/30",
    success: "from-chart-4/20 to-chart-4/10 border-chart-4/30",
    warning: "from-chart-5/20 to-chart-5/10 border-chart-5/30",
    destructive: "from-destructive/20 to-destructive/10 border-destructive/30"
  };

  const textColors = {
    primary: "text-primary",
    success: "text-chart-4",
    warning: "text-chart-5",
    destructive: "text-destructive"
  };

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={`text-center p-4 rounded-lg border bg-gradient-to-br hover-elevate active-elevate-2 transition-all duration-300 cursor-pointer ${colorClasses[color]}`}
      data-testid={`stat-${label.toLowerCase().replace(/\s/g, '-')}`}
    >
      {Icon && (
        <motion.div
          animate={{ 
            rotate: [0, 5, -5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
        >
          <Icon className={`w-6 h-6 mx-auto mb-2 ${textColors[color]}`} />
        </motion.div>
      )}
      <motion.div 
        key={value}
        initial={{ scale: 1.3, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className={`text-3xl font-bold mb-1 ${textColors[color]}`}
      >
        {value}
      </motion.div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </motion.div>
  );
}
