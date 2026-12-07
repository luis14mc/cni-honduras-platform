import Image from "next/image";
import Link from "next/link";
import { cn } from "@/src/lib/utils";

type CniLogoProps = {
  href: string;
  ariaLabel: string;
  /** `light` = logo blanco sobre fondos oscuros (footer). `dark` = logo navy sobre fondos claros. */
  variant?: "light" | "dark";
  className?: string;
  imageClassName?: string;
  priority?: boolean;
};

export function CniLogo({
  href,
  ariaLabel,
  variant = "light",
  className,
  imageClassName,
  priority = false,
}: CniLogoProps) {
  const logo = variant === "light" ? "/brand/cni-logo-blanco.svg" : "/brand/cni-logo-navy.svg";

  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0 items-center transition-opacity hover:opacity-90", className)}
      aria-label={ariaLabel}
    >
      <Image
        src={logo}
        alt="CNI Honduras"
        width={1596}
        height={749}
        priority={priority}
        className={cn("h-9 w-auto md:h-12", imageClassName)}
      />
    </Link>
  );
}
