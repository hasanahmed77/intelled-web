import type { Metadata } from "next";
import { LegalPage, SupportLink } from "@/shared/ui/legal-page";

export const metadata: Metadata = { title: "Privacy Policy · intellED" };

export default function PrivacyPage() {
  return (
    <LegalPage
      tag="Privacy"
      title="Privacy Policy"
      updated="15 December 2026"
      summary={
        <p>
          We collect only what intellED needs to run: your account, your answers and your progress. We never sell
          your data, and we never show advertising.
        </p>
      }
      sections={[
        {
          title: "What we collect",
          body: (
            <ul>
              <li>
                <strong>Your account:</strong> email address, the name you give us, your learning goal, and a password
                (stored only as a secure hash) or your Google sign-in.
              </li>
              <li>
                <strong>Your practice:</strong> the answers you submit, your marks and feedback, and the progress we
                work out from them (level, streak, XP, badges and your place on the guided path).
              </li>
              <li>
                <strong>Payments:</strong> when you pay by bKash, the bKash number you paid from, the transaction ID,
                the amount and any note you add.
              </li>
              <li>
                <strong>Technical data:</strong> sign-in cookies that keep you logged in, and request counts used to
                stop abuse.
              </li>
            </ul>
          )
        },
        {
          title: "How we use it",
          body: (
            <ul>
              <li>To sign you in and keep your account secure.</li>
              <li>To mark your answers, show your results and guide you to the right level.</li>
              <li>To give paid features to students on a paid plan and to check payments.</li>
              <li>To send emails you need, such as password resets and payment confirmations.</li>
              <li>To keep the service fast and safe, and to answer you when you contact us.</li>
            </ul>
          )
        },
        {
          title: "The leaderboard",
          body: (
            <p>
              The leaderboard is public. It shows your name (or, if you have not set one, the part of your email
              address before the @), your level, your streak, how many sets you have done and your average score. It
              never shows your email address or your answers.
            </p>
          )
        },
        {
          title: "Marking written answers with AI",
          body: (
            <p>
              Most answers are marked by our own marking engine. Where a written (&ldquo;explain&rdquo;) answer needs
              a second opinion, we send that answer, the question and the mark-scheme points to OpenAI. We send no
              name, email or account ID with it. OpenAI does not use this data to train its models, and it may keep it
              for up to 30 days to detect abuse. Please don&rsquo;t put personal information in your answers.
            </p>
          )
        },
        {
          title: "Who we share it with",
          body: (
            <>
              <p>We never sell your data. We share it only with the services that run intellED for us:</p>
              <ul>
                <li>
                  <strong>Supabase</strong> (database and sign-in) and <strong>Vercel</strong> (hosting).
                </li>
                <li>
                  <strong>Google</strong>, if you choose to sign in with Google.
                </li>
                <li>
                  <strong>Cloudflare Turnstile</strong>, which checks that sign-up and sign-in forms are used by
                  people, not bots.
                </li>
                <li>
                  <strong>Resend</strong>, which delivers our payment emails.
                </li>
                <li>
                  <strong>OpenAI</strong>, only for written answers, as described above.
                </li>
              </ul>
              <p>We may also disclose data where the law requires it.</p>
            </>
          )
        },
        {
          title: "How long we keep it",
          body: (
            <p>
              We keep your account and practice history while your account is open, so you can see your progress.
              When you delete your account, we delete your account, answers and progress within 30 days. We keep
              payment records for as long as the law requires.
            </p>
          )
        },
        {
          title: "Your choices",
          body: (
            <ul>
              <li>You can see your history and progress on your profile at any time.</li>
              <li>
                To change the name shown on the leaderboard, get a copy of your data, correct it or delete your
                account, email <SupportLink /> from the address you signed up with.
              </li>
            </ul>
          )
        },
        {
          title: "Students under 18",
          body: (
            <p>
              intellED is made for school students. If you are under 18, please use it with the permission of a parent
              or guardian. A parent or guardian can contact us at any time to see or delete their child&rsquo;s data.
            </p>
          )
        },
        {
          title: "Security",
          body: (
            <p>
              Your data is protected by encrypted connections, per-user database access rules and server-side checks
              on every action. No system is perfectly secure, so please use a strong password and keep it to yourself.
            </p>
          )
        },
        {
          title: "Changes and contact",
          body: (
            <p>
              If we change this policy in a way that matters, we will update the date above and let you know in the
              app. Questions about privacy: <SupportLink />.
            </p>
          )
        }
      ]}
    />
  );
}
