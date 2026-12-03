import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";

export function HomeWhyHonduras({ copy, href }: { copy: HomeCopy["porque"]; href: string }) {
  return (
    <section aria-labelledby="home-investment-reasons" className="bg-[#F7F8FB] py-16 text-cni-primary lg:py-24">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-8 lg:px-12">
        <h2 id="home-investment-reasons" className="max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {copy.title}
        </h2>
        <ol role="list" className="mt-10 grid auto-rows-fr grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {copy.cards.map(({ title, value, label }, index) => (
            <li key={title} className="flex flex-col gap-2 border-t border-cni-primary/15 pt-5">
              <span aria-hidden="true" className="font-display text-sm font-bold tabular-nums text-[#35A963]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="font-display text-[2.5rem] font-extrabold leading-none tabular-nums">{value}</p>
              <p className="font-body text-sm leading-snug text-slate-600">{label}</p>
              <h3 className="mt-1 text-balance font-headline text-base font-semibold leading-snug">{title}</h3>
            </li>
          ))}
        </ol>
        <Link
          href={href}
          className="mt-10 inline-flex min-h-12 items-center gap-3 rounded-full bg-cni-primary px-6 font-headline font-bold text-white hover:bg-cni-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cni-primary"
        >
          {copy.cta}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
