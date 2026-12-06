import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminUser } from "@/features/auth/server";
import { QuestionPreview } from "@/features/content/components/question-preview";
import { fileStatus, readReviewSnapshot, reviewEnabled, reviewLog } from "@/features/content/review";
import { reviewTemplateAction } from "@/features/content/review-actions";
import { ViewportSection } from "@/shared/ui/viewport-section";

const SUBJECT = "maths-b";

type SearchParams = Promise<{ template?: string; saved?: string; error?: string }>;

const ERRORS: Record<string, string> = {
  invalid: "That review couldn't be saved.",
  "note-required": "Add a note saying what to fix when rejecting.",
  "unknown-template": "That template isn't in the snapshot. Run npm run content:review again."
};

export default async function ContentReviewPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdminUser("/admin/review");
  if (!reviewEnabled()) notFound();
  const params = await searchParams;

  const snapshot = readReviewSnapshot(SUBJECT);
  if (!snapshot) {
    return (
      <ViewportSection innerClassName="space-y-4">
        <h1 className="text-2xl font-semibold">Content review</h1>
        <p className="text-muted">No samples yet. Run this, then reload:</p>
        <pre className="card p-4 text-sm">npm run content:review -- {SUBJECT}</pre>
      </ViewportSection>
    );
  }

  const log = reviewLog(SUBJECT);
  const templates = snapshot.templates.map((t) => ({ ...t, status: fileStatus(SUBJECT, t.file) ?? t.status }));
  const selected = templates.find((t) => t.id === params.template) ?? null;
  const groups = new Map<string, typeof templates>();
  for (const t of templates) {
    const key = `Paper ${t.paper} · ${t.topic}`;
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }

  return (
    <ViewportSection innerClassName="space-y-8">
      <div className="space-y-2">
        <span className="tag">Admin</span>
        <h1 className="text-3xl font-semibold">Content review</h1>
        <p className="text-sm text-muted">
          {templates.filter((t) => t.status === "approved").length} of {templates.length} templates approved · samples from{" "}
          {new Date(snapshot.generatedAt).toLocaleString()} (refresh with <code>npm run content:review -- {SUBJECT}</code>)
        </p>
      </div>

      {params.error ? <p className="text-sm text-red-400">{ERRORS[params.error] ?? "Something went wrong."}</p> : null}
      {params.saved ? <p className="text-sm text-green-400">Saved: {params.saved}.</p> : null}

      <div className="flex flex-col gap-8 lg:flex-row">
        <nav className="space-y-6 lg:w-80 lg:shrink-0" aria-label="Templates">
          {[...groups].map(([group, list]) => (
            <div key={group} className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-muted">{group}</p>
              {list.map((t) => (
                <Link
                  key={t.id}
                  href={`/admin/review?template=${encodeURIComponent(t.id)}`}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition hover:border-accent ${
                    selected?.id === t.id ? "border-accent" : "border-ink-700"
                  }`}
                >
                  <span className="truncate">{t.id}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-widest ${
                      t.status === "approved" ? "bg-green-500/15 text-green-400" : "bg-ink-800 text-zinc-400"
                    }`}
                  >
                    {t.status}
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="min-w-0 flex-1 space-y-6">
          {!selected ? (
            <p className="text-muted">Choose a template to review its samples.</p>
          ) : (
            <>
              <div className="space-y-1">
                <h2 className="text-xl font-semibold">{selected.id}</h2>
                <p className="text-sm text-muted">
                  Spec {selected.specRefs.join(", ")} · {selected.modelledOn} · {selected.file}
                </p>
              </div>

              {selected.error ? <p className="text-sm text-red-400">This template fails to generate: {selected.error}</p> : null}

              {Object.entries(selected.samples).map(([difficulty, samples]) => (
                <section key={difficulty} className="space-y-4">
                  <h3 className="text-sm uppercase tracking-widest text-accent">{difficulty}</h3>
                  {samples!.map((sample) => (
                    <div key={sample.seed} className="card space-y-3 p-5">
                      <p className="text-xs text-muted">
                        Sample {sample.seed + 1} · {sample.marks} marks
                      </p>
                      <QuestionPreview sample={sample} />
                    </div>
                  ))}
                </section>
              ))}

              <form action={reviewTemplateAction} className="card space-y-3 p-5">
                <input type="hidden" name="subject" value={SUBJECT} />
                <input type="hidden" name="templateId" value={selected.id} />
                <label className="block space-y-1 text-sm">
                  <span className="text-muted">Note (required when rejecting: say what to fix)</span>
                  <textarea name="note" rows={3} className="w-full rounded-lg border border-ink-700 bg-ink-950 p-2" />
                </label>
                <div className="flex gap-3">
                  <button type="submit" name="decision" value="approved" className="button button-primary">
                    Approve
                  </button>
                  <button type="submit" name="decision" value="rejected" className="button">
                    Reject
                  </button>
                </div>
              </form>

              {log.filter((e) => e.templateId === selected.id).length ? (
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-widest text-muted">History</p>
                  {log
                    .filter((e) => e.templateId === selected.id)
                    .reverse()
                    .map((e, i) => (
                      <p key={i} className="text-sm" data-testid="review-history">
                        {new Date(e.at).toLocaleString()} · {e.decision} by {e.reviewer}
                        {e.note ? `: ${e.note}` : ""}
                      </p>
                    ))}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </ViewportSection>
  );
}
