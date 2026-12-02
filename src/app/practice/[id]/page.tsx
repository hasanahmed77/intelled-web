import { ProblemSetDetailPage } from "@/features/practice/components/problem-set-detail-page";

export default async function StaticProblemSetDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <ProblemSetDetailPage
      worksheetId={id}
      redirectBasePath={`/practice/${id}`}
    />
  );
}
