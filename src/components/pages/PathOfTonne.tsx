// One tonne of coil from the mill to the surrendered certificate: who acts, and what the tonne costs with and without verified data. Server-safe.
import { Building2, CalendarCheck, Factory, ShieldCheck, ShieldOff, Ship, Stamp, Undo2, type LucideIcon } from "lucide-react";

const STEPS: { I: LucideIcon; t: string; d: string; side: "India" | "EU" }[] = [
  { I: Factory, t: "Mill", d: "Makes the coil and measures its CO₂", side: "India" },
  { I: ShieldCheck, t: "Verifier", d: "Checks the mill's data", side: "India" },
  { I: Ship, t: "Port", d: "Ships with a melt-and-pour certificate", side: "India" },
  { I: Building2, t: "EU importer", d: "Owes the CBAM bill by law", side: "EU" },
  { I: Stamp, t: "Certificates", d: "Buys one for each tonne of CO₂ charged", side: "EU" },
  { I: CalendarCheck, t: "Surrender", d: "Hands them in by 30 September the next year", side: "EU" },
];

export default function PathOfTonne({ onDefaults, verified }: { onDefaults: string; verified: string }) {
  return (
    <section aria-labelledby="path" className="rounded-xl border border-line bg-surface p-4 sm:p-6">
      <h2 id="path" className="font-cond text-xl font-semibold leading-tight sm:text-2xl">One tonne of coil, from the furnace to the bill</h2>
      <ol className="mt-6 grid gap-x-2 gap-y-5 lg:grid-cols-6">
        {STEPS.map((s, i) => (
          <li key={s.t} className="relative flex gap-3 lg:flex-col lg:items-center lg:gap-0 lg:text-center">
            {i < STEPS.length - 1 && <span aria-hidden className={`absolute left-6 top-12 h-[calc(100%-1.75rem)] w-0.5 lg:left-[calc(50%+1.75rem)] lg:top-6 lg:h-0.5 lg:w-[calc(100%-3rem)] ${i === 2 ? "bg-s2" : "bg-line"}`} />}
            {i === 2 && <span className="absolute left-10 top-[3.6rem] rounded bg-s2i px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-surface lg:left-full lg:top-6 lg:-translate-x-1/2 lg:-translate-y-1/2">EU border</span>}
            <span className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full ${s.side === "India" ? "bg-masthead text-on-dark" : "border-2 border-s2i text-s2i"}`}><s.I aria-hidden size={22} /></span>
            <span className={`lg:mt-3 ${i === 2 ? "pb-5 lg:pb-0" : ""}`}><span className="block font-semibold">{s.t}</span><span className="block text-sm text-ink-2 lg:mt-0.5 lg:max-w-[17ch]">{s.d}</span></span>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid overflow-hidden rounded-lg border border-line sm:grid-cols-2">
        <p className="flex items-center gap-4 p-4"><ShieldOff aria-hidden size={26} className="shrink-0 text-s2i" /><span><span className="block font-cond text-3xl font-semibold leading-none text-s2i">{onDefaults} a tonne</span><span className="mt-1.5 block text-sm text-ink-2">No verified data: the EU uses its own high default value</span></span></p>
        <p className="flex items-center gap-4 border-t border-line p-4 sm:border-l sm:border-t-0"><ShieldCheck aria-hidden size={26} className="shrink-0 text-s3i" /><span><span className="block font-cond text-3xl font-semibold leading-none text-s3i">{verified} a tonne</span><span className="mt-1.5 block text-sm text-ink-2">Verified data: average of the five largest mills</span></span></p>
      </div>
      <p className="mt-4 flex items-start gap-2 text-[15px]"><Undo2 aria-hidden size={18} className="mt-0.5 shrink-0 text-ink-2" /><span>The sales contract decides how much of that bill comes back to the mill. Costs are for 2026.</span></p>
    </section>
  );
}
