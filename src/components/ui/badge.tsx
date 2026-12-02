import * as React from "react";

type BadgeVariant =
  | "default"
  | "dark"
  | "success"
  | "warning"
  | "danger"
  | "outline"
  | "info";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-blue-50/70 text-blue-700 border-blue-200",
  dark: "bg-blue-900 text-white border-blue-900",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  danger: "bg-red-50 text-red-700 border-red-200",
  info: "bg-blue-50/80 text-blue-700 border-blue-200",
  outline: "bg-white text-slate-700 border-slate-200/90",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "default",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
