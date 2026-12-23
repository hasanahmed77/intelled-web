import type { Metadata } from "next";
import { ViewportSection } from "@/shared/ui/viewport-section";
import { StartPracticeLink } from "@/features/practice/components/start-practice-link";

export const metadata: Metadata = { title: "About · intellED" };

const pillars = [
  {
    label: "Guided",
    title: "From your first question to the hardest paper.",
    body: "Every student starts at Easy. Score well three sets in a row and you move up; struggle, and you step back to steady the basics. The path follows you, topic by topic, until each one is mastered."
  },
  {
    label: "Rigorous",
    title: "Every topic of the syllabus, at three levels.",
    body: "Our problem sets follow the Pearson Edexcel specification, paper by paper. Each question is written from the patterns examiners actually use, then checked and reviewed before it reaches you."
  },
  {
    label: "Instant",
    title: "Marked the second you submit.",
    body: "Your answers are checked against the mark scheme the same way every time: method marks for the right steps, follow-through when an early slip carries on, and a clear note on every mistake."
  }
];

export default function AboutPage() {
  return (
    <ViewportSection>
      <div className="mx-auto w-full max-w-4xl space-y-14">
        <header className="space-y-4">
          <span className="tag">About</span>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            Practice that takes you
            <br />
            all the way.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-zinc-300">
            intellED helps O and A Level students master every topic of their syllabus. Guided practice, rigorous
            problem sets and instant marking, in one place, whenever you are ready to work.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map((p) => (
            <div key={p.label} className="card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">{p.label}</p>
              <h2 className="mt-3 text-lg font-semibold leading-snug">{p.title}</h2>
              <p className="mt-3 text-sm leading-7 text-zinc-300">{p.body}</p>
            </div>
          ))}
        </div>

        <section className="grid gap-8 border-t border-ink-800 pt-10 md:grid-cols-[1fr_1.4fr]">
          <h2 className="text-2xl font-semibold">Why we built it</h2>
          <div className="space-y-4 text-[15px] leading-7 text-zinc-300">
            <p>
              Practice is how students get good at exams, and feedback is what makes practice count. We built intellED
              so that every student can practise as much as they want and know straight away exactly where each mark
              was won or lost. It works alongside school and classes, not instead of them.
            </p>
            <p>
              The name joins <span className="text-white">intellect</span> and{" "}
              <span className="text-white">education</span>.
            </p>
          </div>
        </section>

        <section className="grid gap-8 border-t border-ink-800 pt-10 md:grid-cols-[1fr_1.4fr]">
          <h2 className="text-2xl font-semibold">Available today</h2>
          <div className="space-y-4 text-[15px] leading-7 text-zinc-300">
            <p>
              <span className="text-white">Pearson Edexcel International GCSE Mathematics B</span> (4MB1) and{" "}
              <span className="text-white">Further Pure Mathematics</span> (4PM1),{" "}
              <span className="text-white">Physics</span> (4PH1), <span className="text-white">Chemistry</span> (4CH1),{" "}
              <span className="text-white">Accounting</span> (4AC1),{" "}
              <span className="text-white">International A Level Mathematics</span> (P1 to P4, S1 and M1),{" "}
              <span className="text-white">International A Level Chemistry</span> (Units 1 to 6) and{" "}
              <span className="text-white">International A Level Physics</span> (Units 1 to 6): every topic.
            </p>
            <p>
              A Level Accounting is next.
            </p>
            <p className="text-sm text-zinc-500">
              intellED is independent and is not affiliated with or endorsed by Pearson.
            </p>
          </div>
        </section>

        <div className="flex justify-center">
          <StartPracticeLink />
        </div>
      </div>
    </ViewportSection>
  );
}
