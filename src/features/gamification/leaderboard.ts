/** Leaderboard rank changes after one student's submission (GM-2). Pure. */

/** How far down the board we tell students they were passed. */
export const PASSED_WINDOW = 50;
/** At most this many "you were passed" notifications per submission. */
export const MAX_PASSED = 10;

export type BoardSnapshot = {
  /** user ids of the top PASSED_WINDOW, in rank order */
  top: string[];
  /** the submitting student's own rank, wherever they are (null: not on the board) */
  myRank: number | null;
};

export type RankChanges = {
  /** the student moved up (from null: they joined the board) */
  movedUp: { from: number | null; to: number } | null;
  /** students the submitter overtook, with their new rank, best placed first */
  passed: Array<{ userId: string; rank: number }>;
};

export function rankChanges(me: string, before: BoardSnapshot, after: BoardSnapshot): RankChanges {
  const { myRank: from } = before;
  const { myRank: to } = after;
  if (to === null || (from !== null && to >= from)) return { movedUp: null, passed: [] };

  const beforeRank = new Map(before.top.map((id, i) => [id, i + 1]));
  const passed = after.top
    .map((userId, i) => ({ userId, rank: i + 1 }))
    .filter(({ userId, rank }) => {
      if (userId === me || rank <= to) return false;
      const was = beforeRank.get(userId);
      return was !== undefined && (from === null || was < from);
    })
    .slice(0, MAX_PASSED);

  return { movedUp: to <= PASSED_WINDOW ? { from, to } : null, passed };
}
