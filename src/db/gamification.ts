import { desc, eq, gte, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  dailyActivity,
  labCompletions,
  lessonProgress,
  notifications,
  quizAttempts,
  socReports,
  userAchievements,
  users,
  xpTransactions,
  ctfSubmissions,
  courseEnrollments,
  pathEnrollments,
} from './schema.ts';
import { computeNextStreak, getIndiaDateString, calculateRank } from '../utils/gamification.ts';

export async function awardXpAndRecordActivity(params: {
  userUid: string;
  rewardKey: string;
  sourceType: string;
  amount: number;
  description: string;
}) {
  try {
    const todayIndia = getIndiaDateString();

    return await db.transaction(async (tx) => {
      const inserted = await tx
        .insert(xpTransactions)
        .values({
          userUid: params.userUid,
          rewardKey: params.rewardKey,
          sourceType: params.sourceType,
          amount: params.amount,
          description: params.description,
        })
        .onConflictDoNothing()
        .returning();

      const awarded = inserted.length > 0;
      const deltaXp = awarded ? params.amount : 0;

      const userRows = await tx
        .select()
        .from(users)
        .where(eq(users.uid, params.userUid))
        .limit(1);

      if (userRows.length === 0) {
        throw new Error('User record not found.');
      }

      const user = userRows[0];
      const streak = computeNextStreak(
        user.lastActiveDate,
        user.currentStreak,
        user.longestStreak,
        todayIndia
      );

      const newTotalXp = user.totalXp + deltaXp;

      await tx
        .update(users)
        .set({
          totalXp: newTotalXp,
          currentStreak: streak.currentStreak,
          longestStreak: streak.longestStreak,
          lastActiveDate: streak.lastActiveDate,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, params.userUid));

      await tx
        .insert(dailyActivity)
        .values({
          userUid: params.userUid,
          activityDate: todayIndia,
          actionsCount: 1,
          xpEarned: deltaXp,
        })
        .onConflictDoUpdate({
          target: [dailyActivity.userUid, dailyActivity.activityDate],
          set: {
            actionsCount: sql`${dailyActivity.actionsCount} + 1`,
            xpEarned: sql`${dailyActivity.xpEarned} + ${deltaXp}`,
          },
        });

      const unlockedNow: string[] = [];
      const tryUnlock = async (badgeKey: string, title: string) => {
        const res = await tx
          .insert(userAchievements)
          .values({ userUid: params.userUid, badgeKey })
          .onConflictDoNothing()
          .returning();
        if (res.length > 0) {
          unlockedNow.push(badgeKey);
          await tx.insert(notifications).values({
            userUid: params.userUid,
            type: 'achievement',
            title: `Badge Unlocked: ${title}`,
            message: `You earned the ${title} badge for your verified progress.`,
          });
        }
      };

      if (streak.currentStreak >= 7) await tryUnlock('seven_day_streak', 'Seven-Day Streak');
      if (streak.currentStreak >= 30) await tryUnlock('thirty_day_streak', 'Thirty-Day Streak');

      const [lessonCount] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(lessonProgress)
        .where(eq(lessonProgress.userUid, params.userUid));
      if ((lessonCount?.count || 0) >= 1) await tryUnlock('first_lesson', 'First Lesson');

      const [ctfCount] = await tx
        .select({ count: sql<number>`count(distinct ${ctfSubmissions.challengeSlug})::int` })
        .from(ctfSubmissions)
        .where(sql`${ctfSubmissions.userUid} = ${params.userUid} AND ${ctfSubmissions.isCorrect} = true`);
      if ((ctfCount?.count || 0) >= 1) await tryUnlock('first_ctf', 'First CTF');

      const labs = await tx
        .select()
        .from(labCompletions)
        .where(eq(labCompletions.userUid, params.userUid));
      const linuxCount = labs.filter((l) => l.category === 'linux-mission').length;
      const pyCount = labs.filter((l) => l.category === 'python-exercise').length;
      if (linuxCount >= 3) await tryUnlock('linux_beginner', 'Linux Beginner');
      if (linuxCount >= 10) await tryUnlock('terminal_master', 'Terminal Master');
      if (pyCount >= 3) await tryUnlock('python_explorer', 'Python Explorer');
      if (labs.some((l) => l.category === 'Networking')) await tryUnlock('network_detective', 'Network Detective');
      if (labs.some((l) => l.category === 'Digital Forensics')) await tryUnlock('forensics_explorer', 'Forensics Explorer');

      const [socCount] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(socReports)
        .where(sql`${socReports.userUid} = ${params.userUid} AND ${socReports.score} >= 70`);
      if ((socCount?.count || 0) >= 1) await tryUnlock('soc_investigator', 'SOC Investigator');

      const [passedQuizCount] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(quizAttempts)
        .where(sql`${quizAttempts.userUid} = ${params.userUid} AND ${quizAttempts.passed} = true`);
      if ((passedQuizCount?.count || 0) >= 3) await tryUnlock('quiz_champion', 'Quiz Champion');

      const [completedCourses] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(courseEnrollments)
        .where(sql`${courseEnrollments.userUid} = ${params.userUid} AND ${courseEnrollments.completedAt} IS NOT NULL`);
      if ((completedCourses?.count || 0) >= 1) await tryUnlock('first_course', 'First Course Completed');

      const [completedPaths] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(pathEnrollments)
        .where(sql`${pathEnrollments.userUid} = ${params.userUid} AND ${pathEnrollments.completedAt} IS NOT NULL`);
      if ((completedPaths?.count || 0) >= 1) await tryUnlock('path_completed', 'Learning Path Completed');

      return {
        awarded,
        xpAwarded: deltaXp,
        totalXp: newTotalXp,
        streak: streak.currentStreak,
        unlockedBadges: unlockedNow,
      };
    });
  } catch (error) {
    console.error('Database error in awardXpAndRecordActivity:', error);
    throw new Error('Failed to record learning XP transaction.', { cause: error });
  }
}

