import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { COURSES, getCourseBySlug, getCourseLessons } from '../content/courses';
import { useApp } from '../contexts/AppContext';
import { SafeMarkdown } from '../components/common/SafeMarkdown';

export const CoursesListPage: React.FC = () => {
  const { language, me } = useApp();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<string>('All');
  const [category, setCategory] = useState<string>('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(COURSES.map((c) => c.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COURSES.filter((course) => {
      if (difficulty !== 'All' && course.difficulty !== difficulty) return false;
      if (category !== 'All' && course.category !== category) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.titleHi.toLowerCase().includes(q) ||
        course.shortDescription.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q)
      );
    });
  }, [search, difficulty, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Curriculum Catalog
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Cybersecurity Courses</h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
          Every published course is 100% free in English and Hindi with structured modules, practical commands, knowledge checks, and verifiable completion certificates.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses (Linux, Networking, SOC, Python, OWASP...)"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#059669] dark:focus:border-[#00E69C]"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((course) => {
          const allLessons = getCourseLessons(course);
          const completedCount = me
            ? allLessons.filter((l) => me.completedLessonKeys.includes(`${course.slug}:${l.slug}`)).length
            : 0;
          const pct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;
          const isDraft = course.status !== 'published';

          return (
            <div
              key={course.slug}
              className="flex flex-col rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-hidden"
            >
              <div className="aspect-[16/9] bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#243244] overflow-hidden">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span>
                      <strong className="text-[#059669] dark:text-[#00E69C]">{course.difficulty}</strong> · {course.category}
                    </span>
                    {isDraft && (
                      <span className="font-mono text-[#F59E0B] font-semibold">Draft / Coming Soon</span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
                    {language === 'hi' ? course.titleHi : course.title}
                  </h2>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {language === 'hi' ? course.shortDescriptionHi : course.shortDescription}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#243244]">
                  {me && completedCount > 0 && !isDraft && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
                        <span>Progress</span>
                        <span>{completedCount}/{allLessons.length} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#243244] overflow-hidden">
                        <div className="h-full bg-[#059669] dark:bg-[#00E69C]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span className="font-mono tabular-nums">
                      {allLessons.length} Lessons · {course.estimatedHours}h
                    </span>
                    {isDraft ? (
                      <span className="text-[#94A3B8]">In Curriculum Review</span>
                    ) : (
                      <Link
                        to={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#059669] dark:text-[#00E69C] hover:underline"
                      >
                        {completedCount > 0 ? 'Continue' : 'View Course'} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="p-10 text-center rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-2">
          <p className="font-semibold text-[#0F172A] dark:text-white">No courses match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDifficulty('All');
              setCategory('All');
            }}
            className="text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { language, me, apiFetch, refreshMe, addToast, signInWithGoogle } = useApp();
  const [enrolling, setEnrolling] = useState(false);
  const [claimingCert, setClaimingCert] = useState(false);

  const course = slug ? getCourseBySlug(slug) : undefined;

  if (!course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Course Not Found</h1>
        <Link to="/courses" className="text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline">
          ← Back to Courses
        </Link>
      </div>
    );
  }

  const allLessons = getCourseLessons(course);
  const isEnrolled = Boolean(me?.enrollments.some((e) => e.courseSlug === course.slug));
  const completedKeys = new Set(me?.completedLessonKeys || []);
  const completedCount = allLessons.filter((l) => completedKeys.has(`${course.slug}:${l.slug}`)).length;
  const pct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;
  const existingCert = me?.certificates.find((c) => c.courseSlug === course.slug);
  const passedAssessment = Boolean(
    me?.quizAttempts.some(
      (q) => q.passed && (q.quizKey === `topic-${course.slug}` || q.quizKey === course.slug)
    )
  );

  const firstIncomplete =
    allLessons.find((l) => !completedKeys.has(`${course.slug}:${l.slug}`)) || allLessons[0];

  const handleEnrollAndStart = async () => {
    if (course.status !== 'published') return;
    if (me && !isEnrolled) {
      setEnrolling(true);
      try {
        await apiFetch(`/api/courses/${course.slug}/enroll`, { method: 'POST' });
        await refreshMe();
        addToast(`Enrolled in ${course.title}`, 'success');
      } catch (err) {
        addToast(err instanceof Error ? err.message : 'Enrollment failed', 'error');
      } finally {
        setEnrolling(false);
      }
    }
    if (firstIncomplete) {
      navigate(`/courses/${course.slug}/lessons/${firstIncomplete.slug}`);
    }
  };

  const handleClaimCertificate = async () => {
    if (!me) {
      await signInWithGoogle();
      return;
    }
    setClaimingCert(true);
    try {
      const res = await apiFetch<{ certificate: { certificateId: string } }>('/api/certificates/issue', {
        method: 'POST',
        body: JSON.stringify({ courseSlug: course.slug, showNamePublicly: true }),
      });
      await refreshMe();
      addToast(`Certificate issued: ${res.certificate.certificateId}`, 'success');
      navigate('/certificates');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Complete all lessons and pass the 70% assessment first.', 'error');
    } finally {
      setClaimingCert(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm text-[#475569] dark:text-[#94A3B8] hover:text-[#059669] dark:hover:text-[#00E69C]">
        <ArrowLeft className="w-4 h-4" /> All Courses
      </Link>

      {/* Course Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <span className="font-semibold text-[#059669] dark:text-[#00E69C]">{course.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{course.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{allLessons.length} Lessons</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{course.estimatedHours} Hours</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A] dark:text-white">
            {language === 'hi' ? course.titleHi : course.title}
          </h1>
          <p className="text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            {course.fullDescription}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-2.5">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">Learning Objectives</h2>
              <ul className="space-y-1.5 text-sm text-[#475569] dark:text-[#94A3B8] list-disc pl-4">
                {course.objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </div>
            <div className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-2.5">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">Prerequisites</h2>
              <ul className="space-y-1.5 text-sm text-[#475569] dark:text-[#94A3B8] list-disc pl-4">
                {course.prerequisites.map((pre) => (
                  <li key={pre}>{pre}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky Action Panel */}
        <div className="lg:col-span-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-hidden">
          <img src={course.thumbnail} alt={course.title} className="w-full aspect-[16/9] object-cover border-b border-[#E2E8F0] dark:border-[#243244]" />
          <div className="p-5 space-y-4">
            {me && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
                  <span>Course Progress</span>
                  <span>{completedCount}/{allLessons.length} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-[#E2E8F0] dark:bg-[#243244] overflow-hidden">
                  <div className="h-full bg-[#059669] dark:bg-[#00E69C]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleEnrollAndStart}
              disabled={enrolling || course.status !== 'published'}
              className="w-full py-3 px-4 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] font-semibold text-sm hover:opacity-95 disabled:opacity-50 transition-opacity"
            >
              {course.status !== 'published'
                ? 'Draft Course — Coming Soon'
                : completedCount > 0
                  ? 'Resume Learning'
                  : isEnrolled
                    ? 'Start First Lesson'
                    : 'Start Course (Free)'}
            </button>

            <Link
              to={`/quizzes?topic=${course.slug}`}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-sm font-semibold text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#0284C7] dark:hover:border-[#38BDF8]"
            >
              <ShieldCheck className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              {passedAssessment ? 'Final Assessment Passed' : 'Take Final Assessment (70%)'}
            </Link>

            {course.certificateEligible && course.status === 'published' && (
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#243244] space-y-2">
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                  Complete all {allLessons.length} lessons and score 70%+ on the assessment to issue your verifiable completion certificate.
                </p>
                {existingCert ? (
                  <Link
                    to="/certificates"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#0284C7]/10 text-[#0284C7] dark:text-[#38BDF8] text-xs font-semibold"
                  >
                    <Award className="w-4 h-4" /> View Certificate ({existingCert.certificateId})
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleClaimCertificate}
                    disabled={claimingCert}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#059669]/40 dark:border-[#00E69C]/40 text-xs font-semibold text-[#059669] dark:text-[#00E69C] hover:bg-[#059669]/10 dark:hover:bg-[#00E69C]/10"
                  >
                    <Award className="w-4 h-4" /> {claimingCert ? 'Checking eligibility...' : 'Claim Completion Certificate'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Course Syllabus */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white">Course Syllabus</h2>
        <div className="space-y-4">
          {course.modules.map((mod, mIdx) => (
            <div
              key={mod.id}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#243244] flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Module {mIdx + 1}: {language === 'hi' ? mod.titleHi : mod.title}
                </h3>
                <span className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                  {mod.lessons.length} Lessons
                </span>
              </div>
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244]">
                {mod.lessons.map((lesson) => {
                  const done = completedKeys.has(`${course.slug}:${lesson.slug}`);
                  return (
                    <Link
                      key={lesson.slug}
                      to={`/courses/${course.slug}/lessons/${lesson.slug}`}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#22C55E] shrink-0" />
                        ) : (
                          <BookOpen className="w-4 h-4 text-[#64748B] shrink-0" />
                        )}
                        <span className="text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] truncate">
                          {language === 'hi' ? lesson.titleHi : lesson.title}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8] shrink-0">
                        <Clock className="w-3.5 h-3.5" /> {lesson.durationMinutes}m
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const LessonReaderPage: React.FC = () => {
  const { slug, lessonSlug } = useParams();
  const navigate = useNavigate();
  const { language, setLanguage, me, apiFetch, refreshMe, addToast, signInWithGoogle } = useApp();

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkedAnswer, setCheckedAnswer] = useState(false);
  const [completing, setCompleting] = useState(false);

  const course = slug ? getCourseBySlug(slug) : undefined;
  const allLessons = course ? getCourseLessons(course) : [];
  const currentIdx = allLessons.findIndex((l) => l.slug === lessonSlug);
  const lesson = currentIdx >= 0 ? allLessons[currentIdx] : undefined;

  if (!course || !lesson) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Lesson Not Found</h1>
        <Link to="/courses" className="text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline">
          ← Return to Courses
        </Link>
      </div>
    );
  }

  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;
  const lessonKey = `${course.slug}:${lesson.slug}`;
  const isCompleted = Boolean(me?.completedLessonKeys.includes(lessonKey));
  const isBookmarked = Boolean(
    me?.bookmarks.some((b) => b.itemType === 'lesson' && b.itemKey === lessonKey)
  );

  const showingHindiFallback = language === 'hi' && !lesson.contentHi;
  const markdownBody = language === 'hi' && lesson.contentHi ? lesson.contentHi : lesson.contentEn;

  const handleMarkComplete = async () => {
    if (!me) {
      addToast('Sign in with Google to save lesson completion and earn +25 XP.', 'info');
      await signInWithGoogle();
      return;
    }
    setCompleting(true);
    try {
      const res = await apiFetch<{ xpAwarded: number; courseCompleted: boolean }>(
        `/api/courses/${course.slug}/lessons/${lesson.slug}/complete`,
        { method: 'POST' }
      );
      await refreshMe();
      if (res.courseCompleted) {
        addToast(`Course complete! +${res.xpAwarded} XP + bonus awarded.`, 'success');
      } else if (res.xpAwarded > 0) {
        addToast(`Lesson completed! +${res.xpAwarded} XP awarded.`, 'success');
      } else {
        addToast('Lesson already marked complete.', 'info');
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to save completion.', 'error');
    } finally {
      setCompleting(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!me) {
      addToast('Sign in with Google to bookmark lessons.', 'info');
      return;
    }
    try {
      const res = await apiFetch<{ bookmarked: boolean }>('/api/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({
          itemType: 'lesson',
          itemKey: lessonKey,
          title: `${course.title}: ${lesson.title}`,
        }),
      });
      await refreshMe();
      addToast(res.bookmarked ? 'Lesson bookmarked.' : 'Bookmark removed.', 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Bookmark update failed.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Course Outline Sidebar */}
        <aside className="lg:col-span-3 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] p-4 space-y-4 lg:sticky lg:top-20">
          <Link
            to={`/courses/${course.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {course.title}
          </Link>
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            {course.modules.map((mod) => (
              <div key={mod.id} className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                  {language === 'hi' ? mod.titleHi : mod.title}
                </p>
                <div className="space-y-1">
                  {mod.lessons.map((item) => {
                    const active = item.slug === lesson.slug;
                    const done = Boolean(me?.completedLessonKeys.includes(`${course.slug}:${item.slug}`));
                    return (
                      <Link
                        key={item.slug}
                        to={`/courses/${course.slug}/lessons/${item.slug}`}
                        onClick={() => {
                          setSelectedOption(null);
                          setCheckedAnswer(false);
                        }}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                          active
                            ? 'bg-[#059669]/12 dark:bg-[#00E69C]/12 text-[#059669] dark:text-[#00E69C] font-semibold'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#22C55E] shrink-0" />
                        ) : (
                          <span className="w-3.5 h-3.5 rounded-full border border-current opacity-40 shrink-0" />
                        )}
                        <span className="truncate">{language === 'hi' ? item.titleHi : item.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Distraction-Free Lesson Reader */}
        <article className="lg:col-span-9 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] p-6 sm:p-10 space-y-8">
          {/* Top Lesson Controls */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#E2E8F0] dark:border-[#243244]">
            <div className="space-y-2">
              <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                Lesson {currentIdx + 1} of {allLessons.length} · {lesson.durationMinutes} min read
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
                {language === 'hi' ? lesson.titleHi : lesson.title}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-xs font-semibold text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#059669] dark:hover:border-[#00E69C]"
              >
                {language === 'en' ? 'हिंदी में देखें' : 'Read in English'}
              </button>
              <button
                type="button"
                onClick={handleToggleBookmark}
                className={`p-2 rounded-lg border transition-colors ${
                  isBookmarked
                    ? 'border-[#059669] dark:border-[#00E69C] text-[#059669] dark:text-[#00E69C] bg-[#059669]/10 dark:bg-[#00E69C]/10'
                    : 'border-[#CBD5E1] dark:border-[#243244] text-[#64748B] hover:text-[#0F172A] dark:hover:text-white'
                }`}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hindi Summary + Honest Fallback Notice */}
          {language === 'hi' && (
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#243244] space-y-1.5">
              <p className="text-xs font-semibold text-[#059669] dark:text-[#00E69C]">हिंदी सारांश (Hindi Summary)</p>
              <p className="text-sm text-[#0F172A] dark:text-[#E2E8F0] leading-relaxed">{lesson.summaryHi}</p>
              {showingHindiFallback && (
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] pt-1">
                  नोट: तकनीकी कमांड और विस्तृत पाठ नीचे अंग्रेज़ी में प्रदर्शित है ताकि सटीक शब्दावली स्पष्ट रहे।
                </p>
              )}
            </div>
          )}

          {/* Sanitized Markdown Body */}
          <SafeMarkdown markdown={markdownBody} className="max-w-none" />

          {/* Related Practice Workbench Link */}
          {lesson.practiceLink && (
            <div className="p-4 rounded-xl border border-[#0284C7]/30 dark:border-[#38BDF8]/30 bg-[#0284C7]/5 dark:bg-[#38BDF8]/5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-[#0F172A] dark:text-[#E2E8F0]">
                <strong>Hands-On Practice:</strong> Apply what you just learned inside our safe browser simulator.
              </div>
              <Link
                to={lesson.practiceLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#041510] text-xs font-semibold"
              >
                {lesson.practiceLabel || 'Open Lab'} <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Interactive Knowledge Check */}
          <div className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Quick Knowledge Check</h2>
            <p className="text-sm text-[#0F172A] dark:text-[#E2E8F0] font-medium">
              {lesson.knowledgeCheck.question}
            </p>
            <div className="space-y-2">
              {lesson.knowledgeCheck.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === lesson.knowledgeCheck.correctIndex;
                let borderCls = 'border-[#CBD5E1] dark:border-[#243244]';
                if (checkedAnswer && isCorrect) borderCls = 'border-[#16A34A] dark:border-[#22C55E] bg-[#16A34A]/10';
                else if (checkedAnswer && isSelected && !isCorrect) borderCls = 'border-[#DC2626] dark:border-[#F87171] bg-[#DC2626]/10';
                else if (isSelected) borderCls = 'border-[#0284C7] dark:border-[#38BDF8] bg-[#0284C7]/10';

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      setCheckedAnswer(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm text-[#0F172A] dark:text-[#E2E8F0] transition-colors ${borderCls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={() => setCheckedAnswer(true)}
                className="px-4 py-2 rounded-lg bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#041510] text-xs font-semibold disabled:opacity-40"
              >
                Check Answer
              </button>
              {checkedAnswer && (
                <span
                  className={`text-xs font-semibold ${
                    selectedOption === lesson.knowledgeCheck.correctIndex
                      ? 'text-[#16A34A] dark:text-[#22C55E]'
                      : 'text-[#DC2626] dark:text-[#F87171]'
                  }`}
                >
                  {selectedOption === lesson.knowledgeCheck.correctIndex
                    ? 'Correct!'
                    : 'Not quite — review the explanation below.'}
                </span>
              )}
            </div>
            {checkedAnswer && (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {lesson.knowledgeCheck.explanation}
              </p>
            )}
          </div>

          {/* Completion + Prev/Next Bar */}
          <div className="pt-6 border-t border-[#E2E8F0] dark:border-[#243244] flex flex-wrap items-center justify-between gap-4">
            <div>
              {prevLesson && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOption(null);
                    setCheckedAnswer(false);
                    navigate(`/courses/${course.slug}/lessons/${prevLesson.slug}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#059669] dark:hover:border-[#00E69C]"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleMarkComplete}
                disabled={completing}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isCompleted
                    ? 'bg-[#16A34A]/15 text-[#16A34A] dark:text-[#22C55E] border border-[#16A34A]/40'
                    : 'bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] hover:opacity-95'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Completed (+25 XP)' : completing ? 'Saving...' : 'Mark as Complete (+25 XP)'}
              </button>

              {nextLesson ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOption(null);
                    setCheckedAnswer(false);
                    navigate(`/courses/${course.slug}/lessons/${nextLesson.slug}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0F172A] dark:bg-white text-white dark:text-[#041510] text-sm font-semibold"
                >
                  Next Lesson <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to={`/quizzes?topic=${course.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#041510] text-sm font-semibold"
                >
                  Take Final Assessment <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
