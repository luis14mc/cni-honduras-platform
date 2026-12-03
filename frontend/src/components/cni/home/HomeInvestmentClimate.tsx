import { BriefcaseBusiness, Landmark, Languages } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";

const indicatorIcons = { business: BriefcaseBusiness, fdi: Landmark, english: Languages };

export function HomeInvestmentClimate({ copy }: { copy: HomeCopy["investmentClimate"] }) {
  return (
    <section aria-labelledby="home-investment-climate" className="overflow-hidden bg-white py-16 lg:py-32">
      <div className="mx-auto max-w-screen-2xl px-2 sm:px-8">
        <header className="mb-6 lg:mb-16">
          <p className="mb-4 font-headline text-xs font-bold uppercase tracking-widest text-cni-primary">{copy.eyebrow}</p>
          <h2 id="home-investment-climate" className="font-display text-3xl font-extrabold leading-tight tracking-tight text-cni-primary sm:text-4xl lg:text-5xl">
            {copy.title}
          </h2>
          <div aria-hidden="true" className="mt-6 h-1.5 w-28 bg-cni-gold" />
        </header>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
          {copy.indicators.map(({ id, title, value, description, source }) => {
            const Icon = indicatorIcons[id];
            return (
              <article key={id} className="flex flex-col rounded-2xl border border-cni-primary/20 border-t-4 border-t-cni-gold bg-white p-5 text-cni-primary sm:p-7">
                <Icon aria-hidden="true" className="mb-5 size-7" strokeWidth={1.5} />
                <h3 className="font-headline text-lg font-bold">{title}</h3>
                <p className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{value}</p>
                <p className="mb-6 mt-3 font-body text-base leading-relaxed">{description}</p>
                <p className="mt-auto border-t border-cni-primary/20 pt-3 text-xs font-semibold">{source}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
