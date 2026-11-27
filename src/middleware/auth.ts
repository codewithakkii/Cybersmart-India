import { Request, Response, NextFunction } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';

export interface AuthenticatedUserRecord {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  role: string;
  isSuspended: boolean;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: AuthenticatedUserRecord;
}

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    const record = await getOrCreateUser(
      decoded.uid,
      decoded.email || `${decoded.uid}@cybersmart.local`,
      decoded.name || (decoded.email ? decoded.email.split('@')[0] : 'Student')
    );
    if (record.isSuspended) {
      return res.status(403).json({ error: 'Account is suspended. Please contact support.' });
    }
    req.dbUser = record;
    next();
  } catch (error) {
    console.error('Auth verification failed:', error);
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    const record = await getOrCreateUser(
      decoded.uid,
      decoded.email || `${decoded.uid}@cybersmart.local`,
      decoded.name || (decoded.email ? decoded.email.split('@')[0] : 'Student')
    );
    if (!record.isSuspended) {
      req.dbUser = record;
    }
  } catch {
    // Ignore optional auth failures on public endpoints
  }
  next();
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.dbUser || req.dbUser.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator privileges required' });
  }
  next();
};

export const requireModeratorOrAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.dbUser || (req.dbUser.role !== 'admin' && req.dbUser.role !== 'moderator')) {
    return res.status(403).json({ error: 'Staff privileges required' });
  }
  next();
};
