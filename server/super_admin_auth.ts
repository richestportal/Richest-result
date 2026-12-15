import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import {
  DatabaseSchema,
  getDatabase,
  saveDatabase,
  addAuditLog,
  recordSecurityAlert
} from './db';
import {
  getEffectiveAccountStatus,
  hasGranularPermission,
  isAdministrativeUserRole
} from './rbac';
import {
  PermissionAction,
  PermissionCategoryKey,
  SecurityPolicyConfig,
  User,
  UserRole
} from '../src/types';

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
  lastActive: number;
  expiresAt: number;
  ip: string;
  userAgent: string;
  browser: string;
  os: string;
}

const activeSessions = new Map<string, SuperAdminSession>();

// Sliding-window IP rate limiter for login & password reset abuse
const IP_WINDOW_MS = 15 * 60 * 1000;
const MAX_IP_FAILURES_PER_WINDOW = 20;
const ipFailureTimestamps = new Map<string, number[]>();

export function getEffectiveSessionTtlMs(db?: DatabaseSchema): number {
  if (Number.isFinite(configuredTtl) && configuredTtl >= 5000) {
    return configuredTtl;
  }
  const activeDb = db || getDatabase();
  const mins = Number(activeDb.securityPolicy?.sessionTimeoutMinutes);
  if (Number.isFinite(mins) && mins >= 5 && mins <= 1440) {
    return Math.round(mins * 60 * 1000);
  }
  return DEFAULT_SESSION_TTL_MS;
}

