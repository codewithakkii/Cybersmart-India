import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { users, userAchievements } from './schema.ts';

const INITIAL_ADMIN_EMAIL = 'ankitrajput972112@gmail.com';

function slugifyUsername(base: string, uid: string): string {
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 16);
  const suffix = uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 5).toLowerCase();
  return `${cleaned || 'learner'}_${suffix || 'csi'}`;
}

export async function getOrCreateUser(uid: string, email: string, displayName: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      return existing[0];
    }

    const defaultRole = email.toLowerCase() === INITIAL_ADMIN_EMAIL ? 'admin' : 'student';
    const username = slugifyUsername(displayName || email.split('@')[0], uid);

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        username,
        displayName: displayName || username,
        role: defaultRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          updatedAt: sql`NOW()`,
        },
      })
      .returning();

    const user = inserted[0];

    await db
      .insert(userAchievements)
      .values({ userUid: uid, badgeKey: 'first_login' })
      .onConflictDoNothing();

    return user;
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName?: string;
    username?: string;
    bio?: string;
    language?: string;
    theme?: string;
    selectedPath?: string;
    githubUrl?: string;
    linkedinUrl?: string;
    isPublic?: boolean;
  }
) {
  try {
    const payload: Record<string, unknown> = { updatedAt: new Date() };
    if (updates.displayName !== undefined) payload.displayName = updates.displayName.trim().slice(0, 80);
    if (updates.username !== undefined) {
      const normalized = updates.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 28);
      if (normalized.length < 3) {
        throw new Error('Username must be at least 3 alphanumeric/underscore characters.');
      }
      const conflict = await db.select().from(users).where(eq(users.username, normalized)).limit(1);
      if (conflict.length > 0 && conflict[0].uid !== uid) {
        throw new Error('Username is already taken.');
      }
      payload.username = normalized;
    }
    if (updates.bio !== undefined) payload.bio = updates.bio.trim().slice(0, 400);
    if (updates.language === 'en' || updates.language === 'hi') payload.language = updates.language;
    if (updates.theme === 'dark' || updates.theme === 'light') payload.theme = updates.theme;
    if (updates.selectedPath !== undefined) payload.selectedPath = updates.selectedPath.trim().slice(0, 80);
    if (updates.githubUrl !== undefined) payload.githubUrl = updates.githubUrl.trim().slice(0, 200);
    if (updates.linkedinUrl !== undefined) payload.linkedinUrl = updates.linkedinUrl.trim().slice(0, 200);
    if (updates.isPublic !== undefined) payload.isPublic = Boolean(updates.isPublic);

    const updated = await db
      .update(users)
      .set(payload)
      .where(eq(users.uid, uid))
      .returning();

    return updated[0];
  } catch (error) {
    if (error instanceof Error && (error.message.includes('Username') || error.message.includes('taken'))) {
      throw error;
    }
    console.error('Database error in updateUserProfile:', error);
    throw new Error('Failed to update user profile.', { cause: error });
  }
}
