import { useRef, useState, type ReactNode, type PointerEvent } from "react";
import type { Locale } from "@/src/i18n/config";

export function MapResultsSheet({ label, locale, children }: { label: string; locale: Locale; children: ReactNode }) {
  const details = useRef<HTMLDetailsElement>(null);
  const startY = useRef<number | null>(null);
  const dragged = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const es = locale === "es";

  function resize(direction: number) {
    const element = details.current;
    if (!element) return;
    const level = element.open ? (expanded ? 2 : 1) : 0;
    const next = Math.min(2, Math.max(0, level + direction));
    element.open = next > 0;
    setExpanded(next === 2);
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    dragged.current = false;
    if (event.button !== 0 || !matchMedia("(max-width: 600px)").matches) return;
    startY.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    const start = startY.current;
    startY.current = null;
    if (start === null || Math.abs(start - event.clientY) < 35) return;
    dragged.current = true;
    resize(start > event.clientY ? 1 : -1);
  }

  return (
    <details ref={details} className="cni-map-results" data-expanded={expanded}
      onToggle={(event) => { if (!event.currentTarget.open) setExpanded(false); }}>
      <summary
        onPointerDown={startDrag} onPointerUp={endDrag} onPointerCancel={() => { startY.current = null; }}
        onClick={(event) => { if (dragged.current && event.detail > 0) event.preventDefault(); }}
        onKeyDown={(event) => {
          if (!matchMedia("(max-width: 600px)").matches || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
          event.preventDefault();
          resize(event.key === "ArrowUp" ? 1 : -1);
        }}>
        <span aria-live="polite">{label}</span>
      </summary>
      <div className="cni-map-sheet-actions" role="group" aria-label={es ? "Altura de los resultados" : "Results height"}>
        <button type="button" onClick={() => setExpanded(!expanded)} className="cni-map-icon">
          {expanded ? (es ? "Altura media" : "Medium height") : (es ? "Ampliar" : "Expand")}
        </button>
        <button type="button" className="cni-map-icon" onClick={() => {
          if (details.current) details.current.open = false;
          details.current?.querySelector("summary")?.focus();
        }}>{es ? "Minimizar" : "Minimize"}</button>
      </div>
      {children}
    </details>
  );
}
