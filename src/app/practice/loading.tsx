import { ViewportSection } from "@/shared/ui/viewport-section";

export default function PracticeLoading() {
  return (
    <ViewportSection center>
      <div className="w-full space-y-6">
        <div className="h-6 w-36 animate-pulse rounded bg-ink-800" />
        <div className="h-10 w-80 animate-pulse rounded bg-ink-800" />
        <div className="card space-y-4 p-6">
          <div className="h-4 w-24 animate-pulse rounded bg-ink-800" />
          <div className="h-12 w-full animate-pulse rounded bg-ink-800" />
          <div className="h-4 w-20 animate-pulse rounded bg-ink-800" />
          <div className="h-12 w-full animate-pulse rounded bg-ink-800" />
          <div className="h-4 w-16 animate-pulse rounded bg-ink-800" />
          <div className="h-12 w-full animate-pulse rounded bg-ink-800" />
          <div className="h-10 w-40 animate-pulse rounded-full bg-ink-800" />
        </div>
      </div>
    </ViewportSection>
  );
}
