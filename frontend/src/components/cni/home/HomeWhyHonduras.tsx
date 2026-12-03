import Link from "next/link";
import { ArrowRight, ChartNoAxesCombined, Globe, Ship, Sparkles, Truck, UsersRound } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";

const reasonIcons = [Globe, Truck, Ship, ChartNoAxesCombined, UsersRound, Sparkles];

export function HomeWhyHonduras({ copy, href }: { copy: HomeCopy["porque"]; href: string }) {
  return (
    <section aria-labelledby="home-investment-reasons" className="bg-cni-primary py-16 text-white lg:py-24">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-8 lg:px-12">
        <h2 id="home-investment-reasons" className="max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {copy.title}
        </h2>
        <ol className="mt-8 grid auto-rows-fr list-none grid-cols-1 gap-4 md:grid-cols-2 lg:mt-10 lg:grid-cols-3">
          {copy.cards.map((card, index) => {
            const Icon = reasonIcons[index];
            return (
              <li key={card.title} className="flex flex-col rounded-2xl border-t-4 border-cni-gold bg-white p-5 text-cni-primary sm:p-6">
                <div aria-hidden="true" className="mb-5 flex items-center justify-between gap-4">
                  <span className="font-display text-4xl font-extrabold leading-none tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon className="size-7" strokeWidth={1.5} />
                </div>
                <h3 className="font-headline text-xl font-bold leading-tight">{card.title}</h3>
                <p className="mt-3 font-body text-base leading-relaxed">
                  {card.text.split("**").map((part, index) => (
                    index % 2 === 0 ? part : <strong key={index} className="font-extrabold text-cni-primary">{part}</strong>
                  ))}
                </p>
              </li>
            );
          })}
        </ol>
        <Link
          href={href}
          className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-cni-gold px-6 font-headline font-bold text-cni-primary hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {copy.cta}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
