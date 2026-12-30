interface DocImageProps {
  src: string;
  alt: string;
}

export function DocImage({ src, alt }: DocImageProps) {
  return <img src={src} alt={alt} loading="lazy" />;
}
