import Image, { type ImageProps } from "next/image";

// next/image ; les SVG de démonstration sont servis tels quels.
export function Photo(props: ImageProps) {
  const svg = typeof props.src === "string" && props.src.endsWith(".svg");
  return <Image {...props} unoptimized={svg || props.unoptimized} alt={props.alt} />;
}
