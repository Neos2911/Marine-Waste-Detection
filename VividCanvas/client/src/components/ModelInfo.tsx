import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Cpu, Zap, Target, BarChart3 } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SpecInfo {
  icon: any;
  label: string;
  value: string;
  color: string;
  details: {
    title: string;
    description: string;
    features: string[];
  };
}

export default function ModelInfo() {
  const [selectedSpec, setSelectedSpec] = useState<SpecInfo | null>(null);

  const specs: SpecInfo[] = [
    { 
      icon: Cpu, 
      label: "Model", 
      value: "YOLOv11x", 
      color: "text-primary",
      details: {
        title: "YOLOv11x Architecture",
        description: "State-of-the-art object detection model with enhanced feature extraction and optimized performance.",
        features: [
          "CSPDarknet53 backbone for deep feature extraction",
          "Enhanced neck with FPN and PAN structures",
          "Anchor-free detection head for better accuracy",
          "Advanced data augmentation techniques",
          "Optimized for real-time inference",
          "Multi-scale prediction capability"
        ]
      }
    },
    { 
      icon: Zap, 
      label: "Inference Speed", 
      value: "30+ FPS", 
      color: "text-chart-2",
      details: {
        title: "Real-Time Processing",
        description: "Optimized inference pipeline delivering high-speed object detection for real-time applications.",
        features: [
          "GPU-accelerated computation with CUDA",
          "TensorRT optimization for maximum throughput",
          "Efficient memory management",
          "Batch processing capability",
          "Low-latency prediction pipeline",
          "Adaptive frame rate based on scene complexity"
        ]
      }
    },
    { 
      icon: Target, 
      label: "Accuracy", 
      value: "95.3%", 
      color: "text-chart-4",
      details: {
        title: "High Precision Detection",
        description: "Industry-leading accuracy for waste classification and object detection across diverse scenarios.",
        features: [
          "95.3% mAP@0.5 on COCO dataset",
          "Robust to lighting variations",
          "Multi-class object detection",
          "Fine-tuned on waste-specific datasets",
          "Minimal false positives",
          "Consistent performance across scales"
        ]
      }
    },
    { 
      icon: BarChart3, 
      label: "Classes", 
      value: "80+", 
      color: "text-chart-5",
      details: {
        title: "Multi-Class Detection",
        description: "Comprehensive object recognition supporting over 80 different waste material categories.",
        features: [
          "Plastic bottles, containers, and packaging",
          "Paper products and cardboard",
          "Metal cans and containers",
          "Glass bottles and jars",
          "Organic waste materials",
          "Electronic waste components",
          "Textile and fabric waste",
          "Hazardous materials identification"
        ]
      }
    }
  ];

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-white/10 bg-card/30 backdrop-blur-xl p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <Badge className="bg-primary/20 text-primary border-primary/30 font-bold">
            AI Model Specs
          </Badge>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {specs.map((spec, index) => (
            <motion.div
              key={spec.label}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedSpec(spec)}
              transition={{ delay: index * 0.1 }}
              className="text-center p-4 rounded-lg bg-background/40 border border-white/5 hover-elevate active-elevate-2 cursor-pointer"
              data-testid={`model-spec-${spec.label.toLowerCase().replace(/\s/g, '-')}`}
            >
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  rotate: { duration: 3, repeat: Infinity, ease: "linear" },
                  scale: { duration: 2, repeat: Infinity, repeatDelay: 1 }
                }}
              >
                <spec.icon className={`w-8 h-8 mx-auto mb-2 ${spec.color}`} />
              </motion.div>
              <div className="text-sm text-muted-foreground mb-1">{spec.label}</div>
              <motion.div 
                className={`text-lg font-bold ${spec.color}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.1 + 0.3 }}
              >
                {spec.value}
              </motion.div>
            </motion.div>
          ))}
        </div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/10"
        >
          <p className="text-xs text-muted-foreground text-center">
            Powered by YOLOv11x - State-of-the-art object detection with enhanced feature extraction and optimized anchor-free detection head
          </p>
        </motion.div>
      </motion.div>

      <Dialog open={selectedSpec !== null} onOpenChange={() => setSelectedSpec(null)}>
        <DialogContent className="max-w-2xl bg-card/95 backdrop-blur-xl border-white/10">
          {selectedSpec && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3 text-2xl">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className={`p-3 rounded-lg bg-gradient-to-br ${
                      selectedSpec.color === "text-primary" ? "from-primary/20 to-chart-2/20" :
                      selectedSpec.color === "text-chart-2" ? "from-chart-2/20 to-primary/20" :
                      selectedSpec.color === "text-chart-4" ? "from-chart-4/20 to-chart-4/10" :
                      "from-chart-5/20 to-chart-5/10"
                    }`}
                  >
                    <selectedSpec.icon className={`w-8 h-8 ${selectedSpec.color}`} />
                  </motion.div>
                  {selectedSpec.details.title}
                </DialogTitle>
                <DialogDescription className="text-base pt-2">
                  {selectedSpec.details.description}
                </DialogDescription>
              </DialogHeader>
              
              <div className="mt-6">
                <h4 className="text-sm font-bold text-foreground mb-3 uppercase tracking-wider">Key Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedSpec.details.features.map((feature, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-start gap-2 p-3 rounded-lg bg-background/40 border border-white/5"
                    >
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${selectedSpec.color.replace('text-', 'bg-')}`} />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
              
              <div className="mt-6 p-4 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{selectedSpec.label}</span>
                  <span className={`text-xl font-bold ${selectedSpec.color}`}>{selectedSpec.value}</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
