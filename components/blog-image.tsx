import Image from "next/image";
import type { ComponentProps } from "react";
import previews from "@/config/blog-images.json";

type ImagePreview = {
  width: number;
  height: number;
  blurDataURL: string;
  animated?: boolean;
};

export function BlogImage({ src, alt = "", ...props }: ComponentProps<"img">) {
  const preview =
    typeof src === "string"
      ? (previews as Record<string, ImagePreview>)[src]
      : undefined;

  if (!preview || typeof src !== "string") {
    // New or unavailable sources still render until previews are generated.
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} src={src} alt={alt} loading="lazy" decoding="async" />;
  }

  return (
    <Image
      {...props}
      src={src}
      alt={alt}
      width={preview.width}
      height={preview.height}
      sizes="(max-width: 672px) calc(100vw - 48px), 624px"
      placeholder="blur"
      blurDataURL={preview.blurDataURL}
      unoptimized={preview.animated}
      style={{ maxWidth: "100%", height: "auto", ...props.style }}
    />
  );
}
