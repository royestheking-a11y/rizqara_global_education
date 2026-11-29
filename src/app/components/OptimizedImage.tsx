import { useState } from "react";
import type { ImgHTMLAttributes } from "react";
import { getWebpImageUrl } from "../services/imageUrl";

export function OptimizedImage({ src, loading = "lazy", decoding = "async", onError, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSource, setFailedSource] = useState<string>();
  const optimized = src ? getWebpImageUrl(src) : undefined;
  const displaySource = failedSource === src ? src : optimized;

  return (
    <img
      {...props}
      src={displaySource || undefined}
      loading={loading}
      decoding={decoding}
      onError={event => {
        if (src && displaySource !== src) setFailedSource(src);
        else onError?.(event);
      }}
    />
  );
}
