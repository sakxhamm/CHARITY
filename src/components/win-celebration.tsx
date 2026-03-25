"use client";

import { motion } from "framer-motion";

export function WinCelebration({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-xl border border-amber-300/50 bg-amber-300/20 p-4 text-center text-lg"
    >
      🎉 Congratulations! You have a winning match.
    </motion.div>
  );
}
