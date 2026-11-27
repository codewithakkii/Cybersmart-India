export interface RankTier {
  name: string;
  minXp: number;
  maxXp: number | null;
}

export const RANK_TIERS: RankTier[] = [
  { name: 'Cyber Rookie', minXp: 0, maxXp: 499 },
  { name: 'Cyber Explorer', minXp: 500, maxXp: 1499 },
  { name: 'Terminal Warrior', minXp: 1500, maxXp: 2999 },
  { name: 'Cyber Hunter', minXp: 3000, maxXp: 7499 },
  { name: 'Security Specialist', minXp: 7500, maxXp: 14999 },
  { name: 'Elite Defender', minXp: 15000, maxXp: 29999 },
  { name: 'Cyber Legend', minXp: 30000, maxXp: null },
];

export const DEFAULT_XP_REWARDS = {
  lesson: 10,
  dailyQuizCorrect: 20,
  linuxMission: 50,
  pythonExercise: 30,
  ctfEasy: 50,
  ctfMedium: 100,
  ctfHard: 200,
  practicalLab: 100,
  socScenario: 150,
  courseComplete: 300,
  pathComplete: 500,
} as const;

export interface BadgeDefinition {
  key: string;
  title: string;
  titleHi: string;
  description: string;
  criteria: string;
}

export const ACHIEVEMENT_BADGES: BadgeDefinition[] = [
  { key: 'first_login', title: 'First Login', titleHi: 'पहला लॉगिन', description: 'Created an account on Cybersmart India.', criteria: 'Sign in for the first time' },
  { key: 'first_lesson', title: 'First Lesson', titleHi: 'पहला पाठ', description: 'Completed your first cybersecurity lesson.', criteria: 'Complete 1 lesson' },
  { key: 'first_ctf', title: 'First CTF', titleHi: 'पहला CTF', description: 'Captured your first verified CSI flag.', criteria: 'Solve 1 CTF challenge' },
  { key: 'linux_beginner', title: 'Linux Beginner', titleHi: 'लिनक्स शुरुआती', description: 'Completed 3 guided Linux terminal missions.', criteria: 'Complete 3 Linux missions' },
  { key: 'terminal_master', title: 'Terminal Master', titleHi: 'टर्मिनल मास्टर', description: 'Completed 10 guided Linux terminal missions.', criteria: 'Complete 10 Linux missions' },
  { key: 'python_explorer', title: 'Python Explorer', titleHi: 'पायथन एक्सप्लोरर', description: 'Completed 3 security Python exercises.', criteria: 'Complete 3 Python exercises' },
  { key: 'network_detective', title: 'Network Detective', titleHi: 'नेटवर्क डिटेक्टिव', description: 'Completed a networking practical lab.', criteria: 'Complete 1 Networking lab' },
  { key: 'soc_investigator', title: 'SOC Investigator', titleHi: 'SOC जांचकर्ता', description: 'Submitted your first passing SOC incident report.', criteria: 'Pass 1 SOC scenario' },
  { key: 'forensics_explorer', title: 'Forensics Explorer', titleHi: 'फॉरेंसिक्स एक्सप्लोरर', description: 'Completed a digital forensics lab investigation.', criteria: 'Complete 1 Forensics lab' },
  { key: 'quiz_champion', title: 'Quiz Champion', titleHi: 'क्विज़ चैंपियन', description: 'Passed 3 cybersecurity quizzes with >= 70%.', criteria: 'Pass 3 quizzes' },
  { key: 'seven_day_streak', title: 'Seven-Day Streak', titleHi: '7-दिन की स्ट्रीक', description: 'Learned actively for 7 consecutive days.', criteria: 'Reach a 7-day learning streak' },
  { key: 'thirty_day_streak', title: 'Thirty-Day Streak', titleHi: '30-दिन की स्ट्रीक', description: 'Learned actively for 30 consecutive days.', criteria: 'Reach a 30-day learning streak' },
  { key: 'first_course', title: 'First Course Completed', titleHi: 'पहला कोर्स पूर्ण', description: 'Completed every required lesson and assessment in a course.', criteria: 'Complete 1 course' },
  { key: 'path_completed', title: 'Learning Path Completed', titleHi: 'लर्निंग पाथ पूर्ण', description: 'Completed all required courses in a career path.', criteria: 'Complete 1 learning path' },
];

