/**
 * Plain image element for locally selected files (object URLs).
 * `next/image` cannot optimize blob URLs, so this stays a native image.
 */
function LocalImagePreview({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local object URLs are not optimizable
    <img src={src} alt={alt} className={className} loading="lazy" />
  );
}

export { LocalImagePreview };
