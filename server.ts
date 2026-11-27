import crypto from 'node:crypto';
import path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { z } from 'zod';
import { desc, eq, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';

import { db } from './src/db/index.ts';
import {
  adminContent,
  auditLogs,
  bookmarks,
  certificates,
  courseEnrollments,
  ctfSubmissions,
  dailyActivity,
  labCompletions,
  lessonProgress,
  notifications,
  pathEnrollments,
  quizAttempts,
  socReports,
  supportRequests,
  userAchievements,
  users,
  xpTransactions,
} from './src/db/schema.ts';
import { updateUserProfile } from './src/db/users.ts';
import { awardXpAndRecordActivity, getLeaderboard } from './src/db/gamification.ts';
import {
  AuthRequest,
  optionalAuth,
  requireAdmin,
  requireAuth,
  requireModeratorOrAdmin,
} from './src/middleware/auth.ts';
import { PROTECTED_CTF_FLAGS, normalizeFlag } from './src/server/protectedData.ts';
import {
  getDeterministicDailyQuestions,
  getQuestionsForTopic,
  getQuizQuestionById,
  SERVER_QUIZ_BANK,
  toPublicQuizQuestion,
} from './src/server/quizBank.ts';
import {
  calculateRank,
  DEFAULT_XP_REWARDS,
  getIndiaDateString,
  gradeQuizAttempt,
  isCertificateEligible,
} from './src/utils/gamification.ts';
import {
  getCourseBySlug,
  getCourseLessons,
  getPublishedCourses,
  getTotalPublishedLessonsCount,
} from './src/content/courses.ts';
import {
  CTF_CHALLENGES,
  PRACTICAL_LABS,
  PYTHON_EXERCISES,
  SOC_SCENARIOS,
} from './src/content/labsAndArena.ts';
import { LINUX_MISSIONS, } from './src/engines/linux/missions.ts';
import { LEARNING_PATHS } from './src/content/learningPaths.ts';

dotenv.config();

// Lightweight in-memory sliding-window rate limiter for sensitive routes
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'local'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please slow down and try again shortly.' });
    }
    bucket.count += 1;
    return next();
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Health & real public platform metrics (never fabricated!)
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', platform: 'Cybersmart India', version: '1.0' });
  });

  app.get('/api/stats/public', async (_req, res) => {
    try {
      const publishedCourses = getPublishedCourses().length;
      const publishedLessons = getTotalPublishedLessonsCount();
      let registeredLearners = 0;
      let issuedCertificates = 0;
      try {
        const [uCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
        const [cCount] = await db.select({ count: sql<number>`count(*)::int` }).from(certificates);
        registeredLearners = uCount?.count || 0;
        issuedCertificates = cCount?.count || 0;
      } catch (dbErr) {
        console.error('Stats DB query fallback:', dbErr);
      }

      res.json({
        publishedCourses,
        publishedLessons,
        learningPaths: LEARNING_PATHS.length,
        practicalLabs: PRACTICAL_LABS.length,
        ctfChallenges: CTF_CHALLENGES.length,
        socScenarios: SOC_SCENARIOS.length,
        linuxMissions: LINUX_MISSIONS.length,
        pythonExercises: PYTHON_EXERCISES.length,
        quizQuestions: SERVER_QUIZ_BANK.length,
        cyberTools: 32,
        registeredLearners,
        issuedCertificates,
      });
    } catch (error) {
      console.error('Public stats failed:', error);
      res.status(500).json({ error: 'Failed to load platform statistics.' });
    }
  });

  // Authenticated student overview & profile
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.dbUser!.uid;
      const [userRow] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
      if (!userRow) return res.status(404).json({ error: 'User not found' });

      const [
        enrollments,
        lessons,
        paths,
        userBookmarks,
        xpHistory,
        activityRows,
        quizzes,
        ctfs,
        labs,
        socs,
        badges,
        certs,
        notifs,
        leaderboardAll,
      ] = await Promise.all([
        db.select().from(courseEnrollments).where(eq(courseEnrollments.userUid, uid)),
        db.select().from(lessonProgress).where(eq(lessonProgress.userUid, uid)),
        db.select().from(pathEnrollments).where(eq(pathEnrollments.userUid, uid)),
        db.select().from(bookmarks).where(eq(bookmarks.userUid, uid)).orderBy(desc(bookmarks.createdAt)),
        db.select().from(xpTransactions).where(eq(xpTransactions.userUid, uid)).orderBy(desc(xpTransactions.createdAt)).limit(20),
        db.select().from(dailyActivity).where(eq(dailyActivity.userUid, uid)).orderBy(desc(dailyActivity.activityDate)).limit(14),
        db.select().from(quizAttempts).where(eq(quizAttempts.userUid, uid)).orderBy(desc(quizAttempts.submittedAt)).limit(30),
        db.select().from(ctfSubmissions).where(eq(ctfSubmissions.userUid, uid)).orderBy(desc(ctfSubmissions.submittedAt)),
        db.select().from(labCompletions).where(eq(labCompletions.userUid, uid)),
        db.select().from(socReports).where(eq(socReports.userUid, uid)).orderBy(desc(socReports.submittedAt)),
        db.select().from(userAchievements).where(eq(userAchievements.userUid, uid)),
        db.select().from(certificates).where(eq(certificates.userUid, uid)),
        db.select().from(notifications).where(eq(notifications.userUid, uid)).orderBy(desc(notifications.createdAt)).limit(20),
        getLeaderboard({ period: 'all', limit: 200 }),
      ]);

      const solvedCtfSlugs = Array.from(new Set(ctfs.filter((c) => c.isCorrect).map((c) => c.challengeSlug)));
      const quizAccuracy =
        quizzes.length > 0
          ? Math.round(quizzes.reduce((sum, q) => sum + q.percentage, 0) / quizzes.length)
          : 0;
      const myRankEntry = leaderboardAll.entries.find((e) => e.username === userRow.username);

      res.json({
        user: {
          uid: userRow.uid,
          email: userRow.email,
          username: userRow.username,
          displayName: userRow.displayName,
          role: userRow.role,
          bio: userRow.bio,
          language: userRow.language,
          theme: userRow.theme,
          selectedPath: userRow.selectedPath,
          githubUrl: userRow.githubUrl,
          linkedinUrl: userRow.linkedinUrl,
          isPublic: userRow.isPublic,
          totalXp: userRow.totalXp,
          currentStreak: userRow.currentStreak,
          longestStreak: userRow.longestStreak,
          lastActiveDate: userRow.lastActiveDate,
          createdAt: userRow.createdAt,
        },
        rankInfo: calculateRank(userRow.totalXp),
        leaderboardPosition: myRankEntry?.position || null,
        stats: {
          enrolledCourses: enrollments.length,
          completedCourses: enrollments.filter((e) => Boolean(e.completedAt)).length,
          completedLessons: lessons.length,
          completedLabs: labs.length,
          solvedCtfs: solvedCtfSlugs.length,
          quizAttempts: quizzes.length,
          quizAccuracy,
          socReportsCount: socs.length,
          certificatesCount: certs.filter((c) => !c.isRevoked).length,
        },
        enrollments,
        completedLessonKeys: lessons.map((l) => `${l.courseSlug}:${l.lessonSlug}`),
        pathEnrollments: paths.map((p) => p.pathSlug),
        bookmarks: userBookmarks,
        xpHistory,
        dailyActivity: activityRows,
        quizAttempts: quizzes,
        solvedCtfSlugs,
        completedLabSlugs: labs.map((l) => l.labSlug),
        socReports: socs,
        badges: badges.map((b) => b.badgeKey),
        certificates: certs,
        notifications: notifs,
      });
    } catch (error) {
      console.error('Failed to load /api/me:', error);
      res.status(500).json({ error: 'Failed to load student dashboard data.' });
    }
  });

  const profileSchema = z.object({
    displayName: z.string().min(2).max(80).optional(),
    username: z.string().min(3).max(28).optional(),
    bio: z.string().max(400).optional(),
    language: z.enum(['en', 'hi']).optional(),
    theme: z.enum(['dark', 'light']).optional(),
    selectedPath: z.string().max(80).optional(),
    githubUrl: z.string().max(200).optional(),
    linkedinUrl: z.string().max(200).optional(),
    isPublic: z.boolean().optional(),
  });

  app.patch('/api/me/profile', requireAuth, async (req: AuthRequest, res) => {
    try {
      const parsed = profileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid profile fields.' });
      }
      const updated = await updateUserProfile(req.dbUser!.uid, parsed.data);
      res.json({ user: updated });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to update profile.';
      res.status(400).json({ error: msg });
    }
  });

  app.get('/api/me/export', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.dbUser!.uid;
      const [userRow] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
      const [lessons, labs, quizzes, certs, xp] = await Promise.all([
        db.select().from(lessonProgress).where(eq(lessonProgress.userUid, uid)),
        db.select().from(labCompletions).where(eq(labCompletions.userUid, uid)),
        db.select().from(quizAttempts).where(eq(quizAttempts.userUid, uid)),
        db.select().from(certificates).where(eq(certificates.userUid, uid)),
        db.select().from(xpTransactions).where(eq(xpTransactions.userUid, uid)),
      ]);
      res.json({
        exportedAt: new Date().toISOString(),
        profile: userRow,
        lessonProgress: lessons,
        labCompletions: labs,
        quizAttempts: quizzes,
        certificates: certs,
        xpTransactions: xp,
      });
    } catch (error) {
      console.error('Export failed:', error);
      res.status(500).json({ error: 'Failed to export personal data.' });
    }
  });

  app.delete('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db.delete(users).where(eq(users.uid, req.dbUser!.uid));
      res.json({ deleted: true });
    } catch (error) {
      console.error('Account deletion failed:', error);
      res.status(500).json({ error: 'Failed to delete account.' });
    }
  });

  // Course & Learning Path Enrollment + Lesson Completion
  app.post('/api/courses/:slug/enroll', requireAuth, async (req: AuthRequest, res) => {
    try {
      const slug = String(req.params.slug);
      const course = getCourseBySlug(slug);
      if (!course || course.status !== 'published') {
        return res.status(404).json({ error: 'Published course not found.' });
      }
      await db
        .insert(courseEnrollments)
        .values({ userUid: req.dbUser!.uid, courseSlug: slug })
        .onConflictDoNothing();
      res.json({ enrolled: true, courseSlug: slug });
    } catch (error) {
      console.error('Course enroll failed:', error);
      res.status(500).json({ error: 'Failed to enroll in course.' });
    }
  });

  app.post('/api/courses/:slug/lessons/:lessonSlug/complete', requireAuth, async (req: AuthRequest, res) => {
    try {
      const courseSlug = String(req.params.slug);
      const lessonSlug = String(req.params.lessonSlug);
      const course = getCourseBySlug(courseSlug);
      if (!course || course.status !== 'published') {
        return res.status(404).json({ error: 'Course not found.' });
      }
      const allLessons = getCourseLessons(course);
      const targetLesson = allLessons.find((l) => l.slug === lessonSlug);
      if (!targetLesson) {
        return res.status(404).json({ error: 'Lesson not found in course.' });
      }

      const uid = req.dbUser!.uid;
      await db.insert(courseEnrollments).values({ userUid: uid, courseSlug }).onConflictDoNothing();
      await db.insert(lessonProgress).values({ userUid: uid, courseSlug, lessonSlug }).onConflictDoNothing();

      const xpRes = await awardXpAndRecordActivity({
        userUid: uid,
        rewardKey: `lesson:${courseSlug}:${lessonSlug}`,
        sourceType: 'lesson',
        amount: DEFAULT_XP_REWARDS.lesson,
        description: `Completed lesson: ${targetLesson.title}`,
      });

      // Check if all lessons in this course are now complete
      const completedInCourse = await db
        .select()
        .from(lessonProgress)
        .where(sql`${lessonProgress.userUid} = ${uid} AND ${lessonProgress.courseSlug} = ${courseSlug}`);

      let courseCompleted = false;
      if (completedInCourse.length >= allLessons.length) {
        courseCompleted = true;
        await db
          .update(courseEnrollments)
          .set({ completedAt: new Date() })
          .where(sql`${courseEnrollments.userUid} = ${uid} AND ${courseEnrollments.courseSlug} = ${courseSlug}`);
        await awardXpAndRecordActivity({
          userUid: uid,
          rewardKey: `course:${courseSlug}`,
          sourceType: 'course',
          amount: DEFAULT_XP_REWARDS.courseComplete,
          description: `Completed course: ${course.title}`,
        });
      }

      res.json({
        completed: true,
        courseCompleted,
        xpAwarded: xpRes.xpAwarded,
        totalXp: xpRes.totalXp,
        streak: xpRes.streak,
        unlockedBadges: xpRes.unlockedBadges,
      });
    } catch (error) {
      console.error('Lesson completion failed:', error);
      res.status(500).json({ error: 'Failed to record lesson completion.' });
    }
  });

  app.post('/api/paths/:slug/enroll', requireAuth, async (req: AuthRequest, res) => {
    try {
      const slug = String(req.params.slug);
      const pathObj = LEARNING_PATHS.find((p) => p.slug === slug);
      if (!pathObj) return res.status(404).json({ error: 'Learning path not found.' });
      await db
        .insert(pathEnrollments)
        .values({ userUid: req.dbUser!.uid, pathSlug: slug })
        .onConflictDoNothing();
      await updateUserProfile(req.dbUser!.uid, { selectedPath: slug });
      res.json({ enrolled: true, pathSlug: slug });
    } catch (error) {
      console.error('Path enroll failed:', error);
      res.status(500).json({ error: 'Failed to enroll in learning path.' });
    }
  });

  app.post('/api/bookmarks/toggle', requireAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        itemType: z.enum(['lesson', 'interview', 'resource']),
        itemKey: z.string().min(1).max(160),
        title: z.string().min(1).max(200),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Invalid bookmark payload.' });

      const uid = req.dbUser!.uid;
      const existing = await db
        .select()
        .from(bookmarks)
        .where(
          sql`${bookmarks.userUid} = ${uid} AND ${bookmarks.itemType} = ${parsed.data.itemType} AND ${bookmarks.itemKey} = ${parsed.data.itemKey}`
        )
        .limit(1);

      if (existing.length > 0) {
        await db.delete(bookmarks).where(eq(bookmarks.id, existing[0].id));
        return res.json({ bookmarked: false });
      }
      await db.insert(bookmarks).values({
        userUid: uid,
        itemType: parsed.data.itemType,
        itemKey: parsed.data.itemKey,
        title: parsed.data.title,
      });
      res.json({ bookmarked: true });
    } catch (error) {
      console.error('Bookmark toggle failed:', error);
      res.status(500).json({ error: 'Failed to update bookmark.' });
    }
  });

  // Quizzes (Server-side protected answers & grading!)
  app.get('/api/quizzes/daily', (_req, res) => {
    const todayIndia = getIndiaDateString();
    const questions = getDeterministicDailyQuestions(todayIndia).map(toPublicQuizQuestion);
    res.json({
      dateIndia: todayIndia,
      quizType: 'daily',
      quizKey: `daily-${todayIndia}`,
      passingThreshold: 60,
      questions,
    });
  });

  app.get('/api/quizzes/topic/:topic', (req, res) => {
    const topic = String(req.params.topic);
    const limit = Math.min(25, Math.max(5, Number(req.query.limit) || 10));
    const questions = getQuestionsForTopic(topic, limit).map(toPublicQuizQuestion);
    res.json({
      topic,
      quizType: topic === 'practice-exam' ? 'exam' : 'topic',
      quizKey: `topic-${topic}`,
      passingThreshold: 70,
      questions,
    });
  });

  app.post('/api/quizzes/submit', rateLimit(20, 60_000), optionalAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        quizType: z.enum(['daily', 'topic', 'course', 'exam']),
        quizKey: z.string().min(1).max(120),
        answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
        questionIds: z.array(z.string()).min(1).max(50),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Invalid quiz submission.' });
      }

      const answerKey: Record<string, { correct: string[]; explanation: string; question: string }> = {};
      for (const qId of parsed.data.questionIds) {
        const q = getQuizQuestionById(qId);
        if (q) {
          answerKey[q.id] = { correct: q.correct, explanation: q.explanation, question: q.question };
        }
      }

      const threshold = parsed.data.quizType === 'daily' ? 60 : 70;
      const graded = gradeQuizAttempt(parsed.data.answers, answerKey, threshold);

      let xpAwarded = 0;
      let savedToDb = false;

      if (req.dbUser) {
        const uid = req.dbUser.uid;
        await db.insert(quizAttempts).values({
          userUid: uid,
          quizType: parsed.data.quizType,
          quizKey: parsed.data.quizKey,
          score: graded.score,
          totalQuestions: graded.totalQuestions,
          percentage: graded.percentage,
          passed: graded.passed,
        });
        savedToDb = true;

        if (parsed.data.quizType === 'daily' && graded.score > 0) {
          const reward = await awardXpAndRecordActivity({
            userUid: uid,
            rewardKey: `daily-quiz:${getIndiaDateString()}`,
            sourceType: 'daily_quiz',
            amount: graded.score * DEFAULT_XP_REWARDS.dailyQuizCorrect,
            description: `Daily Quiz (${getIndiaDateString()}): ${graded.score}/${graded.totalQuestions} correct`,
          });
          xpAwarded = reward.xpAwarded;
        } else if (graded.passed) {
          const reward = await awardXpAndRecordActivity({
            userUid: uid,
            rewardKey: `quiz-pass:${parsed.data.quizKey}`,
            sourceType: 'quiz',
            amount: 50,
            description: `Passed assessment: ${parsed.data.quizKey} (${graded.percentage}%)`,
          });
          xpAwarded = reward.xpAwarded;
        }
      }

      res.json({
        ...graded,
        xpAwarded,
        savedToDb,
      });
    } catch (error) {
      console.error('Quiz submit failed:', error);
      res.status(500).json({ error: 'Failed to grade quiz submission.' });
    }
  });

  // CTF Flag Verification (Strictly server-side, rate-limited, never exposes flag)
  app.post('/api/ctf/submit', rateLimit(15, 60_000), optionalAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        challengeSlug: z.string().min(1).max(100),
        flag: z.string().min(1).max(200),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Please enter a flag in CSI{...} format.' });
      }

      const secret = PROTECTED_CTF_FLAGS[parsed.data.challengeSlug];
      if (!secret) {
        return res.status(404).json({ error: 'Challenge not found.' });
      }

      const submittedBuf = Buffer.from(normalizeFlag(parsed.data.flag));
      const expectedBuf = Buffer.from(secret.flag);
      const isCorrect =
        submittedBuf.length === expectedBuf.length && crypto.timingSafeEqual(submittedBuf, expectedBuf);

      let xpAwarded = 0;
      let savedToDb = false;

      if (req.dbUser) {
        const uid = req.dbUser.uid;
        await db.insert(ctfSubmissions).values({
          userUid: uid,
          challengeSlug: parsed.data.challengeSlug,
          isCorrect,
        });
        savedToDb = true;

        if (isCorrect) {
          const reward = await awardXpAndRecordActivity({
            userUid: uid,
            rewardKey: `ctf:${parsed.data.challengeSlug}`,
            sourceType: 'ctf',
            amount: secret.points,
            description: `Solved CTF challenge: ${parsed.data.challengeSlug}`,
          });
          xpAwarded = reward.xpAwarded;
        }
      }

      res.json({
        correct: isCorrect,
        message: isCorrect
          ? req.dbUser
            ? xpAwarded > 0
              ? `Flag verified! +${xpAwarded} XP awarded.`
              : 'Flag verified! (Already solved previously — XP awarded once per challenge.)'
            : 'Flag verified! Sign in with Google to record your solve and earn XP.'
          : 'Incorrect flag. Double-check the CSI{...} format and review the challenge artifact.',
        xpAwarded,
        savedToDb,
      });
    } catch (error) {
      console.error('CTF verify failed:', error);
      res.status(500).json({ error: 'Failed to verify flag.' });
    }
  });

  // Practical Labs, Linux Missions, Python Exercises completion
  app.post('/api/labs/complete', requireAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        labSlug: z.string().min(1).max(120),
        category: z.string().min(1).max(80),
        title: z.string().min(1).max(160),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Invalid lab completion payload.' });

      const { labSlug, category, title } = parsed.data;
      let xpAmount: number = DEFAULT_XP_REWARDS.practicalLab;
      if (category === 'linux-mission') xpAmount = DEFAULT_XP_REWARDS.linuxMission;
      else if (category === 'python-exercise') xpAmount = DEFAULT_XP_REWARDS.pythonExercise;

      await db
        .insert(labCompletions)
        .values({ userUid: req.dbUser!.uid, labSlug, category })
        .onConflictDoNothing();

      const reward = await awardXpAndRecordActivity({
        userUid: req.dbUser!.uid,
        rewardKey: `lab:${labSlug}`,
        sourceType: category,
        amount: xpAmount,
        description: `Completed ${title}`,
      });

      res.json({
        completed: true,
        xpAwarded: reward.xpAwarded,
        totalXp: reward.totalXp,
        unlockedBadges: reward.unlockedBadges,
      });
    } catch (error) {
      console.error('Lab completion failed:', error);
      res.status(500).json({ error: 'Failed to record lab completion.' });
    }
  });

  // SOC Simulator deterministic rule-based incident report scoring (Zero AI!)
  app.post('/api/soc/submit', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        scenarioSlug: z.string().min(1).max(100),
        title: z.string().min(3).max(160),
        classification: z.enum(['True Positive', 'False Positive']),
        severity: z.enum(['Informational', 'Low', 'Medium', 'High', 'Critical']),
        summary: z.string().min(15).max(2000),
        remediation: z.string().min(15).max(2000),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Please complete all incident report fields (minimum 15 characters for summary & remediation).' });
      }

      const scenario = SOC_SCENARIOS.find((s) => s.slug === parsed.data.scenarioSlug);
      if (!scenario) return res.status(404).json({ error: 'SOC scenario not found.' });

      // Deterministic rubric scoring
      let score = 0;
      const feedback: string[] = [];

      if (parsed.data.classification === scenario.expectedClassification) {
        score += 40;
        feedback.push(`Correct alert classification (${scenario.expectedClassification}).`);
      } else {
        feedback.push(`Classification mismatch: expected ${scenario.expectedClassification} based on the correlated logs.`);
      }

      if (parsed.data.severity === scenario.expectedSeverity) {
        score += 20;
        feedback.push(`Accurate severity rating (${scenario.expectedSeverity}).`);
      } else {
        feedback.push(`Severity note: recommended rating for this scenario is ${scenario.expectedSeverity}.`);
      }

      const combinedText = `${parsed.data.summary} ${parsed.data.remediation}`.toLowerCase();
      const matchedKeywords = scenario.expectedKeywords.filter((kw) => combinedText.includes(kw));
      const keywordScore = Math.min(40, Math.round((matchedKeywords.length / Math.min(3, scenario.expectedKeywords.length)) * 40));
      score += keywordScore;

      if (keywordScore >= 25) {
        feedback.push(`Strong evidence and remediation detail (matched key concepts: ${matchedKeywords.join(', ')}).`);
      } else {
        feedback.push(`Include concrete technical evidence and containment steps (e.g., ${scenario.expectedKeywords.slice(0, 3).join(', ')}).`);
      }

      let xpAwarded = 0;
      if (req.dbUser) {
        await db.insert(socReports).values({
          userUid: req.dbUser.uid,
          scenarioSlug: scenario.slug,
          title: parsed.data.title,
          classification: parsed.data.classification,
          severity: parsed.data.severity,
          summary: parsed.data.summary,
          remediation: parsed.data.remediation,
          score,
        });

        if (score >= 70) {
          const reward = await awardXpAndRecordActivity({
            userUid: req.dbUser.uid,
            rewardKey: `soc:${scenario.slug}`,
            sourceType: 'soc_scenario',
            amount: DEFAULT_XP_REWARDS.socScenario,
            description: `SOC Investigation passed: ${scenario.title}`,
          });
          xpAwarded = reward.xpAwarded;
        }
      }

      res.json({
        score,
        passed: score >= 70,
        feedback,
        xpAwarded,
        savedToDb: Boolean(req.dbUser),
      });
    } catch (error) {
      console.error('SOC report submit failed:', error);
      res.status(500).json({ error: 'Failed to evaluate SOC report.' });
    }
  });

  // Leaderboard (Public safe fields only!)
  app.get('/api/leaderboard', async (req, res) => {
    try {
      const periodRaw = String(req.query.period || 'all');
      const period = periodRaw === 'weekly' || periodRaw === 'monthly' ? periodRaw : 'all';
      const search = String(req.query.search || '');
      const limit = Number(req.query.limit) || 25;
      const offset = Number(req.query.offset) || 0;
      const data = await getLeaderboard({ period, search, limit, offset });
      res.json(data);
    } catch (error) {
      console.error('Leaderboard failed:', error);
      res.status(500).json({ error: 'Failed to load leaderboard.' });
    }
  });

  // Public user profile (honors isPublic, never exposes email)
  app.get('/api/profile/public/:username', async (req, res) => {
    try {
      const username = String(req.params.username).toLowerCase();
      const [u] = await db.select().from(users).where(eq(users.username, username)).limit(1);
      if (!u || !u.isPublic || u.isSuspended) {
        return res.status(404).json({ error: 'Public profile not found.' });
      }
      const [badges, certs, completedCourses, solvedCtfs] = await Promise.all([
        db.select().from(userAchievements).where(eq(userAchievements.userUid, u.uid)),
        db.select().from(certificates).where(sql`${certificates.userUid} = ${u.uid} AND ${certificates.isRevoked} = false`),
        db.select().from(courseEnrollments).where(sql`${courseEnrollments.userUid} = ${u.uid} AND ${courseEnrollments.completedAt} IS NOT NULL`),
        db.select({ count: sql<number>`count(distinct ${ctfSubmissions.challengeSlug})::int` })
          .from(ctfSubmissions)
          .where(sql`${ctfSubmissions.userUid} = ${u.uid} AND ${ctfSubmissions.isCorrect} = true`),
      ]);

      res.json({
        username: u.username,
        displayName: u.displayName,
        bio: u.bio,
        rank: calculateRank(u.totalXp).current.name,
        totalXp: u.totalXp,
        currentStreak: u.currentStreak,
        completedCoursesCount: completedCourses.length,
        solvedCtfsCount: solvedCtfs[0]?.count || 0,
        badges: badges.map((b) => b.badgeKey),
        certificates: certs.map((c) => ({
          certificateId: c.certificateId,
          courseTitle: c.courseTitle,
          issuedAt: c.issuedAt,
        })),
        joinedAt: u.createdAt,
      });
    } catch (error) {
      console.error('Public profile failed:', error);
      res.status(500).json({ error: 'Failed to load public profile.' });
    }
  });

  // Certificates: Issue (Strict server eligibility check!) & Verify (Public)
  app.post('/api/certificates/issue', requireAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        courseSlug: z.string().min(1).max(120),
        showNamePublicly: z.boolean().optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Invalid course slug.' });

      const course = getCourseBySlug(parsed.data.courseSlug);
      if (!course || !course.certificateEligible || course.status !== 'published') {
        return res.status(404).json({ error: 'Certificate-eligible published course not found.' });
      }

      const uid = req.dbUser!.uid;
      const existing = await db
        .select()
        .from(certificates)
        .where(sql`${certificates.userUid} = ${uid} AND ${certificates.courseSlug} = ${course.slug}`)
        .limit(1);
      if (existing.length > 0) {
        return res.json({ certificate: existing[0] });
      }

      const allLessons = getCourseLessons(course);
      const completedLessonsRows = await db
        .select()
        .from(lessonProgress)
        .where(sql`${lessonProgress.userUid} = ${uid} AND ${lessonProgress.courseSlug} = ${course.slug}`);

      const passedQuizRows = await db
        .select()
        .from(quizAttempts)
        .where(
          sql`${quizAttempts.userUid} = ${uid} AND ${quizAttempts.passed} = true AND (${quizAttempts.quizKey} = ${'topic-' + course.slug} OR ${quizAttempts.quizKey} = ${course.slug})`
        )
        .limit(1);

      const eligibility = isCertificateEligible({
        completedLessons: completedLessonsRows.length,
        totalRequiredLessons: allLessons.length,
        passedFinalAssessment: passedQuizRows.length > 0,
      });

      if (!eligibility.eligible) {
        return res.status(403).json({ error: eligibility.reason });
      }

      const certId = `CSI-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const [created] = await db
        .insert(certificates)
        .values({
          certificateId: certId,
          userUid: uid,
          studentName: req.dbUser!.displayName,
          courseSlug: course.slug,
          courseTitle: course.title,
          showNamePublicly: parsed.data.showNamePublicly ?? true,
        })
        .returning();

      await db.insert(notifications).values({
        userUid: uid,
        type: 'certificate',
        title: `Certificate Issued: ${course.title}`,
        message: `Certificate ID ${certId} is now available for download and public verification.`,
      });

      res.status(201).json({ certificate: created });
    } catch (error) {
      console.error('Certificate issue failed:', error);
      res.status(500).json({ error: 'Failed to issue certificate.' });
    }
  });

  app.get('/api/certificates/verify/:certificateId', async (req, res) => {
    try {
      const certId = String(req.params.certificateId).trim().toUpperCase();
      const [cert] = await db
        .select()
        .from(certificates)
        .where(eq(certificates.certificateId, certId))
        .limit(1);

      if (!cert) {
        return res.status(404).json({
          valid: false,
          error: 'No Cybersmart India completion certificate matches this ID.',
        });
      }

      res.json({
        valid: !cert.isRevoked,
        certificateId: cert.certificateId,
        courseTitle: cert.courseTitle,
        courseSlug: cert.courseSlug,
        issuedAt: cert.issuedAt,
        studentName: cert.showNamePublicly ? cert.studentName : 'Withheld by student privacy setting',
        isRevoked: cert.isRevoked,
        revokedReason: cert.revokedReason,
        issuer: 'Cybersmart India (Free Educational Course Completion Certificate)',
        disclaimer: 'This is a Cybersmart India platform completion certificate, not a government-accredited or industry certification.',
      });
    } catch (error) {
      console.error('Certificate verify failed:', error);
      res.status(500).json({ error: 'Failed to verify certificate.' });
    }
  });

  // Notifications
  app.post('/api/notifications/read', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = req.body?.id ? Number(req.body.id) : null;
      if (id) {
        await db
          .update(notifications)
          .set({ isRead: true })
          .where(sql`${notifications.id} = ${id} AND ${notifications.userUid} = ${req.dbUser!.uid}`);
      } else {
        await db.update(notifications).set({ isRead: true }).where(eq(notifications.userUid, req.dbUser!.uid));
      }
      res.json({ updated: true });
    } catch (error) {
      console.error('Notifications update failed:', error);
      res.status(500).json({ error: 'Failed to update notifications.' });
    }
  });

  // Contact / Support request
  app.post('/api/support', rateLimit(5, 60_000), optionalAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        name: z.string().min(2).max(100),
        email: z.string().email().max(140),
        subject: z.string().min(3).max(160),
        message: z.string().min(10).max(2000),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Please complete all required support form fields.' });

      await db.insert(supportRequests).values({
        userUid: req.dbUser?.uid || null,
        name: parsed.data.name.trim(),
        email: parsed.data.email.trim(),
        subject: parsed.data.subject.trim(),
        message: parsed.data.message.trim(),
      });
      res.status(201).json({ submitted: true });
    } catch (error) {
      console.error('Support request failed:', error);
      res.status(500).json({ error: 'Failed to submit support message.' });
    }
  });

  // Public published announcements from admin_content
  app.get('/api/announcements', async (_req, res) => {
    try {
      const rows = await db
        .select()
        .from(adminContent)
        .where(sql`${adminContent.contentType} = 'announcement' AND ${adminContent.status} = 'published'`)
        .orderBy(desc(adminContent.updatedAt))
        .limit(5);
      res.json({ announcements: rows });
    } catch {
      res.json({ announcements: [] });
    }
  });

  // ==================== ADMIN & MODERATOR ROUTES ====================
  app.get('/api/admin/overview', requireAuth, requireModeratorOrAdmin, async (_req: AuthRequest, res) => {
    try {
      const [uCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
      const [lCount] = await db.select({ count: sql<number>`count(*)::int` }).from(lessonProgress);
      const [qCount] = await db.select({ count: sql<number>`count(*)::int` }).from(quizAttempts);
      const [labCount] = await db.select({ count: sql<number>`count(*)::int` }).from(labCompletions);
      const [ctfCount] = await db.select({ count: sql<number>`count(*)::int` }).from(ctfSubmissions);
      const [certCount] = await db.select({ count: sql<number>`count(*)::int` }).from(certificates);
      const [openSupport] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(supportRequests)
        .where(eq(supportRequests.status, 'open'));
      const recentAudits = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(20);

      res.json({
        stats: {
          totalUsers: uCount?.count || 0,
          publishedCourses: getPublishedCourses().length,
          totalLessons: getTotalPublishedLessonsCount(),
          completedLessons: lCount?.count || 0,
          quizAttempts: qCount?.count || 0,
          completedLabs: labCount?.count || 0,
          ctfSubmissions: ctfCount?.count || 0,
          issuedCertificates: certCount?.count || 0,
          openSupportRequests: openSupport?.count || 0,
        },
        recentAudits,
      });
    } catch (error) {
      console.error('Admin overview failed:', error);
      res.status(500).json({ error: 'Failed to load admin overview.' });
    }
  });

  app.get('/api/admin/users', requireAuth, requireModeratorOrAdmin, async (_req: AuthRequest, res) => {
    try {
      const rows = await db
        .select({
          uid: users.uid,
          email: users.email,
          username: users.username,
          displayName: users.displayName,
          role: users.role,
          totalXp: users.totalXp,
          isSuspended: users.isSuspended,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(100);
      res.json({ users: rows });
    } catch (error) {
      console.error('Admin users failed:', error);
      res.status(500).json({ error: 'Failed to load users.' });
    }
  });

  app.patch('/api/admin/users/:uid', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const targetUid = String(req.params.uid);
      const schema = z.object({
        role: z.enum(['student', 'moderator', 'admin']).optional(),
        isSuspended: z.boolean().optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Invalid user update payload.' });

      if (targetUid === req.dbUser!.uid && (parsed.data.role && parsed.data.role !== 'admin')) {
        return res.status(400).json({ error: 'Administrators cannot demote themselves.' });
      }

      const [updated] = await db
        .update(users)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(users.uid, targetUid))
        .returning();

      if (!updated) return res.status(404).json({ error: 'Target user not found.' });

      await db.insert(auditLogs).values({
        adminUid: req.dbUser!.uid,
        actionType: 'USER_UPDATE',
        targetResource: `user:${updated.username}`,
        summary: `Updated role=${updated.role}, suspended=${updated.isSuspended}`,
      });

      res.json({ user: updated });
    } catch (error) {
      console.error('Admin user update failed:', error);
      res.status(500).json({ error: 'Failed to update user.' });
    }
  });

  app.get('/api/admin/certificates', requireAuth, requireModeratorOrAdmin, async (_req, res) => {
    try {
      const rows = await db.select().from(certificates).orderBy(desc(certificates.issuedAt)).limit(100);
      res.json({ certificates: rows });
    } catch (error) {
      console.error('Admin certs failed:', error);
      res.status(500).json({ error: 'Failed to load certificates.' });
    }
  });

  app.post('/api/admin/certificates/:certificateId/revoke', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const certId = String(req.params.certificateId);
      const reason = String(req.body?.reason || 'Revoked by administrator').slice(0, 200);
      const [updated] = await db
        .update(certificates)
        .set({ isRevoked: true, revokedReason: reason })
        .where(eq(certificates.certificateId, certId))
        .returning();

      if (!updated) return res.status(404).json({ error: 'Certificate not found.' });

      await db.insert(auditLogs).values({
        adminUid: req.dbUser!.uid,
        actionType: 'CERTIFICATE_REVOKE',
        targetResource: `certificate:${certId}`,
        summary: `Revoked certificate (${reason})`,
      });
      res.json({ certificate: updated });
    } catch (error) {
      console.error('Cert revoke failed:', error);
      res.status(500).json({ error: 'Failed to revoke certificate.' });
    }
  });

  app.get('/api/admin/content', requireAuth, requireModeratorOrAdmin, async (_req, res) => {
    try {
      const rows = await db.select().from(adminContent).orderBy(desc(adminContent.updatedAt)).limit(100);
      res.json({ items: rows });
    } catch (error) {
      console.error('Admin content failed:', error);
      res.status(500).json({ error: 'Failed to load managed content.' });
    }
  });

  app.post('/api/admin/content', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        contentType: z.enum(['announcement', 'faq', 'course', 'setting']),
        slug: z.string().min(2).max(100),
        title: z.string().min(2).max(180),
        status: z.enum(['published', 'draft']),
        payloadJson: z.string().max(4000),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Invalid content payload.' });

      const [saved] = await db
        .insert(adminContent)
        .values({
          ...parsed.data,
          updatedByUid: req.dbUser!.uid,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [adminContent.contentType, adminContent.slug],
          set: {
            title: parsed.data.title,
            status: parsed.data.status,
            payloadJson: parsed.data.payloadJson,
            updatedByUid: req.dbUser!.uid,
            updatedAt: new Date(),
          },
        })
        .returning();

      await db.insert(auditLogs).values({
        adminUid: req.dbUser!.uid,
        actionType: 'CONTENT_UPSERT',
        targetResource: `${parsed.data.contentType}:${parsed.data.slug}`,
        summary: `Saved ${parsed.data.title} (${parsed.data.status})`,
      });
      res.json({ item: saved });
    } catch (error) {
      console.error('Admin content save failed:', error);
      res.status(500).json({ error: 'Failed to save content.' });
    }
  });

  app.get('/api/admin/support', requireAuth, requireModeratorOrAdmin, async (_req, res) => {
    try {
      const rows = await db.select().from(supportRequests).orderBy(desc(supportRequests.createdAt)).limit(100);
      res.json({ requests: rows });
    } catch (error) {
      console.error('Admin support load failed:', error);
      res.status(500).json({ error: 'Failed to load support requests.' });
    }
  });

  app.patch('/api/admin/support/:id', requireAuth, requireModeratorOrAdmin, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      const status = req.body?.status === 'resolved' ? 'resolved' : 'open';
      const [updated] = await db
        .update(supportRequests)
        .set({ status })
        .where(eq(supportRequests.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Support request not found.' });
      await db.insert(auditLogs).values({
        adminUid: req.dbUser!.uid,
        actionType: 'SUPPORT_STATUS',
        targetResource: `support:${id}`,
        summary: `Marked support ticket #${id} as ${status}`,
      });
      res.json({ request: updated });
    } catch (error) {
      console.error('Admin support update failed:', error);
      res.status(500).json({ error: 'Failed to update support request.' });
    }
  });

  // Frontend serving (Vite dev middleware in dev, dist in prod)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cybersmart India server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
