/**
 * The Supabase API returns at most 1000 rows per request, and silently drops the
 * rest. For a query that can grow past that (every active worksheet, a user's
 * attempts), read it page by page: `page(from, to)` runs the query with
 * `.order(<unique column>).range(from, to)`.
 */
export const PAGE_SIZE = 1000;

type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

export async function readAll<T>(page: (from: number, to: number) => Page<T>): Promise<{ data: T[]; error: { message: string } | null }> {
  const data: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const result = await page(from, from + PAGE_SIZE - 1);
    if (result.error) return { data, error: result.error };
    const rows = result.data ?? [];
    data.push(...rows);
    if (rows.length < PAGE_SIZE) return { data, error: null };
  }
}
