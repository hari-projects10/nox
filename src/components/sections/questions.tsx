import type { CSSProperties } from "react";
import { Plus } from "lucide-react";

import { pill, PillChip } from "@/components/ui/pill";
import { Reveal } from "@/components/ui/reveal";
import { Rich } from "@/components/ui/rich";
import { SectionHead } from "@/components/ui/section-head";
import type { Question } from "@/lib/services";
import { site } from "@/lib/site";

/**
 * A page's questions and their answers.
 *
 * Native <details>, rendered on the server: every answer is in the page, open
 * or closed, with no script behind it. The first is open, so nobody has to
 * guess what the rows do.
 */
export function Questions({
  title,
  questions,
  ask = site.contact.whatsapp.start,
}: {
  title: string;
  questions: Question[];
  /** Where the "ask us" button writes to. */
  ask?: string;
}) {
  return (
    <section id="questions" aria-labelledby="questions-title" className="relative scroll-mt-16">
      <Reveal>
        {/* Laid out just after the first paint (globals.css). */}
        <div
          className="questions later px-4 py-20 sm:px-6 md:px-12 md:py-28"
          style={{ "--rows": questions.length } as CSSProperties}
        >
          <div className="mx-auto grid w-full max-w-[1600px] gap-y-12 lg:grid-cols-12 lg:gap-x-10">
            {/* Stays beside the list while it is read. */}
            <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
              <SectionHead label="Questions" title={title} id="questions-title">
                <p className="mt-6 max-w-sm text-base leading-relaxed text-ink-soft md:text-[17px]">
                  Something else on your mind? Write to{" "}
                  <a
                    href={`mailto:${site.contact.email}`}
                    className="font-medium text-headline underline decoration-accent-soft/40 underline-offset-[3px] transition-colors duration-300 hover:decoration-accent-soft"
                  >
                    {site.contact.email}
                  </a>{" "}
                  or send us a message.
                </p>
                <a href={ask} target="_blank" rel="noopener noreferrer" className={pill("ghost", "md", "mt-8")}>
                  Ask on WhatsApp
                  <PillChip tone="ghost" />
                </a>
              </SectionHead>
            </div>

            <div className="border-b border-black/10 lg:col-span-7 lg:col-start-6">
              {questions.map(({ q, a }, i) => (
                <details key={q} open={i === 0} className="question group border-t border-black/10">
                  <summary className="flex cursor-pointer items-start justify-between gap-6 rounded-lg py-6 outline-none outline-offset-4 outline-accent-soft/70 focus-visible:outline-2 md:py-7">
                    <h3 className="text-[1.15rem] font-medium leading-snug tracking-tight text-headline md:text-[1.35rem]">
                      {q}
                    </h3>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-white/70 text-headline ring-1 ring-inset ring-black/[0.08] transition-colors duration-300 group-open:bg-headline group-open:text-white group-hover:bg-white group-open:group-hover:bg-headline"
                    >
                      <Plus
                        className="size-4 transition-transform duration-500 ease-out-expo group-open:rotate-45"
                        strokeWidth={1.8}
                      />
                    </span>
                  </summary>
                  <p className="max-w-[62ch] pb-8 pr-6 text-base leading-relaxed text-ink-soft md:pr-14 md:text-[17px]">
                    <Rich>{a}</Rich>
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
