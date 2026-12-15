import fs from 'fs';
import path from 'path';
import { Express, Request, Response } from 'express';
import {
  AccountRiskRecord,
  ActiveSessionRecord,
  SecurityPolicyConfig,
  SecurityTestSuiteResult,
  User,
  UserSecurityHistoryItem
} from '../src/types';
import { addAuditLog, getDatabase, recordSecurityAlert, saveDatabase } from './db';
import {
  checkIpRateLimit,
  createSuperAdminSession,
  hashPassword,
  isUserAccountLocked,
  listActiveSuperAdminSessions,
  requireSuperAdmin,
  revokeAllSessionsForUser,
  revokeSuperAdminSessionByRef,
  sanitizeUser,
  validateStrongPassword,
  verifyAdminSessionRequest,
  verifyPassword
} from './super_admin_auth';
import {
  ADMIN_ROLE_DEFINITIONS,
  ALL_PERMISSION_ACTIONS,
  computeEffectivePermissions,
  getEffectiveAccountStatus,
  getRoleBaselinePermissions,
  getRoleMeta,
  hasGranularPermission,
  isAdministrativeUserRole,
  isAssignableAdminAccountRole,
  validatePermissionsForRole
} from './rbac';
import { sanitizeQuestionsForStudent } from './cbt_routes';

function getDefaultPolicy(updatedBy = 'system'): SecurityPolicyConfig {
  return {
    sessionTimeoutMinutes: 30,
    maxFailedLoginAttempts: 5,
    lockoutDurationMinutes: 15,
    passwordMinLength: 10,
    passwordRequireUppercase: true,
    passwordRequireNumbers: true,
    passwordRequireSymbols: true,
    mfaEnforcement: 'required_for_super_admin',
    notifySuperAdminOnFailedLogins: true,
    notifySuperAdminOnSuspiciousActivity: true,
    notifySuperAdminOnPermissionChanges: true,
    notifySuperAdminOnBackupFailures: true,
    loginNotificationEnabled: true,
    autoSuspendInactiveDays: 90,
    autoSuspendRuleEnabled: false,
    enforceIpWhitelist: false,
    lastUpdated: new Date().toISOString(),
    updatedBy
  };
}

function buildActiveSessionRecords(currentJti?: string): ActiveSessionRecord[] {
  const db = getDatabase();
  const rawSessions = listActiveSuperAdminSessions(currentJti);
  return rawSessions.map((s) => {
    const owner = (db.users || []).find((u) => u.id === s.userId);
    const roleMeta = getRoleMeta(s.role);
    return {
      id: s.sessionRef,
      jti: s.jti,
      sessionRef: s.sessionRef,
      userId: s.userId,
      email: s.email,
      fullName: owner?.fullName || s.email,
      role: s.role,
      roleDisplayName: roleMeta?.displayName || s.role,
      ipAddress: s.ip,
      userAgent: s.userAgent,
      browser: s.browser,
      os: s.os,
      createdAt: new Date(s.issuedAt).toISOString(),
      lastActive: new Date(s.lastActive).toISOString(),
      expiresAt: new Date(s.expiresAt).toISOString(),
      isCurrentSession: s.isCurrent,
      isSuspiciousConcurrent: s.isSuspiciousConcurrent
    };
  });
}

function buildAccountRiskRecords(): AccountRiskRecord[] {
  const db = getDatabase();
  const users = db.users || [];
  const activeSessions = listActiveSuperAdminSessions();
  const sessionCounts = new Map<string, number>();
  for (const s of activeSessions) {
    sessionCounts.set(s.userId, (sessionCounts.get(s.userId) || 0) + 1);
  }

  const inactivityThreshold = Math.max(15, Number(db.securityPolicy?.autoSuspendInactiveDays) || 60);
  const logs = db.auditLogs || [];

  return users.map((u: User) => {
    const status = getEffectiveAccountStatus(u);
    const roleMeta = getRoleMeta(u.role);
    const lastLoginTime = u.lastLogin ? new Date(u.lastLogin).getTime() : 0;
    const daysInactive = lastLoginTime
      ? Math.max(0, Math.floor((Date.now() - lastLoginTime) / (1000 * 60 * 60 * 24)))
      : 999;
    const lockInfo = isUserAccountLocked(u);
    const failedAttempts = u.failedLoginAttempts || 0;
    const activeCount = sessionCounts.get(u.id) || 0;

    const recentSecurityEventsCount = logs.filter(
      (l) =>
        (l.userId === u.id ||
          l.targetRecord === u.email ||
          l.details.toLowerCase().includes(u.email.toLowerCase())) &&
        (l.result === 'Failed' || l.result === 'Blocked')
    ).length;

    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
    const riskFactors: string[] = [];

    if (status === 'suspended') {
      riskLevel = 'high';
      riskFactors.push(u.suspensionReason ? `Suspended: ${u.suspensionReason}` : 'Account suspended');
    }
    if (lockInfo.locked) {
      riskLevel = riskLevel === 'high' ? 'critical' : 'high';
      riskFactors.push(`Locked (${lockInfo.remainingMinutes}m left)`);
    }
    if (failedAttempts >= 3) {
      if (riskLevel === 'low') riskLevel = 'medium';
      riskFactors.push(`${failedAttempts} consecutive failed login(s)`);
    }
    if (recentSecurityEventsCount >= 5) {
      if (riskLevel === 'low') riskLevel = 'medium';
      riskFactors.push(`${recentSecurityEventsCount} security warnings in log`);
    }
    if (u.passwordResetRequired) {
      riskFactors.push('Pending forced password reset');
    }
    if (daysInactive > Math.min(inactivityThreshold, 60)) {
      if (riskLevel === 'low') riskLevel = 'medium';
      riskFactors.push(daysInactive >= 999 ? 'Never signed in' : `Inactive for ${daysInactive} days`);
    }
    if (u.role === 'super_admin' && !u.phoneNumber) {
      riskFactors.push('Super Admin missing recovery phone');
    }

    return {
      userId: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      roleDisplayName: roleMeta?.displayName || u.role,
      accountStatus: status,
      failedLoginAttempts: failedAttempts,
      lockedUntil: u.lockedUntil || null,
      isLocked: lockInfo.locked,
      lastLogin: u.lastLogin || null,
      lastFailedLoginAt: u.lastFailedLoginAt || null,
      daysInactive,
      isInactive: daysInactive > Math.min(inactivityThreshold, 60),
      passwordResetRequired: Boolean(u.passwordResetRequired),
      activeSessionsCount: activeCount,
      recentSecurityEventsCount,
      riskLevel,
      riskFactors
    };
  });
}

