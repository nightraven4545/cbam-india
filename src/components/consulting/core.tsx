import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PHOTOS, type PhotoId } from "@/lib/photos";

const STEPS = [
  { key: "situation", label: "Situation", href: "/" },
  { key: "question", label: "Approach", href: "/approach" },
  { key: "diagnosis", label: "Diagnosis", href: "/industry" },
  { key: "model", label: "Model", href: "/model" },
  { key: "answer", label: "Roadmap", href: "/roadmap" },
] as const;
export type Step = (typeof STEPS)[number]["key"];

// Where this page sits in the engagement storyline: a chevron stepper on the navy band.
export function StoryTracker({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <ol className="flex flex-wrap items-center gap-1.5 text-xs" aria-label="Engagement storyline">
      {STEPS.map((s, i) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <Link href={s.href} aria-current={i === idx ? "step" : undefined}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ${i === idx ? "bg-on-dark-accent text-masthead" : "bg-masthead-3 text-on-dark hover:bg-brand"}`}>
            <span className={`grid h-4 w-4 place-items-center rounded-full text-[10px] ${i === idx ? "bg-masthead text-on-dark" : "bg-white/15"}`}>{i + 1}</span>{s.label}
          </Link>
          {i < STEPS.length - 1 && <ChevronRight aria-hidden size={14} className="text-on-dark-2" />}
        </li>
      ))}
    </ol>
  );
}

// Page header on a full-bleed navy band, with an optional photo under a navy scrim that keeps the text readable.
// Children (summary grids, KPI strips) render as light cards on the band.
export function PageHeader({ step, title, lede, photo, children }: { step?: Step; title: string; lede?: React.ReactNode; photo?: PhotoId; children?: React.ReactNode }) {
  const p = photo && PHOTOS[photo];
  return (
    <header className={`on-dark relative isolate -mt-8 sm:-mt-10 mb-10 space-y-5 text-on-dark ${p ? "pt-8 pb-10 sm:pt-12 sm:pb-12 lg:pt-16" : "pt-8 pb-9 sm:pt-10 sm:pb-11"}`}>
      <div aria-hidden className="absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden bg-masthead-2 border-b border-white/10">
        {p && <>
          <Image src={p.src} alt="" fill priority sizes="100vw" quality={70} placeholder="blur" className="object-cover print:hidden" style={{ objectPosition: p.position }} />
          <div className="photo-scrim absolute inset-0 print:hidden" />
        </>}
      </div>
      {step && <StoryTracker current={step} />}
      <h1 className="font-cond text-[2rem] sm:text-[2.6rem] leading-[1.05] font-semibold tracking-tight lg:text-[3.1rem] text-balance max-w-[20ch] sm:max-w-[24ch]">{title}</h1>
      {lede && <div className="text-on-dark-2 text-base max-w-[68ch]">{lede}</div>}
      {children && <div className="text-ink pt-2">{children}</div>}
      {p && <p className="absolute right-0 top-3 hidden rounded bg-masthead/80 px-2 py-0.5 text-xs text-on-dark-2 lg:block print:hidden">{p.caption}</p>}
    </header>
  );
}

// Previous / next step at the foot of storyline pages.
export function StoryPager({ path }: { path: string }) {
  const i = STEPS.findIndex((s) => (s.href === "/" ? path === "/" : path.startsWith(s.href)));
  if (i < 0) return null;
  const prev = STEPS[i - 1], next = STEPS[i + 1];
  return (
    <nav aria-label="Storyline" className="mt-14 grid gap-3 sm:grid-cols-2">
      {prev ? (
        <Link href={prev.href} className="group rounded-xl border border-line bg-surface p-4 hover:border-ink-3">
          <span className="text-xs text-ink-3 inline-flex items-center gap-1"><ChevronLeft aria-hidden size={14} />Previous step</span>
          <span className="block font-cond text-lg font-semibold mt-1">{STEPS.indexOf(prev) + 1}. {prev.label}</span>
        </Link>
      ) : <span />}
      {next && (
        <Link href={next.href} className="group rounded-xl bg-masthead text-on-dark p-4 sm:text-right hover:bg-masthead-3">
          <span className="text-xs text-on-dark-2 inline-flex items-center gap-1">Next step<ChevronRight aria-hidden size={14} /></span>
          <span className="block font-cond text-lg font-semibold mt-1">{STEPS.indexOf(next) + 1}. {next.label}</span>
        </Link>
      )}
    </nav>
  );
}

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[10px] border border-line bg-surface ${className}`}>{children}</div>;
}

// One question a mill would ask, its answer in a line or two, then the exhibits that support it.
export function Question({ id, q, a, children }: { id: string; q: string; a: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-5">
      <div>
        <h2 id={id} className="font-cond text-[1.7rem] font-semibold leading-tight scroll-mt-20 sm:text-[2rem]">{q}</h2>
        <p className="mt-2 max-w-[68ch] text-lg text-ink-2">{a}</p>
      </div>
      {children}
    </section>
  );
}
