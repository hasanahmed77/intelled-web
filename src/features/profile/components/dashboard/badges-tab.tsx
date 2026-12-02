import type { ProfileDashboardProps } from "@/features/profile/components/dashboard/types";
import { SectionHeading } from "@/features/profile/components/dashboard/parts";

export function BadgesTab({ props }: { props: ProfileDashboardProps }) {
  return (
    <div className="space-y-6">
      <SectionHeading
        title="Badges"
        meta={`${props.earnedBadges.length} / ${props.earnedBadges.length + props.lockedBadges.length} earned`}
      />
      {props.earnedBadges.length > 0 && (
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-muted">Earned</p>
          <div className="grid gap-3 xl:grid-cols-2">
            {props.earnedBadges.map((badge) => (
              <div key={badge.id} className="card flex items-center gap-4 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-2xl">
                  {badge.icon}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{badge.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{badge.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {props.lockedBadges.length > 0 && (
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-muted">Locked</p>
          <div className="grid gap-3 xl:grid-cols-2">
            {props.lockedBadges.map((badge) => (
              <div key={badge.id} className="card flex items-center gap-4 p-4 opacity-40 grayscale">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-800 text-2xl">
                  {badge.icon}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{badge.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{badge.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {props.earnedBadges.length === 0 && (
        <div className="card p-8 text-center text-sm text-muted">
          No badges yet. Submit a problem set to earn your first one.
        </div>
      )}
    </div>
  );
}
