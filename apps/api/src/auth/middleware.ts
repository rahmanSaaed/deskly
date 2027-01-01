import type { CurrentUser, Role } from '@deskly/shared';
import type { RequestHandler, Response } from 'express';
import { sendError } from '../errors';
import type { AuthLookup } from './auth-lookup';

/** Checks the Bearer token and puts the signed-in user on res.locals.user. */
export function requireAuth(auth: AuthLookup): RequestHandler {
  return async (req, res, next) => {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : '';
    if (!token) {
      sendError(res, 401, 'unauthorized', 'Sign in to continue');
      return;
    }

    const userId = await auth.userIdFromToken(token);
    if (!userId) {
      sendError(res, 401, 'unauthorized', 'Your session is not valid, sign in again');
      return;
    }

    const profile = await auth.getProfile(userId);
    if (!profile || !profile.isActive) {
      sendError(res, 403, 'forbidden', 'This account is not active');
      return;
    }

    const user: CurrentUser = { id: profile.id, fullName: profile.fullName, role: profile.role };
    res.locals.user = user;
    next();
  };
}

/** Lets the request through only for the given roles. Use after requireAuth. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(currentUser(res).role)) {
      sendError(res, 403, 'forbidden', 'You do not have access to this');
      return;
    }
    next();
  };
}

export function currentUser(res: Response): CurrentUser {
  return res.locals.user as CurrentUser;
}
