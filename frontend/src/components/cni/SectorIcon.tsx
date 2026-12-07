import Image from "next/image";
import { Building2 } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { sectorLogo } from "@/src/lib/sectorVisuals";

type SectorIconProps = {
  slug: string;
  logo?: string | null;
  className?: string;
  size?: number;
};

export function SectorIcon({ slug, logo, className, size = 40 }: SectorIconProps) {
  const src = sectorLogo({ slug, logo });

  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image src={logo ? src : encodeURI(src)} alt="" width={size} height={size} unoptimized={Boolean(logo)}
          className="h-full w-full object-contain" />
      ) : <Building2 className="h-3/5 w-3/5" />}
    </span>
  );
}
