"use client";

/** Imagen principal de una página. Va en el cliente para que solo la precargue su página y no las que la enlazan. */
export function Primera({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} fetchPriority="high" />;
}
