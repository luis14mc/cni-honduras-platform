"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Megaphone, UsersRound } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { HomeCopy } from "@/src/i18n/copy/home";
import "./home-partnership.css";

const RING_RADIUS = 164;
const RING_CENTER = 250;

function LineIcon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const icons = [
  <LineIcon key="honduras">
    <path d="m2.5 14 3-2 1-2.5 4 1.4 3-.7 2.6.8 4.2-1.4 3.5 1.5 3.2.1 3 2.4-2 1.7-4 .7-2.6 3.5-4 .6-1.6 3.2-2.2-1.3-1.5 1.2-.9-3.3-3.8-1.1-1-2.3-3.9-.5Z" />
    <path d="m15 7 1.2-.5m4 .7 1.6-.5" />
  </LineIcon>,
  <LineIcon key="contact">
    <path d="m5 5 7.5 7.5M5 27l7.5-7.5M27 5l-7.5 7.5M27 27l-7.5-7.5m-12-7h5v-5m-5 12h5v5m7-17v5h5m-5 12v-5h5" />
    <circle cx="16" cy="16" r="2" />
  </LineIcon>,
  <LineIcon key="investment">
    <path d="M4 5v23h24M8 22l6-6 4 2 6-7M20 11h4v4m-6-9c0-1.7-6-1.7-6 0s6 .9 6 2.7-6 1.8-6 0m3-5v7" />
  </LineIcon>,
  <UsersRound key="aftercare" aria-hidden="true" strokeWidth={1.5} />,
  <LineIcon key="connections">
    <path d="M9 24h15v4H9zM11 24v-5l5-5-3 1-3-2 6-7 1-3 4 4c3 1 3.5 5 2.5 10L22 24M4 14v6l4 3m17-16 4 3v7" />
    <circle cx="4" cy="12" r="2" /><circle cx="29" cy="19" r="2" />
  </LineIcon>,
  <Megaphone key="exports" aria-hidden="true" strokeWidth={1.5} />,
  <LineIcon key="government">
    <path d="M7 9c0-3 4-5 9-5s9 2 9 5v8c0 6-4 9-9 12-5-3-9-6-9-12Zm3 11 6-10 6 10H10Zm2-2 4-3 3 3M16 8V6M9 13l2 1m12-1-2 1M4 11l1 8m23-8-1 8m-15 5 4 2 4-2" />
  </LineIcon>,
];

export function HomePartnershipBenefits({ copy, href }: { copy: HomeCopy["partnership"]; href: string }) {
  const gradient = useId();
  const gradientStroke = "url(#" + gradient + ")";
  const diagram = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const element = diagram.current;
    if (!element || !window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="home-partnership-title" className="bg-white py-16 text-cni-primary md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <h2 id="home-partnership-title" className="mx-auto max-w-3xl text-center font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
          {copy.titleStart} <strong className="underline decoration-cni-gold decoration-4 underline-offset-4">{copy.titleAccent}</strong> {copy.titleEnd}
        </h2>

        <div ref={diagram} className="cni-partnership-diagram mt-8" data-entered={entered}>
          <svg className="cni-partnership-ring" viewBox="0 0 500 500" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id={gradient} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#35A963" />
                <stop offset="48%" stopColor="#00ADEE" />
                <stop offset="100%" stopColor="#252A58" />
              </linearGradient>
            </defs>
            <circle className="cni-partnership-ring-stroke" cx={RING_CENTER} cy={RING_CENTER} r={RING_RADIUS}
              pathLength={1} fill="none" stroke={gradientStroke} strokeWidth="4" />
            <g fill="none" stroke={gradientStroke} strokeLinecap="round">
              <path d="M110 236a141 141 0 0 1 108-123m32 278a141 141 0 0 0 137-106" opacity=".45" />
              <path d="M131 287a125 125 0 0 0 90 85m66-241a125 125 0 0 1 84 108" opacity=".3" />
            </g>
          </svg>

          <Image className="cni-partnership-logo" src="/brand/logo-cni.webp" alt={copy.logoAlt}
            width={320} height={147} sizes="(min-width: 1024px) 180px, 120px" />

          <ul role="list" className="cni-partnership-pillars">
            {copy.pillars.map((title, index) => {
              const angle = index * 2 * Math.PI / copy.pillars.length;
              const x = Math.sin(angle);
              const position = {
                "--pillar-x": String(RING_RADIUS * x) + "px",
                "--pillar-y": String(-RING_RADIUS * Math.cos(angle)) + "px",
                "--pillar-delay": String(index * 55) + "ms",
              } as CSSProperties;
              return (
                <li key={title} tabIndex={0} className="cni-partnership-pillar" style={position}
                  data-side={index === 0 ? "top" : x > 0 ? "right" : "left"}>
                  <span className="cni-partnership-icon" aria-hidden="true">{icons[index]}</span>
                  <span className="cni-partnership-label font-headline">{title}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-8 text-center lg:mt-2">
          <Link href={href} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cni-primary px-6 font-headline font-bold text-white hover:bg-cni-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cni-primary">
            {copy.cta}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
