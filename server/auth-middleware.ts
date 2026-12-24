import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { createClient } from '@supabase/supabase-js';
import { storage } from './storage-factory';
import { supabase as sharedSupabase } from './supabase-public-storage';

export type AuthenticatedRequest = Request;

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: 'admin' | 'customer';
      };
    }
  }
}

let _authClient: ReturnType<typeof createClient> | null = null;
function getAuthClient() {
  if (!_authClient) {
    const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      '';
    if (url && key) {
      _authClient = createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
    } else {
      _authClient = sharedSupabase as ReturnType<typeof createClient>;
    }
  }
  return _authClient;
}

function getConfiguredAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

interface VerifiedSession {
  userId: string;
  email: string;
  appRole?: string;
}

async function verifyToken(token: string): Promise<VerifiedSession | null> {
  try {
    if (!token || token.length < 16) return null;

    // Cryptographically verify the JWT with Supabase Auth server-side (never decode unsigned payloads)
    const authCheckPromise = getAuthClient().auth.getUser(token);
    const timeoutPromise = new Promise<{ data: null; error: Error }>((_, reject) =>
      setTimeout(() => reject(new Error('Auth verification timeout')), 4000)
    );

    const result = (await Promise.race([authCheckPromise, timeoutPromise])) as any;
    if (result?.error || !result?.data?.user?.email) {
      return null;
    }

    const user = result.data.user;
    return {
      userId: String(user.id),
      email: String(user.email).toLowerCase(),
      appRole: typeof user.app_metadata?.role === 'string' ? user.app_metadata.role.toLowerCase() : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * requireAuth middleware:
 * 1. Cryptographically verifies the Supabase Bearer JWT server-side.
 * 2. Looks up user in user_profiles by email.
 * 3. Rejects invalid, unsigned, expired, or missing tokens with 401.
 * 4. Attaches req.user = { id, email, role }.
 */
export const requireAuth: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required. Bearer token missing.' });
      return;
    }

    const token = header.slice(7).trim();
    if (!token) {
      res.status(401).json({ error: 'Authentication token missing.' });
      return;
    }

    const verified = await verifyToken(token);
    if (!verified || !verified.email) {
      res.status(401).json({ error: 'Invalid or expired authentication session.' });
      return;
    }

    const { userId, email, appRole } = verified;

    let user: any = null;
    try {
      user = await Promise.race([
        storage.getUserByEmail(email),
        new Promise((_, reject) => setTimeout(() => reject(new Error('User lookup timeout')), 2500)),
      ]);
    } catch {
      user = null;
    }

    if (user && user.isActive === false) {
      res.status(403).json({ error: 'Account suspended or inactive. Please contact support.' });
      return;
    }

    const adminEmails = getConfiguredAdminEmails();
    const isAdmin =
      appRole === 'admin' ||
      user?.role === 'admin' ||
      adminEmails.has(email);

    req.user = {
      id: user?.id ? String(user.id) : userId,
      email: user?.email ? String(user.email).toLowerCase() : email,
      role: isAdmin ? 'admin' : 'customer',
    };
    next();
  } catch (err) {
    console.error('[auth] requireAuth error:', (err as Error)?.message || 'Verification failure');
    res.status(401).json({ error: 'Authentication verification failure.' });
  }
};

/**
 * requireAdmin: requires authenticated session with verified role === 'admin'.
 */
export const requireAdmin: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await (requireAuth as any)(req, res, async () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Administrative privilege required.' });
      return;
    }
    next();
  });
};
