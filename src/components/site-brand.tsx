import Image from "next/image";
import Link from "next/link";

export function SiteBrand({ className = "brand", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Link className={className} href="/" aria-label="Red Thread home">
      <Image className="site-brand-image" src="/brand/logo-navbar-light.svg" alt="Red Thread" width={190} height={38} priority={priority} />
    </Link>
  );
}
