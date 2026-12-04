"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = React.useState(0);
  const [visible, setVisible] = React.useState(false);

  const searchString = searchParams.toString();

  React.useEffect(() => {
    const finishTimer = setTimeout(() => {
      setProgress(100);
    }, 0);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
    return () => {
      clearTimeout(finishTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname, searchString]);

  React.useEffect(() => {
    let trickleTimer: ReturnType<typeof setInterval> | null = null;

    function handleClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (
        !href ||
        !href.startsWith("/") ||
        target.getAttribute("target") === "_blank"
      ) {
        return;
      }
      if (href === `${window.location.pathname}${window.location.search}`) {
        return;
      }

      setVisible(true);
      setProgress(30);
      if (trickleTimer) clearInterval(trickleTimer);
      trickleTimer = setInterval(() => {
        setProgress((prev) =>
          prev < 88 ? prev + Math.max(2, (90 - prev) * 0.15) : prev
        );
      }, 150);
    }

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (trickleTimer) clearInterval(trickleTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
    >
      <div
        className="h-full bg-blue-700 transition-all duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
