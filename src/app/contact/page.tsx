import type { Metadata } from "next";
import { ViewportSection } from "@/shared/ui/viewport-section";
import { SUPPORT_EMAIL, SupportLink } from "@/shared/ui/legal-page";

export const metadata: Metadata = { title: "Contact · intellED" };

const topics = [
  {
    title: "Account and sign-in",
    body: "Tell us the email address you signed up with and what went wrong."
  },
  {
    title: "Payments",
    body: "Include the bKash transaction ID and the number you paid from, so we can find your payment quickly."
  },
  {
    title: "A mark you think is wrong",
    body: "Send the link to your results page and tell us which part. We check every report."
  },
  {
    title: "Privacy and your data",
    body: "Ask for a copy of your data, a correction or account deletion. Please write from the email on your account."
  }
];

export default function ContactPage() {
  return (
    <ViewportSection>
      <div className="mx-auto w-full max-w-3xl space-y-10">
        <header className="space-y-4">
          <span className="tag">Contact</span>
          <h1 className="text-4xl font-semibold">We&rsquo;re here to help.</h1>
          <p className="max-w-2xl text-lg leading-8 text-zinc-300">
            Questions, problems or ideas: email us and a person on our team will reply.
          </p>
        </header>

        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="card block p-6 transition hover:border-accent/40"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">Email</p>
          <p className="mt-2 text-2xl font-semibold text-white">{SUPPORT_EMAIL}</p>
        </a>

        <section className="space-y-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">To help us reply faster</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {topics.map((t) => (
              <div key={t.title} className="rounded-xl border border-ink-800 p-5">
                <h3 className="font-semibold text-white">{t.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-300">{t.body}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-zinc-500">
            Parents and guardians are welcome to write to <SupportLink /> about a student&rsquo;s account.
          </p>
        </section>
      </div>
    </ViewportSection>
  );
}
