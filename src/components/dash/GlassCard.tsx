import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

/** Frosted card used by the Glass, Command and Compact layouts. */
function GlassCard({ children, className = "" }: GlassCardProps) {
  return (
    <div
      className={`rounded-2xl border border-gray-200 bg-white/80 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.05] dark:shadow-none ${className}`}
    >
      {children}
    </div>
  );
}

export default GlassCard;