export function calculateRank(totalXp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPercent: number;
  xpToNext: number;
} {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let idx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (safeXp >= RANK_TIERS[i].minXp) {
      idx = i;
    }
  }
  const current = RANK_TIERS[idx];
  const next = idx + 1 < RANK_TIERS.length ? RANK_TIERS[idx + 1] : null;
  if (!next) {
    return { current, next: null, progressPercent: 100, xpToNext: 0 };
  }
  const span = next.minXp - current.minXp;
  const gained = safeXp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  return {
    current,
    next,
    progressPercent,
    xpToNext: Math.max(0, next.minXp - safeXp),
  };
}

export function getIndiaDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

export function computeNextStreak(
  lastActiveDate: string | null,
  currentStreak: number,
  longestStreak: number,
  todayIndia: string
): { currentStreak: number; longestStreak: number; lastActiveDate: string } {
  if (!lastActiveDate) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(1, longestStreak),
      lastActiveDate: todayIndia,
    };
  }
  if (lastActiveDate === todayIndia) {
    return {
      currentStreak: Math.max(1, currentStreak),
      longestStreak: Math.max(currentStreak, longestStreak, 1),
      lastActiveDate: todayIndia,
    };
  }

  const prev = new Date(`${lastActiveDate}T00:00:00Z`);
  const curr = new Date(`${todayIndia}T00:00:00Z`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    const next = currentStreak + 1;
    return {
      currentStreak: next,
      longestStreak: Math.max(next, longestStreak),
      lastActiveDate: todayIndia,
    };
  }

  return {
    currentStreak: 1,
    longestStreak: Math.max(1, longestStreak),
    lastActiveDate: todayIndia,
  };
}

export function isCertificateEligible(params: {
  completedLessons: number;
  totalRequiredLessons: number;
  passedFinalAssessment: boolean;
}): { eligible: boolean; reason: string } {
  if (params.totalRequiredLessons <= 0) {
    return { eligible: false, reason: 'Course has no published required lessons yet.' };
  }
  if (params.completedLessons < params.totalRequiredLessons) {
    return {
      eligible: false,
      reason: `Complete all ${params.totalRequiredLessons} required lessons (${params.completedLessons}/${params.totalRequiredLessons} completed).`,
    };
  }
  if (!params.passedFinalAssessment) {
    return {
      eligible: false,
      reason: 'Pass the course final assessment with at least 70% score.',
    };
  }
  return { eligible: true, reason: 'Eligible for Cybersmart India completion certificate.' };
}

export function gradeQuizAttempt(
  submittedAnswers: Record<string, string | string[]>,
  answerKey: Record<string, { correct: string[]; explanation: string; question: string }>,
  passingThreshold: number = 70
): {
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  review: Array<{
    id: string;
    question: string;
    submitted: string[];
    correct: string[];
    isCorrect: boolean;
    explanation: string;
  }>;
} {
  const questionIds = Object.keys(answerKey);
  let score = 0;
  const review = questionIds.map((id) => {
    const entry = answerKey[id];
    const raw = submittedAnswers[id];
    const submitted = Array.isArray(raw) ? raw.map(String) : raw !== undefined ? [String(raw)] : [];
    const sortedSub = [...submitted].sort();
    const sortedCor = [...entry.correct].sort();
    const isCorrect =
      sortedSub.length === sortedCor.length &&
      sortedSub.every((val, i) => val === sortedCor[i]);
    if (isCorrect) score += 1;
    return {
      id,
      question: entry.question,
      submitted,
      correct: entry.correct,
      isCorrect,
      explanation: entry.explanation,
    };
  });

  const totalQuestions = questionIds.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  return {
    score,
    totalQuestions,
    percentage,
    passed: percentage >= passingThreshold,
    review,
  };
}
