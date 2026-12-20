import { requireUser } from "@/features/auth/server";
import { canPractisePaidSets } from "@/features/billing/access";
import { Catalogue } from "@/features/worksheets/components/catalogue";
import { fetchCatalogue, fetchTopicStandings } from "@/features/worksheets/data";
import { paperLabels, sectionTitles } from "@/features/worksheets/sections";
import { ViewportSection } from "@/shared/ui/viewport-section";

export const metadata = { title: "Practice · intellED" };

type SearchParams = Promise<{ subject?: string }>;

export default async function PracticePage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser("/practice");
  const [{ subject }, subjects, standings, paid] = await Promise.all([searchParams, fetchCatalogue(), fetchTopicStandings(user.id), canPractisePaidSets(user)]);
  // the subject asked for, else the one the student has started most topics in, else the first
  const started = (id: string) => Object.entries(standings).filter(([k, s]) => k.startsWith(`${id}/`) && s.started).length;
  const initialSubject =
    subjects.find((s) => s.id === subject)?.id ?? [...subjects].sort((a, b) => started(b.id) - started(a.id))[0]?.id ?? "";
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Practice</h1>
        <p className="text-muted">
          {paid
            ? "Pick a subject, then a topic and paper. Guided practice starts you on Easy and moves you up as you improve; or choose any set yourself."
            : "Pick a subject, then a topic and paper. Easy sets are free in every topic; Medium and Hard sets and Guided mode come with a paid plan."}
        </p>
      </div>
      <Catalogue subjects={subjects} standings={standings} showLevels={paid} initialSubject={initialSubject} sections={sectionTitles()} paperLabels={paperLabels()} />
    </ViewportSection>
  );
}
