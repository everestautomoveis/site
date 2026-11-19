import Image from 'next/image';
import logo from '../../public/brand/everest-logo.webp';

export function Logo({ priority = false, className }: { priority?: boolean; className?: string }) {
  return (
    <Image
      src={logo}
      alt="Everest Automóveis"
      priority={priority}
      className={className}
      sizes="160px"
      quality={90}
    />
  );
}
