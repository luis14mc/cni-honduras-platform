"use client";

import Image from "next/image";
import type { Locale } from "@/src/i18n/config";
import { HOME_HERO_IMAGES, HOME_HERO_SECTORS } from "@/src/lib/homeHero";
import { homeSectorPhotoAlt } from "@/src/lib/homeSectorPhotos";
import { cn } from "@/src/lib/utils";
import { type as t } from "@/src/lib/typography";

type Props = {
  locale: Locale;
  title: React.ReactNode;
};

function StaticHeroSlides({ locale }: { locale: Locale }) {
  const slideCount = HOME_HERO_IMAGES.length;
  const interval = slideCount > 0 ? 20 / slideCount : 20;

  return (
    <>
      {HOME_HERO_IMAGES.map((src, idx) => (
        <div
          key={src}
          className="hero-slide absolute inset-0"
          style={{ animationDelay: `${idx * interval}s` }}
        >
          <Image
            className="object-cover"
            src={src}
            alt={homeSectorPhotoAlt(HOME_HERO_SECTORS[idx], locale)}
            fill
            priority={idx === 0}
            sizes="100vw"
          />
        </div>
      ))}
    </>
  );
}

/**
 * Home structural hero — always uses static assets from /public/sectores.
 * SiteBanner / CMS must not drive these images.
 */
export function HomeHeroSection({ locale, title }: Props) {
  return (
    <section
      className={cn(
        "relative flex h-screen min-h-[100vh] items-center overflow-hidden bg-cni-primary -mt-[var(--cni-header-height)] pt-[var(--cni-header-height)]",
      )}
    >
      <div className="absolute inset-0 z-0">
        <StaticHeroSlides locale={locale} />
        {/*
          Velo: 72 % detrás del texto (mínimo para AA ≥3:1 del lema verde sobre el píxel más claro)
          y desde lg se aclara hacia la derecha, donde no hay texto, para que se vea la foto.
        */}
        <div
          className="hero-scrim absolute inset-0 [--hero-text-scrim:rgba(0,0,0,0.72)] bg-[rgba(0,0,0,0.72)] lg:bg-transparent lg:bg-[linear-gradient(90deg,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.72)_65%,rgba(0,0,0,0.35)_85%,rgba(0,0,0,0.15)_100%)]"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-screen-2xl px-8">
        <h1 className={cn(t.heroTitle, "uppercase leading-[0.9] tracking-tighter text-white")}>
          {title}
        </h1>
      </div>
    </section>
  );
}
