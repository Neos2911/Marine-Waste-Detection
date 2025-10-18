import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  header?: {
    title: string;
    subtitle?: string;
  };
}

export default function GlassCard({ children, className, header }: GlassCardProps) {
  return (
    <motion.div 
      className={cn(
        "rounded-2xl border border-white/10 bg-card/30 backdrop-blur-xl shadow-2xl overflow-hidden",
        "hover-elevate transition-all duration-300",
        className
      )}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      {header && (
        <div className="border-b border-white/10 p-6">
          <h3 className="text-xl font-bold text-foreground mb-1">{header.title}</h3>
          {header.subtitle && (
            <p className="text-sm text-muted-foreground">{header.subtitle}</p>
          )}
        </div>
      )}
      <div className={cn(header && "p-6")}>
        {children}
      </div>
    </motion.div>
  );
}
