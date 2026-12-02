"use server";

import { requireUser } from "@/features/auth/server";
import { fetchWorksheetPage, type WorksheetListItem } from "@/features/profile/data";

const PAGE_SIZE = 10;

export async function fetchWorksheetPageAction(
  offset: number,
  remaining: number
): Promise<WorksheetListItem[]> {
  if (remaining <= 0) {
    return [];
  }

  const user = await requireUser();
  return fetchWorksheetPage(user.id, offset, Math.min(PAGE_SIZE, remaining));
}
