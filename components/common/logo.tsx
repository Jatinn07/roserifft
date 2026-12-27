import Image from "next/image";
import Link from "next/link";

export default function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <Link href="/" aria-label="Rose Rift home" className="inline-flex shrink-0">
      <Image
        quality={90}
        src="/common/logo.png"
        alt="Rose Rift"
        width={823}
        height={185}
        sizes={footer ? "112px" : "(min-width: 768px) 120px, (min-width: 640px) 112px, (max-width: 328px) 72px, (max-width: 352px) calc(100vw - 256px), 96px"}
        className={
          footer
            ? "size-28 object-contain"
            : "h-auto w-[clamp(72px,calc(100vw-256px),96px)] object-contain sm:w-28 md:w-30"
        }
      />
    </Link>
  );
}
