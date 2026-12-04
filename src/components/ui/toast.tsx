"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

type ToastListener = (toast: ToastItem) => void;

const listeners = new Set<ToastListener>();
let nextId = 1;

export function showToast(message: string, variant: ToastVariant = "info") {
  const item: ToastItem = { id: nextId++, message, variant };
  listeners.forEach((fn) => fn(item));
}

const STYLES: Record<ToastVariant, { box: string; icon: React.ReactNode }> = {
  success: {
    box: "border-emerald-200 bg-white text-slate-900 shadow-lg shadow-emerald-950/10",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />,
  },
  error: {
    box: "border-red-200 bg-white text-red-950 shadow-lg shadow-red-950/10",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />,
  },
  info: {
    box: "border-blue-200 bg-white text-blue-950 shadow-lg shadow-blue-950/10",
    icon: <Info className="h-4 w-4 shrink-0 text-blue-700" />,
  },
};

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => {
    const handler: ToastListener = (item) => {
      setItems((prev) => [...prev.slice(-3), item]);
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== item.id));
      }, 3400);
    };

    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {items.map((item) => {
        const style = STYLES[item.variant];
        return (
          <div
            key={item.id}
            className={`animate-toast-in pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-semibold ${style.box}`}
          >
            {style.icon}
            <p className="flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() =>
                setItems((prev) => prev.filter((x) => x.id !== item.id))
              }
              className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup notifikasi"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
