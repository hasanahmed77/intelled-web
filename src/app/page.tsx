import Link from "next/link";
import Image from "next/image";
import LightRays from "@/shared/ui/light-rays";
import { TypedHeadline } from "@/shared/ui/typed-headline";
import { StartPracticeLink } from "@/features/practice/components/start-practice-link";

const points = [
  "Pearson Edexcel IGCSE & A Level",
  "Mathematics",
  "Further Pure Mathematics",
  "Physics",
  "Chemistry"
];

export default function HomePage() {
  return (
    <div
      className="relative w-screen bg-black text-white"
      style={{ marginLeft: "calc(50% - 50vw)" }}
    >
      <section className="relative min-h-[100svh] overflow-hidden px-4 py-0 sm:px-6 md:px-12">
        <div className="pointer-events-none absolute inset-0">
          <Image
            src="/images/robot-yellow-more.jpg"
            alt="Robot hero background"
            width={1920}
            height={1080}
            loading="eager"
            priority
            className="absolute bottom-[-4%] left-1/2 z-0 w-[980px] -translate-x-1/2 mix-blend-screen opacity-40 sm:w-[1100px] md:bottom-[-6%] md:w-[1150px] md:opacity-55"
          />
          <LightRays
            raysOrigin="top-center"
            raysColor="#fcd34d"
            raysSpeed={1}
            lightSpread={0.5}
            rayLength={3}
            followMouse={true}
            mouseInfluence={0.1}
            noiseAmount={0}
            distortion={0}
            className="custom-rays"
            pulsating={false}
            fadeDistance={1}
            saturation={1}
          />
          <div className="absolute left-1/2 top-0 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-accent/15 blur-3xl" />
          <div className="absolute bottom-8 left-10 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute bottom-8 right-10 h-56 w-56 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute inset-x-0 top-0 z-[1] h-72 bg-gradient-to-b from-black/40 via-black/10 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col items-center justify-center py-14 sm:py-16">
          <div className="max-w-5xl text-center">
            <TypedHeadline
              className="animate-hero-rise text-4xl font-semibold leading-[1.05] drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)] sm:text-5xl md:text-7xl"
              lines={[
                { text: "Master every topic.", className: "bg-gradient-to-r from-accent via-yellow-300 to-white bg-clip-text text-transparent" },
                { text: "Know every mark. Instantly." }
              ]}
            />

            <p className="animate-hero-rise-delayed mx-auto mt-5 max-w-3xl text-base text-zinc-300 drop-shadow-[0_8px_22px_rgba(0,0,0,0.7)] sm:mt-6 sm:text-lg md:text-2xl">
              Guided practice that takes you from your first question to the hardest paper. Every answer
              marked to the official mark scheme the moment you submit, so you learn from every mistake while it is still fresh.
            </p>

            <div className="animate-hero-rise-soft mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-8 sm:gap-3">
              {points.map((point) => (
                <span
                  key={point}
                  className="rounded-full border border-ink-700 bg-ink-900/85 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-zinc-200 shadow-[0_10px_20px_rgba(0,0,0,0.45)] sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.14em]"
                >
                  {point}
                </span>
              ))}
            </div>

            <div className="animate-hero-rise-late mt-7 flex flex-wrap justify-center gap-3">
              <StartPracticeLink />
              <Link className="button button-dark-accent" href="/pricing">
                See plans
              </Link>
            </div>
          </div>

          <div className="mt-10 grid w-full max-w-5xl gap-4 md:grid-cols-3">
            <div className="animate-card-fade card card-cracked p-5 shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Guided</p>
              <p className="mt-2 text-sm text-zinc-200">A path from Easy to Hard that moves you up the moment you are ready.</p>
            </div>
            <div className="animate-card-fade-delayed card card-cracked p-5 shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Rigorous</p>
              <p className="mt-2 text-sm text-zinc-200">Problem sets on every topic of the syllabus, at three levels.</p>
            </div>
            <div className="animate-card-fade-late card card-cracked p-5 shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Instant</p>
              <p className="mt-2 text-sm text-zinc-200">Marked the second you submit, with feedback on every mistake.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative min-h-[78svh] overflow-hidden bg-black px-4 py-4 sm:min-h-[82svh] sm:px-6 sm:py-6 md:px-12 md:py-8">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[10%] top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute bottom-24 right-[8%] h-72 w-72 rounded-full bg-white/5 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[78svh] w-full max-w-7xl flex-col justify-center sm:min-h-[82svh]">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-accent">Why intellED</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl md:text-5xl">
              Every answer marked.
              <br />
              The second you finish.
            </h2>
            <p className="mt-4 max-w-xl text-sm text-zinc-300 sm:text-base">
              Practise as much as you like. intellED checks every answer against the official mark scheme,
              the same way every time, and tells you exactly where each mark went. A perfect partner to your
              classes.
            </p>
          </div>

          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            <div className="card card-cracked flex min-h-0 flex-col justify-between p-4 sm:p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-accent">Guided path</p>
                <p className="mt-2 text-sm font-medium text-zinc-200 sm:text-base">
                  Start as a beginner. Finish ready.
                </p>
                <h3 className="mt-2 text-lg font-semibold sm:text-xl">Guidance that knows when you are ready.</h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300">
                  Begin at Easy. Score well three sets in a row and you move up. Struggle, and you step back to
                  steady the basics. Until every topic is mastered.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.14em] text-zinc-300">
                <span className="rounded-full border border-ink-700 bg-ink-950/80 px-3 py-2">Guided path</span>
                <span className="rounded-full border border-ink-700 bg-ink-950/80 px-3 py-2">Easy · Medium · Hard</span>
              </div>
            </div>

            <div className="card card-cracked flex min-h-0 flex-col justify-between border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(10,10,10,0.92))] p-4 sm:p-5 shadow-[0_18px_40px_rgba(255,255,255,0.03)]">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-accent">Marking</p>
                <p className="mt-2 text-sm font-medium text-zinc-200 sm:text-base">
                  Instant. Consistent. By the mark scheme.
                </p>
                <h3 className="mt-2 text-lg font-semibold sm:text-xl">Credit for the working, not just the answer.</h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300">
                  Method marks for the right steps, follow-through when an early slip carries on, and a clear note
                  on every mistake. All in the time it takes to look up.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.14em] text-zinc-300">
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2">Method marks</span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2">Instant feedback</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative min-h-[78svh] overflow-hidden bg-black px-4 py-3 sm:min-h-[82svh] sm:px-6 sm:py-5 md:px-12 md:py-7">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-24 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute bottom-16 left-[12%] h-44 w-44 rounded-full bg-white/5 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[78svh] w-full max-w-7xl flex-col justify-center sm:min-h-[82svh]">
          <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-accent">Available now</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl md:text-5xl">
                IGCSE and A Level.
                <br />
                Ready today.
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-zinc-300 sm:text-base">
                Pearson Edexcel Mathematics B, Further Pure Mathematics, Physics, Chemistry, Accounting, and A Level
                Mathematics, Chemistry and Physics. Each topic at three levels.
              </p>
            </div>

            <div className="card p-4 sm:p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Mathematics B · 4MB1</p>
              <p className="mt-2 text-xl font-semibold">40 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Paper 1 and Paper 2, from number to vectors.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Further Pure Mathematics · 4PM1</p>
              <p className="mt-2 text-base font-semibold">22 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Logarithms to calculus, on both papers.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Physics · 4PH1</p>
              <p className="mt-2 text-base font-semibold">28 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Motion and forces to stars and the universe.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">A Level Mathematics · IAL</p>
              <p className="mt-2 text-base font-semibold">58 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                P1 to P4, Statistics 1 and Mechanics 1.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Chemistry · 4CH1</p>
              <p className="mt-2 text-base font-semibold">28 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Atoms and moles to organic chemistry.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">A Level Chemistry · IAL</p>
              <p className="mt-2 text-base font-semibold">48 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                All six units, from atomic structure to organic synthesis.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Accounting · 4AC1</p>
              <p className="mt-2 text-base font-semibold">29 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Ledgers and journals to financial statements.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">A Level Physics · IAL</p>
              <p className="mt-2 text-base font-semibold">26 topics</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Units 1 to 4, from mechanics to particle physics.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Coming next</p>
              <p className="mt-2 text-base font-semibold">A Level Physics and Accounting</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Physics Units 5 and 6, then A Level Accounting.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Free to start</p>
              <p className="mt-2 text-base font-semibold">Every Easy set, free.</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">
                Medium, Hard and the guided path come with Essential.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <StartPracticeLink />
            <Link className="button button-dark-accent" href="/pricing">
              See plans
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
