import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    username: text('username').notNull().unique(),
    displayName: text('display_name').notNull(),
    role: text('role').notNull().default('student'),
    bio: text('bio').notNull().default(''),
    language: text('language').notNull().default('en'),
    theme: text('theme').notNull().default('dark'),
    selectedPath: text('selected_path').notNull().default('cybersecurity-beginner'),
    githubUrl: text('github_url').notNull().default(''),
    linkedinUrl: text('linkedin_url').notNull().default(''),
    isPublic: boolean('is_public').notNull().default(true),
    isSuspended: boolean('is_suspended').notNull().default(false),
    totalXp: integer('total_xp').notNull().default(0),
    currentStreak: integer('current_streak').notNull().default(0),
    longestStreak: integer('longest_streak').notNull().default(0),
    lastActiveDate: text('last_active_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('users_total_xp_idx').on(table.totalXp)]
);

export const courseEnrollments = pgTable(
  'course_enrollments',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    courseSlug: text('course_slug').notNull(),
    enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
    completedAt: timestamp('completed_at'),
  },
  (table) => [uniqueIndex('course_enrollments_user_course_idx').on(table.userUid, table.courseSlug)]
);

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    courseSlug: text('course_slug').notNull(),
    lessonSlug: text('lesson_slug').notNull(),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('lesson_progress_user_lesson_idx').on(
      table.userUid,
      table.courseSlug,
      table.lessonSlug
    ),
  ]
);

export const pathEnrollments = pgTable(
  'path_enrollments',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    pathSlug: text('path_slug').notNull(),
    enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
    completedAt: timestamp('completed_at'),
  },
  (table) => [uniqueIndex('path_enrollments_user_path_idx').on(table.userUid, table.pathSlug)]
);

export const bookmarks = pgTable(
  'bookmarks',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    itemType: text('item_type').notNull(),
    itemKey: text('item_key').notNull(),
    title: text('title').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('bookmarks_user_item_idx').on(table.userUid, table.itemType, table.itemKey),
  ]
);

export const xpTransactions = pgTable(
  'xp_transactions',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    rewardKey: text('reward_key').notNull(),
    sourceType: text('source_type').notNull(),
    amount: integer('amount').notNull(),
    description: text('description').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('xp_transactions_user_reward_idx').on(table.userUid, table.rewardKey),
    index('xp_transactions_created_idx').on(table.createdAt),
  ]
);

export const dailyActivity = pgTable(
  'daily_activity',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    activityDate: text('activity_date').notNull(),
    actionsCount: integer('actions_count').notNull().default(1),
    xpEarned: integer('xp_earned').notNull().default(0),
  },
  (table) => [uniqueIndex('daily_activity_user_date_idx').on(table.userUid, table.activityDate)]
);

export const quizAttempts = pgTable(
  'quiz_attempts',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    quizType: text('quiz_type').notNull(),
    quizKey: text('quiz_key').notNull(),
    score: integer('score').notNull(),
    totalQuestions: integer('total_questions').notNull(),
    percentage: integer('percentage').notNull(),
    passed: boolean('passed').notNull().default(false),
    submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  },
  (table) => [index('quiz_attempts_user_idx').on(table.userUid)]
);

export const ctfSubmissions = pgTable(
  'ctf_submissions',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    challengeSlug: text('challenge_slug').notNull(),
    isCorrect: boolean('is_correct').notNull(),
    submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  },
  (table) => [index('ctf_submissions_user_challenge_idx').on(table.userUid, table.challengeSlug)]
);

export const labCompletions = pgTable(
  'lab_completions',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    labSlug: text('lab_slug').notNull(),
    category: text('category').notNull(),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('lab_completions_user_lab_idx').on(table.userUid, table.labSlug)]
);

export const socReports = pgTable(
  'soc_reports',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    scenarioSlug: text('scenario_slug').notNull(),
    title: text('title').notNull(),
    classification: text('classification').notNull(),
    severity: text('severity').notNull(),
    summary: text('summary').notNull(),
    remediation: text('remediation').notNull(),
    score: integer('score').notNull().default(0),
    submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  },
  (table) => [index('soc_reports_user_idx').on(table.userUid)]
);

export const userAchievements = pgTable(
  'user_achievements',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    badgeKey: text('badge_key').notNull(),
    unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_achievements_user_badge_idx').on(table.userUid, table.badgeKey)]
);

export const certificates = pgTable(
  'certificates',
  {
    id: serial('id').primaryKey(),
    certificateId: text('certificate_id').notNull().unique(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    studentName: text('student_name').notNull(),
    courseSlug: text('course_slug').notNull(),
    courseTitle: text('course_title').notNull(),
    issuedAt: timestamp('issued_at').defaultNow().notNull(),
    isRevoked: boolean('is_revoked').notNull().default(false),
    revokedReason: text('revoked_reason'),
    showNamePublicly: boolean('show_name_publicly').notNull().default(true),
  },
  (table) => [uniqueIndex('certificates_user_course_idx').on(table.userUid, table.courseSlug)]
);

export const notifications = pgTable(
  'notifications',
  {
    id: serial('id').primaryKey(),
    userUid: text('user_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('notifications_user_idx').on(table.userUid)]
);

export const adminContent = pgTable(
  'admin_content',
  {
    id: serial('id').primaryKey(),
    contentType: text('content_type').notNull(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    status: text('status').notNull().default('published'),
    payloadJson: text('payload_json').notNull().default('{}'),
    updatedByUid: text('updated_by_uid'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('admin_content_type_slug_idx').on(table.contentType, table.slug)]
);

export const supportRequests = pgTable('support_requests', {
  id: serial('id').primaryKey(),
  userUid: text('user_uid'),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    adminUid: text('admin_uid').notNull(),
    actionType: text('action_type').notNull(),
    targetResource: text('target_resource').notNull(),
    summary: text('summary').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('audit_logs_created_idx').on(table.createdAt)]
);
