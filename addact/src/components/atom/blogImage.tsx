import Image from "next/image";

type ImageProps = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
};

export default function StrapiImage({ src, alt, width, height }: ImageProps) {
  return (
    <Image
      src={src}
      alt={alt || "Addact Blog"}
      width={width || 1200}
      height={height || 675}
      className="rounded-lg w-full h-auto my-4"
    />
  );
}
