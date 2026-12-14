"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

interface Props {
  src?: string | null;
  alt: string;
  fill?: boolean;
  className?: string;
}

/**
 * next/image wrapper with graceful failure handling: the container's
 * background shows while the image loads, and if the image is missing or
 * fails to load it renders a neutral placeholder icon instead of the
 * browser's broken-image/alt text.
 */
export function SafeImage({ src, alt, fill, className }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={
          fill
            ? "absolute inset-0 flex items-center justify-center"
            : "flex h-full w-full items-center justify-center"
        }
      >
        <ImageOff className="h-8 w-8 text-slate-400" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      unoptimized
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
