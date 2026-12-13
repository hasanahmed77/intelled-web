import { requireUser } from "@/features/auth/server";
import { canPractisePaidSets } from "@/features/billing/access";
import { Catalogue } from "@/features/worksheets/components/catalogue";
import { fetchCatalogue, fetchTopicStandings } from "@/features/worksheets/data";
import { ViewportSection } from "@/shared/ui/viewport-section";

export const metadata = { title: "Practice · intellED" };

export default async function PracticePage() {
  const user = await requireUser("/practice");
  const [subjects, standings, paid] = await Promise.all([fetchCatalogue(), fetchTopicStandings(user.id), canPractisePaidSets(user)]);
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Practice</h1>
        <p className="text-muted">
          {paid
            ? "Pick a paper and a topic. Guided practice starts you on Easy and moves you up as you improve; or choose any set yourself."
            : "Pick a paper and a topic. Easy sets are free in every topic; Medium and Hard sets and Guided mode come with a paid plan."}
        </p>
      </div>
      <Catalogue subjects={subjects} standings={standings} showLevels={paid} />
    </ViewportSection>
  );
}
