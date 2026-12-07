import { requireUser } from "@/features/auth/server";
import { Catalogue } from "@/features/worksheets/components/catalogue";
import { fetchCatalogue, fetchTopicStandings } from "@/features/worksheets/data";
import { ViewportSection } from "@/shared/ui/viewport-section";

export const metadata = { title: "Practice · intellED" };

export default async function PracticePage() {
  const user = await requireUser("/practice");
  const [subjects, standings] = await Promise.all([fetchCatalogue(), fetchTopicStandings(user.id)]);
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Practice</h1>
        <p className="text-muted">Pick a paper and a topic. Guided practice starts you on Easy and moves you up as you improve; or choose any set yourself.</p>
      </div>
      <Catalogue subjects={subjects} standings={standings} />
    </ViewportSection>
  );
}
