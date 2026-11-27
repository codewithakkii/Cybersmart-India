import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  LogIn,
  ShieldCheck,
  Terminal,
  Trophy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LEARNING_PATHS } from '../content/learningPaths';
import { COURSES, getCourseBySlug, getCourseLessons } from '../content/courses';
import { PRACTICAL_LABS } from '../content/labsAndArena';
import { ACHIEVEMENT_BADGES } from '../utils/gamification';
import { useApp } from '../contexts/AppContext';

export const LearningPathsPage: React.FC = () => {
  const { language, me } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Career Roadmaps
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Cybersecurity Learning Paths</h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
          Follow a structured sequence of courses and practical labs tailored for Indian students preparing for SOC Analyst, Network Security, Ethical Hacking, or Digital Forensics roles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {LEARNING_PATHS.map((path) => {
          const enrolled = Boolean(me?.pathEnrollments.includes(path.slug));
          const completedCoursesCount = path.courseSlugs.filter((cs) => {
            const c = getCourseBySlug(cs);
            if (!c || !me) return false;
            const lessons = getCourseLessons(c);
            return (
              lessons.length > 0 &&
              lessons.every((l) => me.completedLessonKeys.includes(`${cs}:${l.slug}`))
            );
          }).length;

          return (
            <div
              key={path.slug}
              className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">{path.level}</span>
                  <span className="font-mono tabular-nums">{path.estimatedHours}h total</span>
                </div>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
                  {language === 'hi' ? path.titleHi : path.title}
                </h2>
                <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                  {language === 'hi' ? path.overviewHi : path.overview}
                </p>
                <div className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8] pt-1">
                  {path.courseSlugs.length} Courses · {path.requiredLabSlugs.length} Practical Labs
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#243244] flex items-center justify-between">
                {enrolled ? (
                  <span className="text-xs font-semibold text-[#16A34A] dark:text-[#22C55E]">
                    Enrolled ({completedCoursesCount}/{path.courseSlugs.length} courses)
                  </span>
                ) : (
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">Free Career Track</span>
                )}
                <Link
                  to={`/learning-paths/${path.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] dark:text-[#00E69C] hover:underline"
                >
                  Open Roadmap <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LearningPathDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { language, me, apiFetch, refreshMe, addToast, signInWithGoogle } = useApp();
  const [enrolling, setEnrolling] = useState(false);

  const path = LEARNING_PATHS.find((p) => p.slug === slug);
  if (!path) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Learning Path Not Found</h1>
        <Link to="/learning-paths" className="text-sm font-semibold text-[#059669] dark:text-[#00E69C]">
          ← Back to Learning Paths
        </Link>
      </div>
    );
  }

  const isEnrolled = Boolean(me?.pathEnrollments.includes(path.slug));
  const pathCourses = path.courseSlugs.map((s) => getCourseBySlug(s)).filter(Boolean);
  const pathLabs = path.requiredLabSlugs
    .map((s) => PRACTICAL_LABS.find((l) => l.slug === s))
    .filter(Boolean);

  const handleEnroll = async () => {
    if (!me) {
      await signInWithGoogle();
      return;
    }
    setEnrolling(true);
    try {
      await apiFetch(`/api/paths/${path.slug}/enroll`, { method: 'POST' });
      await refreshMe();
      addToast(`Enrolled in ${path.title} roadmap.`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Enrollment failed.', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <Link
        to="/learning-paths"
        className="inline-flex items-center gap-1.5 text-sm text-[#475569] dark:text-[#94A3B8] hover:text-[#059669] dark:hover:text-[#00E69C]"
      >
        <ArrowLeft className="w-4 h-4" /> All Learning Paths
      </Link>

      <div className="p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">
              {path.level} · {path.estimatedHours} Hours · {path.courseSlugs.length} Courses · {path.requiredLabSlugs.length} Labs
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
              {language === 'hi' ? path.titleHi : path.title}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleEnroll}
            disabled={enrolling || isEnrolled}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              isEnrolled
                ? 'bg-[#16A34A]/15 text-[#16A34A] dark:text-[#22C55E] border border-[#16A34A]/30'
                : 'bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] hover:opacity-95'
            }`}
          >
            {isEnrolled ? 'Active Roadmap' : enrolling ? 'Enrolling...' : 'Enroll in Path'}
          </button>
        </div>

        <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
          {language === 'hi' ? path.overviewHi : path.overview}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-white mb-2">What You Will Master</h2>
            <ul className="list-disc pl-4 space-y-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
              {path.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-white mb-2">Prerequisites</h2>
            <ul className="list-disc pl-4 space-y-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
              {path.prerequisites.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Step-by-Step Courses */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">Step 1: Required Courses</h2>
        <div className="space-y-3">
          {pathCourses.map((course, idx) => {
            if (!course) return null;
            const lessons = getCourseLessons(course);
            const doneCount = me
              ? lessons.filter((l) => me.completedLessonKeys.includes(`${course.slug}:${l.slug}`)).length
              : 0;
            const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;

            return (
              <Link
                key={course.slug}
                to={`/courses/${course.slug}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors"
              >
                <div className="flex items-start gap-4">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#F1F5F9] dark:bg-[#0F172A] text-[#059669] dark:text-[#00E69C]">
                    0{idx + 1}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                      {language === 'hi' ? course.titleHi : course.title}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {course.difficulty} · {lessons.length} Lessons · {course.estimatedHours}h
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono tabular-nums text-xs text-[#475569] dark:text-[#94A3B8]">
                    {pct}% complete
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#059669] dark:text-[#00E69C]" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Required Practical Labs */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">Step 2: Required Practical Labs</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pathLabs.map((lab) => {
            if (!lab) return null;
            const done = Boolean(me?.completedLabSlugs.includes(lab.slug));
            return (
              <Link
                key={lab.slug}
                to={`/labs?open=${lab.slug}`}
                className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#0284C7] dark:hover:border-[#38BDF8] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#0284C7] dark:text-[#38BDF8] font-semibold">{lab.category}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#22C55E]" />}
                </div>
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">{lab.title}</h3>
                <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                  {lab.durationMinutes} min · +{lab.xp} XP
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { me, authReady, loadingMe, signInWithGoogle, language } = useApp();

  if (!authReady || loadingMe) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
        Loading your Cybersmart India workspace...
      </div>
    );
  }

  if (!me) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#059669]/10 dark:bg-[#00E69C]/10 flex items-center justify-center text-[#059669] dark:text-[#00E69C]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
              Sign In to Track Your Progress
            </h1>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              Sign in with Google to save course lessons, earn verified XP, maintain your daily study streak, unlock achievement badges, and issue completion certificates.
            </p>
          </div>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] font-semibold text-sm hover:opacity-95"
          >
            <LogIn className="w-4 h-4" /> Continue with Google
          </button>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            You can also browse courses, run the Linux simulator, and use all 32 security tools without signing in.
          </p>
        </div>
      </div>
    );
  }

  // Build 7-day chart series from real dailyActivity records
  const activityMap = new Map(me.dailyActivity.map((a) => [a.activityDate, a]));
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const row = activityMap.get(key);
    return {
      date: key.slice(5),
      xp: row?.xpEarned ?? 0,
      actions: row?.actionsCount ?? 0,
    };
  });

  const enrolledCourseObjects = me.enrollments
    .map((e) => getCourseBySlug(e.courseSlug))
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Welcome + Rank Card */}
      <div className="p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">
            @{me.user.username} · {me.rankInfo.current.name}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            Welcome back, {me.user.displayName}
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
            {me.rankInfo.next
              ? `${me.rankInfo.xpToNext} XP to reach ${me.rankInfo.next.name}`
              : 'Top Rank Achieved — Master Security Engineer'}
          </p>
          <div className="w-full max-w-md h-2 rounded-full bg-[#E2E8F0] dark:bg-[#243244] overflow-hidden mt-2">
            <div
              className="h-full bg-[#059669] dark:bg-[#00E69C] transition-all"
              style={{ width: `${me.rankInfo.progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 sm:gap-8">
          <div>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Total XP</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#059669] dark:text-[#00E69C]">
              {me.user.totalXp}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Daily Streak</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#F59E0B] flex items-center gap-1">
              <Flame className="w-5 h-5" /> {me.user.currentStreak}d
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Leaderboard</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white">
              {me.leaderboardPosition ? `#${me.leaderboardPosition}` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Onboarding Empty State for 0 XP Learners */}
      {me.user.totalXp === 0 && (
        <div className="p-6 rounded-xl border border-[#059669]/30 dark:border-[#00E69C]/30 bg-[#059669]/5 dark:bg-[#00E69C]/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
              Start Your First Verified Action (+25 XP to +100 XP)
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              Complete Lesson 1 of Cybersecurity Fundamentals, finish Mission #1 in the Linux Terminal, or solve the Welcome CTF challenge.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              to="/courses/cybersecurity-fundamentals"
              className="px-4 py-2 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-xs font-semibold"
            >
              Start Course 1
            </Link>
            <Link
              to="/labs/terminal"
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-xs font-semibold text-[#0F172A] dark:text-white"
            >
              Launch Linux Lab
            </Link>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Lessons Done', value: me.stats.completedLessons },
          { label: 'Labs & Missions', value: me.stats.completedLabs },
          { label: 'CTF Solved', value: me.stats.solvedCtfs },
          { label: 'SOC Reports', value: me.stats.socReportsCount },
          { label: 'Quiz Accuracy', value: `${me.stats.quizAccuracy}%` },
          { label: 'Certificates', value: me.stats.certificatesCount },
        ].map((k) => (
          <div
            key={k.label}
            className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-1"
          >
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{k.label}</p>
            <p className="text-xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts + Continue Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
              7-Day Verified XP Activity
            </h2>
            <span className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">Asia/Kolkata</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#243244',
                    borderRadius: '8px',
                    color: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="xp"
                  stroke="#00E69C"
                  fill="#00E69C"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Continue Learning */}
        <div className="lg:col-span-5 p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Continue Learning</h2>
            <Link to="/courses" className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline">
              All Courses
            </Link>
          </div>
          {enrolledCourseObjects.length === 0 ? (
            <div className="space-y-3 text-sm text-[#475569] dark:text-[#94A3B8]">
              <p>You have not enrolled in any courses yet. Recommended starter tracks:</p>
              {COURSES.filter((c) => c.status === 'published')
                .slice(0, 3)
                .map((c) => (
                  <Link
                    key={c.slug}
                    to={`/courses/${c.slug}`}
                    className="flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] dark:border-[#243244] hover:border-[#059669] dark:hover:border-[#00E69C]"
                  >
                    <span className="font-medium text-[#0F172A] dark:text-white text-xs sm:text-sm">
                      {language === 'hi' ? c.titleHi : c.title}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#059669] dark:text-[#00E69C]" />
                  </Link>
                ))}
            </div>
          ) : (
            <div className="space-y-3">
              {enrolledCourseObjects.slice(0, 4).map((course) => {
                if (!course) return null;
                const lessons = getCourseLessons(course);
                const done = lessons.filter((l) =>
                  me.completedLessonKeys.includes(`${course.slug}:${l.slug}`)
                ).length;
                const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
                return (
                  <Link
                    key={course.slug}
                    to={`/courses/${course.slug}`}
                    className="block p-3.5 rounded-lg border border-[#E2E8F0] dark:border-[#243244] hover:border-[#059669] dark:hover:border-[#00E69C] space-y-2"
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-[#0F172A] dark:text-white">
                      <span className="truncate">{course.title}</span>
                      <span className="font-mono text-xs text-[#059669] dark:text-[#00E69C]">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#243244] overflow-hidden">
                      <div className="h-full bg-[#059669] dark:bg-[#00E69C]" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent XP Ledger, Badges, Bookmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Recent Verified XP</h2>
          {me.xpHistory.length === 0 ? (
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No XP earned yet.</p>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] max-h-64 overflow-y-auto">
              {me.xpHistory.map((tx) => (
                <div key={tx.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#0F172A] dark:text-[#E2E8F0] truncate">{tx.description}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#059669] dark:text-[#00E69C] shrink-0">
                    +{tx.amount} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Achievement Badges</h2>
            <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
              {me.badges.length}/{ACHIEVEMENT_BADGES.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const unlocked = me.badges.includes(badge.key);
              return (
                <div
                  key={badge.key}
                  className={`p-3 rounded-lg border text-xs space-y-1 ${
                    unlocked
                      ? 'border-[#059669]/40 dark:border-[#00E69C]/40 bg-[#059669]/5 dark:bg-[#00E69C]/5 text-[#0F172A] dark:text-white'
                      : 'border-[#E2E8F0] dark:border-[#243244] opacity-55 text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  <p className="font-semibold truncate">{badge.title}</p>
                  <p className="text-[11px] leading-snug">{badge.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" /> Bookmarks
          </h2>
          {me.bookmarks.length === 0 ? (
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Bookmark any course lesson or interview question for quick revision.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {me.bookmarks.map((bm) => {
                const target =
                  bm.itemType === 'lesson' && bm.itemKey.includes(':')
                    ? `/courses/${bm.itemKey.split(':')[0]}/lessons/${bm.itemKey.split(':')[1]}`
                    : '/interview-prep';
                return (
                  <Link
                    key={bm.id}
                    to={target}
                    className="block p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#243244] text-xs font-medium text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#059669] dark:hover:border-[#00E69C] truncate"
                  >
                    {bm.title}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
