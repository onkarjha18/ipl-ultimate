import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Request, Response, NextFunction } from 'express';
import { config } from './config';

export interface AuthUser {
  userId: string;
  displayName: string;
  authMode: 'supabase' | 'local_dev';
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

const supabaseAdmin: SupabaseClient | null = config.isSupabaseConfigured
  ? createClient(config.supabaseUrl!, config.supabaseServiceRoleKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

export async function verifyBearerToken(
  token: string | undefined
): Promise<AuthUser | null> {
  if (!token || !supabaseAdmin) return null;
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  const displayName =
    (data.user.user_metadata?.display_name as string | undefined) ||
    data.user.email?.split('@')[0] ||
    'Manager';
  return {
    userId: data.user.id,
    displayName,
    authMode: 'supabase',
  };
}

export function resolveLocalDevUser(
  devUserId: string | undefined,
  devDisplayName: string | undefined
): AuthUser | null {
  if (config.isSupabaseConfigured || config.nodeEnv === 'production') {
    return null;
  }
  const id = devUserId?.trim();
  const name = devDisplayName?.trim();
  if (!id || id.length < 3 || !name || name.length < 2) {
    return null;
  }
  return {
    userId: id,
    displayName: name.slice(0, 40),
    authMode: 'local_dev',
  };
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : undefined;

  if (config.isSupabaseConfigured) {
    const user = await verifyBearerToken(bearer);
    if (!user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'A valid Supabase access token is required.',
        },
      });
      return;
    }
    req.authUser = user;
    next();
    return;
  }

  // Strictly development-only fallback when Supabase keys are not yet linked.
  const devUser = resolveLocalDevUser(
    req.header('x-dev-user-id'),
    req.header('x-dev-display-name')
  );
  if (!devUser) {
    res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message:
          'Authentication required. Provide Supabase token or (in local dev only) x-dev-user-id and x-dev-display-name headers.',
      },
    });
    return;
  }
  req.authUser = devUser;
  next();
}
