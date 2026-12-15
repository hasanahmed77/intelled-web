import type { ReactNode } from "react";
import { ViewportSection } from "@/shared/ui/viewport-section";

export type LegalSection = { title: string; body: ReactNode };

/** A policy page: title, last-updated date, a short summary and numbered sections. */
export function LegalPage({
  tag,
  title,
  updated,
  summary,
  sections
}: {
  tag: string;
  title: string;
  updated: string;
  summary: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <ViewportSection>
      <article className="mx-auto w-full max-w-3xl space-y-10">
        <header className="space-y-3">
          <span className="tag">{tag}</span>
          <h1 className="text-4xl font-semibold">{title}</h1>
          <p className="text-sm text-zinc-500">Last updated {updated}</p>
          <div className="pt-2 text-base leading-7 text-zinc-300">{summary}</div>
        </header>
        <div className="space-y-8">
          {sections.map((s, i) => (
            <section key={s.title} className="border-t border-ink-800 pt-6">
              <h2 className="text-lg font-semibold text-white">
                <span className="mr-3 text-zinc-500">{i + 1}.</span>
                {s.title}
              </h2>
              <div className="mt-3 space-y-3 text-[15px] leading-7 text-zinc-300 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-zinc-100 [&_ul]:space-y-2">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </article>
    </ViewportSection>
  );
}

export const SUPPORT_EMAIL = "intelled77@gmail.com";

export function SupportLink() {
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className="text-white underline decoration-zinc-600 underline-offset-4 hover:text-accent">
      {SUPPORT_EMAIL}
    </a>
  );
}