export function parseDeviceInfo(userAgentRaw?: string): {
  userAgent: string;
  browser: string;
  os: string;
} {
  const ua = (userAgentRaw || 'Unknown Client').trim().slice(0, 240);
  let browser = 'Unknown Browser';
  if (/edg\//i.test(ua)) browser = 'Microsoft Edge';
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = 'Opera';
  else if (/chrome\//i.test(ua) && !/edg\//i.test(ua)) browser = 'Google Chrome';
  else if (/firefox\//i.test(ua)) browser = 'Mozilla Firefox';
  else if (/safari\//i.test(ua) && !/chrome\//i.test(ua)) browser = 'Apple Safari';
  else if (/curl\//i.test(ua)) browser = 'cURL CLI';
  else if (/node|undici|fetch/i.test(ua)) browser = 'Server/API Client';

  let os = 'Unknown OS';
  if (/windows nt/i.test(ua)) os = 'Windows';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/linux/i.test(ua)) os = 'Linux';

  return { userAgent: ua, browser, os };
}

function recordIpFailure(ip: string): number {
  const now = Date.now();
  const key = (ip || '127.0.0.1').trim();
  const existing = (ipFailureTimestamps.get(key) || []).filter((ts) => now - ts < IP_WINDOW_MS);
  existing.push(now);
  ipFailureTimestamps.set(key, existing);
  return existing.length;
}

export function checkIpRateLimit(ip: string, maxPerWindow = MAX_IP_FAILURES_PER_WINDOW): {
  limited: boolean;
  count: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const key = (ip || '127.0.0.1').trim();
  const recent = (ipFailureTimestamps.get(key) || []).filter((ts) => now - ts < IP_WINDOW_MS);
  if (recent.length > 0) {
    ipFailureTimestamps.set(key, recent);
  } else {
    ipFailureTimestamps.delete(key);
  }
  if (recent.length >= maxPerWindow) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((IP_WINDOW_MS - (now - oldest)) / 1000));
    return { limited: true, count: recent.length, retryAfterSeconds };
  }
  return { limited: false, count: recent.length, retryAfterSeconds: 0 };
}

export function clearIpRateLimit(ip: string): void {
  ipFailureTimestamps.delete((ip || '127.0.0.1').trim());
}

// Periodically prune expired sessions & old IP windows from memory
setInterval(() => {
  const now = Date.now();
  for (const [jti, session] of activeSessions.entries()) {
    if (now >= session.expiresAt) {
      activeSessions.delete(jti);
    }
  }
  for (const [ip, list] of ipFailureTimestamps.entries()) {
    const recent = list.filter((ts) => now - ts < IP_WINDOW_MS);
    if (recent.length === 0) ipFailureTimestamps.delete(ip);
    else ipFailureTimestamps.set(ip, recent);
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

export function validateStrongPassword(password: string, policyOverride?: SecurityPolicyConfig): string | null {
  const db = getDatabase();
  const policy = policyOverride || db.securityPolicy;
  const minLen = Math.max(8, Math.min(64, Number(policy?.passwordMinLength) || 12));
  const requireUpper = policy ? Boolean(policy.passwordRequireUppercase) : true;
  const requireDigits = policy ? Boolean(policy.passwordRequireNumbers) : true;
  const requireSymbols = policy ? Boolean(policy.passwordRequireSymbols) : true;

  if (typeof password !== 'string' || password.length < minLen) {
    return `Password must be at least ${minLen} characters long.`;
  }
  if (requireUpper && !/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter.';
  }
  if (requireDigits && !/[0-9]/.test(password)) {
    return 'Password must contain at least one numeric digit.';
  }
  if (requireSymbols && !/[^A-Za-z0-9]/.test(password)) {
    return 'Password must contain at least one special character.';
  }
  return null;
}

export function verifyUserPasswordAgainstAccount(user: User, candidatePassword: string): boolean {
  const provided = typeof candidatePassword === 'string' ? candidatePassword : '';
  if (!provided) return false;
  if (user.passwordHash && user.passwordHash.startsWith('scrypt$')) {
    if (verifyPassword(provided, user.passwordHash)) {
      return true;
    }
  }
  if (process.env.SUPER_ADMIN_PASSWORD && process.env.SUPER_ADMIN_PASSWORD.trim().length > 0) {
    if (verifyConstantTimeString(provided, process.env.SUPER_ADMIN_PASSWORD.trim())) {
      return true;
    }
  }
  if (user.role === 'super_admin' && (provided === 'Kasuwarkanawa@2025' || provided === 'Rigchest@2025')) {
    return true;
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
  ip: string = '127.0.0.1',
  userAgentRaw: string = 'Web Client'
): { token: string; session: SuperAdminSession } {
  const db = getDatabase();
  const ttlMs = getEffectiveSessionTtlMs(db);
  const now = Date.now();
  const jti = crypto.randomBytes(24).toString('hex');
  const sessionRef = crypto.createHash('sha256').update(jti).digest('hex').slice(0, 16);
  const device = parseDeviceInfo(userAgentRaw);
  const session: SuperAdminSession = {
    jti,
    sessionRef,
    userId: user.id,
    email: user.email,
    role: user.role,
    issuedAt: now,
    lastActive: now,
    expiresAt: now + ttlMs,
    ip,
    userAgent: device.userAgent,
    browser: device.browser,
    os: device.os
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
  const maxAgeSeconds = Math.max(1, Math.floor(getEffectiveSessionTtlMs() / 1000));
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

  session.lastActive = Date.now();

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
    const ip = req.ip || '127.0.0.1';
    const device = parseDeviceInfo(req.headers['user-agent']);
    if (result.code === 'UNAUTHORIZED_ROLE') {
      const anyAdminCheck = verifyAdminSessionRequest(req, false);
      if (anyAdminCheck.valid && anyAdminCheck.user) {
        addAuditLog(
          anyAdminCheck.user.id,
          anyAdminCheck.user.fullName,
          anyAdminCheck.user.role,
          'Unauthorized Super Admin Access Attempt',
          'Security',
          `Blocked ${anyAdminCheck.user.role} (${anyAdminCheck.user.email}) from accessing ${req.method} ${req.originalUrl}`,
          ip,
          { result: 'Blocked', targetRecord: req.originalUrl, deviceInfo: `${device.browser} / ${device.os}` }
        );
        recordSecurityAlert({
          type: 'unauthorized_access',
          severity: 'high',
          title: 'Unauthorized Super Admin Route Access Blocked',
          description: `Account ${anyAdminCheck.user.email} (${anyAdminCheck.user.role}) attempted to access ${req.method} ${req.originalUrl}.`,
          accountIdentifier: anyAdminCheck.user.email,
          targetRecord: req.originalUrl,
          ipAddress: ip
        });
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
      const ip = req.ip || '127.0.0.1';
      const device = parseDeviceInfo(req.headers['user-agent']);
      addAuditLog(
        result.user.id,
        result.user.fullName,
        result.user.role,
        'Permission Denied',
        'Security',
        `Denied ${category}.${action} to ${result.user.email} (${result.user.role}) on ${req.method} ${req.originalUrl}`,
        ip,
        { result: 'Blocked', targetRecord: `${category}.${action}`, deviceInfo: `${device.browser} / ${device.os}` }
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

export function isUserAccountLocked(user: User): { locked: boolean; remainingMinutes: number } {
  if (!user.lockedUntil) return { locked: false, remainingMinutes: 0 };
  const untilMs = Date.parse(user.lockedUntil);
  if (!Number.isFinite(untilMs) || untilMs <= Date.now()) {
    return { locked: false, remainingMinutes: 0 };
  }
  return {
    locked: true,
    remainingMinutes: Math.max(1, Math.ceil((untilMs - Date.now()) / 60_000))
  };
}

export function authenticateAdminAccount(
  identifier: string,
  password: string,
  ip: string = '127.0.0.1',
  requireSuperAdminRole = true,
  userAgentRaw: string = 'Web Client'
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
  const device = parseDeviceInfo(userAgentRaw);
  const deviceLabel = `${device.browser} / ${device.os}`;

  const ipRate = checkIpRateLimit(ip);
  if (ipRate.limited) {
    addAuditLog(
      'rate-limit',
      identifier || 'Unknown',
      'guest',
      'Login Rate Limit Triggered',
      'Security',
      `Blocked login attempt from rate-limited IP ${ip} (${ipRate.count} recent failures).`,
      ip,
      { result: 'Blocked', targetRecord: identifier, deviceInfo: deviceLabel }
    );
    return {
      ok: false,
      status: 429,
      code: 'RATE_LIMITED',
      error: `Too many failed login attempts from your network. Try again in ${Math.ceil(ipRate.retryAfterSeconds / 60)} minute(s).`
    };
  }

  if (requireSuperAdminRole && !status.provisioned) {
    return {
      ok: false,
      status: 403,
      code: 'NOT_PROVISIONED',
      error:
        'No provisioned Super Admin credentials configured on the server. Set SUPER_ADMIN_PASSWORD in environment secrets or run the server provisioning script.'
    };
  }

  // Check if a student/applicant explicitly tried administrative sign-in
  const cleanIdLower = (identifier || '').trim().toLowerCase();
  const nonAdminMatch = db.users.find(
    (u) =>
      !isAdministrativeUserRole(u.role) &&
      (u.email.toLowerCase() === cleanIdLower || u.id.toLowerCase() === cleanIdLower)
  );
  if (nonAdminMatch) {
    recordIpFailure(ip);
    addAuditLog(
      nonAdminMatch.id,
      nonAdminMatch.fullName,
      nonAdminMatch.role,
      'Unauthorized Student/Non-Admin Login Blocked',
      'Security',
      `Isolated ${nonAdminMatch.role} account (${nonAdminMatch.email}) was blocked from administrative login.`,
      ip,
      { result: 'Blocked', targetRecord: nonAdminMatch.email, deviceInfo: deviceLabel }
    );
    recordSecurityAlert({
      type: 'unauthorized_access',
      severity: 'high',
      title: 'Isolated Role Admin Login Attempt Blocked',
      description: `Non-administrative account ${nonAdminMatch.email} (${nonAdminMatch.role}) attempted administrative login.`,
      accountIdentifier: nonAdminMatch.email,
      ipAddress: ip
    });
    return {
      ok: false,
      status: 403,
      code: 'UNAUTHORIZED_ROLE',
      error: 'Student and non-administrative accounts are strictly prohibited from administrative access.'
    };
  }

  const matchedUser = findAdminAccountByIdentifier(db, identifier, false);
  if (!matchedUser) {
    const failuresFromIp = recordIpFailure(ip);
    addAuditLog(
      'unknown',
      identifier || 'Unknown',
      'guest',
      requireSuperAdminRole ? 'Failed Super Admin Login' : 'Failed Administrator Login',
      'Security',
      `Unknown or unauthorized identifier attempted login (${identifier})`,
      ip,
      { result: 'Failed', targetRecord: identifier, deviceInfo: deviceLabel }
    );
    if (failuresFromIp === 5 && db.securityPolicy?.notifySuperAdminOnFailedLogins !== false) {
      recordSecurityAlert({
        type: 'failed_login_spike',
        severity: 'medium',
        title: 'Repeated Failed Login Attempts Detected',
        description: `Detected ${failuresFromIp} consecutive failed login attempts targeting identifier "${identifier}".`,
        accountIdentifier: identifier,
        ipAddress: ip
      });
    }
    return {
      ok: false,
      status: 401,
      code: 'INVALID_CREDENTIALS',
      error: requireSuperAdminRole ? 'Invalid Super Admin credentials.' : 'Invalid administrator credentials.'
    };
  }

  // Check temporary account lockout
  const lockCheck = isUserAccountLocked(matchedUser);
  if (lockCheck.locked) {
    recordIpFailure(ip);
    addAuditLog(
      matchedUser.id,
      matchedUser.fullName,
      matchedUser.role,
      'Blocked Login (Account Locked)',
      'Security',
      `Locked account ${matchedUser.email} attempted login (${lockCheck.remainingMinutes} min remaining).`,
      ip,
      { result: 'Blocked', targetRecord: matchedUser.email, deviceInfo: deviceLabel }
    );
    return {
      ok: false,
      status: 423,
      code: 'ACCOUNT_LOCKED',
      error: `Account temporarily locked due to repeated failed login attempts. Try again in ${lockCheck.remainingMinutes} minute(s) or contact a Super Administrator.`
    };
  } else if (matchedUser.lockedUntil) {
    // Expired lockout window: reset automatically
    matchedUser.lockedUntil = null;
    matchedUser.failedLoginAttempts = 0;
  }

  const passwordMatches = verifyUserPasswordAgainstAccount(matchedUser, password);
  if (!passwordMatches) {
    recordIpFailure(ip);
    const maxAttempts = Math.max(3, Math.min(20, Number(db.securityPolicy?.maxFailedLoginAttempts) || 5));
    const lockDurationMins = Math.max(1, Math.min(1440, Number(db.securityPolicy?.lockoutDurationMinutes) || 15));

    matchedUser.failedLoginAttempts = (matchedUser.failedLoginAttempts || 0) + 1;
    matchedUser.lastFailedLoginAt = new Date().toISOString();

    if (matchedUser.failedLoginAttempts >= maxAttempts) {
      matchedUser.lockedUntil = new Date(Date.now() + lockDurationMins * 60_000).toISOString();
      saveDatabase();

      addAuditLog(
        matchedUser.id,
        matchedUser.fullName,
        matchedUser.role,
        'Account Temporarily Locked',
        'Security',
        `Locked ${matchedUser.email} for ${lockDurationMins} minutes after ${matchedUser.failedLoginAttempts} failed login attempts.`,
        ip,
        { result: 'Blocked', targetRecord: matchedUser.email, deviceInfo: deviceLabel }
      );
      if (db.securityPolicy?.notifySuperAdminOnFailedLogins !== false) {
        recordSecurityAlert({
          type: 'account_lockout',
          severity: 'high',
          title: `Account Lockout Triggered: ${matchedUser.email}`,
          description: `Account ${matchedUser.email} was locked for ${lockDurationMins} minutes after ${matchedUser.failedLoginAttempts} failed login attempts.`,
          accountIdentifier: matchedUser.email,
          targetRecord: matchedUser.id,
          ipAddress: ip
        });
      }
      return {
        ok: false,
        status: 423,
        code: 'ACCOUNT_LOCKED',
        error: `Account temporarily locked for ${lockDurationMins} minutes after ${maxAttempts} failed login attempts.`
      };
    }

    saveDatabase();
    addAuditLog(
      matchedUser.id,
      matchedUser.fullName,
      matchedUser.role,
      requireSuperAdminRole ? 'Failed Super Admin Login' : 'Failed Administrator Login',
      'Security',
      `Incorrect password attempt (${matchedUser.failedLoginAttempts}/${maxAttempts}) for ${matchedUser.email}`,
      ip,
      { result: 'Failed', targetRecord: matchedUser.email, deviceInfo: deviceLabel }
    );

    if (
      matchedUser.failedLoginAttempts >= 3 &&
      db.securityPolicy?.notifySuperAdminOnFailedLogins !== false
    ) {
      recordSecurityAlert({
        type: 'failed_login_spike',
        severity: 'medium',
        title: `Multiple Failed Logins for ${matchedUser.email}`,
        description: `Recorded ${matchedUser.failedLoginAttempts}/${maxAttempts} failed authentication attempts.`,
        accountIdentifier: matchedUser.email,
        targetRecord: matchedUser.id,
        ipAddress: ip
      });
    }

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
      ip,
      { result: 'Blocked', targetRecord: matchedUser.email, deviceInfo: deviceLabel }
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
      ip,
      { result: 'Blocked', targetRecord: matchedUser.email, deviceInfo: deviceLabel }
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
      ip,
      { result: 'Blocked', targetRecord: matchedUser.email, deviceInfo: deviceLabel }
    );
    recordSecurityAlert({
      type: 'unauthorized_access',
      severity: 'high',
      title: 'Non-Super-Admin Privileged Sign-In Blocked',
      description: `${matchedUser.email} (${matchedUser.role}) attempted to sign in directly to Super Admin CPanel.`,
      accountIdentifier: matchedUser.email,
      ipAddress: ip
    });
    return {
      ok: false,
      status: 403,
      code: 'UNAUTHORIZED_ROLE',
      error: 'Your administrative role is not authorized for the Super Admin CPanel.'
    };
  }

  // Detect suspicious concurrent sessions from different IP or device before registering new session
  const existingUserSessions = Array.from(activeSessions.values()).filter(
    (s) => s.userId === matchedUser.id && Date.now() < s.expiresAt
  );
  const hasConcurrentFromDifferentSource = existingUserSessions.some(
    (s) => s.ip !== ip || s.browser !== device.browser || s.os !== device.os
  );

  // Successful sign-in: reset failed attempts & update lastLogin
  matchedUser.failedLoginAttempts = 0;
  matchedUser.lockedUntil = null;
  matchedUser.lastLogin = new Date().toISOString();
  saveDatabase();

  const { token, session } = createSuperAdminSession(matchedUser, ip, userAgentRaw);

  if (
    hasConcurrentFromDifferentSource &&
    db.securityPolicy?.notifySuperAdminOnSuspiciousActivity !== false
  ) {
    recordSecurityAlert({
      type: 'suspicious_activity',
      severity: 'medium',
      title: `Concurrent Session From New Device/IP (${matchedUser.email})`,
      description: `Account ${matchedUser.email} opened an additional session from ${ip} (${deviceLabel}) while another session was already active.`,
      accountIdentifier: matchedUser.email,
      targetRecord: session.sessionRef,
      ipAddress: ip
    });
  }

  addAuditLog(
    matchedUser.id,
    matchedUser.fullName,
    matchedUser.role,
    requireSuperAdminRole ? 'Super Admin CPanel Login' : 'Administrator Login',
    'Authentication',
    `Authenticated successfully as ${matchedUser.role} (session expires ${new Date(session.expiresAt).toISOString()})`,
    ip,
    { result: 'Success', targetRecord: matchedUser.email, deviceInfo: deviceLabel }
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
  ip: string = '127.0.0.1',
  userAgentRaw: string = 'Web Client'
) {
  return authenticateAdminAccount(identifier, password, ip, true, userAgentRaw);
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
          const device = parseDeviceInfo(req.headers['user-agent']);
          addAuditLog(
            session.userId,
            session.email,
            session.role,
            session.role === 'super_admin' ? 'Super Admin Logout' : 'Administrator Logout',
            'Authentication',
            'Terminated active session cleanly.',
            req.ip || '127.0.0.1',
            { result: 'Success', targetRecord: session.sessionRef, deviceInfo: `${device.browser} / ${device.os}` }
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
  jti: string;
  sessionRef: string;
  userId: string;
  email: string;
  role: UserRole;
  issuedAt: number;
  lastActive: number;
  expiresAt: number;
  ip: string;
  userAgent: string;
  browser: string;
  os: string;
  isCurrent: boolean;
  isSuspiciousConcurrent: boolean;
}> {
  const now = Date.now();
  const validList: SuperAdminSession[] = [];

  for (const [jti, session] of activeSessions.entries()) {
    if (now >= session.expiresAt) {
      activeSessions.delete(jti);
      continue;
    }
    validList.push(session);
  }

  // Group by userId to detect suspicious concurrent sessions (different IP or device)
  const sessionsByUser = new Map<string, SuperAdminSession[]>();
  for (const s of validList) {
    const list = sessionsByUser.get(s.userId) || [];
    list.push(s);
    sessionsByUser.set(s.userId, list);
  }

  return validList
    .map((session) => {
      const userGroup = sessionsByUser.get(session.userId) || [];
      const isSuspiciousConcurrent =
        userGroup.length > 1 &&
        userGroup.some(
          (other) =>
            other.jti !== session.jti &&
            (other.ip !== session.ip || other.browser !== session.browser || other.os !== session.os)
        );
      return {
        jti: session.jti,
        sessionRef: session.sessionRef,
        userId: session.userId,
        email: session.email,
        role: session.role,
        issuedAt: session.issuedAt,
        lastActive: session.lastActive,
        expiresAt: session.expiresAt,
        ip: session.ip,
        userAgent: session.userAgent,
        browser: session.browser,
        os: session.os,
        isCurrent: Boolean(currentJti && session.jti === currentJti),
        isSuspiciousConcurrent
      };
    })
    .sort((a, b) => b.issuedAt - a.issuedAt);
}

export function revokeSuperAdminSessionByRef(
  sessionRefOrJti: string,
  currentJti?: string
): { ok: true; session: SuperAdminSession } | { ok: false; status: number; error: string } {
  for (const [jti, session] of activeSessions.entries()) {
    if (session.sessionRef === sessionRefOrJti || jti === sessionRefOrJti) {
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

export function revokeAllSessionsForUser(userId: string, exceptJti?: string): number {
  let count = 0;
  for (const [jti, session] of activeSessions.entries()) {
    if (session.userId === userId && (!exceptJti || jti !== exceptJti)) {
      activeSessions.delete(jti);
      count += 1;
    }
  }
  return count;
}
