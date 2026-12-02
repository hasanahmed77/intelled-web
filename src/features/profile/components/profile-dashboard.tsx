"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatedName } from "@/shared/ui/animated-name";
import { ProfileSidebar } from "@/features/profile/components/profile-sidebar";
import type { ProfileTab } from "@/features/profile/components/profile-sidebar";
import type { ProfileDashboardProps } from "@/features/profile/components/dashboard/types";
import { OverviewTab } from "@/features/profile/components/dashboard/overview-tab";
import { ProgressTab } from "@/features/profile/components/dashboard/progress-tab";
import { BadgesTab } from "@/features/profile/components/dashboard/badges-tab";
import { ProblemSetsTab } from "@/features/profile/components/dashboard/problem-sets-tab";
import { SubscriptionTab } from "@/features/profile/components/dashboard/subscription-tab";

export type {
  BadgeItem,
  ProfileDashboardProps,
  SubjectProgressItem,
  TopicProgressItem,
  WorksheetItem
} from "@/features/profile/components/dashboard/types";

export function ProfileDashboard(props: ProfileDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<ProfileTab>(
    (props.initialTab as ProfileTab) ?? "overview"
  );
  const [openSubjects, setOpenSubjects] = useState<Record<string, boolean>>({});

  const switchTab = useCallback(
    (next: ProfileTab) => {
      setTab(next);
      router.replace(`/profile?tab=${next}`, { scroll: false });
    },
    [router]
  );

  const toggleSubject = useCallback((subjectKey: string) => {
    setOpenSubjects((current) => ({
      ...current,
      [subjectKey]: !(current[subjectKey] ?? false)
    }));
  }, []);


  let content: React.ReactNode;
  if (tab === "overview") {
    content = <OverviewTab props={props} />;
  } else if (tab === "progress") {
    content = <ProgressTab props={props} openSubjects={openSubjects} toggleSubject={toggleSubject} />;
  } else if (tab === "badges") {
    content = <BadgesTab props={props} />;
  } else if (tab === "sets") {
    content = (
      <ProblemSetsTab
        initialWorksheets={props.worksheets}
        totalWorksheets={props.totalWorksheets}
        worksheetLimit={props.worksheetLimit}
      />
    );
  } else {
    content = <SubscriptionTab props={props} />;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-[calc(var(--navbar-h)+1rem)] sm:px-6 sm:pt-[calc(var(--navbar-h)+1.5rem)]">
      {/* Page header */}
      <div className="mb-6 space-y-3 sm:mb-8">
        <h1 className="break-words text-2xl font-semibold sm:text-3xl">
          <AnimatedName name={props.displayName} />
        </h1>
        {props.earnedBadges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {props.earnedBadges.map((badge) => (
              <span
                key={badge.id}
                title={`${badge.name} — ${badge.description}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-900 text-sm leading-none border border-ink-700/60 hover:border-accent/50 transition cursor-default"
              >
                {badge.icon}
              </span>
            ))}
          </div>
        )}
        <p className="text-sm text-muted">{props.goalText}</p>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <ProfileSidebar
          activeTab={tab}
          onTabChange={switchTab}
          badgeCount={props.earnedBadges.length}
        />
        <div className="min-w-0 flex-1">{content}</div>
      </div>
    </div>
  );
}
