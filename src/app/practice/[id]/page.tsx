import { ArchivedSet } from "@/features/practice/components/archived-set";

/** Legacy sets: a read-only archive since L-1. Old links keep working. */
export default async function ArchivedSetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArchivedSet worksheetId={id} />;
}
