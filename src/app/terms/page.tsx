import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, SupportLink } from "@/shared/ui/legal-page";

export const metadata: Metadata = { title: "Terms of Service · intellED" };

export default function TermsPage() {
  return (
    <LegalPage
      tag="Terms"
      title="Terms of Service"
      updated="15 December 2026"
      summary={
        <p>
          These terms cover your use of intellED. By creating an account or using the site, you agree to them.
        </p>
      }
      sections={[
        {
          title: "What intellED is",
          body: (
            <p>
              intellED is an exam practice service. It gives you problem sets for Pearson Edexcel International GCSE
              subjects, marks your answers against our mark schemes and guides you from one level to the next. intellED
              is independent and is not affiliated with or endorsed by Pearson.
            </p>
          )
        },
        {
          title: "Your account",
          body: (
            <ul>
              <li>Give accurate details, keep your password private and use one account per person.</li>
              <li>You are responsible for what happens under your account.</li>
              <li>You can stop using intellED at any time and ask us to delete your account.</li>
            </ul>
          )
        },
        {
          title: "Plans and payments",
          body: (
            <>
              <ul>
                <li>Easy sets are free. Medium and Hard sets and the guided path need a paid plan.</li>
                <li>
                  Prices are shown in Bangladeshi taka on the <Link href="/pricing" className="text-white underline decoration-zinc-600 underline-offset-4 hover:text-accent">pricing page</Link>. A paid plan
                  lasts 30 days from the day your payment is approved; pay again before it ends and the next 30 days
                  are added on.
                </li>
                <li>
                  You pay with bKash or a bank app and send us the transaction ID. We check each payment by hand and switch on your
                  plan once it is confirmed. Nothing renews automatically: you choose whether to pay again.
                </li>
                <li>
                  If we cannot confirm a payment, we will tell you and refund any amount we received. Once your 30 days
                  have started, they are not refundable, except where the law requires a refund.
                </li>
                <li>A promoter&rsquo;s code takes money off your first payment only, once per student.</li>
                <li>We may change prices; a change never affects days you have already paid for.</li>
              </ul>
            </>
          )
        },
        {
          title: "Marks and feedback",
          body: (
            <p>
              Answers are marked by our marking engine against our mark schemes, and some written answers get a second
              opinion from AI. AI second opinions are limited each day for fair use; beyond that, written answers are
              marked by our marking engine alone. We work hard to make marking accurate, but your marks are a guide to your practice, not
              an official exam result, and they are no guarantee of any grade. If you think a mark is wrong, tell us
              and we will look at it.
            </p>
          )
        },
        {
          title: "Fair use",
          body: (
            <>
              <p>Please don&rsquo;t:</p>
              <ul>
                <li>share your account or resell access to intellED;</li>
                <li>copy, scrape or republish our questions, mark schemes or explanations;</li>
                <li>use bots or scripts, overload the service or try to get around limits or security;</li>
                <li>submit anything unlawful, offensive or harmful, or try to misuse the AI marking.</li>
              </ul>
              <p>If you do, we may limit, suspend or close your account.</p>
            </>
          )
        },
        {
          title: "Our content",
          body: (
            <p>
              The questions, mark schemes, explanations, software and design of intellED belong to us. You may use
              them for your own study. Your answers stay yours; you let us store and process them to mark them and
              show you your progress.
            </p>
          )
        },
        {
          title: "Availability",
          body: (
            <p>
              We aim to keep intellED running smoothly, but it may sometimes be unavailable or contain mistakes. We
              may add, change or remove subjects and features over time. To the extent the law allows, we are not
              liable for indirect losses from using intellED, and our total liability is limited to what you paid us
              in the last three months.
            </p>
          )
        },
        {
          title: "Changes, law and contact",
          body: (
            <p>
              If we change these terms in a way that matters, we will update the date above and let you know in the
              app. These terms are governed by the laws of Bangladesh. Questions: <SupportLink />.
            </p>
          )
        }
      ]}
    />
  );
}
