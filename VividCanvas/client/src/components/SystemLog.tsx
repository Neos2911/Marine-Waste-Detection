import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LogEntry {
  id: string;
  message: string;
  timestamp: string;
}

interface SystemLogProps {
  logs: LogEntry[];
}

export default function SystemLog({ logs }: SystemLogProps) {
  const logEndRef = useRef<HTMLDivElement>(null);

  // Removed automatic scrolling to prevent page jumping
  // useEffect(() => {
  //   logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  // }, [logs]);

  return (
    <div className="bg-black/40 rounded-lg p-4 font-mono text-sm h-40 overflow-y-auto" data-testid="system-log">
      <AnimatePresence initial={false}>
        {logs.map((log) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-2"
          >
            <span className="text-muted-foreground mr-2">[{log.timestamp}]</span>
            <span className="text-chart-2">{log.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
      <div ref={logEndRef} />
    </div>
  );
}