export async function getLeaderboard(params: {
  period: 'all' | 'weekly' | 'monthly';
  search?: string;
  limit?: number;
  offset?: number;
}) {
  try {
    const limit = Math.min(50, Math.max(1, params.limit || 25));
    const offset = Math.max(0, params.offset || 0);
    const searchLower = (params.search || '').trim().toLowerCase();

    if (params.period === 'all') {
      const rows = await db
        .select({
          username: users.username,
          displayName: users.displayName,
          totalXp: users.totalXp,
          currentStreak: users.currentStreak,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(sql`${users.isPublic} = true AND ${users.isSuspended} = false`)
        .orderBy(desc(users.totalXp), users.createdAt);

      const ranked = rows.map((row, index) => ({
        position: index + 1,
        username: row.username,
        displayName: row.displayName,
        xp: row.totalXp,
        rank: calculateRank(row.totalXp).current.name,
        streak: row.currentStreak,
      }));

      const filtered = searchLower
        ? ranked.filter(
            (r) =>
              r.username.toLowerCase().includes(searchLower) ||
              r.displayName.toLowerCase().includes(searchLower)
          )
        : ranked;

      return {
        total: filtered.length,
        entries: filtered.slice(offset, offset + limit),
      };
    }

    const days = params.period === 'weekly' ? 7 : 30;
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const rows = await db
      .select({
        username: users.username,
        displayName: users.displayName,
        totalXp: users.totalXp,
        currentStreak: users.currentStreak,
        periodXp: sql<number>`coalesce(sum(${xpTransactions.amount}), 0)::int`,
      })
      .from(users)
      .leftJoin(
        xpTransactions,
        sql`${xpTransactions.userUid} = ${users.uid} AND ${xpTransactions.createdAt} >= ${cutoff}`
      )
      .where(sql`${users.isPublic} = true AND ${users.isSuspended} = false`)
      .groupBy(users.id)
      .orderBy(desc(sql`coalesce(sum(${xpTransactions.amount}), 0)`), desc(users.totalXp));

    const ranked = rows
      .filter((r) => r.periodXp > 0)
      .map((row, index) => ({
        position: index + 1,
        username: row.username,
        displayName: row.displayName,
        xp: row.periodXp,
        rank: calculateRank(row.totalXp).current.name,
        streak: row.currentStreak,
      }));

    const filtered = searchLower
      ? ranked.filter(
          (r) =>
            r.username.toLowerCase().includes(searchLower) ||
            r.displayName.toLowerCase().includes(searchLower)
        )
      : ranked;

    return {
      total: filtered.length,
      entries: filtered.slice(offset, offset + limit),
    };
  } catch (error) {
    console.error('Database error in getLeaderboard:', error);
    throw new Error('Failed to load leaderboard.', { cause: error });
  }
}
