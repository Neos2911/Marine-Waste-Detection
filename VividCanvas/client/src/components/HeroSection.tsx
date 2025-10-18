import { motion } from "framer-motion";
import { Sparkles, Brain, Eye } from "lucide-react";

export default function HeroSection() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-chart-2/5 to-background p-8 md:p-12 mb-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(6,182,212,0.15),transparent_70%)]" />
      
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            "radial-gradient(circle at 0% 0%, rgba(6,182,212,0.1) 0%, transparent 50%)",
            "radial-gradient(circle at 100% 100%, rgba(6,182,212,0.1) 0%, transparent 50%)",
            "radial-gradient(circle at 0% 0%, rgba(6,182,212,0.1) 0%, transparent 50%)",
          ],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />
      
      <div className="relative z-10">
        <motion.div 
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center gap-2 mb-4"
        >
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 10, 0],
              scale: [1, 1.1, 1, 1.1, 1]
            }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          >
            <Sparkles className="w-6 h-6 text-chart-2" />
          </motion.div>
          <span className="text-sm font-bold text-chart-2 uppercase tracking-wider">AI-Powered Detection</span>
        </motion.div>
        
        <motion.h1 
          className="text-4xl md:text-6xl font-bold text-foreground mb-4 tracking-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Advanced Marine Waste Detection System
        </motion.h1>
        
        <motion.p 
          className="text-xl md:text-2xl text-muted-foreground mb-6 max-w-3xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Revolutionizing marine waste management through cutting-edge computer vision and real-time analytics
        </motion.p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.02, y: -2 }}
            className="flex items-start gap-4 p-4 rounded-xl bg-background/50 backdrop-blur-sm border border-primary/10 cursor-pointer"
          >
            <motion.div 
              className="p-3 rounded-lg bg-primary/20"
              animate={{ 
                boxShadow: [
                  "0 0 0px rgba(6,182,212,0)",
                  "0 0 20px rgba(6,182,212,0.3)",
                  "0 0 0px rgba(6,182,212,0)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Brain className="w-6 h-6 text-primary" />
            </motion.div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Problem Statement</h3>
              <p className="text-sm text-muted-foreground">
                Marine environments face critical pollution challenges with plastic waste, debris, and contaminants threatening ocean ecosystems. Traditional monitoring methods are slow and inaccurate. Our AI solution provides real-time detection and classification of marine waste with 95%+ accuracy to protect aquatic life and coastal areas.
              </p>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.02, y: -2 }}
            className="flex items-start gap-4 p-4 rounded-xl bg-background/50 backdrop-blur-sm border border-chart-2/10 cursor-pointer"
          >
            <motion.div 
              className="p-3 rounded-lg bg-chart-2/20"
              animate={{ 
                boxShadow: [
                  "0 0 0px rgba(6,182,212,0)",
                  "0 0 20px rgba(6,182,212,0.3)",
                  "0 0 0px rgba(6,182,212,0)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            >
              <Eye className="w-6 h-6 text-chart-2" />
            </motion.div>
            <div>
              <h3 className="font-bold text-foreground mb-1">Our Solution</h3>
              <p className="text-sm text-muted-foreground">
                Leveraging YOLOv11x deep learning architecture for real-time marine waste detection with optimized performance. Processes 30+ FPS for instant identification of plastic debris, fishing gear, and other marine contaminants with automated cleanup recommendations.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
