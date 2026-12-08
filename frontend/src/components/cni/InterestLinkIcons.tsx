import Image from "next/image";

export type InterestLinkIconId = "guia" | "memoria" | "pdi" | "estudios";

const ICON_SRC: Record<InterestLinkIconId, string> = {
  guia: "/home_index/iconos-home/interes-guia-2027.webp",
  memoria: "/home_index/iconos-home/interes-memoria-2027.webp",
  pdi: "/home_index/iconos-home/interes-pdi-2027.webp",
  estudios: "/home_index/iconos-home/interes-estudios-2027.webp",
};

type Props = {
  id: InterestLinkIconId;
  className?: string;
};

export function InterestLinkIcon({ id, className }: Props) {
  return (
    <Image
      src={ICON_SRC[id]}
      alt=""
      aria-hidden
      width={128}
      height={128}
      className={className ?? "h-20 w-20 object-contain sm:h-24 sm:w-24 lg:h-28 lg:w-28"}
      sizes="(min-width: 1280px) 192px, (min-width: 1024px) 176px, (min-width: 640px) 128px, 112px"
    />
  );
}
