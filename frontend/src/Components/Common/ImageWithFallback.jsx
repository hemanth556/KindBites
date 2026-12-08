import { useState } from "react";

export default function ImageWithFallback({ src, alt = "", fallback, className = "", loading = "lazy" }) {
  const [result, setResult] = useState(null);
  const status = result?.src === src ? result?.status : null;
  const showImage = Boolean(src) && status !== "error";

  return (
    <span className={"kb-image-frame " + className}
      role={!showImage && alt ? "img" : undefined}
      aria-label={!showImage && alt ? alt : undefined}
      data-image-status={showImage ? status || "loading" : "fallback"}
    >
      {status !== "loaded" && <span aria-hidden="true" className="kb-image-fallback">{fallback}</span>}
      {showImage && (
        <img
          key={src}
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={() => setResult({ src, status: "loaded" })}
          onError={() => setResult({ src, status: "error" })}
        />
      )}
    </span>
  );
}