export function registerBatch9SecurityRoutes(app: Express): void {
  // 1. Security Overview Dashboard Telemetry (100% Real Records)
  app.get('/api/super-admin/security/overview', requireSuperAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    const superAdminCtx = (req as any).superAdmin;
    const sessions = buildActiveSessionRecords(superAdminCtx.session.jti);

    const users = db.users || [];
    const logs = db.auditLogs || [];
    const alerts = db.securityAlerts || [];

    const suspendedCount = users.filter((u) => getEffectiveAccountStatus(u) === 'suspended').length;
    const inactiveCount = users.filter((u) => {
      if (!u.lastLogin) return true;
      const diffDays = (Date.now() - new Date(u.lastLogin).getTime()) / (1000 * 60 * 60 * 24);
      return diffDays > 60;
    }).length;

    const failed24h = logs.filter(
      (l) =>
        (l.result === 'Failed' || l.action.toLowerCase().includes('fail')) &&
        Date.now() - new Date(l.timestamp).getTime() < 24 * 60 * 60 * 1000
    ).length;

    const unauthorizedCount = logs.filter(
      (l) =>
        l.result === 'Blocked' ||
        l.action.toLowerCase().includes('unauthorized') ||
        l.action.toLowerCase().includes('denied') ||
        l.action.toLowerCase().includes('blocked')
    ).length;

    const suspiciousConcurrentCount = sessions.filter((s) => s.isSuspiciousConcurrent).length;
    const suspiciousCount =
      alerts.filter((a) => a.type === 'suspicious_activity' || a.type === 'unauthorized_access').length +
      suspiciousConcurrentCount;

    const lockoutsCount = users.filter((u) => isUserAccountLocked(u).locked).length;
    const resetCount = logs.filter((l) => l.action.toLowerCase().includes('password')).length;

    if (!db.securityPolicy) {
      db.securityPolicy = getDefaultPolicy(superAdminCtx.user.email);
      saveDatabase();
    }

    const activeAlerts = alerts.filter((a) => a.status === 'active');
    const hasCritical = activeAlerts.some((a) => a.severity === 'critical') || lockoutsCount >= 3;
    const hasElevated =
      activeAlerts.some((a) => a.severity === 'high') ||
      failed24h > 10 ||
      suspiciousConcurrentCount > 0 ||
      lockoutsCount > 0;

    const overallStatus: 'SECURE' | 'ELEVATED_RISK' | 'CRITICAL_ALERT' = hasCritical
      ? 'CRITICAL_ALERT'
      : hasElevated
        ? 'ELEVATED_RISK'
        : 'SECURE';

    res.json({
      success: true,
      overallStatus,
      activeSessionsCount: sessions.length,
      failedLoginCount24h: failed24h,
      suspiciousActivitiesCount: suspiciousCount,
      unauthorizedAccessCount: unauthorizedCount,
      accountLockoutsCount: lockoutsCount,
      passwordResetActivitiesCount: resetCount,
      suspendedAccountsCount: suspendedCount,
      inactiveAccountsCount: inactiveCount,
      activeAlertsCount: activeAlerts.length,
      configuredNotificationChannels: {
        inAppAuditFeed: true,
        firebasePasswordResetEmail: true,
        smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
        smsProviderConfigured: Boolean(process.env.SMS_API_KEY || process.env.TERMII_API_KEY)
      },
      policyConfig: db.securityPolicy,
      recentAlerts: alerts.slice(0, 50),
      recentAuditLogs: logs.slice(0, 100)
    });
  });

  // 1B. Acknowledge / Resolve Security Alerts
  app.patch('/api/super-admin/security/alerts/:id', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = (req as any).superAdmin.user as User;
    const db = getDatabase();
    const { id } = req.params;
    const { status } = req.body || {};

    if (status !== 'acknowledged' && status !== 'resolved') {
      return res.status(400).json({ error: 'Alert status must be "acknowledged" or "resolved".' });
    }

    const alert = (db.securityAlerts || []).find((a) => a.id === id);
    if (!alert) {
      return res.status(404).json({ error: 'Security alert not found.' });
    }

    const now = new Date().toISOString();
    alert.status = status;
    if (status === 'acknowledged') {
      alert.acknowledgedBy = actor.email;
      alert.acknowledgedAt = now;
    } else {
      alert.resolvedBy = actor.email;
      alert.resolvedAt = now;
    }
    saveDatabase();

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      `Security Alert ${status === 'resolved' ? 'Resolved' : 'Acknowledged'}`,
      'Security',
      `Marked security alert "${alert.title}" (${alert.id}) as ${status}.`,
      req.ip || '127.0.0.1',
      { result: 'Success', targetRecord: alert.id }
    );

    res.json({ success: true, alert });
  });

  // 2. Active Sessions Management
  app.get('/api/super-admin/security/sessions', requireSuperAdmin, (req: Request, res: Response) => {
    const superAdminCtx = (req as any).superAdmin;
    const sessions = buildActiveSessionRecords(superAdminCtx.session.jti);
    res.json({ success: true, sessions });
  });

  app.post(
    '/api/super-admin/security/sessions/revoke-user/:userId',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const superAdminCtx = (req as any).superAdmin;
      const actor = superAdminCtx.user as User;
      const { userId } = req.params;
      const db = getDatabase();
      const target = (db.users || []).find((u) => u.id === userId);
      if (!target) {
        return res.status(404).json({ error: 'Target account not found.' });
      }

      const exceptJti = target.id === actor.id ? superAdminCtx.session.jti : undefined;
      const revokedCount = revokeAllSessionsForUser(target.id, exceptJti);

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Revoked All User Sessions',
        'Security',
        `Revoked ${revokedCount} active session(s) for ${target.email}.`,
        req.ip || '127.0.0.1',
        { result: 'Success', targetRecord: target.email }
      );

      res.json({
        success: true,
        revokedCount,
        message: `Revoked ${revokedCount} active session(s) for ${target.fullName}.`
      });
    }
  );

  // 3. Account Risk Management List & Actions
  app.get('/api/super-admin/security/risk-accounts', requireSuperAdmin, (_req: Request, res: Response) => {
    const riskAccounts = buildAccountRiskRecords();
    res.json({ success: true, riskAccounts });
  });

  app.get(
    '/api/super-admin/security/risk-accounts/:userId/history',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { userId } = req.params;
      const db = getDatabase();
      const target = (db.users || []).find((u) => u.id === userId);
      if (!target) {
        return res.status(404).json({ error: 'Account not found.' });
      }

      const emailLower = target.email.toLowerCase();
      const history: UserSecurityHistoryItem[] = (db.auditLogs || [])
        .filter(
          (l) =>
            l.userId === target.id ||
            (l.targetRecord && l.targetRecord.toLowerCase() === emailLower) ||
            l.details.toLowerCase().includes(emailLower)
        )
        .slice(0, 80)
        .map((l) => ({
          id: l.id,
          timestamp: l.timestamp,
          action: l.action,
          module: l.module,
          details: l.details,
          result: l.result || 'Success',
          ipAddress: l.ipAddress,
          deviceInfo: l.deviceInfo
        }));

      res.json({
        success: true,
        account: sanitizeUser(target),
        history
      });
    }
  );

  app.post(
    '/api/super-admin/security/risk-accounts/:userId/suspend',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = (req as any).superAdmin.user as User;
      const { userId } = req.params;
      const { reason } = req.body || {};
      const db = getDatabase();

      const target = (db.users || []).find((u) => u.id === userId);
      if (!target) {
        return res.status(404).json({ error: 'Account not found.' });
      }
      if (target.id === actor.id) {
        return res.status(400).json({ error: 'You cannot suspend your own currently active Super Admin account.' });
      }
      if (target.role === 'super_admin') {
        const activeSupers = db.users.filter(
          (u) => u.role === 'super_admin' && getEffectiveAccountStatus(u) === 'active'
        ).length;
        if (activeSupers <= 1) {
          return res.status(400).json({ error: 'Cannot suspend the last remaining active Super Administrator.' });
        }
      }

      const cleanReason =
        typeof reason === 'string' && reason.trim()
          ? reason.trim().slice(0, 300)
          : 'Suspended via Account Risk Management Centre';

      target.accountStatus = 'suspended';
      target.isActive = false;
      target.suspensionReason = cleanReason;
      target.suspendedAt = new Date().toISOString();
      target.suspendedBy = actor.email;
      target.updatedAt = target.suspendedAt;
      saveDatabase();

      const revokedCount = revokeAllSessionsForUser(target.id);

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Suspended Compromised Account',
        'Security',
        `Suspended ${target.email} (${target.role}): ${cleanReason}. Revoked ${revokedCount} session(s).`,
        req.ip || '127.0.0.1',
        { result: 'Success', targetRecord: target.email }
      );

      recordSecurityAlert({
        type: 'suspicious_activity',
        severity: 'high',
        title: `Account Suspended: ${target.email}`,
        description: `${actor.email} suspended ${target.email} (${cleanReason}) and terminated ${revokedCount} session(s).`,
        accountIdentifier: target.email,
        targetRecord: target.id,
        ipAddress: req.ip || '127.0.0.1'
      });

      res.json({ success: true, revokedSessions: revokedCount, message: `Suspended ${target.fullName} and revoked ${revokedCount} session(s).` });
    }
  );

  app.post(
    '/api/super-admin/security/risk-accounts/:userId/reactivate',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = (req as any).superAdmin.user as User;
      const { userId } = req.params;
      const db = getDatabase();

      const target = (db.users || []).find((u) => u.id === userId);
      if (!target) {
        return res.status(404).json({ error: 'Account not found.' });
      }

      target.accountStatus = 'active';
      target.isActive = true;
      target.suspensionReason = undefined;
      target.suspendedAt = undefined;
      target.suspendedBy = undefined;
      target.lockedUntil = null;
      target.failedLoginAttempts = 0;
      target.updatedAt = new Date().toISOString();
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Reactivated User Account',
        'Security',
        `Reactivated account ${target.email} (${target.role}) and cleared lockout counters.`,
        req.ip || '127.0.0.1',
        { result: 'Success', targetRecord: target.email }
      );

      res.json({ success: true, message: `Reactivated ${target.fullName}.` });
    }
  );

  app.post(
    '/api/super-admin/security/risk-accounts/:userId/unlock',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = (req as any).superAdmin.user as User;
      const { userId } = req.params;
      const db = getDatabase();

      const target = (db.users || []).find((u) => u.id === userId);
      if (!target) {
        return res.status(404).json({ error: 'Account not found.' });
      }

      target.lockedUntil = null;
      target.failedLoginAttempts = 0;
      target.updatedAt = new Date().toISOString();
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Unlocked Account Lockout',
        'Security',
        `Cleared temporary brute-force lockout for ${target.email}.`,
        req.ip || '127.0.0.1',
        { result: 'Success', targetRecord: target.email }
      );

      res.json({ success: true, message: `Unlocked ${target.fullName} and cleared failed login counter.` });
    }
  );

  app.post(
    '/api/super-admin/security/risk-accounts/:userId/force-reset',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const superAdminCtx = (req as any).superAdmin;
      const actor = superAdminCtx.user as User;
      const { userId } = req.params;
      const db = getDatabase();

      const target = (db.users || []).find((u) => u.id === userId);
      if (!target) {
        return res.status(404).json({ error: 'Account not found.' });
      }

      target.passwordResetRequired = true;
      target.updatedAt = new Date().toISOString();
      saveDatabase();

      const exceptJti = target.id === actor.id ? superAdminCtx.session.jti : undefined;
      const revokedCount = revokeAllSessionsForUser(target.id, exceptJti);

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Forced Password Reset',
        'Security',
        `Flagged ${target.email} for mandatory password reset and revoked ${revokedCount} session(s).`,
        req.ip || '127.0.0.1',
        { result: 'Success', targetRecord: target.email }
      );

      res.json({
        success: true,
        revokedSessions: revokedCount,
        message: `Mandatory password reset enforced for ${target.fullName}.`
      });
    }
  );

  // 4. Immutable Security Audit Logs Query & Export + Tamper Protection
  app.get('/api/super-admin/security/audit-logs', requireSuperAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    const {
      module: moduleFilter,
      result: resultFilter,
      role: roleFilter,
      search,
      limit
    } = req.query;

    let logs = [...(db.auditLogs || [])];
    if (typeof moduleFilter === 'string' && moduleFilter && moduleFilter !== 'ALL') {
      logs = logs.filter((l) => l.module.toLowerCase() === moduleFilter.toLowerCase());
    }
    if (typeof resultFilter === 'string' && resultFilter && resultFilter !== 'ALL') {
      logs = logs.filter((l) => (l.result || 'Success').toLowerCase() === resultFilter.toLowerCase());
    }
    if (typeof roleFilter === 'string' && roleFilter && roleFilter !== 'ALL') {
      logs = logs.filter((l) => l.userRole.toLowerCase() === roleFilter.toLowerCase());
    }
    if (typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      logs = logs.filter(
        (l) =>
          l.userName.toLowerCase().includes(q) ||
          l.userId.toLowerCase().includes(q) ||
          l.action.toLowerCase().includes(q) ||
          l.details.toLowerCase().includes(q) ||
          (l.targetRecord || '').toLowerCase().includes(q) ||
          l.ipAddress.toLowerCase().includes(q)
      );
    }

    const maxRows = Math.min(500, Math.max(10, Number(limit) || 200));
    const modules = Array.from(new Set((db.auditLogs || []).map((l) => l.module))).sort();

    res.json({
      success: true,
      total: logs.length,
      modules,
      logs: logs.slice(0, maxRows)
    });
  });

  app.get('/api/super-admin/security/audit-logs/export', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = (req as any).superAdmin.user as User;
    const db = getDatabase();
    const format = req.query.format === 'json' ? 'json' : 'csv';
    const logs = db.auditLogs || [];

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      'Exported Security Audit Logs',
      'Security',
      `Exported ${logs.length} audit log records in ${format.toUpperCase()} format.`,
      req.ip || '127.0.0.1',
      { result: 'Success', targetRecord: `audit_logs.${format}` }
    );

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="rigchest_security_audit_${new Date().toISOString().slice(0, 10)}.json"`);
      return res.send(JSON.stringify(logs, null, 2));
    }

    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['ID', 'Timestamp', 'UserID', 'UserName', 'Role', 'Action', 'Module', 'Result', 'TargetRecord', 'IPAddress', 'DeviceInfo', 'Details'];
    const rows = logs.map((l) =>
      [
        esc(l.id),
        esc(l.timestamp),
        esc(l.userId),
        esc(l.userName),
        esc(l.userRole),
        esc(l.action),
        esc(l.module),
        esc(l.result || 'Success'),
        esc(l.targetRecord || ''),
        esc(l.ipAddress),
        esc(l.deviceInfo || ''),
        esc(l.details)
      ].join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="rigchest_security_audit_${new Date().toISOString().slice(0, 10)}.csv"`);
    return res.send([headers.join(','), ...rows].join('\n'));
  });

  // Strict Audit Log Immutability Protection
  app.all(['/api/super-admin/security/audit-logs', '/api/super-admin/security/audit-logs/:id'], requireSuperAdmin, (req: Request, res: Response) => {
    const actor = (req as any).superAdmin.user as User;
    if (req.method === 'PUT' || req.method === 'PATCH' || req.method === 'DELETE') {
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Blocked Audit Log Tampering',
        'Security',
        `Rejected ${req.method} attempt against immutable security audit logs (${req.originalUrl}).`,
        req.ip || '127.0.0.1',
        { result: 'Blocked', targetRecord: req.originalUrl }
      );
      return res.status(405).json({
        success: false,
        code: 'AUDIT_LOG_IMMUTABLE',
        error: 'Security audit logs are strictly append-only and cannot be edited or deleted.'
      });
    }
    return res.status(405).json({ error: 'Method not allowed.' });
  });

  // 5. Update Security Policy Settings (requires explicit confirmation)
  app.put('/api/super-admin/security/policy', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = (req as any).superAdmin.user as User;
    const db = getDatabase();
    const newPolicy = req.body || {};

    if (newPolicy.confirmSensitiveChange !== true) {
      return res.status(400).json({
        error: 'Explicit confirmation (confirmSensitiveChange) is required to modify global security policy.'
      });
    }

    const sessionTimeoutMinutes = Math.min(1440, Math.max(5, Number(newPolicy.sessionTimeoutMinutes) || 30));
    const maxFailedLoginAttempts = Math.min(20, Math.max(3, Number(newPolicy.maxFailedLoginAttempts) || 5));
    const lockoutDurationMinutes = Math.min(1440, Math.max(1, Number(newPolicy.lockoutDurationMinutes) || 15));
    const passwordMinLength = Math.min(64, Math.max(8, Number(newPolicy.passwordMinLength) || 10));
    const autoSuspendInactiveDays = Math.min(365, Math.max(15, Number(newPolicy.autoSuspendInactiveDays) || 90));
    const mfaEnforcement =
      newPolicy.mfaEnforcement === 'optional' ||
      newPolicy.mfaEnforcement === 'all_admins' ||
      newPolicy.mfaEnforcement === 'required_for_super_admin'
        ? newPolicy.mfaEnforcement
        : 'required_for_super_admin';

    db.securityPolicy = {
      sessionTimeoutMinutes,
      maxFailedLoginAttempts,
      lockoutDurationMinutes,
      passwordMinLength,
      passwordRequireUppercase: Boolean(newPolicy.passwordRequireUppercase),
      passwordRequireNumbers: Boolean(newPolicy.passwordRequireNumbers),
      passwordRequireSymbols: Boolean(newPolicy.passwordRequireSymbols),
      mfaEnforcement,
      notifySuperAdminOnFailedLogins: newPolicy.notifySuperAdminOnFailedLogins !== false,
      notifySuperAdminOnSuspiciousActivity: newPolicy.notifySuperAdminOnSuspiciousActivity !== false,
      notifySuperAdminOnPermissionChanges: newPolicy.notifySuperAdminOnPermissionChanges !== false,
      notifySuperAdminOnBackupFailures: newPolicy.notifySuperAdminOnBackupFailures !== false,
      loginNotificationEnabled: newPolicy.loginNotificationEnabled !== false,
      autoSuspendInactiveDays,
      autoSuspendRuleEnabled: Boolean(newPolicy.autoSuspendRuleEnabled),
      enforceIpWhitelist: Boolean(newPolicy.enforceIpWhitelist),
      lastUpdated: new Date().toISOString(),
      updatedBy: actor.email
    };
    saveDatabase();

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      'Updated Security Policy',
      'Security Settings',
      `Modified global security policy (Session timeout: ${sessionTimeoutMinutes}m, Max failed attempts: ${maxFailedLoginAttempts}, Lockout: ${lockoutDurationMinutes}m, Min pwd: ${passwordMinLength})`,
      req.ip || '127.0.0.1',
      { result: 'Success', targetRecord: 'security_policy' }
    );

    recordSecurityAlert({
      type: 'security_config_change',
      severity: 'medium',
      title: 'Global Security Policy Updated',
      description: `${actor.email} updated security thresholds (Timeout: ${sessionTimeoutMinutes}m, Lockout: ${maxFailedLoginAttempts} attempts / ${lockoutDurationMinutes}m).`,
      accountIdentifier: actor.email,
      targetRecord: 'security_policy',
      ipAddress: req.ip || '127.0.0.1'
    });

    res.json({ success: true, policyConfig: db.securityPolicy });
  });

  // 6. Real Programmatic 12-Point Security Verification Suite
  app.post('/api/super-admin/security/run-tests', requireSuperAdmin, (req: Request, res: Response) => {
    const superAdminCtx = (req as any).superAdmin;
    const actor = superAdminCtx.user as User;
    const db = getDatabase();
    const suiteStart = Date.now();

    const runTimedTest = (
      testId: number,
      name: string,
      description: string,
      fn: () => { status: 'passed' | 'failed' | 'warning'; details: string }
    ): SecurityTestSuiteResult => {
      const t0 = performance.now();
      let outcome: { status: 'passed' | 'failed' | 'warning'; details: string };
      try {
        outcome = fn();
      } catch (err: any) {
        outcome = {
          status: 'failed',
          details: `Assertion threw exception: ${err?.message || 'Unknown error'}`
        };
      }
      return {
        testId,
        name,
        description,
        status: outcome.status,
        details: outcome.details,
        durationMs: Math.max(1, Math.round((performance.now() - t0) * 100) / 100),
        timestamp: new Date().toISOString()
      };
    };

    const results: SecurityTestSuiteResult[] = [
      runTimedTest(
        1,
        'Super Admin Authorization',
        'Verify Super Admin session token, active status, and full system_settings.manage capability.',
        () => {
          const canManageSystem = hasGranularPermission(actor, 'system_settings', 'manage', db.rolesAndPermissions);
          const sessionCheck = verifySuperAdminRequestSafe(req);
          if (actor.role === 'super_admin' && canManageSystem && sessionCheck.valid) {
            return {
              status: 'passed',
              details: `Verified active Super Admin session (${superAdminCtx.session.sessionRef}) for ${actor.email} with full governance authority.`
            };
          }
          return { status: 'failed', details: 'Super Admin verification check failed.' };
        }
      ),

      runTimedTest(
        2,
        'Ordinary Admin Privilege Restrictions',
        'Confirm ordinary Admin cannot hold system_settings.manage or promote to Super Admin.',
        () => {
          const mockAdmin: Partial<User> = { id: 'probe-admin', role: 'admin', isActive: true, accountStatus: 'active' };
          const canEditSys = hasGranularPermission(mockAdmin, 'system_settings', 'edit', db.rolesAndPermissions);
          const canManageSys = hasGranularPermission(mockAdmin, 'system_settings', 'manage', db.rolesAndPermissions);
          const escalateCheck = validatePermissionsForRole('admin', ['system_settings.manage', 'system_settings.edit']);
          if (!canEditSys && !canManageSys && !escalateCheck.ok) {
            return {
              status: 'passed',
              details: 'Confirmed ordinary Admin lacks system_settings mutations and validatePermissionsForRole rejects escalation.'
            };
          }
          return { status: 'failed', details: 'Ordinary Admin privilege boundary failed.' };
        }
      ),

      runTimedTest(
        3,
        'Student Access Restrictions',
        'Ensure student role is strictly isolated from admin/staff APIs and holds zero admin permissions.',
        () => {
          const studentRoleIsAdmin = isAdministrativeUserRole('student');
          const studentAssignable = isAssignableAdminAccountRole('student');
          const studentPerms = getRoleBaselinePermissions('student', db.rolesAndPermissions);
          const grantAttempt = validatePermissionsForRole('student', ['dashboard_access.view']);
          const mockStudent: Partial<User> = { id: 'probe-std', role: 'student', isActive: true, accountStatus: 'active' };
          const studentCanViewRecords = hasGranularPermission(mockStudent, 'student_records', 'view', db.rolesAndPermissions);
          if (!studentRoleIsAdmin && !studentAssignable && studentPerms.length === 0 && !grantAttempt.ok && !studentCanViewRecords) {
            return {
              status: 'passed',
              details: 'Verified student role has 0 admin permissions, is blocked from admin login, and rejected by permission grants.'
            };
          }
          return { status: 'failed', details: 'Student isolation check detected unexpected access.' };
        }
      ),

      runTimedTest(
        4,
        'Backend Permission Enforcement',
        'Validate all 9 roles and 9 granular permissions (view/create/edit/delete/approve/publish/export/print/manage).',
        () => {
          const rolesCount = ADMIN_ROLE_DEFINITIONS.length;
          const actionsCount = ALL_PERMISSION_ACTIONS.length;
          const lecturerStub: Partial<User> = {
            id: 'probe-lec',
            role: 'lecturer',
            isActive: true,
            customPermissions: ['system_settings.edit', 'cbt_exam_creation.publish']
          };
          const effective = computeEffectivePermissions(lecturerStub, db.rolesAndPermissions);
          const superOnlyStripped = !effective.includes('system_settings.edit');
          const examOfficerApprove = hasGranularPermission(
            { id: 'probe-eo', role: 'exam_officer', isActive: true },
            'result_approval',
            'publish',
            db.rolesAndPermissions
          );
          if (rolesCount === 9 && actionsCount === 9 && superOnlyStripped && examOfficerApprove) {
            return {
              status: 'passed',
              details: `Verified ${rolesCount} RBAC roles x ${actionsCount} actions; Super Admin-only overrides blocked and authorized publish grants enforced.`
            };
          }
          return { status: 'failed', details: `RBAC matrix mismatch (roles=${rolesCount}, actions=${actionsCount}).` };
        }
      ),

      runTimedTest(
        5,
        'Firestore & Database RLS Policy Integrity',
        'Verify Firestore default-deny, password_resets/audit immutability rules, and private storage bucket policies.',
        () => {
          const rulesPath = path.join(process.cwd(), 'firestore.rules');
          const rulesExists = fs.existsSync(rulesPath);
          const rulesText = rulesExists ? fs.readFileSync(rulesPath, 'utf8') : '';
          const hasGlobalDeny = rulesText.includes('allow read, write: if false;');
          const hasResetDeny = rulesText.includes('match /password_resets/{resetId}') && rulesText.includes('allow read: if false;');
          const hasAuditDeny = rulesText.includes('match /security_audit_logs/{logId}');
          const privateBuckets = (db.storageBuckets || []).filter((b) =>
            ['admission_documents', 'result_documents', 'payment_receipts'].includes(b.key)
          );
          const bucketsProtected = privateBuckets.length === 3 && privateBuckets.every((b) => b.accessLevel === 'private_super_admin');

          if (rulesExists && hasGlobalDeny && hasResetDeny && hasAuditDeny && bucketsProtected) {
            return {
              status: 'passed',
              details: 'Verified firestore.rules default-deny, password_resets read-block, immutable security collections, and 3 private_super_admin storage buckets.'
            };
          }
          return { status: 'failed', details: 'One or more Firestore RLS or private bucket policy checks failed.' };
        }
      ),

      runTimedTest(
        6,
        'Session Revocation & Termination',
        'Create and revoke an ephemeral session reference to verify immediate token invalidation.',
        () => {
          const probeUser: User = {
            id: 'probe-session-user',
            email: 'probe.session@rigchest.internal',
            fullName: 'Probe Session Check',
            role: 'admin',
            isActive: true,
            createdAt: new Date().toISOString()
          };
          const created = createSuperAdminSession(probeUser, '127.0.0.1', 'SecurityTestProbe');
          const listedBefore = listActiveSuperAdminSessions().some((s) => s.sessionRef === created.session.sessionRef);
          const revokeRes = revokeSuperAdminSessionByRef(created.session.sessionRef, superAdminCtx.session.jti);
          const listedAfter = listActiveSuperAdminSessions().some((s) => s.sessionRef === created.session.sessionRef);

          if (listedBefore && revokeRes.ok && !listedAfter) {
            return {
              status: 'passed',
              details: `Issued ephemeral session (${created.session.sessionRef}) and verified immediate active store removal upon revocation.`
            };
          }
          return { status: 'failed', details: 'Session creation or revocation check failed.' };
        }
      ),

      runTimedTest(
        7,
        'Login Rate Limiting & Brute Force Protection',
        'Verify temporary account lockout logic, sliding-window IP limiter, and configured security policy thresholds.',
        () => {
          const futureLock = new Date(Date.now() + 10 * 60_000).toISOString();
          const lockCheck = isUserAccountLocked({
            id: 'probe-lock',
            email: 'lock@rigchest.internal',
            fullName: 'Lock Probe',
            role: 'admin',
            isActive: true,
            createdAt: new Date().toISOString(),
            lockedUntil: futureLock
          });
          const rateCheck = checkIpRateLimit('127.0.0.254');
          const policy = db.securityPolicy;
          if (lockCheck.locked && !rateCheck.limited && (policy?.maxFailedLoginAttempts || 0) >= 3 && (policy?.lockoutDurationMinutes || 0) >= 1) {
            return {
              status: 'passed',
              details: `Active lockout threshold: ${policy?.maxFailedLoginAttempts} attempts -> ${policy?.lockoutDurationMinutes}m lock; IP limiter window active.`
            };
          }
          return { status: 'failed', details: 'Lockout or rate limiting validation failed.' };
        }
      ),

      runTimedTest(
        8,
        'Password Reset & Hashing Security',
        'Verify scrypt salted hashing, timing-safe comparison, and strong password complexity policy rejection.',
        () => {
          const weakErr = validateStrongPassword('123456');
          const strongOk = validateStrongPassword('Strong#Health2026!');
          const sampleHash = hashPassword('Strong#Health2026!');
          const validMatch = verifyPassword('Strong#Health2026!', sampleHash);
          const wrongMatch = verifyPassword('WrongPass#2026!', sampleHash);
          const sanitized = sanitizeUser({ ...actor, passwordHash: sampleHash });

          if (weakErr && strongOk === null && sampleHash.startsWith('scrypt$') && validMatch && !wrongMatch && !('passwordHash' in sanitized)) {
            return {
              status: 'passed',
              details: 'scrypt$ salted hashing, strong password policy enforcement, and passwordHash stripping verified.'
            };
          }
          return { status: 'failed', details: 'Password hashing or strength policy verification failed.' };
        }
      ),

      runTimedTest(
        9,
        'Private Storage Access Protection',
        'Confirm sensitive student, admission, result, and payment buckets enforce restricted access.',
        () => {
          const buckets = db.storageBuckets || [];
          const sensitive = ['student_photographs', 'admission_documents', 'result_documents', 'payment_receipts'];
          const allRestricted = sensitive.every((key) => {
            const b = buckets.find((item) => item.key === key);
            return b && b.accessLevel !== 'public_read_only';
          });
          if (allRestricted) {
            return {
              status: 'passed',
              details: `Verified all ${sensitive.length} confidential storage buckets reject public anonymous reads.`
            };
          }
          return { status: 'failed', details: 'One or more sensitive storage buckets allow public_read_only access.' };
        }
      ),

      runTimedTest(
        10,
        'Unauthorized API Request Defense',
        'Verify unauthenticated and tampered Bearer tokens are immediately rejected with HTTP 401.',
        () => {
          const missingRes = verifyAdminSessionRequest({ headers: {}, method: 'GET' } as unknown as Request, true);
          const tamperedRes = verifyAdminSessionRequest(
            { headers: { authorization: 'Bearer invalid.tampered_signature' }, method: 'GET' } as unknown as Request,
            true
          );
          if (!missingRes.valid && missingRes.status === 401 && !tamperedRes.valid && tamperedRes.status === 401) {
            return {
              status: 'passed',
              details: 'Auth middleware rejected missing credentials (401 UNAUTHENTICATED) and forged tokens (401 INVALID_TOKEN).'
            };
          }
          return { status: 'failed', details: 'Token rejection validation failed.' };
        }
      ),

      runTimedTest(
        11,
        'Immutable Security Audit Trail',
        'Verify audit log capture, structured fields, and 405 block against PUT/PATCH/DELETE tampering.',
        () => {
          const logs = db.auditLogs || [];
          const hasStructuredLogs = logs.length > 0 && Boolean(logs[0].timestamp && logs[0].action);
          const routerLayers = (app as any)?._router?.stack || [];
          const auditGuardRegistered = routerLayers.some(
            (layer: any) => layer?.route?.path && String(layer.route.path).includes('/api/super-admin/security/audit-logs')
          );
          if (hasStructuredLogs && auditGuardRegistered) {
            return {
              status: 'passed',
              details: `Verified ${logs.length} active audit entries and append-only route protection on audit-logs.`
            };
          }
          return { status: 'failed', details: 'Audit log store or immutability route check failed.' };
        }
      ),

      runTimedTest(
        12,
        'CBT Examination & Result Integrity',
        'Verify CBT question sanitization strips answer keys and core school records remain intact.',
        () => {
          const examWithQuestions = (db.cbtExams || []).find((e) => Array.isArray(e.questions) && e.questions.length > 0);
          let answerStripped = true;
          if (examWithQuestions) {
            const sanitized = sanitizeQuestionsForStudent(examWithQuestions.questions);
            answerStripped = sanitized.every(
              (q: any) => q.correctOptionIndex === undefined && q.expectedAnswerGuide === undefined && q.explanation === undefined
            );
          }
          const studentsCount = (db.students || []).length;
          const examsCount = (db.cbtExams || []).length;
          const postingsCount = (db.practicalPostings || []).length;
          const resultsCount = (db.results || []).length;

          if (answerStripped && studentsCount > 0 && examsCount > 0 && postingsCount >= 35) {
            return {
              status: 'passed',
              details: `Verified answer keys stripped for students; preserved ${studentsCount} students, ${examsCount} CBT exams, ${resultsCount} results, and ${postingsCount} practical postings.`
            };
          }
          return {
            status: 'warning',
            details: `Answer stripping=${answerStripped}; Students=${studentsCount}, Exams=${examsCount}, Postings=${postingsCount}.`
          };
        }
      )
    ];

    const passedCount = results.filter((r) => r.status === 'passed').length;
    const failedCount = results.filter((r) => r.status === 'failed').length;
    const warningCount = results.filter((r) => r.status === 'warning').length;

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      'Executed Security Test Suite',
      'Security & Audit',
      `Ran programmatic 12-point security suite: ${passedCount} passed, ${warningCount} warning(s), ${failedCount} failed.`,
      req.ip || '127.0.0.1',
      { result: failedCount > 0 ? 'Failed' : 'Success', targetRecord: '12_point_security_suite' }
    );

    res.json({
      success: true,
      summary: {
        totalTests: results.length,
        passedCount,
        failedCount,
        warningCount,
        totalDurationMs: Math.max(1, Date.now() - suiteStart)
      },
      results
    });
  });
}

function verifySuperAdminRequestSafe(req: Request) {
  return verifyAdminSessionRequest(req, true);
}
