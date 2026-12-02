"use client";

import { useEffect, useMemo, useState } from "react";
import {
  listNotificationsAction,
  markNotificationsReadAction
} from "@/features/notifications/actions";
import type { UserNotification } from "@/features/notifications/data";
import { currentStreakAction } from "@/features/gamification/actions";
import { createSupabaseBrowserClient } from "@/shared/supabase/client";

const STREAK_CACHE_KEY = "intelled-navbar-streak";
const STREAK_CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Signed-in state, streak and notifications for the navbar.
 * Reads the session from local storage (no network), then loads the streak
 * (cached for 5 minutes) and notifications in the background.
 */
export function useNavbarSession() {
  const [loading, setLoading] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [currentStreak, setCurrentStreak] = useState(0);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read_at).length,
    [notifications]
  );

  const loadNotifications = async () => {
    setNotificationsLoading(true);
    try {
      const nextNotifications = await listNotificationsAction();
      setNotifications(nextNotifications);
    } catch {
      // ignore transient notification loading failures in the navbar
    } finally {
      setNotificationsLoading(false);
    }
  };

  const markNotificationsRead = async () => {
    if (unreadCount === 0) {
      return;
    }

    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read_at: notification.read_at ?? new Date().toISOString()
      }))
    );

    try {
      await markNotificationsReadAction();
    } catch {
      // ignore; next fetch will reconcile
    }
  };

  const fetchStreak = async (userId: string) => {
    let nextStreak: number;
    try {
      nextStreak = await currentStreakAction();
    } catch {
      return; // keep the last known streak on transient failures
    }
    setCurrentStreak(nextStreak);
    window.localStorage.setItem(
      STREAK_CACHE_KEY,
      JSON.stringify({ userId, value: nextStreak, updatedAt: Date.now() })
    );
  };

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    const load = async () => {
      // getSession reads from localStorage — no network call, near-instant
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user ?? null;
      setIsAuthed(Boolean(user));
      setUserEmail(user?.email ?? "");
      setLoading(false);
      // Fetch streak in the background after unblocking the UI
      if (user) {
        loadNotifications();
        const cachedRaw = window.localStorage.getItem(STREAK_CACHE_KEY);
        if (cachedRaw) {
          try {
            const cached = JSON.parse(cachedRaw) as {
              userId?: string;
              value?: number;
              updatedAt?: number;
            };
            if (
              cached.userId === user.id &&
              typeof cached.value === "number" &&
              typeof cached.updatedAt === "number" &&
              Date.now() - cached.updatedAt < STREAK_CACHE_TTL_MS
            ) {
              setCurrentStreak(cached.value);
              return;
            }
          } catch {
            window.localStorage.removeItem(STREAK_CACHE_KEY);
          }
        }
        fetchStreak(user.id);
      }
    };

    load();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthed(Boolean(session?.user));
      setUserEmail(session?.user?.email ?? "");
      if (session?.user) {
        fetchStreak(session.user.id);
        loadNotifications();
      } else {
        setCurrentStreak(0);
        setNotifications([]);
        window.localStorage.removeItem(STREAK_CACHE_KEY);
      }
    });

    // Re-fetch streak after worksheet submission
    const handleStreakChanged = () => {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          fetchStreak(data.session.user.id);
          loadNotifications();
        }
      });
    };
    window.addEventListener("streak-changed", handleStreakChanged);

    const handleWindowFocus = () => {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          loadNotifications();
        }
      });
    };
    window.addEventListener("focus", handleWindowFocus);

    return () => {
      listener.subscription.unsubscribe();
      window.removeEventListener("streak-changed", handleStreakChanged);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, []);

  return {
    loading,
    isAuthed,
    userEmail,
    currentStreak,
    notifications,
    notificationsLoading,
    unreadCount,
    markNotificationsRead
  };
}
