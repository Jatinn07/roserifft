import { getImageProps, type ImageProps } from "next/image";

type Props = {
  src: ImageProps["src"];
  mobileSrc: ImageProps["src"];
  alt: string;
  className?: string;
  desktopMedia?: string;
  eager?: boolean;
};

export default function BannerImage({ src, mobileSrc, alt, className, desktopMedia = "(min-width: 768px)", eager = false }: Props) {
  const common = { alt, fill: true, sizes: "100vw", quality: 90, className };
  const { props: desktop } = getImageProps({ ...common, src });
  const { props: mobile } = getImageProps({ ...common, src: mobileSrc, loading: eager ? "eager" : "lazy", fetchPriority: eager ? "high" : undefined });

  return (
    <picture>
      <source media={desktopMedia} srcSet={desktop.srcSet} sizes={desktop.sizes} />
      <img {...mobile} alt={alt} />
    </picture>
  );
}
