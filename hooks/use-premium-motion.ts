"use client";

import { useMemo } from "react";

export function usePremiumMotion() {
  return useMemo(
    () => ({
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.45, ease: "easeOut" },
    }),
    [],
  );
}
