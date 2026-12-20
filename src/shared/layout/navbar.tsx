"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { MouseEvent, useEffect, useState, useTransition } from "react";
import { AuthButton } from "@/features/auth/components/auth-button";
import { useNavbarSession } from "@/shared/layout/navbar-parts/use-navbar-session";
import {
  DailyGoalRing,
  NotificationBell,
  NotificationsPanel,
  ProfileAvatar,
  desktopNavClass,
  mobileNavClass,
  practiceTooltip
} from "@/shared/layout/navbar-parts/parts";

/**
 * `isAdmin` and `renderedFor` come from the root layout, which stays put across client
 * navigation. After a client-side sign-in or sign-out the browser's user no longer matches
 * the one the layout was rendered for, so refresh it (and the Admin link) once.
 */
export function NavbarClient({ isAdmin = false, renderedFor = null }: { isAdmin?: boolean; renderedFor?: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    loading,
    isAuthed,
    userEmail,
    currentStreak,
    daily,
    notifications,
    notificationsLoading,
    unreadCount,
    markNotificationsRead
  } = useNavbarSession();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [, startTransition] = useTransition();

  const username = userEmail.split("@")[0] ?? "";
  const initial = username.charAt(0).toUpperCase();

  const handleNavClick =
    (href: string, afterNavigate?: () => void) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      if (pathname === href) {
        afterNavigate?.();
        return;
      }

      event.preventDefault();
      afterNavigate?.();
      startTransition(() => {
        router.push(href);
      });
    };

  const pricingActive = pathname === "/pricing";
  const practiceActive = pathname === "/practice" || pathname.startsWith("/practice/");
  const profileActive = pathname === "/profile";
  const leaderboardActive = pathname === "/leaderboard";
  const adminActive = pathname === "/admin/payments" || pathname.startsWith("/admin/");

  // Re-checked on each navigation too: a refresh started mid-navigation can be dropped.
  useEffect(() => {
    if (loading) return;
    const browserUser = isAuthed ? userEmail.toLowerCase() : null;
    if (browserUser !== (renderedFor?.toLowerCase() ?? null)) router.refresh();
  }, [loading, isAuthed, userEmail, renderedFor, pathname, router]);

  useEffect(() => {
    if (notificationsOpen) {
      void markNotificationsRead();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationsOpen]);

  const notificationsPanel = (
    <NotificationsPanel
      notifications={notifications}
      loading={notificationsLoading}
      unreadCount={unreadCount}
      onClose={() => setNotificationsOpen(false)}
    />
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_bottom,black_70%,transparent)]"
      />
      <div className="relative mx-auto flex h-[var(--navbar-h)] w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center" onClick={handleNavClick("/")}>
          <Image
            src="/brand/logo.svg"
            alt="intellED logo"
            width={164}
            height={44}
            priority
            className="h-8 w-auto object-contain md:h-10"
          />
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink-700 bg-ink-900/70 text-zinc-200 lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span className="text-xl leading-none">{menuOpen ? "×" : "☰"}</span>
        </button>
        <nav className="hidden items-center gap-6 text-sm lg:flex">
          {isAdmin ? (
            <Link className={desktopNavClass(adminActive)} href="/admin/payments" prefetch onClick={handleNavClick("/admin/payments")}>
              Admin
            </Link>
          ) : null}
          <Link className={desktopNavClass(leaderboardActive)} href="/leaderboard" prefetch onClick={handleNavClick("/leaderboard")}>
            Leaderboard
          </Link>
          <Link className={desktopNavClass(pricingActive)} href="/pricing" prefetch onClick={handleNavClick("/pricing")}>
            Pricing
          </Link>
          {loading ? (
            <span className="cursor-not-allowed text-zinc-500 line-through decoration-zinc-500/80">
              Practice
            </span>
          ) : isAuthed ? (
            <Link className={desktopNavClass(practiceActive)} href="/practice" prefetch onClick={handleNavClick("/practice")}>
              Practice
            </Link>
          ) : (
            <div className="group relative">
              <Link
                className="text-zinc-300 transition hover:text-accent"
                href="/auth/sign-in?redirect=%2Fpractice"
                prefetch
                title={practiceTooltip}
                onClick={handleNavClick("/auth/sign-in?redirect=%2Fpractice")}
              >
                Practice
              </Link>
              <div className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 w-56 -translate-x-1/2 rounded-xl border border-ink-700 bg-ink-950/95 px-3 py-2 text-center text-xs text-zinc-300 opacity-0 shadow-glow transition duration-200 group-hover:opacity-100">
                {practiceTooltip}
              </div>
            </div>
          )}
          {loading ? (
            <span className="h-9 w-24 animate-pulse rounded-full border border-ink-700 bg-ink-900/70" />
          ) : (
            <div className="flex items-center gap-3">
              {isAuthed ? <DailyGoalRing xp={daily.xp} goal={daily.goal} onClick={handleNavClick("/profile")} /> : null}
              {isAuthed ? (
                <div className="relative">
                  <NotificationBell
                    unreadCount={unreadCount}
                    open={notificationsOpen}
                    onClick={() => {
                      setNotificationsOpen((current) => !current);
                      setMenuOpen(false);
                    }}
                  />
                  {notificationsOpen ? (
                    <div className="absolute right-0 top-full z-30 mt-2 w-[22rem] rounded-2xl border border-ink-700 bg-ink-950/95 p-3 shadow-glow">
                      {notificationsPanel}
                    </div>
                  ) : null}
                </div>
              ) : null}
              {isAuthed ? (
                <div className="group relative">
                  <ProfileAvatar
                    initial={initial}
                    currentStreak={currentStreak}
                    active={profileActive}
                    onClick={handleNavClick("/profile")}
                  />
                  <div className="pointer-events-none absolute right-0 top-full z-20 mt-2 w-52 rounded-xl border border-ink-700 bg-ink-950/95 px-3 py-2 text-center text-xs text-zinc-300 opacity-0 shadow-glow transition duration-200 group-hover:opacity-100">
                    {currentStreak > 0
                      ? `${currentStreak} day streak — you're on fire. Don't break the chain.`
                      : "Practice daily to unlock your Super Saiyan form."}
                  </div>
                </div>
              ) : null}
              <AuthButton isAuthed={isAuthed} />
            </div>
          )}
        </nav>
      </div>
      {menuOpen ? (
        <div className="relative mx-4 mt-2 rounded-2xl border border-ink-700 bg-ink-950/95 p-4 shadow-glow lg:hidden">
          <nav className="flex flex-col gap-3 text-sm">
            {isAdmin ? (
              <Link className={mobileNavClass(adminActive)} href="/admin/payments" prefetch onClick={handleNavClick("/admin/payments", () => setMenuOpen(false))}>
                Admin
              </Link>
            ) : null}
            <Link className={mobileNavClass(leaderboardActive)} href="/leaderboard" prefetch onClick={handleNavClick("/leaderboard", () => setMenuOpen(false))}>
              Leaderboard
            </Link>
            <Link className={mobileNavClass(pricingActive)} href="/pricing" prefetch onClick={handleNavClick("/pricing", () => setMenuOpen(false))}>
              Pricing
            </Link>
            {loading ? (
              <span className="rounded-lg px-3 py-2 text-zinc-500 line-through decoration-zinc-500/80">
                Practice
              </span>
            ) : isAuthed ? (
              <Link className={mobileNavClass(practiceActive)} href="/practice" prefetch onClick={handleNavClick("/practice", () => setMenuOpen(false))}>
                Practice
              </Link>
            ) : (
              <Link
                className="rounded-lg px-3 py-2 text-zinc-200 transition hover:bg-ink-900/70"
                href="/auth/sign-in?redirect=%2Fpractice"
                prefetch
                onClick={handleNavClick("/auth/sign-in?redirect=%2Fpractice", () => setMenuOpen(false))}
                title={practiceTooltip}
              >
                Practice
              </Link>
            )}
            {loading ? (
              <span className="h-10 w-full animate-pulse rounded-full border border-ink-700 bg-ink-900/70" />
            ) : (
              <div className="mt-2 flex items-center gap-3" onClick={() => setMenuOpen(false)}>
                {isAuthed ? (
                  <>
                    <DailyGoalRing xp={daily.xp} goal={daily.goal} onClick={handleNavClick("/profile", () => setMenuOpen(false))} />
                    <div className="relative">
                      <NotificationBell
                        unreadCount={unreadCount}
                        open={notificationsOpen}
                        onClick={(event) => {
                          event.stopPropagation();
                          setNotificationsOpen((current) => !current);
                        }}
                      />
                    </div>
                    <div className="relative">
                      <ProfileAvatar
                        initial={initial}
                        currentStreak={currentStreak}
                        active={profileActive}
                        onClick={handleNavClick("/profile", () => setMenuOpen(false))}
                      />
                    </div>
                  </>
                ) : null}
                <AuthButton isAuthed={isAuthed} />
              </div>
            )}
            {isAuthed && notificationsOpen ? (
              <div className="mt-3 rounded-2xl border border-ink-700 bg-ink-950/95 p-3 shadow-glow">
                {notificationsPanel}
              </div>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
