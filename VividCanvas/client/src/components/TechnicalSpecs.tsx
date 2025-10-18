import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export default function TechnicalSpecs() {
  const features = [
    "Real-time object detection with YOLOv11x architecture",
    "Advanced feature pyramid network for multi-scale detection",
    "Anchor-free detection head for improved accuracy",
    "Optimized backbone with CSPDarknet53",
    "Path aggregation network for enhanced feature fusion",
    "Support for 80+ waste material classes",
    "GPU-accelerated inference pipeline",
    "Automatic model optimization and quantization"
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-white/10 bg-card/30 backdrop-blur-xl p-6"
    >
      <h3 className="text-xl font-bold text-foreground mb-4">Technical Features</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-start gap-3 p-3 rounded-lg bg-background/40 hover-elevate active-elevate-2"
          >
            <CheckCircle2 className="w-5 h-5 text-chart-4 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-muted-foreground">{feature}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
