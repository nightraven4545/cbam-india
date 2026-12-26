"use client";

import { useEffect, useRef, useState } from "react";
import { logoFile, MONOGRAM } from "@/lib/logos";

// The server-rendered <img> can fail before React attaches onError, so check once after hydration too.
function useLogo(file?: string) {
  const [failed, setFailed] = useState(!file);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { const i = ref.current; if (i && i.complete && i.naturalWidth === 0) setFailed(true); }, []);
  return { failed, img: { ref, src: `/logos/${file}`, onError: () => setFailed(true) } };
}

// Small company mark: the logo file if the build fetched it, else a brand-colour monogram.
export function Logo({ id, name, size = 20 }: { id: string; name: string; size?: number }) {
  const { failed, img } = useLogo(logoFile(id));
  const mono = MONOGRAM[id] ?? { text: name.slice(0, 2).toUpperCase(), bg: "#5c6b7a" };
  if (failed) {
    return (
      <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-[4px] font-semibold text-white leading-none"
        style={{ width: size, height: size, background: mono.bg, fontSize: mono.text.length > 2 ? size * 0.34 : size * 0.44 }}>{mono.text}</span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...img} alt="" aria-hidden width={size} height={size}
      className="inline-block shrink-0 rounded-[4px] bg-white object-contain" style={{ width: size, height: size }} />
  );
}

// Full wordmark on a white plate; the small mark and name stand in when there is none.
export function Wordmark({ id, name }: { id: string; name: string }) {
  const { failed, img } = useLogo(logoFile(id, "-word"));
  if (failed) return <Company id={id} name={name} size={36} className="h-12 font-cond text-lg font-semibold" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="inline-flex h-12 items-center rounded-md bg-white px-3"><img {...img} alt={name} className="max-h-8 w-auto max-w-[150px] object-contain" /></span>;
}

export function Company({ id, name, size = 20, className = "" }: { id: string; name: string; size?: number; className?: string }) {
  return <span className={`inline-flex items-center gap-2 ${className}`}><Logo id={id} name={name} size={size} /><span>{name}</span></span>;
}
