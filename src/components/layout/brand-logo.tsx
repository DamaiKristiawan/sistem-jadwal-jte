"use client";

import * as React from "react";
import Image from "next/image";

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 40, className = "" }: BrandLogoProps) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <span
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-xl bg-blue-700 text-xs font-bold tracking-tight text-white shadow-sm ${className}`}
      >
        JTE
      </span>
    );
  }

  return (
    <Image
      src="/images/logo-jte.png"
      alt="Logo JTE"
      width={size}
      height={size}
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}