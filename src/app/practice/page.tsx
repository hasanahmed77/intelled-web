import { requireUser } from "@/features/auth/server";
import { Catalogue } from "@/features/worksheets/components/catalogue";
import { fetchCatalogue, fetchDoneCounts } from "@/features/worksheets/data";

export const metadata = { title: "Practice · intellED" };

export default async function PracticePage() {
  const user = await requireUser("/practice");
  const [subjects, done] = await Promise.all([fetchCatalogue(), fetchDoneCounts(user.id)]);
  return (
    <div className="space-y-8 py-10">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Practice</h1>
        <p className="text-muted">Pick a paper and a topic. Each topic has 10 worksheets at each difficulty, marked the way the exam is.</p>
      </div>
      <Catalogue subjects={subjects} done={done} />
    </div>
  );
}
