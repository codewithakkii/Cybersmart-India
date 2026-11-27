import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRank,
  computeNextStreak,
  gradeQuizAttempt,
  isCertificateEligible,
} from './gamification';

test('rank progression maps XP thresholds accurately', () => {
  assert.equal(calculateRank(0).current.name, 'Cyber Rookie');
  assert.equal(calculateRank(500).current.name, 'Cyber Explorer');
  assert.equal(calculateRank(1500).current.name, 'Terminal Warrior');
  assert.equal(calculateRank(30000).current.name, 'Cyber Legend');
  assert.equal(calculateRank(30000).next, null);
});

test('streak computation handles consecutive, same-day, and broken days', () => {
  const day1 = computeNextStreak(null, 0, 0, '2026-11-26');
  assert.equal(day1.currentStreak, 1);

  const sameDay = computeNextStreak('2026-11-26', 3, 5, '2026-11-26');
  assert.equal(sameDay.currentStreak, 3);

  const nextDay = computeNextStreak('2026-11-26', 3, 3, '2026-11-27');
  assert.equal(nextDay.currentStreak, 4);
  assert.equal(nextDay.longestStreak, 4);

  const broken = computeNextStreak('2026-11-20', 6, 10, '2026-11-26');
  assert.equal(broken.currentStreak, 1);
  assert.equal(broken.longestStreak, 10);
});

test('certificate eligibility requires both full lessons and passed assessment', () => {
  assert.equal(
    isCertificateEligible({ completedLessons: 5, totalRequiredLessons: 6, passedFinalAssessment: true }).eligible,
    false
  );
  assert.equal(
    isCertificateEligible({ completedLessons: 6, totalRequiredLessons: 6, passedFinalAssessment: false }).eligible,
    false
  );
  assert.equal(
    isCertificateEligible({ completedLessons: 6, totalRequiredLessons: 6, passedFinalAssessment: true }).eligible,
    true
  );
});

test('quiz grading calculates score, percentage, and pass status accurately', () => {
  const result = gradeQuizAttempt(
    { q1: 'Integrity', q2: 'UDP' },
    {
      q1: { correct: ['Integrity'], explanation: 'SHA-256 checks integrity.', question: 'Q1' },
      q2: { correct: ['TCP'], explanation: 'TCP uses 3-way handshake.', question: 'Q2' },
    },
    70
  );
  assert.equal(result.score, 1);
  assert.equal(result.percentage, 50);
  assert.equal(result.passed, false);
});
