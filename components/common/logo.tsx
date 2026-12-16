import Image from "next/image";
import Link from "next/link";

export default function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <Link href="/" aria-label="Rose Rift home" className="inline-flex shrink-0">
      <Image
        quality={90}
        src="/common/logo.png"
        alt="Rose Rift"
        width={1024}
        height={1024}
        sizes={footer ? "112px" : "56px"}
        className={
          footer
            ? "size-28 object-contain"
            : "size-12 object-contain md:size-14"
        }
      />
    </Link>
  );
}
