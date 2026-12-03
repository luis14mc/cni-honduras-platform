import Image from "next/image";
import type { CSSProperties } from "react";
import { type as t } from "@/src/lib/typography";
import { cn } from "@/src/lib/utils";
import {
  strategicAlliesLevel1,
  strategicAlliesLevel2,
  strategicAllyLogoSize,
  type StrategicAllyLogo,
} from "@/src/data/strategicAllies";
import type { HomePageModel } from "./useHomePage";

function AllyLogo({ ally, duplicate }: { ally: StrategicAllyLogo; duplicate: boolean }) {
  const [ratio, imageWidth, left, top] = ally.crop;
  const style = ally.whiteSrc ? undefined : {
    "--ally-ratio": ratio,
    "--ally-image-width": imageWidth + "%",
    "--ally-image-left": left + "%",
    "--ally-image-top": top + "%",
  } as CSSProperties;

  return (
    <li className="al-allies-item">
      <div className="al-allies-logo" data-white-asset={Boolean(ally.whiteSrc)} style={style}>
        <Image
          src={ally.whiteSrc ?? ally.src}
          alt={duplicate ? "" : ally.name}
          width={strategicAllyLogoSize.width}
          height={strategicAllyLogoSize.height}
          sizes="256px"
        />
      </div>
    </li>
  );
}

function AlliesRow({ allies, reverse = false, label }: {
  allies: readonly StrategicAllyLogo[];
  reverse?: boolean;
  label: string;
}) {
  return (
    <div className="al-allies-track" data-level={reverse ? 2 : 1} tabIndex={0} role="group" aria-label={label}>
      {[false, true].map((duplicate) => (
        <ul
          key={duplicate ? "repeat" : "original"}
          role="list"
          aria-hidden={duplicate || undefined}
          className={cn("al-allies-group", reverse ? "animate-marquee-reverse" : "animate-marquee")}
        >
          {allies.map((ally) => <AllyLogo key={ally.src} ally={ally} duplicate={duplicate} />)}
        </ul>
      ))}
    </div>
  );
}

export function HomeStrategicAllies({ locale }: Pick<HomePageModel, "locale">) {
  const es = locale === "es";
  return (
    <section aria-labelledby="home-strategic-allies" className="al-allies-section overflow-hidden py-28 md:py-32">
      <header className="mb-16 flex flex-col items-center px-4 text-center md:mb-20">
        <h2 id="home-strategic-allies" className={cn(t.h2Upper, "text-white")}>
          {es ? "Nuestros Aliados Estratégicos" : "Our Strategic Allies"}
        </h2>
        <div className="al-allies-heading-rule mt-6 h-1.5 w-24" aria-hidden="true" />
      </header>
      <div className="space-y-12 md:space-y-14">
        <AlliesRow allies={strategicAlliesLevel1} label={es ? "Aliados de nivel 1" : "Level 1 allies"} />
        <AlliesRow allies={strategicAlliesLevel2} reverse label={es ? "Aliados de nivel 2" : "Level 2 allies"} />
      </div>
    </section>
  );
}
