"use client";

import Script from "next/script";
import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";

declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process: () => void;
      };
    };
  }
}

export type InstagramEmbedPost = {
  href: string;
  officialLabel: string;
  title: string;
};

type Props = {
  posts: InstagramEmbedPost[];
  moreHref: string;
  moreLabel: string;
};

function processInstagramEmbeds() {
  window.instgrm?.Embeds.process();
}

export function InstagramEmbeds({ posts, moreHref, moreLabel }: Props) {
  useEffect(() => {
    processInstagramEmbeds();
  }, [posts]);

  return (
    <>
      <Script
        src="https://www.instagram.com/embed.js"
        strategy="lazyOnload"
        onLoad={processInstagramEmbeds}
      />

      <ol className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        {posts.map((post, index) => (
          <li key={post.href} className="flex flex-col">
            <div className="mb-4 flex items-baseline gap-3 border-b border-cni-primary/10 pb-3">
              <span className="font-display text-2xl font-extrabold leading-none tabular-nums text-cni-primary/20">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="min-w-0 flex-1 font-display text-base font-bold text-cni-primary">{post.title}</p>
              <span className="sr-only">{post.officialLabel}</span>
            </div>

            <div className="al-instagram-embed-wrap overflow-hidden rounded-xl border border-cni-primary/10 bg-white">
              <blockquote
                className="instagram-media"
                data-instgrm-permalink={post.href}
                data-instgrm-version="14"
                style={{
                  background: "#FFF",
                  border: 0,
                  borderRadius: 0,
                  boxShadow: "none",
                  margin: 0,
                  maxWidth: "100%",
                  minWidth: "100%",
                  padding: 0,
                  width: "100%",
                }}
              >
                <a
                  href={post.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-6 font-body text-sm text-cni-primary/60 hover:text-cni-primary"
                >
                  {post.officialLabel} · Instagram
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </blockquote>
            </div>
          </li>
        ))}
      </ol>

      {moreHref ? (
        <div className="mt-10 md:hidden">
          <MoreLink href={moreHref} label={moreLabel} />
        </div>
      ) : null}
    </>
  );
}

/** Enlace de texto «Ver más en Instagram»; se usa en el encabezado (desktop) y bajo la grilla (móvil). */
export function MoreLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-2 font-headline text-[12px] font-bold uppercase tracking-[0.14em] text-cni-primary transition-colors hover:text-[#16744F]"
    >
      {label}
      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
    </a>
  );
}
