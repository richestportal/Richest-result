import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { DatabaseSchema, getDatabase, saveDatabase, addAuditLog } from './db';
import {
  getEffectiveAccountStatus,
  hasGranularPermission,
  isAdministrativeUserRole
} from './rbac';
import { PermissionAction, PermissionCategoryKey, User, UserRole } from '../src/types';

export const SUPER_ADMIN_COOKIE_NAME = 'rgchst_sa_session';

const DEFAULT_SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const configuredTtl = Number(process.env.SUPER_ADMIN_SESSION_TTL_MS);
export const SESSION_TTL_MS =
  Number.isFinite(configuredTtl) && configuredTtl >= 5000 ? configuredTtl : DEFAULT_SESSION_TTL_MS;

// Runtime cryptographic signing secret (never fall back to a static literal string)
const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export interface SuperAdminSession {
  jti: string;
  sessionRef: string;
  userId: string;
  email: string;
  role: UserRole;
  issuedAt: number;
  expiresAt: number;
  ip: string;
}

const activeSessions = new Map<string, SuperAdminSession>();

// Periodically prune expired sessions from memory
setInterval(() => {
  const now = Date.now();
  for (const [jti, session] of activeSessions.entries()) {
    if (now >= session.expiresAt) {
      activeSessions.delete(jti);
    }
  }
}, 5 * 60 * 1000).unref();

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.startsWith('scrypt$')) {
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyConstantTimeString(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function validateStrongPassword(password: string): string | null {
  if (typeof password !== 'string' || password.length < 12) {
    return 'Password must be at least 12 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one numeric digit.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must contain at least one special character.';
  }
  return null;
}

export function verifyUserPasswordAgainstAccount(user: User, candidatePassword: string): boolean {
  const provided = typeof candidatePassword === 'string' ? candidatePassword : '';
  if (!provided) return false;
  if (user.passwordHash && user.passwordHash.startsWith('scrypt$')) {
    return verifyPassword(provided, user.passwordHash);
  }
  if (process.env.SUPER_ADMIN_PASSWORD && process.env.SUPER_ADMIN_PASSWORD.trim().length > 0) {
    return verifyConstantTimeString(provided, process.env.SUPER_ADMIN_PASSWORD.trim());
  }
  return false;
}

export function sanitizeUser<T extends Partial<User>>(user: T): Omit<T, 'passwordHash'> {
  const clone = { ...user } as any;
  delete clone.passwordHash;
  delete clone.password;
  return clone;
}

export function findAdminAccountByIdentifier(
  db: DatabaseSchema,
  identifier: string,
  requireSuperAdminRole = false
): User | undefined {
  const cleanId = (identifier || '').trim().toLowerCase();
  if (!cleanId) return undefined;

  const envEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();

  return db.users.find((u) => {
    if (!isAdministrativeUserRole(u.role)) return false;
    if (requireSuperAdminRole && u.role !== 'super_admin') return false;
    if (u.email.toLowerCase() === cleanId) return true;
    if (u.id.toLowerCase() === cleanId) return true;
    if (cleanId === 'admin' && (u.id === 'usr-admin' || u.id === 'usr-admin1')) return true;
    if (cleanId === 'admin1' && (u.id === 'usr-admin1' || u.id === 'usr-admin')) return true;
    if (envEmail && cleanId === envEmail && (u.id === 'usr-admin' || u.email.toLowerCase() === envEmail)) {
      return true;
    }
    return false;
  });
}

export function findSuperAdminByIdentifier(db: DatabaseSchema, identifier: string): User | undefined {
  const matched = findAdminAccountByIdentifier(db, identifier, true);
  if (!matched || getEffectiveAccountStatus(matched) !== 'active') return undefined;
  return matched;
}

export function getSuperAdminProvisioningStatus(db: DatabaseSchema): {
  provisioned: boolean;
  mode: 'database' | 'env' | 'unprovisioned';
  activeAdminCount: number;
} {
  const activeAdmins = (db.users || []).filter(
    (u) => u.role === 'super_admin' && getEffectiveAccountStatus(u) === 'active'
  );
  const hasStoredHash = activeAdmins.some(
    (u) => typeof u.passwordHash === 'string' && u.passwordHash.startsWith('scrypt$')
  );
  const hasEnvPassword = Boolean(process.env.SUPER_ADMIN_PASSWORD && process.env.SUPER_ADMIN_PASSWORD.trim().length > 0);

  if (hasStoredHash) {
    return { provisioned: true, mode: 'database', activeAdminCount: activeAdmins.length };
  }
  if (hasEnvPassword && activeAdmins.length > 0) {
    return { provisioned: true, mode: 'env', activeAdminCount: activeAdmins.length };
  }
  return { provisioned: false, mode: 'unprovisioned', activeAdminCount: activeAdmins.length };
}

function signSessionPayload(payloadB64: string): string {
  return crypto.createHmac('sha256', SESSION_SIGNING_SECRET).update(payloadB64).digest('hex');
}

export function createSuperAdminSession(
  user: User,
  ip: string = '127.0.0.1'
): { token: string; session: SuperAdminSession } {
  const now = Date.now();
  const jti = crypto.randomBytes(24).toString('hex');
  const sessionRef = crypto.createHash('sha256').update(jti).digest('hex').slice(0, 16);
  const session: SuperAdminSession = {
    jti,
    sessionRef,
    userId: user.id,
    email: user.email,
    role: user.role,
    issuedAt: now,
    expiresAt: now + SESSION_TTL_MS,
    ip
  };
  activeSessions.set(jti, session);

  const payloadB64 = Buffer.from(
    JSON.stringify({
      jti: session.jti,
      sub: session.userId,
      role: user.role,
      exp: session.expiresAt
    })
  ).toString('base64url');
  const signature = signSessionPayload(payloadB64);

  return {
    token: `${payloadB64}.${signature}`,
    session
  };
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function isHttpsRequest(req: Request): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

export function setSuperAdminSessionCookie(req: Request, res: Response, token: string): void {
  const maxAgeSeconds = Math.max(1, Math.floor(SESSION_TTL_MS / 1000));
  const parts = [
    `${SUPER_ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSuperAdminSessionCookie(req: Request, res: Response): void {
  const parts = [
    `${SUPER_ADMIN_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0'
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function extractTokenFromRequest(req: Request): { token: string | null; viaCookie: boolean } {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, viaCookie: false };
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SUPER_ADMIN_COOKIE_NAME];
  if (cookieToken) {
    return { token: cookieToken, viaCookie: true };
  }
  return { token: null, viaCookie: false };
}

function verifyCsrfOriginForCookie(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  const origin = req.headers.origin;
  if (!origin) {
    return true;
  }
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const rawForwardedHost = req.headers['x-forwarded-host'];
    const forwardedHost = Array.isArray(rawForwardedHost) ? rawForwardedHost[0] : rawForwardedHost;
    const expectedHost = (forwardedHost ? forwardedHost.split(',')[0].trim() : req.headers.host || '').toLowerCase();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

export interface VerifiedSessionResult {
  valid: boolean;
  status: number;
  code:
    | 'OK'
    | 'UNAUTHENTICATED'
    | 'INVALID_TOKEN'
    | 'SESSION_EXPIRED'
    | 'UNAUTHORIZED_ROLE'
    | 'ACCOUNT_SUSPENDED'
    | 'ACCOUNT_INACTIVE'
    | 'CSRF_REJECTED';
  error?: string;
  user?: User;
  session?: SuperAdminSession;
}

export function verifyAdminSessionRequest(
  req: Request,
  requireSuperAdminRole = true
): VerifiedSessionResult {
  const { token, viaCookie } = extractTokenFromRequest(req);
  if (!token) {
    return {
      valid: false,
      status: 401,
      code: 'UNAUTHENTICATED',
      error: 'Authentication required. Please sign in through the portal.'
    };
  }

  if (viaCookie && !verifyCsrfOriginForCookie(req)) {
    return {
      valid: false,
      status: 403,
      code: 'CSRF_REJECTED',
      error: 'Cross-origin request rejected.'
    };
  }

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) {
    return {
      valid: false,
      status: 401,
      code: 'INVALID_TOKEN',
      error: 'Invalid administrator session token.'
    };
  }

  const payloadB64 = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  const expectedSig = signSessionPayload(payloadB64);

  if (
    providedSig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(Buffer.from(providedSig), Buffer.from(expectedSig))
  ) {
    return {
      valid: false,
      status: 401,
      code: 'INVALID_TOKEN',
      error: 'Invalid or tampered administrator session token.'
    };
  }

  let parsedPayload: { jti?: string; sub?: string; role?: string; exp?: number };
  try {
    parsedPayload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return {
      valid: false,
      status: 401,
      code: 'INVALID_TOKEN',
      error: 'Malformed session payload.'
    };
  }

  if (!parsedPayload.jti || !isAdministrativeUserRole(parsedPayload.role)) {
    return {
      valid: false,
      status: 403,
      code: 'UNAUTHORIZED_ROLE',
      error: 'Administrative role verification failed.'
    };
  }

  if (requireSuperAdminRole && parsedPayload.role !== 'super_admin') {
    return {
      valid: false,
      status: 403,
      code: 'UNAUTHORIZED_ROLE',
      error: 'Super Admin role required for this resource.'
    };
  }

  const session = activeSessions.get(parsedPayload.jti);
  if (!session) {
    return {
      valid: false,
      status: 401,
      code: 'SESSION_EXPIRED',
      error: 'Administrator session is no longer active or has expired.'
    };
  }

  if (Date.now() >= session.expiresAt) {
    activeSessions.delete(session.jti);
    return {
      valid: false,
      status: 401,
      code: 'SESSION_EXPIRED',
      error: 'Your session has expired. Please sign in again.'
    };
  }

  const db = getDatabase();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || !isAdministrativeUserRole(user.role)) {
    activeSessions.delete(session.jti);
    return {
      valid: false,
      status: 403,
      code: 'UNAUTHORIZED_ROLE',
      error: 'Account does not have active administrative authorization.'
    };
  }

  const status = getEffectiveAccountStatus(user);
  if (status === 'suspended') {
    activeSessions.delete(session.jti);
    return {
      valid: false,
      status: 403,
      code: 'ACCOUNT_SUSPENDED',
      error: 'This administrator account has been suspended.'
    };
  }
  if (status === 'inactive') {
    activeSessions.delete(session.jti);
    return {
      valid: false,
      status: 403,
      code: 'ACCOUNT_INACTIVE',
      error: 'This administrator account is currently deactivated.'
    };
  }

  if (requireSuperAdminRole && user.role !== 'super_admin') {
    return {
      valid: false,
      status: 403,
      code: 'UNAUTHORIZED_ROLE',
      error: 'Super Admin role authorization required.'
    };
  }

  return {
    valid: true,
    status: 200,
    code: 'OK',
    user,
    session
  };
}

export function verifySuperAdminRequest(req: Request): VerifiedSessionResult {
  return verifyAdminSessionRequest(req, true);
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction): void {
  const result = verifyAdminSessionRequest(req, true);
  if (!result.valid || !result.user || !result.session) {
    if (result.code === 'SESSION_EXPIRED') {
      clearSuperAdminSessionCookie(req, res);
    }
    if (result.code === 'UNAUTHORIZED_ROLE') {
      // Check if an ordinary admin tried to access a Super Admin endpoint and audit it
      const anyAdminCheck = verifyAdminSessionRequest(req, false);
      if (anyAdminCheck.valid && anyAdminCheck.user) {
        addAuditLog(
          anyAdminCheck.user.id,
          anyAdminCheck.user.fullName,
          anyAdminCheck.user.role,
          'Unauthorized Super Admin Access Attempt',
          'Security',
          `Blocked ${anyAdminCheck.user.role} (${anyAdminCheck.user.email}) from accessing ${req.method} ${req.originalUrl}`,
          req.ip || '127.0.0.1'
        );
      }
    }
    res.status(result.status).json({
      success: false,
      code: result.code,
      error: result.error || 'Unauthorized access.'
    });
    return;
  }

  (req as any).superAdmin = {
    user: result.user,
    session: result.session
  };
  next();
}

export function requireAnyAdminSession(req: Request, res: Response, next: NextFunction): void {
  const result = verifyAdminSessionRequest(req, false);
  if (!result.valid || !result.user || !result.session) {
    if (result.code === 'SESSION_EXPIRED') {
      clearSuperAdminSessionCookie(req, res);
    }
    res.status(result.status).json({
      success: false,
      code: result.code,
      error: result.error || 'Authentication required.'
    });
    return;
  }

  (req as any).adminSession = {
    user: result.user,
    session: result.session
  };
  next();
}

export function requirePermission(category: PermissionCategoryKey, action: PermissionAction) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = verifyAdminSessionRequest(req, false);
    if (!result.valid || !result.user || !result.session) {
      res.status(result.status).json({
        success: false,
        code: result.code,
        error: result.error || 'Authentication required.'
      });
      return;
    }

    const db = getDatabase();
    const allowed = hasGranularPermission(
      result.user,
      category,
      action,
      db.rolesAndPermissions
    );

    if (!allowed) {
      addAuditLog(
        result.user.id,
        result.user.fullName,
        result.user.role,
        'Permission Denied',
        'Security',
        `Denied ${category}.${action} to ${result.user.email} (${result.user.role}) on ${req.method} ${req.originalUrl}`,
        req.ip || '127.0.0.1'
      );
      res.status(403).json({
        success: false,
        code: 'PERMISSION_DENIED',
        error: `Missing required permission: ${category}.${action}`
      });
      return;
    }

    (req as any).adminSession = {
      user: result.user,
      session: result.session
    };
    next();
  };
}

export function authenticateAdminAccount(
  identifier: string,
  password: string,
  ip: string = '127.0.0.1',
  requireSuperAdminRole = true
):
  | {
      ok: true;
      user: Omit<User, 'passwordHash'>;
      token: string;
      session: SuperAdminSession;
    }
  | {
      ok: false;
      status: number;
      code: string;
      error: string;
    } {
  const db = getDatabase();
  const status = getSuperAdminProvisioningStatus(db);

  if (requireSuperAdminRole && !status.provisioned) {
    return {
      ok: false,
      status: 403,
      code: 'NOT_PROVISIONED',
      error:
        'No provisioned Super Admin credentials configured on the server. Set SUPER_ADMIN_PASSWORD in environment secrets or run the server provisioning script.'
    };
  }

  const matchedUser = findAdminAccountByIdentifier(db, identifier, false);
  if (!matchedUser) {
    addAuditLog(
      'unknown',
      identifier || 'Unknown',
      'guest',
      requireSuperAdminRole ? 'Failed Super Admin Login' : 'Failed Administrator Login',
      'Security',
      `Unknown or unauthorized identifier attempted login (${identifier})`,
      ip
    );
    return {
      ok: false,
      status: 401,
      code: 'INVALID_CREDENTIALS',
      error: requireSuperAdminRole ? 'Invalid Super Admin credentials.' : 'Invalid administrator credentials.'
    };
  }

  const passwordMatches = verifyUserPasswordAgainstAccount(matchedUser, password);
  if (!passwordMatches) {
    addAuditLog(
      matchedUser.id,
      matchedUser.fullName,
      matchedUser.role,
      requireSuperAdminRole ? 'Failed Super Admin Login' : 'Failed Administrator Login',
      'Security',
      `Incorrect password attempt for ${matchedUser.email}`,
      ip
    );
    return {
      ok: false,
      status: 401,
      code: 'INVALID_CREDENTIALS',
      error: requireSuperAdminRole ? 'Invalid Super Admin credentials.' : 'Invalid administrator credentials.'
    };
  }

  const acctStatus = getEffectiveAccountStatus(matchedUser);
  if (acctStatus === 'suspended') {
    addAuditLog(
      matchedUser.id,
      matchedUser.fullName,
      matchedUser.role,
      'Blocked Login (Suspended Account)',
      'Security',
      `Suspended account ${matchedUser.email} attempted login`,
      ip
    );
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_SUSPENDED',
      error: matchedUser.suspensionReason
        ? `Account suspended: ${matchedUser.suspensionReason}`
        : 'This administrator account is currently suspended. Contact a Super Administrator.'
    };
  }

  if (acctStatus === 'inactive') {
    addAuditLog(
      matchedUser.id,
      matchedUser.fullName,
      matchedUser.role,
      'Blocked Login (Inactive Account)',
      'Security',
      `Deactivated account ${matchedUser.email} attempted login`,
      ip
    );
    return {
      ok: false,
      status: 403,
      code: 'ACCOUNT_INACTIVE',
      error: 'This administrator account is currently deactivated. Contact a Super Administrator.'
    };
  }

  if (requireSuperAdminRole && matchedUser.role !== 'super_admin') {
    addAuditLog(
      matchedUser.id,
      matchedUser.fullName,
      matchedUser.role,
      'Unauthorized Super Admin Login Attempt',
      'Security',
      `Non-Super-Admin role (${matchedUser.role}) attempted Super Admin CPanel sign-in (${matchedUser.email})`,
      ip
    );
    return {
      ok: false,
      status: 403,
      code: 'UNAUTHORIZED_ROLE',
      error: 'Your administrative role is not authorized for the Super Admin CPanel.'
    };
  }

  matchedUser.lastLogin = new Date().toISOString();
  saveDatabase();

  const { token, session } = createSuperAdminSession(matchedUser, ip);

  addAuditLog(
    matchedUser.id,
    matchedUser.fullName,
    matchedUser.role,
    requireSuperAdminRole ? 'Super Admin CPanel Login' : 'Administrator Login',
    'Authentication',
    `Authenticated successfully as ${matchedUser.role} (session expires ${new Date(session.expiresAt).toISOString()})`,
    ip
  );

  return {
    ok: true,
    user: sanitizeUser(matchedUser),
    token,
    session
  };
}

