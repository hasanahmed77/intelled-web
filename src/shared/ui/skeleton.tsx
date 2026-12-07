/** A grey placeholder block for loading screens. */
export function Bone({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-ink-800 ${className}`} />;
}

/** Back link, eyebrow and title, as at the top of the practice pages. */
export function HeaderBones({ back = true }: { back?: boolean }) {
  return (
    <div className="space-y-3">
      {back ? <Bone className="h-4 w-28" /> : null}
      <Bone className="h-3 w-44" />
      <Bone className="h-9 w-72 max-w-full" />
    </div>
  );
}
