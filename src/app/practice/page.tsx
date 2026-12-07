import { requireUser } from "@/features/auth/server";
import { Catalogue } from "@/features/worksheets/components/catalogue";
import { fetchCatalogue, fetchDoneCounts } from "@/features/worksheets/data";
import { ViewportSection } from "@/shared/ui/viewport-section";

export const metadata = { title: "Practice · intellED" };

export default async function PracticePage() {
  const user = await requireUser("/practice");
  const [subjects, done] = await Promise.all([fetchCatalogue(), fetchDoneCounts(user.id)]);
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Practice</h1>
        <p className="text-muted">Pick a paper and a topic. Each topic has 10 worksheets at each difficulty, marked the way the exam is.</p>
      </div>
      <Catalogue subjects={subjects} done={done} />
    </ViewportSection>
  );
}