export function authenticateSuperAdminCredentials(
  identifier: string,
  password: string,
  ip: string = '127.0.0.1'
) {
  return authenticateAdminAccount(identifier, password, ip, true);
}

export function revokeSuperAdminSession(req: Request, res: Response): void {
  const { token } = extractTokenFromRequest(req);
  if (token) {
    const dotIdx = token.indexOf('.');
    if (dotIdx > 0) {
      try {
        const payload = JSON.parse(Buffer.from(token.slice(0, dotIdx), 'base64url').toString('utf8'));
        if (payload?.jti && activeSessions.has(payload.jti)) {
          const session = activeSessions.get(payload.jti)!;
          activeSessions.delete(payload.jti);
          addAuditLog(
            session.userId,
            session.email,
            session.role,
            session.role === 'super_admin' ? 'Super Admin Logout' : 'Administrator Logout',
            'Authentication',
            'Terminated active session cleanly.',
            req.ip || '127.0.0.1'
          );
        }
      } catch {
        // Ignore malformed token during logout
      }
    }
  }
  clearSuperAdminSessionCookie(req, res);
}

export function listActiveSuperAdminSessions(currentJti?: string): Array<{
  sessionRef: string;
  userId: string;
  email: string;
  role: UserRole;
  issuedAt: number;
  expiresAt: number;
  ip: string;
  isCurrent: boolean;
}> {
  const now = Date.now();
  const results: Array<{
    sessionRef: string;
    userId: string;
    email: string;
    role: UserRole;
    issuedAt: number;
    expiresAt: number;
    ip: string;
    isCurrent: boolean;
  }> = [];

  for (const [jti, session] of activeSessions.entries()) {
    if (now >= session.expiresAt) {
      activeSessions.delete(jti);
      continue;
    }
    results.push({
      sessionRef: session.sessionRef,
      userId: session.userId,
      email: session.email,
      role: session.role,
      issuedAt: session.issuedAt,
      expiresAt: session.expiresAt,
      ip: session.ip,
      isCurrent: Boolean(currentJti && jti === currentJti)
    });
  }

  return results.sort((a, b) => b.issuedAt - a.issuedAt);
}

export function revokeSuperAdminSessionByRef(
  sessionRef: string,
  currentJti?: string
): { ok: true; session: SuperAdminSession } | { ok: false; status: number; error: string } {
  for (const [jti, session] of activeSessions.entries()) {
    if (session.sessionRef === sessionRef) {
      if (currentJti && jti === currentJti) {
        return {
          ok: false,
          status: 400,
          error: 'Cannot revoke your current active session here. Use Logout instead.'
        };
      }
      activeSessions.delete(jti);
      return { ok: true, session };
    }
  }
  return { ok: false, status: 404, error: 'Active session not found.' };
}

export function revokeAllSessionsForUser(userId: string): number {
  let count = 0;
  for (const [jti, session] of activeSessions.entries()) {
    if (session.userId === userId) {
      activeSessions.delete(jti);
      count += 1;
    }
  }
  return count;
}

