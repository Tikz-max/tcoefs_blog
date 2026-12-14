import { useState } from "react";
import { responsive } from "../../lib/image";

/**
 * Story image at a fixed ratio with rounded corners. When an image is missing
 * or broken the tile falls back to the main site's deep green ground with a
 * soft lime glow and the topic name, so the layout never shows an empty hole.
 */
const Cover = ({
  src,
  alt = "",
  ratio = "3 / 2",
  className = "",
  zoom = true,
  eager = false,
  rounded = "rounded-[20px]",
  label = "",
  imgClass = "",
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}) => {
  // 0: resized copy, 1: the original (if resizing failed), 2: nothing works
  const [stage, setStage] = useState(0);
  const show = src && stage < 2;
  const img = stage === 0 ? responsive(src) : { src };

  return (
    <div className={`relative overflow-hidden bg-forest ${rounded} ${className}`} style={{ aspectRatio: ratio }}>
      {show ? (
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes={img.srcSet ? sizes : undefined}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
          onError={() => setStage((n) => (img.srcSet ? n + 1 : 2))}
          className={`absolute inset-0 h-full w-full object-cover ${zoom ? "tile-img" : ""} ${imgClass}`}
        />
      ) : (
        <div className="absolute inset-0 flex items-end p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-1/4 -top-1/2 h-[160%] w-[80%] rounded-full bg-[radial-gradient(closest-side,rgba(200,245,106,0.18),transparent)]"
          />
          {label && (
            <span className="relative font-display text-[clamp(1.25rem,2.4vw,1.875rem)] font-bold leading-none tracking-[-0.03em] text-white/90">
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Cover;
