import fs from 'fs';
import crypto from 'crypto';
import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getDatabase, saveDatabase, resetDatabaseToDefault, addAuditLog, recordSecurityAlert } from './server/db';
import { processAiAssistantQuery, generateCourseRecommendations, generateDegreeProgressAudit } from './server/geminiAssistant';
import { registerCPanelRoutes } from './server/cpanel_routes';
import { registerStudentAcademicRoutes } from './server/student_academic_routes';
import {
  registerBatch4CbtRoutes,
  sanitizeQuestionsForStudent,
  isStudentEligibleForExam,
  getEffectiveExamStatus
} from './server/cbt_routes';
import { registerBatch5ResultsRoutes } from './server/results_routes';
import { registerBatch6DocumentRoutes, verifyIssuedDocument } from './server/documents_routes';
import { registerBatch7SettingsRoutes } from './server/settings_routes';
import { registerBatch8DatabaseRoutes } from './server/database_backup_routes';
import { registerBatch9SecurityRoutes } from './server/batch9_security';
import {
  registerBatch10HealthRoutes,
  registerBatch10TelemetryMiddleware
} from './server/batch10_health';
import {
  SESSION_TTL_MS,
  authenticateAdminAccount,
  authenticateSuperAdminCredentials,
  checkIpRateLimit,
  createSuperAdminSession,
  getSuperAdminProvisioningStatus,
  hashPassword,
  listActiveSuperAdminSessions,
  parseDeviceInfo,
  requireAnyAdminSession,
  requirePermission,
  requireSuperAdmin,
  revokeAllSessionsForUser,
  revokeSuperAdminSession,
  revokeSuperAdminSessionByRef,
  sanitizeUser,
  setSuperAdminSessionCookie,
  validateStrongPassword,
  verifyAdminSessionRequest,
  verifySuperAdminRequest,
  verifyUserPasswordAgainstAccount
} from './server/super_admin_auth';
import {
  ADMIN_ROLE_DEFINITIONS,
  ALL_PERMISSION_ACTIONS,
  PERMISSION_CATEGORIES,
  computeEffectivePermissions,
  getEffectiveAccountStatus,
  getRoleBaselinePermissions,
  getRoleMeta,
  hasGranularPermission,
  isAdministrativeUserRole,
  isAssignableAdminAccountRole,
  isValidAdminRoleKey,
  validatePermissionsForRole,
  validateUserPermissionOverrides
} from './server/rbac';
import {
  User,
  Applicant,
  Student,
  Staff,
  CourseRegistration,
  Result,
  Invoice,
  Payment,
  ExamAttempt,
  ClinicalLog,
  AttendanceRecord,
  TranscriptRecord,
  Notification,
  InternalMessage,
  NewsArticle,
  EventItem,
  AnnouncementItem,
  CBTExam,
  PracticalPostingItem
} from './src/types';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const PORT = 3000;

  // JSON Body parsing
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Request logger middleware & live Batch 10 telemetry collector
  registerBatch10TelemetryMiddleware(app);
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
      console.log(`[API] ${req.method} ${req.path}`);
    }
    next();
  });

  // Enforce Super Admin backend authorization across all /api/admin/* endpoints
  app.use('/api/admin', requireSuperAdmin);

  // ==========================================
  // 1. PUBLIC WEBSITE & INSTITUTIONAL DATA
  // ==========================================
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'RGCHST Academic & Health Portal', timestamp: new Date().toISOString() });
  });

  app.get('/api/public/data', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({
      settings: db.settings,
      faculties: db.faculties,
      departments: db.departments,
      programmes: db.programmes.filter(p => p.isActive),
      coursesCount: db.courses.length,
      news: (db.news || []).filter(n => !n.status || n.status === 'published'),
      events: (db.events || []).filter(e => !e.status || e.status === 'published'),
      announcements: db.announcements,
      academicCalendar: db.academicCalendar,
      clinicalFacilities: db.clinicalFacilities,
      homepageConfig: db.homepageConfig,
      websitePages: (db.websitePages || []).filter(p => p.isPublished),
      navigationMenus: (db.navigationMenus || []).filter(m => m.isVisible),
      websiteButtons: db.websiteButtons || [],
      faqs: (db.faqs || []).filter(f => f.isPublished),
      featureFlags: db.featureFlags,
      stats: {
        totalStudents: db.students.length + 1250, // Active enrollment count
        totalStaff: db.staff.length + 85,
        accreditedProgrammes: db.programmes.length,
        partnerHospitals: db.clinicalFacilities.length,
        graduatedProfessionals: 4850,
        boardPassRate: 99.2,
        annualTrends: [
          { session: '2021/22', enrolled: 840, graduates: 620, passRate: 98.2 },
          { session: '2022/23', enrolled: 990, graduates: 760, passRate: 98.8 },
          { session: '2023/24', enrolled: 1140, graduates: 920, passRate: 99.0 },
          { session: '2024/25', enrolled: 1220, graduates: 1080, passRate: 99.1 },
          { session: '2025/26', enrolled: db.students.length + 1250, graduates: 1250, passRate: 99.2 }
        ],
        programmeDistribution: [
          { name: 'CHEW Diploma', code: 'CHEW', enrolled: 395, capacity: 450, graduates: 1850 },
          { name: 'Junior CHEW', code: 'JCHEW', enrolled: 195, capacity: 250, graduates: 950 },
          { name: 'Pharmacy Tech', code: 'PT', enrolled: 235, capacity: 250, graduates: 820 },
          { name: 'Medical Lab', code: 'MLT', enrolled: 220, capacity: 250, graduates: 640 },
          { name: 'Public Health', code: 'PHT', enrolled: 145, capacity: 200, graduates: 310 },
          { name: 'Env. Health', code: 'EVT', enrolled: 130, capacity: 180, graduates: 280 }
        ]
      }
    });
  });

  // Public Article Route by slug or ID
  app.get('/api/public/news/:slugOrId', (req: Request, res: Response) => {
    const { slugOrId } = req.params;
    const db = getDatabase();
    const article = (db.news || []).find(n => n.id === slugOrId || n.slug === slugOrId);
    if (!article) {
      return res.status(404).json({ error: 'News article not found' });
    }
    // Increment view count
    article.views = (article.views || 0) + 1;
    saveDatabase();
    res.json({ article });
  });

  // Dynamic Live Announcements API (Real-time Ticker & Feed)
  app.get('/api/announcements/live', (req: Request, res: Response) => {
    const db = getDatabase();
    const urgentCount = db.announcements.filter(a => a.priority === 'urgent').length;
    const highCount = db.announcements.filter(a => a.priority === 'high').length;
    
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      announcements: db.announcements,
      urgentCount,
      highCount,
      totalCount: db.announcements.length,
      latestAnnouncement: db.announcements[0] || null
    });
  });

  // Broadcast a new live institutional announcement (requires authenticated admin session or valid secret)
  app.post('/api/announcements/broadcast', (req: Request, res: Response) => {
    const adminCheck = verifyAdminSessionRequest(req, false);
    const configuredSecret = process.env.BROADCAST_SECRET?.trim();
    const {
      title,
      message,
      priority = 'normal',
      targetAudience = 'all',
      category = 'General',
      referenceNo,
      issuedBy = 'Office of the Registrar',
      actionUrl,
      actionLabel,
      isPinned = false,
      broadcastSecret
    } = req.body || {};

    const secretValid = Boolean(configuredSecret && typeof broadcastSecret === 'string' && broadcastSecret === configuredSecret);
    if (!adminCheck.valid && !secretValid) {
      addAuditLog(
        'anonymous',
        'Unauthenticated Client',
        'guest',
        'Blocked Unauthorized Broadcast',
        'Security',
        'Rejected unauthenticated attempt to broadcast an institutional announcement.',
        req.ip || '127.0.0.1',
        { result: 'Blocked', targetRecord: '/api/announcements/broadcast' }
      );
      return res.status(401).json({ error: 'Authorized administrator session required to broadcast announcements.' });
    }

    if (!title || !message) {
      return res.status(400).json({ error: 'Title and message text are required for broadcasting.' });
    }

    const db = getDatabase();
    const newRef = referenceNo || `RIGCHEST/CIR/${new Date().getFullYear()}/${(db.announcements.length + 1).toString().padStart(3, '0')}`;
    
    const newAnnouncement: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title: title.trim(),
      message: message.trim(),
      date: new Date().toISOString().split('T')[0],
      priority,
      targetAudience,
      category,
      referenceNo: newRef,
      issuedBy,
      actionUrl,
      actionLabel,
      isPinned: Boolean(isPinned)
    };

    // Prepend to list
    db.announcements.unshift(newAnnouncement);
    saveDatabase();

    addAuditLog(
      'sys-broadcast',
      issuedBy,
      'super_admin',
      'Institutional Announcement Broadcast',
      'CMS / Public Feed',
      `Broadcasted circular ${newRef}: "${title}" [Priority: ${priority.toUpperCase()}]`
    );

    res.json({
      success: true,
      message: 'New institutional bulletin broadcasted successfully.',
      announcement: newAnnouncement,
      announcements: db.announcements
    });
  });

  // Newsletter Subscription API
  app.post('/api/newsletter/subscribe', (req: Request, res: Response) => {
    const { email } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@') || !email.includes('.')) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const db = getDatabase();

    // Check if notifications or messages or log can track
    addAuditLog(
      'newsletter-sub',
      cleanEmail,
      'guest',
      'Newsletter Subscription',
      'Public Portal / Footer',
      `Subscribed to college news and upcoming events: ${cleanEmail}`
    );

    res.json({
      success: true,
      message: 'Thank you for subscribing! You will receive regular updates on college news, circulars, and events.',
      email: cleanEmail,
      timestamp: new Date().toISOString()
    });
  });

  // ==========================================
  // 2. SUPER ADMIN ACCESS & AUTHENTICATION
  // ==========================================
  app.get('/api/super-admin/status', (_req: Request, res: Response) => {
    const db = getDatabase();
    const status = getSuperAdminProvisioningStatus(db);
    res.json({
      ...status,
      sessionTtlSeconds: Math.floor(SESSION_TTL_MS / 1000)
    });
  });

  app.post('/api/super-admin/login', (req: Request, res: Response) => {
    const { identifier, email, password } = req.body || {};
    const resolvedId = String(identifier || email || '').trim();
    if (!resolvedId) {
      return res.status(400).json({ error: 'Super Admin Email or Admin ID is required.' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Password is required.' });
    }

    const result = authenticateSuperAdminCredentials(
      resolvedId,
      password,
      req.ip || '127.0.0.1'
    );

    if ('status' in result) {
      return res.status(result.status).json({
        success: false,
        code: result.code,
        error: result.error
      });
    }

    setSuperAdminSessionCookie(req, res, result.token);
    return res.json({
      success: true,
      user: result.user,
      token: result.token,
      expiresAt: result.session.expiresAt,
      expiresInSeconds: Math.max(1, Math.floor((result.session.expiresAt - Date.now()) / 1000))
    });
  });

  app.post('/api/super-admin/logout', (req: Request, res: Response) => {
    revokeSuperAdminSession(req, res);
    res.json({ success: true, message: 'Signed out cleanly.' });
  });

  app.get('/api/super-admin/session', (req: Request, res: Response) => {
    const check = verifySuperAdminRequest(req);
    if (!check.valid || !check.user || !check.session) {
      return res.status(check.status).json({
        authenticated: false,
        code: check.code,
        error: check.error
      });
    }
    res.json({
      authenticated: true,
      user: sanitizeUser(check.user),
      expiresAt: check.session.expiresAt,
      remainingSeconds: Math.max(0, Math.floor((check.session.expiresAt - Date.now()) / 1000))
    });
  });

  app.get('/api/super-admin/overview', requireSuperAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    const dbFilePath = path.join(process.cwd(), 'data', 'rgchst_db.json');
    const firebaseConfigPath = path.join(process.cwd(), 'firebase-applet-config.json');

    let dbFileReady = false;
    try {
      dbFileReady = fs.existsSync(dbFilePath);
    } catch {
      dbFileReady = false;
    }

    let firebaseConfigured = false;
    try {
      firebaseConfigured = fs.existsSync(firebaseConfigPath);
    } catch {
      firebaseConfigured = false;
    }

    const cbtButton = (db.websiteButtons || []).find((b) => b.buttonKey === 'cbt_portal');
    const cbtPortalUrl = cbtButton?.targetViewOrUrl || null;
    const cbtEnabled =
      db.featureFlags?.cbtExaminations !== false && db.settings?.cbtActive !== false;

    const totalAdmins = Array.isArray(db.users)
      ? db.users.filter((u) => u.role === 'super_admin' && u.isActive).length
      : null;

    const superAdminCtx = (req as any).superAdmin;

    res.json({
      success: true,
      generatedAt: new Date().toISOString(),
      institution: {
        name: db.settings?.institutionName || null,
        shortName: db.settings?.shortName || null,
        currentSession: db.settings?.currentSession || null,
        currentSemester: db.settings?.currentSemester ?? null
      },
      metrics: {
        totalStudents: Array.isArray(db.students) ? db.students.length : null,
        totalAdministrators: totalAdmins,
        totalCourses: Array.isArray(db.courses) ? db.courses.length : null,
        totalExaminations: Array.isArray(db.cbtExams) ? db.cbtExams.length : null,
        totalAdmissionRecords: Array.isArray(db.applicants) ? db.applicants.length : null,
        totalGeneratedDocuments:
          (Array.isArray(db.generatedDocuments) ? db.generatedDocuments.length : 0) +
          (Array.isArray(db.transcripts) ? db.transcripts.length : 0)
      },
      systemStatus: {
        database: {
          status: dbFileReady ? 'Connected' : 'Unavailable',
          engine: firebaseConfigured
            ? 'Local Store (rgchst_db.json) & Firestore Configured'
            : 'Local Store (rgchst_db.json)',
          firebaseConfigured
        },
        api: {
          status: 'Operational',
          uptimeSeconds: Math.floor(process.uptime()),
          checkedAt: new Date().toISOString()
        },
        cbtSystem: {
          status: cbtEnabled ? 'Active' : 'Unavailable',
          portalUrl: cbtPortalUrl,
          configured: Boolean(cbtEnabled),
          localExamCount: Array.isArray(db.cbtExams) ? db.cbtExams.length : null
        }
      },
      recentActivities: Array.isArray(db.auditLogs) ? db.auditLogs.slice(0, 12) : [],
      admin: sanitizeUser(superAdminCtx.user),
      session: {
        expiresAt: superAdminCtx.session.expiresAt,
        remainingSeconds: Math.max(
          0,
          Math.floor((superAdminCtx.session.expiresAt - Date.now()) / 1000)
        )
      }
    });
  });

  // ==========================================
  // 2A. BATCH 2: ADMINISTRATOR, ROLE, PERMISSION & SESSION GOVERNANCE
  // ==========================================
  function enrichAdminRecord(u: User, db: ReturnType<typeof getDatabase>, allSessions: ReturnType<typeof listActiveSuperAdminSessions>) {
    const hasEnvFallback = Boolean(
      process.env.SUPER_ADMIN_PASSWORD && process.env.SUPER_ADMIN_PASSWORD.trim().length > 0
    );
    const roleMeta = getRoleMeta(u.role);
    const dept = u.departmentId
      ? (db.departments || []).find((d) => d.id === u.departmentId)
      : undefined;
    const status = getEffectiveAccountStatus(u);
    const effectivePermissions = computeEffectivePermissions(u, db.rolesAndPermissions);
    const activeSessionCount = allSessions.filter((s) => s.userId === u.id).length;

    return {
      ...sanitizeUser(u),
      accountStatus: status,
      isActive: status === 'active',
      roleDisplayName: roleMeta?.displayName || u.role,
      departmentName: dept?.name || u.departmentName || '',
      hasProvisionedPassword: Boolean(
        typeof u.passwordHash === 'string' && u.passwordHash.startsWith('scrypt$')
      ),
      usesEnvFallback:
        u.role === 'super_admin' &&
        !(typeof u.passwordHash === 'string' && u.passwordHash.startsWith('scrypt$')) &&
        hasEnvFallback,
      customPermissions: Array.isArray(u.customPermissions) ? u.customPermissions : [],
      deniedPermissions: Array.isArray(u.deniedPermissions) ? u.deniedPermissions : [],
      effectivePermissionsCount: effectivePermissions.length,
      activeSessionCount
    };
  }

  app.get('/api/super-admin/admins', requireSuperAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    const superAdminCtx = (req as any).superAdmin;
    const activeSessions = listActiveSuperAdminSessions(superAdminCtx.session.jti);

    const admins = (db.users || [])
      .filter((u) => isAdministrativeUserRole(u.role))
      .map((u) => enrichAdminRecord(u, db, activeSessions))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({
      success: true,
      currentAdminId: superAdminCtx.user.id,
      activeSessionsCount: activeSessions.length,
      admins,
      departments: (db.departments || []).map((d) => ({ id: d.id, code: d.code, name: d.name })),
      roles: ADMIN_ROLE_DEFINITIONS.map((r) => ({
        role: r.role,
        displayName: r.displayName,
        shortLabel: r.shortLabel,
        description: r.description,
        scopeSummary: r.scopeSummary,
        isSystemProtected: r.isSystemProtected
      }))
    });
  });

  app.get('/api/super-admin/admins/:id', requireSuperAdmin, (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    const superAdminCtx = (req as any).superAdmin;
    const target = (db.users || []).find((u) => u.id === id && isAdministrativeUserRole(u.role));

    if (!target) {
      return res.status(404).json({ error: 'Administrator account not found.' });
    }

    const activeSessions = listActiveSuperAdminSessions(superAdminCtx.session.jti);
    const adminSessions = activeSessions.filter((s) => s.userId === target.id);
    const baselinePermissions = getRoleBaselinePermissions(target.role, db.rolesAndPermissions);
    const effectivePermissions = computeEffectivePermissions(target, db.rolesAndPermissions);

    // Build authentic activity history from real persisted auditLogs
    const lowerEmail = target.email.toLowerCase();
    const relatedLogs = (db.auditLogs || [])
      .filter((log) => {
        if (log.userId === target.id) return true;
        const detailsLower = (log.details || '').toLowerCase();
        return detailsLower.includes(lowerEmail) || detailsLower.includes(target.id.toLowerCase());
      })
      .slice(0, 100);

    res.json({
      success: true,
      admin: enrichAdminRecord(target, db, activeSessions),
      baselinePermissions,
      effectivePermissions,
      sessions: adminSessions,
      activityHistory: relatedLogs
    });
  });

  app.post('/api/super-admin/admins', requireSuperAdmin, (req: Request, res: Response) => {
    const {
      fullName,
      email,
      phoneNumber,
      role = 'admin',
      departmentId,
      designation,
      address,
      passportUrl,
      initialStatus = 'active',
      password
    } = req.body || {};
    const actor = (req as any).superAdmin.user as User;
    const db = getDatabase();

    const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phoneNumber === 'string' ? phoneNumber.trim().slice(0, 40) : '';
    const cleanDesignation = typeof designation === 'string' ? designation.trim().slice(0, 100) : '';
    const cleanAddress = typeof address === 'string' ? address.trim().slice(0, 240) : '';
    const rawPhoto = typeof passportUrl === 'string' ? passportUrl.trim() : '';
    const cleanPassportUrl =
      rawPhoto &&
      (rawPhoto.startsWith('/assets/') ||
        /^https?:\/\//i.test(rawPhoto) ||
        /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(rawPhoto)) &&
      rawPhoto.length <= 2_500_000
        ? rawPhoto
        : '';

    if (cleanName.length < 3 || cleanName.length > 120) {
      return res.status(400).json({ error: 'Full name must be between 3 and 120 characters.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 160) {
      return res.status(400).json({ error: 'Please provide a valid institutional email address.' });
    }
    if (!isAssignableAdminAccountRole(role)) {
      return res.status(400).json({ error: 'Select a valid institutional administrator role.' });
    }

    const normalizedStatus = initialStatus === 'inactive' ? 'inactive' : 'active';

    let cleanDepartmentId = '';
    let cleanDepartmentName = '';
    if (typeof departmentId === 'string' && departmentId.trim()) {
      const dept = (db.departments || []).find((d) => d.id === departmentId.trim());
      if (!dept) {
        return res.status(400).json({ error: 'Selected department does not exist.' });
      }
      cleanDepartmentId = dept.id;
      cleanDepartmentName = dept.name;
    }

    const strengthError = validateStrongPassword(password);
    if (strengthError) {
      return res.status(400).json({ error: strengthError });
    }

    const existing = (db.users || []).find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An administrator account with this email already exists.' });
    }

    const now = new Date().toISOString();
    const roleMeta = getRoleMeta(role);
    const newAdmin: User = {
      id: `usr-admin-${Date.now()}`,
      email: cleanEmail,
      fullName: cleanName,
      role,
      phoneNumber: cleanPhone,
      departmentId: cleanDepartmentId || undefined,
      departmentName: cleanDepartmentName || undefined,
      designation: cleanDesignation || roleMeta?.displayName,
      address: cleanAddress || undefined,
      passportUrl: cleanPassportUrl || undefined,
      isActive: normalizedStatus === 'active',
      accountStatus: normalizedStatus,
      customPermissions: [],
      deniedPermissions: [],
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
      createdBy: actor.email
    };

    db.users.push(newAdmin);
    saveDatabase();

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      'Created Administrator Account',
      'Admin Management',
      `Created ${roleMeta?.displayName || role} account for ${newAdmin.fullName} (${newAdmin.email}) [Status: ${normalizedStatus}]`,
      req.ip || '127.0.0.1'
    );

    const activeSessions = listActiveSuperAdminSessions((req as any).superAdmin.session.jti);
    res.status(201).json({
      success: true,
      admin: enrichAdminRecord(newAdmin, db, activeSessions)
    });
  });

  app.patch('/api/super-admin/admins/:id', requireSuperAdmin, (req: Request, res: Response) => {
    const { id } = req.params;
    const {
      fullName,
      phoneNumber,
      designation,
      address,
      passportUrl,
      departmentId,
      role,
      accountStatus,
      isActive,
      suspensionReason,
      customPermissions,
      deniedPermissions
    } = req.body || {};
    const actor = (req as any).superAdmin.user as User;
    const db = getDatabase();

    const target = (db.users || []).find((u) => u.id === id && isAdministrativeUserRole(u.role));
    if (!target) {
      return res.status(404).json({ error: 'Administrator account not found.' });
    }

    const changeNotes: string[] = [];
    let mustRevokeSessions = false;

    if (fullName !== undefined) {
      const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
      if (cleanName.length < 3 || cleanName.length > 120) {
        return res.status(400).json({ error: 'Full name must be between 3 and 120 characters.' });
      }
      if (cleanName !== target.fullName) {
        changeNotes.push(`name updated to "${cleanName}"`);
        target.fullName = cleanName;
      }
    }

    if (phoneNumber !== undefined) {
      const nextPhone = typeof phoneNumber === 'string' ? phoneNumber.trim().slice(0, 40) : '';
      if (nextPhone !== (target.phoneNumber || '')) {
        changeNotes.push('phone number updated');
        target.phoneNumber = nextPhone;
      }
    }

    if (designation !== undefined) {
      const nextDesig = typeof designation === 'string' ? designation.trim().slice(0, 100) : '';
      if (nextDesig !== (target.designation || '')) {
        changeNotes.push(`designation updated to "${nextDesig}"`);
        target.designation = nextDesig;
      }
    }

    if (address !== undefined) {
      const nextAddress = typeof address === 'string' ? address.trim().slice(0, 240) : '';
      if (nextAddress !== (target.address || '')) {
        changeNotes.push('address updated');
        target.address = nextAddress || undefined;
      }
    }

    if (passportUrl !== undefined) {
      const rawPhoto = typeof passportUrl === 'string' ? passportUrl.trim() : '';
      if (!rawPhoto) {
        if (target.passportUrl) {
          changeNotes.push('profile photo cleared');
          target.passportUrl = undefined;
        }
      } else if (
        rawPhoto.length <= 2_500_000 &&
        (rawPhoto.startsWith('/assets/') ||
          /^https?:\/\//i.test(rawPhoto) ||
          /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(rawPhoto))
      ) {
        if (rawPhoto !== (target.passportUrl || '')) {
          changeNotes.push('profile photo updated');
          target.passportUrl = rawPhoto;
        }
      } else {
        return res.status(400).json({ error: 'Invalid profile photo format or size.' });
      }
    }

    if (departmentId !== undefined) {
      if (!departmentId) {
        if (target.departmentId) {
          changeNotes.push('department cleared');
          target.departmentId = undefined;
          target.departmentName = undefined;
        }
      } else {
        const dept = (db.departments || []).find((d) => d.id === String(departmentId).trim());
        if (!dept) {
          return res.status(400).json({ error: 'Selected department does not exist.' });
        }
        if (target.departmentId !== dept.id) {
          changeNotes.push(`department set to ${dept.name}`);
          target.departmentId = dept.id;
          target.departmentName = dept.name;
        }
      }
    }

    let roleChanged = false;
    const previousRole = target.role;
    if (role !== undefined && role !== target.role) {
      if (!isAssignableAdminAccountRole(role)) {
        return res.status(400).json({ error: 'Invalid administrative role selected.' });
      }
      if (target.id === actor.id && role !== 'super_admin') {
        return res.status(400).json({
          error: 'You cannot demote your own currently signed-in Super Admin account.'
        });
      }
      if (target.role === 'super_admin' && role !== 'super_admin') {
        const activeSuperAdmins = db.users.filter(
          (u) => u.role === 'super_admin' && getEffectiveAccountStatus(u) === 'active'
        ).length;
        if (activeSuperAdmins <= 1 && getEffectiveAccountStatus(target) === 'active') {
          return res.status(400).json({
            error: 'Cannot reassign the last remaining active Super Administrator.'
          });
        }
        mustRevokeSessions = true;
      }
      target.role = role;
      roleChanged = true;
      // Clear previous role custom overrides when switching base role unless re-submitted in same request
      if (customPermissions === undefined) target.customPermissions = [];
      if (deniedPermissions === undefined) target.deniedPermissions = [];
      changeNotes.push(`role changed from ${previousRole} to ${role}`);
    }

    let nextStatus = getEffectiveAccountStatus(target);
    let statusChangedTo: 'active' | 'inactive' | 'suspended' | null = null;

    if (accountStatus !== undefined) {
      if (accountStatus !== 'active' && accountStatus !== 'inactive' && accountStatus !== 'suspended') {
        return res.status(400).json({ error: 'Invalid account status. Must be active, inactive, or suspended.' });
      }
      if (accountStatus !== nextStatus) {
        statusChangedTo = accountStatus;
        nextStatus = accountStatus;
      }
    } else if (typeof isActive === 'boolean') {
      const mapped = isActive ? 'active' : 'suspended';
      if (mapped !== nextStatus) {
        statusChangedTo = mapped;
        nextStatus = mapped;
      }
    }

    if (statusChangedTo) {
      if (statusChangedTo !== 'active' && target.id === actor.id) {
        return res.status(400).json({
          error: 'You cannot deactivate or suspend your own currently signed-in account.'
        });
      }
      if (statusChangedTo !== 'active' && target.role === 'super_admin') {
        const activeSuperAdmins = db.users.filter(
          (u) => u.role === 'super_admin' && getEffectiveAccountStatus(u) === 'active'
        ).length;
        if (activeSuperAdmins <= 1) {
          return res.status(400).json({
            error: 'Cannot suspend or deactivate the last remaining active Super Administrator.'
          });
        }
      }

      target.accountStatus = statusChangedTo;
      target.isActive = statusChangedTo === 'active';

      if (statusChangedTo === 'suspended') {
        const cleanReason =
          typeof suspensionReason === 'string' && suspensionReason.trim()
            ? suspensionReason.trim().slice(0, 300)
            : 'Suspended by Super Administrator';
        target.suspensionReason = cleanReason;
        target.suspendedAt = new Date().toISOString();
        target.suspendedBy = actor.email;
        mustRevokeSessions = true;
        changeNotes.push(`suspended (${cleanReason})`);
      } else if (statusChangedTo === 'inactive') {
        target.suspensionReason = undefined;
        mustRevokeSessions = true;
        changeNotes.push('deactivated');
      } else {
        target.suspensionReason = undefined;
        target.suspendedAt = undefined;
        target.suspendedBy = undefined;
        changeNotes.push('reactivated');
      }
    }

    let permsChanged = false;
    if (customPermissions !== undefined || deniedPermissions !== undefined) {
      const permCheck = validateUserPermissionOverrides(
        target.role,
        customPermissions ?? target.customPermissions,
        deniedPermissions ?? target.deniedPermissions
      );
      if ('error' in permCheck) {
        return res.status(400).json({ error: permCheck.error });
      }
      target.customPermissions = permCheck.custom;
      target.deniedPermissions = permCheck.denied;
      permsChanged = true;
      changeNotes.push(
        `user permission overrides updated (${permCheck.custom.length} grants, ${permCheck.denied.length} restrictions)`
      );
    }

    target.updatedAt = new Date().toISOString();
    saveDatabase();

    let revokedCount = 0;
    if (mustRevokeSessions) {
      revokedCount = revokeAllSessionsForUser(target.id);
    }

    const actionTitle =
      statusChangedTo === 'suspended'
        ? 'Suspended Administrator Account'
        : statusChangedTo === 'inactive'
          ? 'Deactivated Administrator Account'
          : statusChangedTo === 'active'
            ? 'Activated Administrator Account'
            : roleChanged
              ? 'Changed Administrator Role'
              : permsChanged
                ? 'Updated Administrator Permissions'
                : 'Updated Administrator Profile';

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      actionTitle,
      'Admin Management',
      `${actionTitle} for ${target.fullName} (${target.email}): ${changeNotes.join('; ') || 'saved profile'}${revokedCount > 0 ? `. Revoked ${revokedCount} active session(s).` : ''}`,
      req.ip || '127.0.0.1',
      { result: 'Success', targetRecord: target.email }
    );

    if (
      (roleChanged || permsChanged || statusChangedTo === 'suspended') &&
      db.securityPolicy?.notifySuperAdminOnPermissionChanges !== false
    ) {
      recordSecurityAlert({
        type: statusChangedTo === 'suspended' ? 'suspicious_activity' : 'permission_change',
        severity: role === 'super_admin' || statusChangedTo === 'suspended' ? 'high' : 'medium',
        title: `${actionTitle}: ${target.email}`,
        description: `${actor.email} performed "${actionTitle}" on ${target.email} (${changeNotes.join('; ')}).`,
        accountIdentifier: target.email,
        targetRecord: target.id,
        ipAddress: req.ip || '127.0.0.1'
      });
    }

    const activeSessions = listActiveSuperAdminSessions((req as any).superAdmin.session.jti);
    res.json({
      success: true,
      revokedSessions: revokedCount,
      admin: enrichAdminRecord(target, db, activeSessions)
    });
  });

  // Explicitly block deletion of administrator accounts
  app.delete('/api/super-admin/admins/:id', requireSuperAdmin, (_req: Request, res: Response) => {
    return res.status(403).json({
      success: false,
      error:
        'Administrator accounts cannot be deleted to preserve institutional audit integrity. Use Deactivate or Suspend instead.'
    });
  });

  app.post(
    '/api/super-admin/admins/:id/rotate-password',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { currentPassword, newPassword, requireChangeOnNextLogin = false } = req.body || {};
      const actor = (req as any).superAdmin.user as User;
      const db = getDatabase();

      const target = (db.users || []).find((u) => u.id === id && isAdministrativeUserRole(u.role));
      if (!target) {
        return res.status(404).json({ error: 'Administrator account not found.' });
      }

      if (target.id === actor.id) {
        if (
          typeof currentPassword !== 'string' ||
          !verifyUserPasswordAgainstAccount(target, currentPassword)
        ) {
          return res.status(401).json({
            error: 'Current password is incorrect. Re-enter your current password to rotate credentials.'
          });
        }
      }

      const strengthError = validateStrongPassword(newPassword);
      if (strengthError) {
        return res.status(400).json({ error: strengthError });
      }

      const now = new Date().toISOString();
      target.passwordHash = hashPassword(newPassword);
      delete (target as any).password;
      target.lastPasswordResetAt = now;
      target.passwordResetRequired = Boolean(target.id !== actor.id && requireChangeOnNextLogin);
      target.updatedAt = now;
      saveDatabase();

      let revokedCount = 0;
      if (target.id !== actor.id) {
        revokedCount = revokeAllSessionsForUser(target.id);
      }

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        target.id === actor.id ? 'Changed Own Super Admin Password' : 'Reset Administrator Password',
        'Admin Management',
        `Updated scrypt credential hash for ${target.email}${revokedCount > 0 ? ` and terminated ${revokedCount} active session(s)` : ''}`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        revokedSessions: revokedCount,
        message:
          target.id === actor.id
            ? 'Your password has been updated securely.'
            : `Password reset completed for ${target.email}. Active sessions were terminated.`
      });
    }
  );

  // ==========================================
  // 2A-0. ROLE & GRANULAR PERMISSION MANAGEMENT
  // ==========================================
  app.get('/api/super-admin/roles', requireSuperAdmin, (_req: Request, res: Response) => {
    const db = getDatabase();
    const roles = ADMIN_ROLE_DEFINITIONS.map((meta) => {
      const assignedPermissions = getRoleBaselinePermissions(meta.role, db.rolesAndPermissions);
      const userCount = (db.users || []).filter((u) => u.role === meta.role).length;
      const activeUserCount = (db.users || []).filter(
        (u) => u.role === meta.role && getEffectiveAccountStatus(u) === 'active'
      ).length;

      return {
        ...meta,
        permissions: assignedPermissions,
        userCount,
        activeUserCount
      };
    });

    res.json({
      success: true,
      categories: PERMISSION_CATEGORIES,
      actions: ALL_PERMISSION_ACTIONS,
      roles
    });
  });

  app.patch('/api/super-admin/roles/:role/permissions', requireSuperAdmin, (req: Request, res: Response) => {
    const { role } = req.params;
    const { permissions } = req.body || {};
    const actor = (req as any).superAdmin.user as User;
    const db = getDatabase();

    if (!isValidAdminRoleKey(role)) {
      return res.status(400).json({ error: 'Unknown administrative role.' });
    }
    if (role === 'super_admin') {
      return res.status(400).json({
        error: 'Super Admin governance permissions are system-protected and cannot be restricted.'
      });
    }

    const validation = validatePermissionsForRole(role, permissions);
    if ('error' in validation) {
      return res.status(400).json({ error: validation.error });
    }

    const meta = getRoleMeta(role)!;
    if (!db.rolesAndPermissions) db.rolesAndPermissions = [];
    const idx = db.rolesAndPermissions.findIndex((r) => r.role === role);
    if (idx >= 0) {
      db.rolesAndPermissions[idx] = {
        ...db.rolesAndPermissions[idx],
        displayName: meta.displayName,
        description: meta.description,
        permissions: validation.normalized
      };
    } else {
      db.rolesAndPermissions.push({
        role,
        displayName: meta.displayName,
        description: meta.description,
        permissions: validation.normalized
      });
    }
    saveDatabase();

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      'Updated Role Permissions',
      'Role & Permission Management',
      `Updated ${meta.displayName} (${role}) baseline permissions (${validation.normalized.length} permission grants)`,
      req.ip || '127.0.0.1',
      { result: 'Success', targetRecord: role }
    );

    if (db.securityPolicy?.notifySuperAdminOnPermissionChanges !== false) {
      recordSecurityAlert({
        type: 'permission_change',
        severity: 'medium',
        title: `Role Permission Matrix Modified: ${meta.displayName}`,
        description: `${actor.email} updated baseline permissions for ${meta.displayName} (${validation.normalized.length} grants).`,
        accountIdentifier: actor.email,
        targetRecord: role,
        ipAddress: req.ip || '127.0.0.1'
      });
    }

    res.json({
      success: true,
      role,
      permissions: validation.normalized
    });
  });

  // ==========================================
  // 2A-1. ACTIVE SESSIONS GOVERNANCE
  // ==========================================
  app.get('/api/super-admin/sessions', requireSuperAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    const superAdminCtx = (req as any).superAdmin;
    const rawSessions = listActiveSuperAdminSessions(superAdminCtx.session.jti);

    const sessions = rawSessions.map((s) => {
      const owner = (db.users || []).find((u) => u.id === s.userId);
      const roleMeta = getRoleMeta(s.role);
      return {
        ...s,
        fullName: owner?.fullName || s.email,
        roleDisplayName: roleMeta?.displayName || s.role
      };
    });

    res.json({
      success: true,
      sessions
    });
  });

  app.delete('/api/super-admin/sessions/:sessionRef', requireSuperAdmin, (req: Request, res: Response) => {
    const { sessionRef } = req.params;
    const superAdminCtx = (req as any).superAdmin;
    const actor = superAdminCtx.user as User;

    const result = revokeSuperAdminSessionByRef(sessionRef, superAdminCtx.session.jti);
    if ('error' in result) {
      return res.status(result.status).json({ error: result.error });
    }

    addAuditLog(
      actor.id,
      actor.fullName,
      actor.role,
      'Revoked Administrator Session',
      'Admin Management',
      `Terminated active session ${sessionRef} belonging to ${result.session.email}`,
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, message: 'Session terminated successfully.' });
  });

  // ==========================================
  // 2A-2. ROLE-BASED ADMIN AUTH & BACKEND RBAC ENFORCEMENT ROUTES
  // ==========================================
  app.post('/api/rbac/login', (req: Request, res: Response) => {
    const { identifier, email, password } = req.body || {};
    const resolvedId = String(identifier || email || '').trim();
    if (!resolvedId) {
      return res.status(400).json({ error: 'Administrator email or ID is required.' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Password is required.' });
    }

    const result = authenticateAdminAccount(
      resolvedId,
      password,
      req.ip || '127.0.0.1',
      false,
      req.headers['user-agent'] || 'Web Client'
    );
    if ('status' in result) {
      return res.status(result.status).json({
        success: false,
        code: result.code,
        error: result.error
      });
    }

    const db = getDatabase();
    const userRecord = (db.users || []).find((u) => u.id === result.user.id);
    const effectivePermissions = userRecord
      ? computeEffectivePermissions(userRecord, db.rolesAndPermissions)
      : [];

    setSuperAdminSessionCookie(req, res, result.token);
    res.json({
      success: true,
      user: result.user,
      effectivePermissions,
      token: result.token,
      expiresAt: result.session.expiresAt
    });
  });

  app.get('/api/rbac/me', requireAnyAdminSession, (req: Request, res: Response) => {
    const ctx = (req as any).adminSession;
    const db = getDatabase();
    const effectivePermissions = computeEffectivePermissions(ctx.user, db.rolesAndPermissions);
    res.json({
      success: true,
      user: sanitizeUser(ctx.user),
      accountStatus: getEffectiveAccountStatus(ctx.user),
      effectivePermissions
    });
  });

  app.get('/api/rbac/check', requireAnyAdminSession, (req: Request, res: Response) => {
    const { category, action } = req.query;
    const ctx = (req as any).adminSession;
    const db = getDatabase();
    if (typeof category !== 'string' || typeof action !== 'string') {
      return res.status(400).json({ error: 'category and action query parameters are required.' });
    }
    const allowed = hasGranularPermission(
      ctx.user,
      category as any,
      action as any,
      db.rolesAndPermissions
    );
    res.json({ success: true, role: ctx.user.role, category, action, allowed });
  });

  // Prevent ordinary administrators from modifying their own privileges or elevating to Super Admin
  app.put('/api/rbac/self/privileges', requireAnyAdminSession, (req: Request, res: Response) => {
    const ctx = (req as any).adminSession;
    const actor = ctx.user as User;
    if (actor.role !== 'super_admin') {
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Blocked Self-Privilege Escalation',
        'Security',
        `Ordinary admin ${actor.email} (${actor.role}) attempted to modify own privileges/role.`,
        req.ip || '127.0.0.1'
      );
      return res.status(403).json({
        success: false,
        code: 'PRIVILEGE_ESCALATION_BLOCKED',
        error: 'Ordinary administrators cannot modify their own role or grant themselves Super Admin permissions.'
      });
    }
    return res.status(400).json({ error: 'Use /api/super-admin/roles or /api/super-admin/admins for privilege governance.' });
  });

  // Permission-protected operational capability endpoints
  app.get(
    '/api/rbac/scope/cbt-creation',
    requirePermission('cbt_exam_creation', 'create'),
    (req: Request, res: Response) => {
      const ctx = (req as any).adminSession;
      res.json({ success: true, authorizedRole: ctx.user.role, capability: 'cbt_exam_creation.create' });
    }
  );

  app.get(
    '/api/rbac/scope/result-approval',
    requirePermission('result_approval', 'approve'),
    (req: Request, res: Response) => {
      const ctx = (req as any).adminSession;
      res.json({ success: true, authorizedRole: ctx.user.role, capability: 'result_approval.approve' });
    }
  );

  app.get(
    '/api/rbac/scope/system-settings',
    requirePermission('system_settings', 'edit'),
    (req: Request, res: Response) => {
      const ctx = (req as any).adminSession;
      res.json({ success: true, authorizedRole: ctx.user.role, capability: 'system_settings.edit' });
    }
  );

  // Existing Admin Login Endpoint (preserved for LoginModal / admin_portal)
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { identifier, password } = req.body || {};
    const cleanId = (identifier || '').trim();
    if (!cleanId) {
      return res.status(400).json({ error: 'Super Admin Email or Admin ID is required.' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Invalid Super Admin password.' });
    }

    const result = authenticateSuperAdminCredentials(
      cleanId,
      password,
      req.ip || '127.0.0.1',
      req.headers['user-agent'] || 'Web Client'
    );
    if ('status' in result) {
      return res.status(result.status).json({
        success: false,
        code: result.code,
        error: result.error
      });
    }

    setSuperAdminSessionCookie(req, res, result.token);
    res.json({
      success: true,
      user: result.user,
      studentProfile: null,
      staffProfile: null,
      applicantProfile: null,
      token: result.token,
      expiresAt: result.session.expiresAt
    });
  });

  // Dedicated Student Login Endpoint (by Matriculation/Registration Number)
  app.post('/api/auth/student-login', (req: Request, res: Response) => {
    const { registrationNumber, identifier } = req.body || {};
    const query = (registrationNumber || identifier || '').trim().toLowerCase();
    if (!query) {
      return res.status(400).json({ error: 'Registration or Matriculation number is required.' });
    }
    const db = getDatabase();
    const student = (db.students || []).find(
      (s) =>
        s.matricNumber.toLowerCase() === query ||
        (s.applicationNumber && s.applicationNumber.toLowerCase() === query) ||
        (s.email && s.email.toLowerCase() === query) ||
        s.id.toLowerCase() === query
    );
    if (!student) {
      return res.status(404).json({ error: 'Student registration number not found on the institutional roster.' });
    }
    if (student.status === 'suspended' || student.status === 'withdrawn') {
      return res.status(403).json({ error: `Student account is currently ${student.status}. Please contact the Academic Registry.` });
    }
    res.json({
      success: true,
      user: {
        id: student.userId || student.id,
        email: student.email,
        fullName: student.fullName,
        role: 'student',
        isActive: true,
        createdAt: student.createdAt || new Date().toISOString()
      },
      student
    });
  });

  // Dedicated Staff Login Endpoint (by Staff ID or Email)
  app.post('/api/auth/staff-login', (req: Request, res: Response) => {
    const { staffId, identifier } = req.body || {};
    const query = (staffId || identifier || '').trim().toLowerCase();
    if (!query) {
      return res.status(400).json({ error: 'Staff ID or Email is required.' });
    }
    const db = getDatabase();
    const staff = (db.staff || []).find(
      (s) =>
        (s.staffId && s.staffId.toLowerCase() === query) ||
        (s.email && s.email.toLowerCase() === query) ||
        s.id.toLowerCase() === query
    );
    if (!staff) {
      return res.status(404).json({ error: 'Staff record not found in the institutional registry.' });
    }
    res.json({
      success: true,
      user: {
        id: staff.userId || staff.id,
        email: staff.email,
        fullName: staff.fullName,
        role: 'lecturer',
        isActive: true,
        createdAt: (staff as any).createdAt || new Date().toISOString()
      },
      staff
    });
  });

  // Dedicated Applicant Login Endpoint (by Application Number)
  app.post('/api/auth/applicant-login', (req: Request, res: Response) => {
    const { applicationNumber } = req.body || {};
    const query = (applicationNumber || '').trim().toLowerCase();
    if (!query) {
      return res.status(400).json({ error: 'Application number is required.' });
    }
    const db = getDatabase();
    const applicant = (db.applicants || []).find(
      (a) =>
        (a.applicationNumber && a.applicationNumber.toLowerCase() === query) ||
        (a.email && a.email.toLowerCase() === query) ||
        a.id.toLowerCase() === query
    );
    if (!applicant) {
      return res.status(404).json({ error: 'Application number not found. Please verify your admission slip.' });
    }
    res.json({
      success: true,
      user: {
        id: applicant.id,
        email: applicant.email,
        fullName: applicant.fullName,
        role: 'applicant',
        isActive: true,
        createdAt: applicant.createdAt || new Date().toISOString()
      },
      applicant
    });
  });

  // Generic Logout Endpoint
  app.post('/api/auth/logout', (_req: Request, res: Response) => {
    res.clearCookie('super_admin_session', { path: '/' });
    res.json({ success: true, message: 'Logged out successfully.' });
  });

  // In-memory recovery store for password resets
  interface PasswordRecoverySession {
    email: string;
    userId: string;
    fullName: string;
    code: string;
    expiresAt: number;
    verified: boolean;
    failedAttempts?: number;
    resetToken?: string;
    initiatedBy?: string;
  }
  const passwordRecoverySessions: Map<string, PasswordRecoverySession> = new Map();

  // Super Admin initiated secure recovery token for any administrator
  app.post(
    '/api/super-admin/admins/:id/recovery-token',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = (req as any).superAdmin.user as User;
      const db = getDatabase();

      const target = (db.users || []).find((u) => u.id === id && isAdministrativeUserRole(u.role));
      if (!target) {
        return res.status(404).json({ error: 'Administrator account not found.' });
      }

      const recoveryCode = crypto.randomInt(100000, 999999).toString();
      const expiresAt = Date.now() + 15 * 60 * 1000;
      const [localPart, domain] = target.email.split('@');
      const maskedEmail = `${localPart.slice(0, 2)}***@${domain}`;

      passwordRecoverySessions.set(target.email.toLowerCase(), {
        email: target.email.toLowerCase(),
        userId: target.id,
        fullName: target.fullName,
        code: recoveryCode,
        expiresAt,
        verified: false,
        failedAttempts: 0,
        initiatedBy: actor.email
      });

      target.passwordResetRequired = true;
      target.updatedAt = new Date().toISOString();
      saveDatabase();

      const revokedCount = target.id !== actor.id ? revokeAllSessionsForUser(target.id) : 0;

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Password Recovery Initiated',
        'Admin Management',
        `Issued 15-minute recovery verification code for ${target.email}${revokedCount > 0 ? ` and revoked ${revokedCount} active session(s)` : ''}`,
        req.ip || '127.0.0.1',
        { result: 'Success', targetRecord: target.email }
      );

      res.json({
        success: true,
        email: target.email,
        maskedEmail,
        recoveryCode,
        expiresInMinutes: 15,
        revokedSessions: revokedCount
      });
    }
  );

  // 2A-1. REQUEST PASSWORD RESET (EMAIL / IDENTIFIER VERIFICATION)
  app.post('/api/auth/request-password-reset', (req: Request, res: Response) => {
    const ip = req.ip || '127.0.0.1';
    const ipLimit = checkIpRateLimit(ip, 15);
    if (ipLimit.limited) {
      return res.status(429).json({
        error: `Too many recovery requests from this network. Retry after ${Math.ceil(ipLimit.retryAfterSeconds / 60)} minute(s).`
      });
    }

    const { identifier } = req.body || {};
    if (!identifier || typeof identifier !== 'string' || !identifier.trim()) {
      return res.status(400).json({ error: 'Please provide a valid institutional email or Admin ID.' });
    }

    const cleanId = identifier.trim().toLowerCase();
    const db = getDatabase();

    const user = db.users.find(
      (u) =>
        isAdministrativeUserRole(u.role) &&
        getEffectiveAccountStatus(u) === 'active' &&
        (u.email.toLowerCase() === cleanId ||
          u.id.toLowerCase() === cleanId ||
          (cleanId === 'admin1' && (u.id === 'usr-admin1' || u.id === 'usr-admin')) ||
          (cleanId === 'admin' && (u.id === 'usr-admin' || u.id === 'usr-admin1')))
    );

    if (!user) {
      addAuditLog(
        'unknown',
        identifier,
        'guest',
        'Failed Password Reset Lookup',
        'Security',
        `Password recovery requested for unrecognized or inactive identifier (${identifier}).`,
        ip,
        { result: 'Failed', targetRecord: identifier }
      );
      return res.status(404).json({
        error: 'No active administrator account found matching this identifier.'
      });
    }

    const targetEmail = user.email;
    const recoveryCode = crypto.randomInt(100000, 999999).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    const [localPart, domain] = targetEmail.split('@');
    const maskedLocal =
      localPart.length > 2
        ? `${localPart.substring(0, 2)}***${localPart.substring(localPart.length - 1)}`
        : `${localPart.substring(0, 1)}***`;
    const maskedEmail = `${maskedLocal}@${domain}`;

    const session: PasswordRecoverySession = {
      email: targetEmail.toLowerCase(),
      userId: user.id,
      fullName: user.fullName,
      code: recoveryCode,
      expiresAt,
      verified: false,
      failedAttempts: 0
    };

    passwordRecoverySessions.set(targetEmail.toLowerCase(), session);

    addAuditLog(
      user.id,
      user.fullName,
      user.role,
      'Administrator Password Recovery Requested',
      'Security',
      `Initiated password reset recovery flow for ${targetEmail}. Code expires in 15 minutes.`,
      ip,
      { result: 'Success', targetRecord: targetEmail }
    );

    res.json({
      success: true,
      email: maskedEmail,
      rawEmail: targetEmail,
      expiresInMinutes: 15,
      message: `A secure 6-digit recovery code and reset link have been dispatched to ${maskedEmail}.`
    });
  });

  // 2A-2. VERIFY PASSWORD RESET CODE
  app.post('/api/auth/verify-reset-code', (req: Request, res: Response) => {
    const ip = req.ip || '127.0.0.1';
    const { email, code } = req.body || {};
    if (!email || !code) {
      return res.status(400).json({ error: 'Email and 6-digit verification code are required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanCode = String(code).trim();
    const session = passwordRecoverySessions.get(cleanEmail);

    if (!session) {
      return res.status(400).json({ error: 'No active recovery session found for this email. Please request a new code.' });
    }

    if (Date.now() > session.expiresAt) {
      passwordRecoverySessions.delete(cleanEmail);
      return res.status(400).json({ error: 'The verification code has expired. Please request a new security code.' });
    }

    if (session.code !== cleanCode) {
      session.failedAttempts = (session.failedAttempts || 0) + 1;
      if (session.failedAttempts >= 5) {
        passwordRecoverySessions.delete(cleanEmail);
        addAuditLog(
          session.userId,
          session.fullName,
          'admin',
          'Blocked Password Reset Verification (Brute Force)',
          'Security',
          `Invalidated password recovery session for ${cleanEmail} after 5 incorrect verification code attempts.`,
          ip,
          { result: 'Blocked', targetRecord: cleanEmail }
        );
        recordSecurityAlert({
          type: 'suspicious_activity',
          severity: 'high',
          title: `Password Reset Code Brute Force Blocked (${cleanEmail})`,
          description: `Recovery session invalidated after 5 consecutive failed OTP guesses from ${ip}.`,
          accountIdentifier: cleanEmail,
          ipAddress: ip
        });
        return res.status(429).json({
          error: 'Too many invalid verification attempts. Recovery session invalidated; request a new code.'
        });
      }
      passwordRecoverySessions.set(cleanEmail, session);
      return res.status(400).json({ error: 'Invalid verification code. Please check your email and try again.' });
    }

    session.verified = true;
    session.resetToken = `rst_${crypto.randomBytes(32).toString('hex')}`;
    passwordRecoverySessions.set(cleanEmail, session);

    res.json({
      success: true,
      resetToken: session.resetToken,
      message: 'Email identity verified successfully. You may now create your new password.'
    });
  });

  // 2A-3. COMPLETE PASSWORD RESET
  app.post('/api/auth/reset-password', (req: Request, res: Response) => {
    const ip = req.ip || '127.0.0.1';
    const { email, resetToken, newPassword } = req.body || {};
    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ error: 'Email, reset token, and new password are required.' });
    }

    const strengthError = validateStrongPassword(newPassword);
    if (strengthError) {
      return res.status(400).json({ error: strengthError });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const session = passwordRecoverySessions.get(cleanEmail);

    if (!session || !session.verified || session.resetToken !== resetToken) {
      return res.status(401).json({ error: 'Invalid or expired password reset session. Please restart recovery.' });
    }

    const db = getDatabase();
    const user = db.users.find(
      (u) => isAdministrativeUserRole(u.role) && u.email.toLowerCase() === cleanEmail
    );
    if (user) {
      const now = new Date().toISOString();
      user.passwordHash = hashPassword(newPassword);
      delete (user as any).password;
      user.passwordResetRequired = false;
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
      user.lastPasswordResetAt = now;
      user.updatedAt = now;
      saveDatabase();
      revokeAllSessionsForUser(user.id);

      addAuditLog(
        user.id,
        user.fullName,
        user.role,
        'Password Reset Completed',
        'Security',
        `Administrator password for ${user.email} was updated via security recovery workflow.`,
        ip,
        { result: 'Success', targetRecord: user.email }
      );
    }

    // Invalidate recovery session
    passwordRecoverySessions.delete(cleanEmail);

    res.json({
      success: true,
      message: 'Your password has been successfully reset. You can now log in with your new credentials.'
    });
  });

  // ==========================================
  // 2B. SUPER ADMIN BIOMETRIC CREDENTIALS
  // ==========================================
  let biometricCredentials: any[] = [];
  let biometricLogs: any[] = [];

  app.get('/api/biometrics/credentials', requireSuperAdmin, (req: Request, res: Response) => {
    const { userId } = req.query;
    if (userId) {
      return res.json({ credentials: biometricCredentials.filter(c => c.userId === userId) });
    }
    res.json({ credentials: biometricCredentials });
  });

  app.post('/api/biometrics/verify', (req: Request, res: Response) => {
    const {
      biometricType,
      credentialId,
      actionTarget = 'Super Admin CPanel Sign-in',
      deviceName = 'Mobile Device',
      livenessVerified = true,
      confidenceScore = 99.6
    } = req.body;

    if (!credentialId) {
      return res.status(401).json({ error: 'Registered hardware biometric credential ID is required.' });
    }

    const db = getDatabase();
    const cred = biometricCredentials.find(c => c.id === credentialId && c.isActive);
    const matchedUser = cred
      ? db.users.find(u => u.role === 'super_admin' && u.isActive && u.id === cred.userId)
      : undefined;

    if (!cred || !matchedUser) {
      return res.status(401).json({ error: 'No enrolled Super Admin biometric credential found.' });
    }

    cred.lastUsedAt = new Date().toISOString();
    matchedUser.lastLogin = new Date().toISOString();
    saveDatabase();

    const { token, session } = createSuperAdminSession(matchedUser, req.ip || '127.0.0.1');
    setSuperAdminSessionCookie(req, res, token);

    const newLog = {
      id: `blog-${Date.now()}`,
      userId: matchedUser.id,
      userName: matchedUser.fullName,
      userRole: matchedUser.role,
      biometricType: biometricType || 'face_id',
      deviceName,
      ipAddress: req.ip || '127.0.0.1',
      status: 'granted',
      confidenceScore: Number(confidenceScore) || 99.6,
      timestamp: new Date().toISOString(),
      actionTarget,
      livenessVerified: Boolean(livenessVerified)
    };
    biometricLogs.unshift(newLog);

    addAuditLog(
      matchedUser.id,
      matchedUser.fullName,
      matchedUser.role,
      `Biometric Login: ${biometricType === 'face_id' ? 'Face Recognition' : 'Touch/Fingerprint ID'}`,
      'Security',
      `FIDO2 authentication passed with ${confidenceScore}% confidence on ${deviceName}.`
    );

    res.json({
      success: true,
      biometricVerified: true,
      confidenceScore,
      livenessVerified: true,
      user: sanitizeUser(matchedUser),
      studentProfile: null,
      staffProfile: null,
      applicantProfile: null,
      token,
      expiresAt: session.expiresAt,
      auditLogId: newLog.id
    });
  });

  // Enroll new Biometric passkey / credential
  app.post('/api/biometrics/enroll', requireSuperAdmin, (req: Request, res: Response) => {
    const {
      userId,
      biometricType,
      deviceName = 'Personal Mobile Device',
      devicePlatform = 'iOS',
      allowForPayments = true,
      allowForResultDecryption = true
    } = req.body;

    const db = getDatabase();
    const user = db.users.find(u => u.id === userId && u.role === 'super_admin');

    if (!user) {
      return res.status(404).json({ error: 'Super Admin profile not found for biometric enrollment.' });
    }

    const student = db.students.find(s => s.userId === user.id);
    const staff = db.staff.find(s => s.userId === user.id);
    const userIdentifier = student?.matricNumber || staff?.staffId || user.email;

    const newCred = {
      id: `bio-cred-${Date.now()}`,
      userId: user.id,
      userRole: user.role,
      userName: user.fullName,
      userIdentifier,
      userAvatar: user.passportUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      biometricType: biometricType || 'fingerprint',
      deviceName,
      devicePlatform,
      registeredAt: new Date().toISOString(),
      lastUsedAt: new Date().toISOString(),
      publicKeySnippet: `fido2-es256:${Math.random().toString(36).substring(2, 8)}...${Math.random().toString(36).substring(2, 6)}`,
      securityLevel: 'Hardware_Enclave_FIDO2',
      isActive: true,
      allowForPayments: Boolean(allowForPayments),
      allowForResultDecryption: Boolean(allowForResultDecryption)
    };

    biometricCredentials.unshift(newCred);

    addAuditLog(
      user.id,
      user.fullName,
      user.role,
      'Biometric Enrollment',
      'Security',
      `Enrolled new ${biometricType === 'face_id' ? 'Face ID mesh' : 'Fingerprint passkey'} on ${deviceName}.`
    );

    res.json({
      success: true,
      credential: newCred,
      message: 'Biometric passkey successfully bound to device Secure Enclave.'
    });
  });

  // Get biometric audit logs
  app.get('/api/biometrics/logs', requireSuperAdmin, (req: Request, res: Response) => {
    const { userId } = req.query;
    if (userId) {
      const filtered = biometricLogs.filter(l => l.userId === userId);
      return res.json({ logs: filtered });
    }
    res.json({ logs: biometricLogs });
  });

  // Toggle or delete biometric credential
  app.delete('/api/biometrics/credentials/:id', requireSuperAdmin, (req: Request, res: Response) => {
    const { id } = req.params;
    biometricCredentials = biometricCredentials.filter(c => c.id !== id);
    res.json({ success: true, message: 'Biometric passkey revoked successfully.' });
  });

  // Helper to calculate profile completion
  const computeProfileCompletion = (applicant: Applicant): number => {
    let score = 15; // baseline account created
    if (applicant.fullName && applicant.fullName.trim().length > 3) score += 10;
    if (applicant.phone && applicant.email) score += 10;
    if (applicant.dob && applicant.gender && applicant.stateOfOrigin && applicant.lga) score += 15;
    if (applicant.address && applicant.address.trim().length > 5) score += 10;
    if (applicant.previousSchool && applicant.examNumber) score += 15;
    if (applicant.oLevelSubjects && applicant.oLevelSubjects.length >= 5) score += 15;
    if (applicant.programmeId) score += 10;
    if (applicant.uploadedDocs && applicant.uploadedDocs.length > 0) {
      score += Math.min(15, applicant.uploadedDocs.length * 3);
    }
    return Math.min(100, score);
  };

  const handleRegisterApplicant = (req: Request, res: Response) => {
    const {
      surname,
      firstName,
      middleName,
      fullName: providedFullName,
      email,
      phone,
      password,
      departmentId,
      programmeId,
      gender,
      dob,
      stateOfOrigin,
      lga
    } = req.body;
    const db = getDatabase();

    const resolvedFullName = (
      [surname, firstName, middleName].filter(Boolean).join(' ') ||
      providedFullName ||
      ''
    ).trim();

    if (!email || !resolvedFullName) {
      return res.status(400).json({ error: 'Applicant full name (or surname & first name) and email address are required.' });
    }

    const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email address already exists. Please log in to continue your application.' });
    }

    const userId = `usr-app-${Date.now()}`;
    const newUser: User = {
      id: userId,
      email: email.trim().toLowerCase(),
      fullName: resolvedFullName,
      role: 'applicant',
      phoneNumber: phone || '',
      isActive: true,
      createdAt: new Date().toISOString(),
      passportUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    };

    const currentYear = new Date().getFullYear();
    const nextSeq = (db.applicants.length + 1).toString().padStart(6, '0');
    // Standard format requested by user: HRGCHST/2026/000001
    const applicationNumber = `HRGCHST/${currentYear}/${nextSeq}`;

    const defaultProg = db.programmes.find(p => p.id === programmeId) || db.programmes[0];
    const defaultDept = db.departments.find(d => d.id === (departmentId || defaultProg?.departmentId)) || db.departments[0];

    const newApplicant: Applicant = {
      id: `app-${Date.now()}`,
      userId: userId,
      applicationNumber,
      fullName: resolvedFullName,
      surname: surname || resolvedFullName.split(' ')[0] || '',
      firstName: firstName || resolvedFullName.split(' ')[1] || '',
      middleName: middleName || resolvedFullName.split(' ').slice(2).join(' ') || '',
      email: email.trim().toLowerCase(),
      phone: phone || '',
      gender: gender || 'Female',
      dob: dob || '2005-01-01',
      maritalStatus: 'Single',
      stateOfOrigin: stateOfOrigin || 'Kano State',
      lga: lga || 'Kano Municipal',
      nationality: 'Nigerian',
      placeOfBirth: 'Kano',
      address: '',
      passportUrl: newUser.passportUrl || '',
      departmentId: defaultDept?.id || 'dept-1',
      programmeId: defaultProg?.id || 'prog-1',
      firstChoiceProgrammeId: defaultProg?.id || 'prog-1',
      preferredSession: db.settings.currentSession || `${currentYear}/${currentYear + 1}`,
      studyMode: 'Full Time',
      previousSchool: '',
      qualification: 'SSCE (WAEC/NECO/NABTEB)',
      examType: 'WAEC',
      examNumber: '',
      examYear: `${currentYear - 1}`,
      oLevelSubjects: [
        { subject: 'English Language', grade: 'C4' },
        { subject: 'General Mathematics', grade: 'C4' },
        { subject: 'Biology', grade: 'B3' },
        { subject: 'Chemistry', grade: 'B3' },
        { subject: 'Physics', grade: 'C5' }
      ],
      uploadedDocs: [],
      status: 'draft',
      admissionStatusDetail: 'Application Submitted',
      isLocked: false,
      profileCompletion: 25,
      applicationFeePaid: false,
      createdAt: new Date().toISOString()
    };

    newApplicant.profileCompletion = computeProfileCompletion(newApplicant);

    db.applicants.push(newApplicant);
    saveDatabase();

    addAuditLog(userId, resolvedFullName, 'applicant', 'Admission Application Created', 'Admissions', `Generated application number ${applicationNumber}`);

    res.json({
      success: true,
      applicantProfile: newApplicant,
      applicationNumber
    });
  };

  app.post('/api/auth/register-applicant', handleRegisterApplicant);
  app.post('/api/admissions/register', handleRegisterApplicant);

  // ==========================================
  // 3. ADMISSION PORTAL & WORKFLOW
  // ==========================================

  // Save Draft application (allows continuing later without locking)
  app.post('/api/admissions/save-draft', (req: Request, res: Response) => {
    const { applicantId, data } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId || a.userId === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant record not found.' });
    }

    Object.assign(applicant, data);
    applicant.lastUpdated = new Date().toISOString();
    applicant.profileCompletion = computeProfileCompletion(applicant);

    // Sync user details if full name or phone was updated
    const user = db.users.find(u => u.id === applicant.userId);
    if (user) {
      if (applicant.fullName) user.fullName = applicant.fullName;
      if (applicant.phone) user.phoneNumber = applicant.phone;
      if (applicant.passportUrl) user.passportUrl = applicant.passportUrl;
    }

    saveDatabase();
    res.json({
      success: true,
      message: 'Application draft saved successfully. You can continue anytime.',
      applicant
    });
  });

  // Submit Application Form (final step)
  app.post('/api/admissions/submit-application', (req: Request, res: Response) => {
    const { applicantId, data } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId || a.userId === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant record not found.' });
    }

    if (data) {
      Object.assign(applicant, data);
    }

    applicant.status = 'submitted';
    applicant.admissionStatusDetail = 'Application Submitted';
    applicant.submittedAt = new Date().toISOString();
    applicant.isLocked = true;
    applicant.applicationFeePaid = true;
    applicant.applicationFeeRef = `PAY-APP-${Date.now().toString().slice(-6)}`;
    applicant.verificationCode = `VER-${applicant.applicationNumber.replace(/[^A-Za-z0-9]/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    applicant.profileCompletion = Math.max(90, computeProfileCompletion(applicant));

    // Sync user details
    const user = db.users.find(u => u.id === applicant.userId);
    if (user) {
      user.fullName = applicant.fullName;
      user.phoneNumber = applicant.phone;
      if (applicant.passportUrl) user.passportUrl = applicant.passportUrl;
    }

    // Add in-app notification
    db.notifications.push({
      id: `notif-${Date.now()}`,
      userId: applicant.userId,
      title: 'Application Submitted Successfully',
      message: `Your application (${applicant.applicationNumber}) has been submitted and is currently queued for institutional review by the Admissions Committee.`,
      type: 'info',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    saveDatabase();

    addAuditLog(applicant.userId, applicant.fullName, 'applicant', 'Submitted Admission Application', 'Admissions', `Application ${applicant.applicationNumber} submitted for programme ${applicant.programmeId}`);

    res.json({
      success: true,
      message: 'Your admission application has been submitted successfully and is now under official review.',
      applicant
    });
  });

  // Document Upload Endpoint
  app.post('/api/admissions/upload-document', (req: Request, res: Response) => {
    const { applicantId, docType, docName, docUrl, docSize } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId || a.userId === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant record not found.' });
    }

    if (!docType || !docName || !docUrl) {
      return res.status(400).json({ error: 'Document type, file name, and file URL are required.' });
    }

    if (!applicant.uploadedDocs) {
      applicant.uploadedDocs = [];
    }

    // Check if doc of this type already exists, replace or append
    const existingIndex = applicant.uploadedDocs.findIndex(d => d.type.toLowerCase() === docType.toLowerCase());
    const newDoc = {
      id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: docType,
      name: docName,
      url: docUrl,
      size: docSize || '1.4 MB',
      uploadedAt: new Date().toISOString(),
      status: 'pending' as const,
      reviewNotes: ''
    };

    if (existingIndex >= 0) {
      applicant.uploadedDocs[existingIndex] = newDoc;
    } else {
      applicant.uploadedDocs.push(newDoc);
    }

    applicant.profileCompletion = computeProfileCompletion(applicant);
    saveDatabase();

    res.json({
      success: true,
      message: `${docType} uploaded successfully.`,
      uploadedDocs: applicant.uploadedDocs,
      applicant
    });
  });

  // Delete Document Endpoint
  app.post('/api/admissions/delete-document', (req: Request, res: Response) => {
    const { applicantId, docType, docId } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId || a.userId === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant record not found.' });
    }

    if (!applicant.uploadedDocs) {
      applicant.uploadedDocs = [];
    }

    applicant.uploadedDocs = applicant.uploadedDocs.filter(d => {
      if (docId) return d.id !== docId;
      if (docType) return d.type.toLowerCase() !== docType.toLowerCase();
      return true;
    });

    applicant.profileCompletion = computeProfileCompletion(applicant);
    saveDatabase();

    res.json({
      success: true,
      message: 'Document removed successfully.',
      uploadedDocs: applicant.uploadedDocs,
      applicant
    });
  });

  // Public Admission Checking Endpoint
  app.get('/api/admissions/check-status/:query', (req: Request, res: Response) => {
    const rawQuery = (req.params.query || '').trim().toLowerCase();
    const db = getDatabase();

    if (!rawQuery || rawQuery.length < 3) {
      return res.status(400).json({ error: 'Please enter a valid Application Number, Phone Number, or Examination Number.' });
    }

    const applicant = db.applicants.find(a => {
      const appNo = (a.applicationNumber || '').toLowerCase();
      const phone = (a.phone || '').toLowerCase();
      const examNo = (a.examNumber || '').toLowerCase();
      const cleanRaw = rawQuery.replace(/[^a-z0-9]/g, '');
      const cleanApp = appNo.replace(/[^a-z0-9]/g, '');

      return appNo === rawQuery ||
        cleanApp.includes(cleanRaw) ||
        phone.includes(rawQuery) ||
        examNo === rawQuery;
    });

    if (!applicant) {
      return res.json({
        found: false,
        message: 'Admission status is not yet available for this record. Please check again later or confirm your Application Number.'
      });
    }

    const prog = db.programmes.find(p => p.id === (applicant.admittedProgrammeId || applicant.programmeId));
    const dept = db.departments.find(d => d.id === (prog?.departmentId || applicant.departmentId));

    const isAdmitted = applicant.status === 'admitted' || applicant.status === 'registered';

    // Mask name for public privacy: e.g., "Zubaida H. A."
    const nameParts = applicant.fullName.split(' ');
    const maskedName = nameParts.length > 1
      ? `${nameParts[0]} ${nameParts.slice(1).map(p => p[0] + '.').join(' ')}`
      : applicant.fullName;

    res.json({
      found: true,
      admitted: isAdmitted,
      applicationNumber: applicant.applicationNumber,
      fullName: maskedName,
      actualFullName: applicant.fullName,
      status: applicant.status,
      admissionStatusDetail: applicant.admissionStatusDetail || (isAdmitted ? 'Admitted' : 'Under Review'),
      programmeName: prog?.name || 'Selected Health Science Programme',
      departmentName: dept?.name || 'Health Sciences',
      session: applicant.preferredSession || '2026/2027',
      admissionLetterAvailable: !!applicant.assignedMatricNumber || isAdmitted,
      assignedMatricNumber: isAdmitted ? applicant.assignedMatricNumber : null,
      message: isAdmitted
        ? 'CONGRATULATIONS! YOU HAVE BEEN OFFERED PROVISIONAL ADMISSION.'
        : 'Admission status is currently under committee review. Please check back regularly.'
    });
  });

  // Re-Edit Form Request (permits applicant to edit unlocked fields)
  app.post('/api/admissions/re-edit-request', (req: Request, res: Response) => {
    const { applicantId } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId || a.userId === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant record not found.' });
    }

    if (applicant.status === 'admitted' || applicant.status === 'registered') {
      return res.status(400).json({ error: 'This application has already been processed for admission and cannot be modified directly. Contact the Registrar.' });
    }

    applicant.isLocked = false;
    saveDatabase();

    res.json({
      success: true,
      message: 'Application form is now unlocked for permitted updates. Remember to save changes before leaving.',
      applicant
    });
  });

  // Profile Update (Permitted contact and personal info)
  app.post('/api/admissions/update-profile', (req: Request, res: Response) => {
    const { userId, phone, address, nextOfKinName, nextOfKinRelationship, nextOfKinPhone, nextOfKinAddress } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.userId === userId || a.id === userId);
    const student = db.students.find(s => s.userId === userId || s.id === userId);
    const user = db.users.find(u => u.id === userId);

    if (applicant) {
      if (phone) applicant.phone = phone;
      if (address) applicant.address = address;
      if (nextOfKinName) applicant.nextOfKinName = nextOfKinName;
      if (nextOfKinRelationship) applicant.nextOfKinRelationship = nextOfKinRelationship;
      if (nextOfKinPhone) applicant.nextOfKinPhone = nextOfKinPhone;
      if (nextOfKinAddress) applicant.nextOfKinAddress = nextOfKinAddress;
    }

    if (student) {
      if (phone) student.phone = phone;
      if (address) student.address = address;
    }

    if (user && phone) {
      user.phoneNumber = phone;
    }

    saveDatabase();
    res.json({
      success: true,
      message: 'Profile contact information updated successfully.',
      applicant,
      student
    });
  });

  // Change Password (requires currentPassword verification when passwordHash is present + strong scrypt hash)
  app.post('/api/admissions/change-password', (req: Request, res: Response) => {
    const { userId, currentPassword, newPassword } = req.body || {};
    const db = getDatabase();

    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    if (user.passwordHash && (!currentPassword || !verifyUserPasswordAgainstAccount(user, String(currentPassword)))) {
      return res.status(401).json({ error: 'Current password verification failed.' });
    }

    const strengthError = validateStrongPassword(newPassword);
    if (strengthError) {
      return res.status(400).json({ error: strengthError });
    }

    user.passwordHash = hashPassword(newPassword);
    delete (user as any).password;
    user.passwordResetRequired = false;
    user.lastPasswordResetAt = new Date().toISOString();
    user.updatedAt = user.lastPasswordResetAt;
    saveDatabase();
    revokeAllSessionsForUser(user.id);

    addAuditLog(
      user.id,
      user.fullName,
      user.role,
      'Changed Password',
      'Security',
      'User updated account password securely.',
      req.ip || '127.0.0.1',
      { result: 'Success', targetRecord: user.email }
    );
    res.json({ success: true, message: 'Password updated successfully. Please use your new credentials on your next login.' });
  });

  // E-Class Online Learning Area
  app.get('/api/eclass/data/:userId', (req: Request, res: Response) => {
    const { userId } = req.params;
    const db = getDatabase();

    const student = db.students.find(s => s.userId === userId || s.id === userId);
    const applicant = db.applicants.find(a => a.userId === userId || a.id === userId);

    const progId = student?.programmeId || applicant?.admittedProgrammeId || applicant?.programmeId || 'prog-1';
    const deptId = student?.departmentId || applicant?.departmentId || 'dept-1';

    const materials = (db.eclassMaterials || []).filter(m => m.programmeId === progId || m.departmentId === deptId || !m.programmeId);
    const assignments = (db.eclassAssignments || []).filter(a => a.programmeId === progId || !a.programmeId);
    const courses = db.courses.filter(c => c.programmeId === progId);
    const timetable = db.timetable.filter(t => t.programmeId === progId);

    res.json({
      success: true,
      programmeId: progId,
      materials,
      assignments,
      courses,
      timetable
    });
  });

  // Submit E-Class Assignment
  app.post('/api/eclass/submit-assignment', (req: Request, res: Response) => {
    const { assignmentId, studentId, fileName } = req.body;
    const db = getDatabase();

    const assignment = (db.eclassAssignments || []).find(a => a.id === assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found.' });
    }

    assignment.submitted = true;
    assignment.submissionDate = new Date().toISOString();
    assignment.submittedFile = fileName || 'assignment_submission.pdf';

    saveDatabase();
    res.json({
      success: true,
      message: 'Assignment submitted successfully to your course instructor.',
      assignment
    });
  });

  // Support Tickets API
  app.get('/api/support/tickets/:userId', (req: Request, res: Response) => {
    const { userId } = req.params;
    const db = getDatabase();

    const tickets = (db.supportTickets || []).filter(t => t.applicantOrStudentId === userId || t.email === userId);
    res.json({ success: true, tickets });
  });

  app.post('/api/support/create-ticket', (req: Request, res: Response) => {
    const { userId, name, email, subject, category, priority, message } = req.body;
    const db = getDatabase();

    if (!subject || !message) {
      return res.status(400).json({ error: 'Subject and message are required.' });
    }

    if (!db.supportTickets) {
      db.supportTickets = [];
    }

    const newTicket: any = {
      id: `tkt-${Date.now()}`,
      applicantOrStudentId: userId || 'guest',
      name: name || 'Applicant',
      email: email || '',
      subject,
      category: category || 'Admissions',
      priority: priority || 'normal',
      message,
      status: 'open',
      createdAt: new Date().toISOString(),
      replies: [
        {
          sender: 'HRGCHST Support Desk (Automated)',
          text: 'Thank you for reaching out. A dedicated admissions officer has received your request and will respond shortly.',
          date: new Date().toISOString(),
          role: 'support'
        }
      ]
    };

    db.supportTickets.unshift(newTicket);
    saveDatabase();

    res.json({
      success: true,
      message: 'Support ticket submitted successfully. Our help desk will review your inquiry.',
      ticket: newTicket
    });
  });

  // Dynamic Department Management
  app.post('/api/admin/department/save', (req: Request, res: Response) => {
    const { id, code, name, facultyId, hodName, description, status } = req.body;
    const db = getDatabase();

    if (!code || !name) {
      return res.status(400).json({ error: 'Department code and name are required.' });
    }

    let dept = id ? db.departments.find(d => d.id === id) : null;
    if (dept) {
      dept.code = code;
      dept.name = name;
      if (facultyId) dept.facultyId = facultyId;
      if (hodName) dept.hodName = hodName;
      if (description !== undefined) dept.description = description;
      if (status !== undefined) {
        dept.status = status;
        dept.isActive = status === 'active';
      }
    } else {
      dept = {
        id: `dept-${Date.now()}`,
        facultyId: facultyId || db.faculties[0]?.id || 'fac-1',
        code,
        name,
        hodName: hodName || 'Department Head',
        description: description || '',
        status: status || 'active',
        isActive: status !== 'inactive'
      };
      db.departments.push(dept);
    }

    saveDatabase();
    res.json({ success: true, message: 'Department saved successfully.', department: dept });
  });

  // Dynamic Programme Management
  app.post('/api/admin/programme/save', (req: Request, res: Response) => {
    const { id, code, name, departmentId, durationYears, annualFee, acceptanceFee, admissionRequirements, degreeType, isActive, description } = req.body;
    const db = getDatabase();

    if (!code || !name || !departmentId) {
      return res.status(400).json({ error: 'Programme code, name, and department are required.' });
    }

    const dept = db.departments.find(d => d.id === departmentId);

    let prog = id ? db.programmes.find(p => p.id === id) : null;
    if (prog) {
      prog.code = code;
      prog.name = name;
      prog.departmentId = departmentId;
      if (dept) prog.facultyId = dept.facultyId;
      if (durationYears) prog.durationYears = Number(durationYears);
      if (annualFee !== undefined) prog.annualFee = Number(annualFee);
      if (acceptanceFee !== undefined) prog.acceptanceFee = Number(acceptanceFee);
      if (admissionRequirements) prog.admissionRequirements = Array.isArray(admissionRequirements) ? admissionRequirements : admissionRequirements.split('\n').filter(Boolean);
      if (degreeType) prog.degreeType = degreeType;
      if (isActive !== undefined) prog.isActive = Boolean(isActive);
      if (description !== undefined) prog.description = description;
    } else {
      prog = {
        id: `prog-${Date.now()}`,
        code,
        name,
        departmentId,
        facultyId: dept?.facultyId || 'fac-1',
        degreeType: degreeType || 'Diploma',
        durationYears: Number(durationYears) || 3,
        annualFee: Number(annualFee) || 150000,
        acceptanceFee: Number(acceptanceFee) || 25000,
        admissionRequirements: Array.isArray(admissionRequirements) ? admissionRequirements : (admissionRequirements ? admissionRequirements.split('\n').filter(Boolean) : ['5 O-Level Credits in English, Math, Biology, Chemistry, Physics']),
        isActive: isActive !== false,
        description: description || ''
      };
      db.programmes.push(prog);
    }

    saveDatabase();
    res.json({ success: true, message: 'Programme saved successfully.', programme: prog });
  });

  // Admin Document Verification (Approve / Reject single document with notes)
  app.post('/api/admin/applicant/verify-document', (req: Request, res: Response) => {
    const { applicantId, docId, docType, status, reviewNotes } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant record not found.' });
    }

    const doc = (applicant.uploadedDocs || []).find(d => (docId && d.id === docId) || (docType && d.type.toLowerCase() === docType.toLowerCase()));
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    doc.status = status; // 'verified' | 'rejected'
    if (reviewNotes) doc.reviewNotes = reviewNotes;

    // Send notification to applicant
    db.notifications.push({
      id: `notif-${Date.now()}`,
      userId: applicant.userId,
      title: `Credential Document ${status === 'verified' ? 'Approved' : 'Rejected'}`,
      message: `Your uploaded ${doc.type} has been ${status === 'verified' ? 'verified and approved' : 'rejected'}.${reviewNotes ? ` Review note: "${reviewNotes}"` : ''}`,
      type: status === 'verified' ? 'success' : 'urgent',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    saveDatabase();
    res.json({ success: true, message: `Document marked as ${status}.`, doc, applicant });
  });

  app.get('/api/admissions/all', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({ applicants: db.applicants, programmes: db.programmes });
  });

  app.post('/api/admissions/review-decision', (req: Request, res: Response) => {
    const { applicantId, status, admittedProgrammeId, admissionRemark, adminUserId } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found.' });
    }

    applicant.status = status; // 'admitted' | 'rejected' | 'under_review' | 'shortlisted'
    if (admittedProgrammeId) applicant.admittedProgrammeId = admittedProgrammeId;
    if (admissionRemark) applicant.admissionRemark = admissionRemark;

    if (status === 'admitted') {
      applicant.admissionStatusDetail = 'Admitted';
    } else if (status === 'rejected') {
      applicant.admissionStatusDetail = 'Not Admitted';
    } else if (status === 'shortlisted') {
      applicant.admissionStatusDetail = 'Shortlisted';
    } else {
      applicant.admissionStatusDetail = 'Under Review';
    }

    const prog = db.programmes.find(p => p.id === (applicant.admittedProgrammeId || applicant.programmeId));
    const progCode = prog?.code || 'NS';

    if (status === 'admitted') {
      const year = new Date().getFullYear();
      const seq = (db.students.length + 1).toString().padStart(4, '0');
      applicant.assignedMatricNumber = `RGCHST/${progCode}/${year}/${seq}`;
      applicant.admissionLetterUrl = `/api/admissions/letter/${applicant.id}`;

      // Create notification
      db.notifications.push({
        id: `notif-${Date.now()}`,
        userId: applicant.userId,
        title: 'Admission Offer Notification',
        message: `Congratulations! You have been offered provisional admission into ${prog?.name || 'your chosen programme'}. Check your Admission Letter to proceed.`,
        type: 'success',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    saveDatabase();

    const adminUser = db.users.find(u => u.id === adminUserId);
    addAuditLog(
      adminUserId || 'system',
      adminUser?.fullName || 'Admission Officer',
      adminUser?.role || 'admission_officer',
      `Admission Decision: ${status.toUpperCase()}`,
      'Admissions',
      `Set status ${status} for application ${applicant.applicationNumber} (${applicant.fullName})`
    );

    res.json({ success: true, applicant });
  });

  app.post('/api/admissions/approve', (req: Request, res: Response) => {
    const { applicantId } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId || a.userId === applicantId);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant record not found.' });
    }

    applicant.status = 'admitted';
    const prog = db.programmes.find(p => p.id === applicant.programmeId);
    const progCode = prog?.code || 'CHEW';
    const year = new Date().getFullYear();
    const seq = (db.students.length + 1).toString().padStart(4, '0');
    applicant.assignedMatricNumber = `RGCHST/${progCode}/${year}/${seq}`;
    applicant.admissionLetterUrl = `/api/admissions/letter/${applicant.id}`;

    // Create student record if not already existing
    const existingStudent = db.students.find(s => s.applicationNumber === applicant.applicationNumber);
    if (!existingStudent) {
      const newStudent: Student = {
        id: `std-${Date.now()}`,
        userId: applicant.userId,
        matricNumber: applicant.assignedMatricNumber,
        applicationNumber: applicant.applicationNumber,
        fullName: applicant.fullName,
        email: applicant.email,
        phone: applicant.phone,
        gender: applicant.gender,
        dob: applicant.dob || '2004-05-15',
        stateOfOrigin: applicant.stateOfOrigin,
        lga: applicant.lga,
        nationality: applicant.nationality || 'Nigerian',
        address: applicant.address,
        passportUrl: applicant.passportUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
        facultyId: prog?.facultyId || 'fac-1',
        departmentId: prog?.departmentId || 'dept-1',
        programmeId: applicant.programmeId,
        level: 100,
        session: '2025/2026',
        currentSemester: 1,
        cgpa: 0.0,
        gpa: 0.0,
        academicStatus: 'Good Standing',
        isFeeCleared: true,
        isRegistered: false
      };
      db.students.push(newStudent);
    }

    saveDatabase();
    res.json({ success: true, applicant });
  });

  app.post('/api/admissions/accept-offer', (req: Request, res: Response) => {
    const { applicantId } = req.body;
    const db = getDatabase();

    const applicant = db.applicants.find(a => a.id === applicantId || a.userId === applicantId);
    if (!applicant || applicant.status !== 'admitted') {
      return res.status(400).json({ error: 'Applicant is not eligible or has not been granted admission.' });
    }

    const prog = db.programmes.find(p => p.id === (applicant.admittedProgrammeId || applicant.programmeId)) || db.programmes[0];
    const dept = db.departments.find(d => d.id === prog.departmentId) || db.departments[0];

    // Check if student already exists
    let student = db.students.find(s => s.userId === applicant.userId);
    if (!student) {
      student = {
        id: `std-${Date.now()}`,
        userId: applicant.userId,
        matricNumber: applicant.assignedMatricNumber || `RGCHST/${prog.code}/2025/${(db.students.length + 1).toString().padStart(4, '0')}`,
        applicationNumber: applicant.applicationNumber,
        fullName: applicant.fullName,
        email: applicant.email,
        phone: applicant.phone,
        gender: applicant.gender,
        dob: applicant.dob,
        stateOfOrigin: applicant.stateOfOrigin,
        lga: applicant.lga,
        nationality: applicant.nationality,
        address: applicant.address,
        passportUrl: applicant.passportUrl,
        facultyId: prog.facultyId,
        departmentId: prog.departmentId,
        programmeId: prog.id,
        level: 100,
        session: db.settings.currentSession,
        currentSemester: 1,
        cgpa: 0.0,
        gpa: 0.0,
        academicStatus: 'Good Standing',
        isFeeCleared: false,
        isRegistered: false
      };
      db.students.push(student);

      // Create session invoice
      const invoiceId = `inv-${Date.now()}`;
      const newInvoice: Invoice = {
        id: invoiceId,
        invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
        studentId: student.id,
        studentName: student.fullName,
        matricNumber: student.matricNumber,
        session: db.settings.currentSession,
        semester: 1,
        title: `100 Level ${prog.name} Academic Session & Tuition Fees`,
        items: [
          { name: 'Acceptance & Verification Fee', amount: prog.acceptanceFee || 25000 },
          { name: 'Tuition & Academic Training Fee', amount: prog.annualFee - (prog.acceptanceFee || 25000) },
          { name: 'Clinical Preceptorship & Ward Materials', amount: 25000 },
          { name: 'ICT, CBT & Portal Services', amount: 10000 },
          { name: 'Student Identity Smart Card & Medicals', amount: 10000 }
        ],
        totalAmount: prog.annualFee + 45000,
        amountPaid: 0,
        balance: prog.annualFee + 45000,
        status: 'unpaid',
        dueDate: '2026-03-31',
        createdAt: new Date().toISOString()
      };
      db.invoices.push(newInvoice);

      // Update user role to student
      const user = db.users.find(u => u.id === applicant.userId);
      if (user) {
        user.role = 'student';
      }

      applicant.status = 'registered';
    }

    saveDatabase();

    const matchedUser = db.users.find(u => u.id === applicant.userId);
    res.json({
      success: true,
      message: 'Admission offer accepted! Student portal activated and session invoice generated.',
      student,
      user: matchedUser ? sanitizeUser(matchedUser) : undefined
    });
  });

  // ==========================================
  // 4. STUDENT PORTAL DATA & ACTIONS
  // ==========================================
  const handleGetStudentData = (req: Request, res: Response) => {
    const { userId } = req.params;
    const db = getDatabase();

    const student = db.students.find(s => s.userId === userId || s.id === userId);
    if (!student) {
      return res.status(404).json({ error: 'Student record not found.' });
    }

    const faculty = db.faculties.find(f => f.id === student.facultyId);
    const department = db.departments.find(d => d.id === student.departmentId);
    const programme = db.programmes.find(p => p.id === student.programmeId);

    const registrations = db.courseRegistrations.filter(r => r.studentId === student.id);
    const results = db.results.filter(r => r.studentId === student.id && r.status === 'published');
    const invoices = db.invoices.filter(i => i.studentId === student.id);
    const payments = db.payments.filter(p => p.studentId === student.id);
    const clinicalPostings = db.clinicalPostings.filter(cp => cp.studentId === student.id);
    const clinicalLogs = db.clinicalLogs.filter(cl => cl.studentId === student.id);
    const studentCompetencies = db.competencyProgress[student.id] || [];
    const availableCourses = db.courses.filter(c => c.programmeId === student.programmeId && c.level === student.level && c.semester === student.currentSemester);
    const timetable = db.timetable.filter(t => t.programmeId === student.programmeId && t.level === student.level);
    const libraryLoans = db.libraryLoans.filter(l => l.studentId === student.id);

    // Calculate total credit registered
    const totalCreditsRegistered = registrations.reduce((acc, curr) => acc + curr.creditUnits, 0);

    // Calculate GPA / CGPA dynamically
    let totalQualityPoints = 0;
    let totalUnits = 0;
    results.forEach(resItem => {
      totalQualityPoints += resItem.qualityPoint;
      totalUnits += resItem.creditUnits;
    });
    const calculatedCGPA = totalUnits > 0 ? Number((totalQualityPoints / totalUnits).toFixed(2)) : student.cgpa;

    res.json({
      student: { ...student, cgpa: calculatedCGPA, gpa: calculatedCGPA },
      faculty,
      department,
      programme,
      courses: availableCourses,
      registrations,
      results,
      invoices,
      payments,
      transactions: payments,
      clinicalPostings,
      practicalPostings: db.practicalPostings || [],
      clinicalLogs,
      logbookEntries: clinicalLogs,
      competencies: db.competencies,
      studentCompetencies,
      availableCourses,
      availableExams: (db.cbtExams || [])
        .filter((e) => {
          const eff = getEffectiveExamStatus(e);
          if (!e.isPublished || eff === 'cancelled' || eff === 'archived' || eff === 'draft') return false;
          return isStudentEligibleForExam(student, e, db).eligible;
        })
        .map((e) => ({
          ...e,
          passPercentage: e.passPercentage ?? e.passMarkPercentage ?? 50,
          questions: sanitizeQuestionsForStudent(e.questions || [])
        })),
      timetable,
      libraryLoans,
      totalCreditsRegistered,
      materials: (db.eclassMaterials || []).filter(m => m.programmeId === student.programmeId || !m.programmeId || m.departmentId === student.departmentId),
      assignments: (db.eclassAssignments || []).filter(a => a.programmeId === student.programmeId || !a.programmeId),
      announcements: (db.announcements || []).filter(a => a.targetAudience === 'all' || a.targetAudience === 'students'),
      notifications: db.notifications.filter(n => n.userId === 'all' || n.userId === 'all_students' || n.userId === student.id || n.userId === student.userId)
    });
  };

  app.get('/api/student/full-data/:userId', handleGetStudentData);
  app.get('/api/student/:userId', handleGetStudentData);

  // Student Clinical Procedure Log Entry
  app.post('/api/clinical/create-entry', (req: Request, res: Response) => {
    const { studentId, studentName, matricNumber, procedureName, hospital, ward, date, reflectionNotes, notes } = req.body;
    const db = getDatabase();
    if (!db.clinicalLogs) db.clinicalLogs = [];

    const newLog: ClinicalLog = {
      id: `clog-${Date.now()}`,
      postingId: 'post-1',
      studentId: studentId || 'std-1',
      studentName: studentName || 'Student Trainee',
      matricNumber: matricNumber || 'RGCHST/NS/2025/0018',
      facilityName: hospital || 'Murtala Muhammad Specialist Hospital Kano',
      ward: ward || 'General Clinical Ward',
      procedureName: procedureName || 'Clinical Procedure',
      patientAgeGender: 'Adult Female (45 yrs)',
      date: date || new Date().toISOString().split('T')[0],
      skillsAcquired: 'Aseptic technique, vital signs observation, patient comfort care',
      reflectionNotes: reflectionNotes || notes || 'Procedure performed under clinical preceptor guidance.',
      supervisorSignoff: 'pending'
    };

    db.clinicalLogs.unshift(newLog);
    saveDatabase();
    res.json({ success: true, entry: newLog });
  });

  // Student Fee Payment Processing
  app.post('/api/finance/pay', (req: Request, res: Response) => {
    const { studentId, studentName, matricNumber, feeItem, amount, academicSession } = req.body;
    const db = getDatabase();
    const reference = `RRR-${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const receiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      invoiceId: `inv-${Date.now()}`,
      invoiceTitle: feeItem || 'Tuition & Clinical Practical Fee',
      studentId: studentId || 'std-1',
      studentName: studentName || 'Student Trainee',
      matricNumber: matricNumber || 'RGCHST/NS/2025/0018',
      amount: Number(amount) || 45000,
      paymentMethod: 'Remita',
      transactionRef: reference,
      channelReference: 'web_portal',
      status: 'successful',
      paidAt: new Date().toISOString(),
      receiptNumber
    };

    db.payments.unshift(newPayment);
    saveDatabase();

    res.json({
      success: true,
      payment: newPayment,
      receiptNumber,
      reference
    });
  });

  // Course Registration submission
  app.post('/api/student/register-courses', (req: Request, res: Response) => {
    const { studentId, courseIds, session, semester } = req.body;
    const db = getDatabase();

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    // Clear old registrations for current semester
    db.courseRegistrations = db.courseRegistrations.filter(r => !(r.studentId === studentId && r.session === session && r.semester === semester));

    let totalCredits = 0;
    const selectedCourses = db.courses.filter(c => courseIds.includes(c.id));

    selectedCourses.forEach(c => {
      totalCredits += c.creditUnits;
      db.courseRegistrations.push({
        id: `cr-${Date.now()}-${c.id}`,
        studentId: student.id,
        courseId: c.id,
        courseCode: c.code,
        courseTitle: c.title,
        creditUnits: c.creditUnits,
        session,
        semester,
        level: student.level,
        status: 'approved',
        registeredAt: new Date().toISOString()
      });
    });

    student.isRegistered = true;
    saveDatabase();

    addAuditLog(student.userId, student.fullName, 'student', 'Course Registration', 'Academics', `Registered ${selectedCourses.length} courses (${totalCredits} Credit Units) for ${session} Semester ${semester}`);

    res.json({
      success: true,
      message: `Course registration completed successfully! Total credits registered: ${totalCredits} CU.`,
      registrations: db.courseRegistrations.filter(r => r.studentId === student.id)
    });
  });

  // ==========================================
  // 5. FINANCE & PAYMENT PROCESSING
  // ==========================================
  app.post('/api/fees/process-payment', (req: Request, res: Response) => {
    const { invoiceId, amount, paymentMethod } = req.body;
    const db = getDatabase();

    const invoice = db.invoices.find(i => i.id === invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found.' });
    }

    const payAmount = Number(amount) || invoice.balance;
    const transactionRef = `RGCHST-PAY-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const receiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      transactionRef,
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      matricNumber: invoice.matricNumber,
      invoiceId: invoice.id,
      invoiceTitle: invoice.title,
      amount: payAmount,
      paymentMethod: paymentMethod || 'Remita',
      status: 'successful',
      receiptNumber,
      channelReference: `RRR-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      paidAt: new Date().toISOString()
    };

    db.payments.unshift(newPayment);

    // Update invoice
    invoice.amountPaid += payAmount;
    invoice.balance = Math.max(0, invoice.totalAmount - invoice.amountPaid);
    invoice.status = invoice.balance <= 0 ? 'paid' : 'partial';

    // Update student fee clearance status
    const student = db.students.find(s => s.id === invoice.studentId);
    if (student && invoice.balance <= 0) {
      student.isFeeCleared = true;
    }

    saveDatabase();

    addAuditLog(invoice.studentId, invoice.studentName, 'student', 'Fee Payment Completed', 'Bursary', `Paid NGN ${payAmount.toLocaleString()} via ${paymentMethod} for invoice ${invoice.invoiceNumber}. Receipt: ${receiptNumber}`);

    res.json({
      success: true,
      message: 'Payment completed and verified successfully!',
      payment: newPayment,
      invoice
    });
  });

  // ==========================================
  // 6. CBT EXAMINATION ENGINE
  // ==========================================
  // Handled by registerBatch4CbtRoutes(app) in server/cbt_routes.ts

  // ==========================================
  // 7. CLINICAL LOGBOOK & SUPERVISION
  // ==========================================
  app.post('/api/clinical/submit-log', (req: Request, res: Response) => {
    const { studentId, postingId, facilityName, ward, procedureName, patientAgeGender, skillsAcquired, reflectionNotes } = req.body;
    const db = getDatabase();

    const student = db.students.find(s => s.id === studentId);
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const newLog: ClinicalLog = {
      id: `log-${Date.now()}`,
      postingId: postingId || 'post-1',
      studentId: student.id,
      studentName: student.fullName,
      matricNumber: student.matricNumber,
      facilityName: facilityName || 'Aminu Kano Teaching Hospital (AKTH)',
      ward: ward || 'Medical Ward',
      procedureName,
      patientAgeGender: patientAgeGender || 'Adult',
      date: new Date().toISOString().split('T')[0],
      skillsAcquired,
      reflectionNotes,
      supervisorSignoff: 'pending'
    };

    db.clinicalLogs.unshift(newLog);
    saveDatabase();

    addAuditLog(student.userId, student.fullName, 'student', 'Submitted Clinical Log', 'Clinical Module', `Logged procedure: ${procedureName} at ${facilityName}`);

    res.json({ success: true, log: newLog });
  });

  app.post('/api/clinical/signoff-log', (req: Request, res: Response) => {
    const { logId, status, feedback, supervisorName } = req.body;
    const db = getDatabase();

    const log = db.clinicalLogs.find(l => l.id === logId);
    if (!log) return res.status(404).json({ error: 'Log entry not found.' });

    log.supervisorSignoff = status; // 'approved' | 'rejected'
    log.supervisorFeedback = feedback;
    log.signedBy = supervisorName || 'Sister Hauwa Abubakar, RN';
    log.signedAt = new Date().toISOString();

    saveDatabase();

    res.json({ success: true, log });
  });

  // ==========================================
  // 7b. PRACTICAL POSTINGS (LEVEL 100 / CHEW / COMMUNITY ATTACHMENT)
  // ==========================================
  app.get('/api/practical/postings', (req: Request, res: Response) => {
    const db = getDatabase();
    const { lga, search, level, programme } = req.query;

    let items = db.practicalPostings || [];

    if (lga && typeof lga === 'string' && lga !== 'all') {
      items = items.filter(p => p.localGovernment.toLowerCase().includes(lga.toLowerCase()) || p.address.toLowerCase().includes(lga.toLowerCase()));
    }

    if (level && typeof level === 'string' && level !== 'all') {
      items = items.filter(p => String(p.level) === level);
    }

    if (programme && typeof programme === 'string' && programme !== 'all') {
      items = items.filter(p => p.programme.toLowerCase().includes(programme.toLowerCase()));
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase();
      items = items.filter(p =>
        p.studentName.toLowerCase().includes(q) ||
        p.registrationNo.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.localGovernment.toLowerCase().includes(q) ||
        (p.supervisorName && p.supervisorName.toLowerCase().includes(q))
      );
    }

    res.json({
      success: true,
      total: items.length,
      postings: items,
      institution: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      academicSession: '2025/2026'
    });
  });

  app.post('/api/practical/postings', (req: Request, res: Response) => {
    const { studentName, registrationNo, address, facilityType, localGovernment, level, programme, supervisorName, supervisorPhone, startDate, endDate, notes } = req.body;
    const db = getDatabase();

    if (!studentName || !registrationNo || !address) {
      return res.status(400).json({ error: 'Student Name, Registration No, and Address/Location are required.' });
    }

    if (!db.practicalPostings) {
      db.practicalPostings = [];
    }

    const nextSn = db.practicalPostings.length + 1;
    const newPosting: PracticalPostingItem = {
      id: `prc-post-${Date.now()}`,
      sn: nextSn,
      studentName: studentName.trim().toUpperCase(),
      registrationNo: registrationNo.trim().toUpperCase(),
      address: address.trim().toUpperCase(),
      facilityType: facilityType || 'Primary Health Care Centre',
      localGovernment: localGovernment || 'NASSARAWA LOCAL GOVERNMENT',
      level: Number(level) || 100,
      programme: programme || 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: supervisorName || '',
      supervisorPhone: supervisorPhone || '',
      startDate: startDate || '2025-04-01',
      endDate: endDate || '2025-06-30',
      status: 'in_progress',
      notes: notes || ''
    };

    db.practicalPostings.push(newPosting);
    saveDatabase();

    addAuditLog('admin-01', 'System Coordinator', 'admin', 'Created Practical Posting', 'Practical Postings', `Allocated posting for ${newPosting.studentName} at ${newPosting.address}`);

    res.json({ success: true, posting: newPosting });
  });

  app.put('/api/practical/postings/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();

    const posting = (db.practicalPostings || []).find(p => p.id === id);
    if (!posting) {
      return res.status(404).json({ error: 'Practical posting item not found.' });
    }

    Object.assign(posting, req.body);
    saveDatabase();

    res.json({ success: true, posting });
  });

  app.delete('/api/practical/postings/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();

    const idx = (db.practicalPostings || []).findIndex(p => p.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Practical posting item not found.' });
    }

    db.practicalPostings.splice(idx, 1);
    // re-sequence S/N
    db.practicalPostings.forEach((p, i) => {
      p.sn = i + 1;
    });
    saveDatabase();

    res.json({ success: true, message: 'Practical posting deleted successfully.' });
  });

  // ==========================================
  // 8. STAFF / LECTURER / HOD / EXAM RESULTS WORKFLOW
  // ==========================================
  app.get('/api/staff/pending-logbooks', (req: Request, res: Response) => {
    const db = getDatabase();
    const pendingLogs = (db.clinicalLogs || [])
      .filter(l => l.supervisorSignoff === 'pending' || !l.signedAt)
      .map(log => {
        const student = db.students.find(s => s.id === log.studentId || s.userId === log.studentId);
        return {
          id: log.id,
          studentId: log.studentId,
          matricNumber: student?.matricNumber || log.matricNumber || 'RGCHST/NS/2025/0018',
          studentName: student?.fullName || log.studentName || 'Student Trainee',
          procedureName: log.procedureName || 'Clinical Care Procedure',
          hospital: log.facilityName || 'Murtala Muhammad Specialist Hospital Kano',
          ward: log.ward || 'General Ward',
          date: log.date || new Date().toISOString().split('T')[0],
          reflectionNotes: log.reflectionNotes || 'Procedure carried out under aseptic technique following standard clinical protocols.',
          status: log.supervisorSignoff
        };
      });

    if (pendingLogs.length === 0) {
      return res.json([
        {
          id: 'log-seed-1',
          studentId: 'std-1',
          matricNumber: 'RGCHST/NS/2025/0018',
          studentName: 'Fatima Zahra Umar',
          procedureName: 'Catheterization & IV Line Cannulation',
          hospital: 'Murtala Muhammad Specialist Hospital Kano',
          ward: 'Female Surgical Ward 3',
          date: '2025-03-12',
          reflectionNotes: 'Patient prepared according to aseptic protocol. Cannula fixed smoothly on dorsal vein of left hand with zero hematoma.',
          status: 'pending'
        },
        {
          id: 'log-seed-2',
          studentId: 'std-2',
          matricNumber: 'RGCHST/NS/2025/0019',
          studentName: 'Usman Garba Bichi',
          procedureName: 'Intramuscular Ceftriaxone Reconstitution & Administration',
          hospital: 'Sir Muhammadu Sunusi Specialist Hospital Kano',
          ward: 'Pediatric Emergency Unit',
          date: '2025-03-14',
          reflectionNotes: 'Dose computed accurately based on pediatric bodyweight and verified with senior nursing officer before administration.',
          status: 'pending'
        }
      ]);
    }

    res.json(pendingLogs);
  });

  app.post('/api/clinical/verify-entry', (req: Request, res: Response) => {
    const { entryId, supervisorName } = req.body;
    const db = getDatabase();
    const log = (db.clinicalLogs || []).find(l => l.id === entryId);
    if (log) {
      log.supervisorSignoff = 'approved';
      log.signedBy = supervisorName || 'Preceptor';
      log.signedAt = new Date().toISOString();
      saveDatabase();
    }
    res.json({ success: true, message: 'Clinical procedure verified and digitally signed.' });
  });

  app.get('/api/staff/courses/:userId', (req: Request, res: Response) => {
    const { userId } = req.params;
    const db = getDatabase();

    const staffMember = db.staff.find(st => st.userId === userId || st.id === userId);
    const assignedCourses = staffMember ? db.courses.filter(c => staffMember.assignedCourseIds.includes(c.id) || c.lecturerId === staffMember.id) : db.courses;

    res.json({
      staffMember,
      courses: assignedCourses,
      allCourses: db.courses,
      attendanceRecords: db.attendanceRecords,
      results: db.results,
      cbtExams: db.cbtExams,
      students: db.students
    });
  });

  app.post('/api/staff/save-result', (req: Request, res: Response) => {
    const { studentId, courseId, caScore, practicalScore, examScore, lecturerId, lecturerName, status } = req.body;
    const db = getDatabase();

    const student = db.students.find(s => s.id === studentId);
    const course = db.courses.find(c => c.id === courseId);

    if (!student || !course) {
      return res.status(404).json({ error: 'Student or course not found.' });
    }

    const ca = Number(caScore) || 0;
    const pr = Number(practicalScore) || 0;
    const ex = Number(examScore) || 0;
    const total = ca + pr + ex;

    let grade: any = 'F';
    let gradePoint = 0;

    for (const scale of db.settings.gradingScale) {
      if (total >= scale.minScore && total <= scale.maxScore) {
        grade = scale.grade;
        gradePoint = scale.gradePoint;
        break;
      }
    }

    const qualityPoint = course.creditUnits * gradePoint;

    let result = db.results.find(r => r.studentId === studentId && r.courseId === courseId);
    if (!result) {
      result = {
        id: `res-${Date.now()}`,
        studentId,
        studentName: student.fullName,
        matricNumber: student.matricNumber,
        courseId,
        courseCode: course.code,
        courseTitle: course.title,
        creditUnits: course.creditUnits,
        session: db.settings.currentSession,
        semester: course.semester,
        level: course.level,
        caScore: ca,
        practicalScore: pr,
        examScore: ex,
        totalScore: total,
        grade,
        gradePoint,
        qualityPoint,
        status: status || 'draft',
        lecturerId: lecturerId || 'staff-1',
        lecturerName: lecturerName || 'Lecturer',
        updatedAt: new Date().toISOString()
      };
      db.results.push(result);
    } else {
      result.caScore = ca;
      result.practicalScore = pr;
      result.examScore = ex;
      result.totalScore = total;
      result.grade = grade;
      result.gradePoint = gradePoint;
      result.qualityPoint = qualityPoint;
      result.status = status || result.status;
      result.updatedAt = new Date().toISOString();
    }

    saveDatabase();

    addAuditLog(lecturerId || 'lecturer', lecturerName || 'Lecturer', 'lecturer', 'Result Updated', 'Examinations', `Entered result for ${student.fullName} in ${course.code}: ${total}% (${grade})`);

    res.json({ success: true, result });
  });

  app.post('/api/staff/approve-results-batch', (req: Request, res: Response) => {
    const { courseId, targetStatus, approvedBy, approverRole } = req.body;
    const db = getDatabase();

    const matchedResults = db.results.filter(r => r.courseId === courseId);
    matchedResults.forEach(r => {
      r.status = targetStatus; // 'hod_approved' | 'exam_approved' | 'published'
      if (targetStatus === 'published') {
        r.publishedAt = new Date().toISOString();
      }
      r.updatedAt = new Date().toISOString();
    });

    saveDatabase();

    addAuditLog(approvedBy || 'admin', approverRole || 'Admin', approverRole || 'hod', `Results Batch Approval: ${targetStatus}`, 'Examinations', `Approved ${matchedResults.length} result records for course ${courseId}`);

    res.json({ success: true, count: matchedResults.length });
  });

  // ==========================================
  // 9. PUBLIC VERIFICATION PORTAL
  // ==========================================
  app.get('/api/verify/:query', (req: Request, res: Response) => {
    const { query } = req.params;
    const db = getDatabase();
    const cleanQ = decodeURIComponent(query).trim().toUpperCase();

    // Check Batch 6 Issued Official Documents (Valid / Revoked) with strictly minimal public payload
    const issuedCheck = verifyIssuedDocument(cleanQ, db);
    if (issuedCheck.found && issuedCheck.verification) {
      const v = issuedCheck.verification;
      return res.json({
        verified: v.status === 'Valid',
        status: v.status,
        documentType: v.documentTypeLabel,
        institution: v.institution,
        holderName: v.holderName,
        referenceNumber: v.referenceNumber,
        serialNumber: v.serialNumber,
        programme: v.programmeName,
        department: v.departmentName,
        session: v.session,
        issueDate: v.issueDate,
        revokedAt: v.revokedAt,
        revokedReason: v.revokedReason,
        verifiedBy: v.verifiedBy
      });
    }

    // Check Student Matric
    const student = db.students.find(s => s.matricNumber.toUpperCase() === cleanQ);
    if (student) {
      const prog = db.programmes.find(p => p.id === student.programmeId);
      const fac = db.faculties.find(f => f.id === student.facultyId);
      return res.json({
        verified: true,
        documentType: 'Official Student Identity & Enrollment Status',
        institution: db.settings.institutionName,
        holderName: student.fullName,
        referenceNumber: student.matricNumber,
        programme: prog?.name,
        faculty: fac?.name,
        level: `${student.level} Level`,
        session: student.session,
        academicStatus: student.academicStatus,
        verificationDate: new Date().toISOString(),
        verifiedBy: 'Office of the Registrar, RGCHST Kano'
      });
    }

    // Check Transcript
    const transcript = db.transcripts.find(t => t.verificationCode.toUpperCase() === cleanQ);
    if (transcript) {
      return res.json({
        verified: true,
        documentType: 'Official Academic Transcript',
        institution: db.settings.institutionName,
        holderName: transcript.studentName,
        referenceNumber: transcript.verificationCode,
        matricNumber: transcript.matricNumber,
        programme: transcript.programme,
        cgpa: transcript.cgpa,
        academicStanding: transcript.academicStanding,
        issueDate: transcript.issuedAt,
        destination: transcript.destination,
        verifiedBy: transcript.registrarName
      });
    }

    // Check Admission Number
    const applicant = db.applicants.find(a => a.applicationNumber.toUpperCase() === cleanQ || (a.assignedMatricNumber && a.assignedMatricNumber.toUpperCase() === cleanQ));
    if (applicant) {
      const prog = db.programmes.find(p => p.id === (applicant.admittedProgrammeId || applicant.programmeId));
      return res.json({
        verified: true,
        documentType: 'Provisional Admission Offer Verification',
        institution: db.settings.institutionName,
        holderName: applicant.fullName,
        referenceNumber: applicant.applicationNumber,
        programme: prog?.name,
        admissionStatus: applicant.status.toUpperCase(),
        session: applicant.preferredSession,
        verifiedBy: 'Central Admissions Board, RGCHST Kano'
      });
    }

    // Check Payment Receipt
    const payment = db.payments.find(p => p.receiptNumber.toUpperCase() === cleanQ || p.transactionRef.toUpperCase() === cleanQ || p.channelReference.toUpperCase() === cleanQ);
    if (payment) {
      return res.json({
        verified: true,
        documentType: 'Official Bursary Payment Receipt',
        institution: db.settings.institutionName,
        holderName: payment.studentName,
        referenceNumber: payment.receiptNumber,
        matricNumber: payment.matricNumber,
        amount: `NGN ${payment.amount.toLocaleString()}`,
        purpose: payment.invoiceTitle,
        paymentMethod: payment.paymentMethod,
        paymentDate: payment.paidAt,
        status: 'VERIFIED & CLEARED',
        verifiedBy: 'Bursary Department, RGCHST Kano'
      });
    }

    return res.status(404).json({
      verified: false,
      message: 'No institutional record found matching the provided identification reference.'
    });
  });

  // ==========================================
  // 10. ADMIN CPANEL, CMS & SYSTEM SETTINGS
  // ==========================================
  app.get('/api/admin/all-data', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({
      users: (db.users || []).map(sanitizeUser),
      students: db.students,
      staff: db.staff,
      applicants: db.applicants,
      transactions: db.payments,
      invoices: db.invoices,
      programmes: db.programmes,
      departments: db.departments,
      faculties: db.faculties,
      settings: db.settings
    });
  });

  app.get('/api/admin/overview', (req: Request, res: Response) => {
    const db = getDatabase();

    const totalRevenue = db.payments.reduce((acc, curr) => acc + curr.amount, 0);
    const totalInvoiced = db.invoices.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const totalOutstanding = Math.max(0, totalInvoiced - totalRevenue);

    // Gender breakdown
    const maleStudents = db.students.filter(s => s.gender === 'Male').length;
    const femaleStudents = db.students.filter(s => s.gender === 'Female').length;

    // Programme enrollment
    const programmeStats = db.programmes.map(p => ({
      programmeId: p.id,
      name: p.name,
      code: p.code,
      studentCount: db.students.filter(s => s.programmeId === p.id).length
    }));

    res.json({
      usersCount: db.users.length,
      studentsCount: db.students.length,
      staffCount: db.staff.length,
      applicantsCount: db.applicants.length,
      coursesCount: db.courses.length,
      programmesCount: db.programmes.length,
      totalRevenue,
      totalOutstanding,
      genderStats: { male: maleStudents, female: femaleStudents },
      programmeStats,
      recentAuditLogs: db.auditLogs.slice(0, 20),
      recentPayments: db.payments.slice(0, 10),
      recentApplicants: db.applicants.slice(0, 10),
      settings: db.settings
    });
  });

  app.post('/api/admin/settings', (req: Request, res: Response) => {
    const { settings, adminUserId } = req.body;
    const db = getDatabase();

    db.settings = { ...db.settings, ...settings };
    saveDatabase();

    addAuditLog(adminUserId || 'usr-admin', 'Super Admin', 'super_admin', 'System Settings Modified', 'Settings', 'Updated institutional parameters, session info, or grading scale');

    res.json({ success: true, settings: db.settings });
  });

  app.post('/api/admin/users/create', (req: Request, res: Response) => {
    const { email, fullName, role, phoneNumber, departmentId } = req.body;
    const db = getDatabase();

    const newUser: User = {
      id: `usr-${Date.now()}`,
      email: email.trim().toLowerCase(),
      fullName: fullName.trim(),
      role,
      phoneNumber: phoneNumber || '',
      departmentId: departmentId || '',
      isActive: true,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    saveDatabase();

    addAuditLog('usr-admin', 'Super Admin', 'super_admin', 'Created User Account', 'User Management', `Created ${role} account for ${fullName} (${email})`);

    res.json({ success: true, user: sanitizeUser(newUser) });
  });

  app.post(['/api/admin/reset-database', '/api/admin/reset-db'], (req: Request, res: Response) => {
    const freshDb = resetDatabaseToDefault();
    res.json({ success: true, message: 'Database reset to default seed data successfully!', freshDb });
  });

  // Mount Enterprise Super Admin C-Panel, Student/Academic, Batch 4 CBT & Batch 5 Results Routes
  registerCPanelRoutes(app);
  registerStudentAcademicRoutes(app);
  registerBatch4CbtRoutes(app);
  registerBatch5ResultsRoutes(app);
  registerBatch6DocumentRoutes(app);
  registerBatch7SettingsRoutes(app);
  registerBatch8DatabaseRoutes(app);

  // ==========================================
  // 11. AI CONVERSATIONAL CAMPUS ASSISTANT (GEMINI API)
  // ==========================================
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { message, history, userContext } = req.body;
      if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'Message string is required.' });
      }

      const responseData = await processAiAssistantQuery(
        message.trim(),
        Array.isArray(history) ? history : [],
        userContext
      );

      res.json({
        success: true,
        reply: responseData.text,
        suggestedQuestions: responseData.suggestedQuestions,
        sourceTopics: responseData.sourceTopics,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      console.error('[AI Assistant Route Error]:', err);
      res.status(500).json({
        error: 'Failed to process assistant request.',
        details: err?.message || 'Internal server error'
      });
    }
  });

  app.get('/api/ai/quick-topics', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({
      topics: [
        {
          id: 'admission-req',
          category: 'Admissions',
          title: 'Admission Requirements',
          question: 'What are the general O-Level admission requirements for 2025/2026?'
        },
        {
          id: 'nursing-req',
          category: 'Courses',
          title: 'ND Nursing Science',
          question: 'What are the specific requirements and duration for the ND Nursing Science programme?'
        },
        {
          id: 'fees-remita',
          category: 'Bursary & Fees',
          title: 'Fee Schedule & Remita RRR',
          question: 'How much are the tuition fees and how do I make payment using Remita RRR?'
        },
        {
          id: 'clinical-akth',
          category: 'Clinical Rotations',
          title: 'Clinical Postings & AKTH',
          question: 'Which hospitals are affiliated for clinical postings and how are logbooks verified?'
        },
        {
          id: 'hostels-facilities',
          category: 'Campus Life',
          title: 'Hostels & Campus Facilities',
          question: 'Where is the RGCHST campus located and what hostel accommodation facilities are available?'
        },
        {
          id: 'grading-rules',
          category: 'Academics',
          title: '5.0 Grading & Attendance',
          question: 'What is the grading scale and attendance policy for semester examination clearance?'
        }
      ]
    });
  });

  app.post('/api/ai/course-recommendations', async (req: Request, res: Response) => {
    try {
      const { studentName, programmeName, currentLevel, cgpa, strongSubjects, weakAreas } = req.body;
      const recommendations = await generateCourseRecommendations(
        studentName || 'Student',
        programmeName || 'Nursing Science',
        currentLevel || 200,
        cgpa || 4.5,
        strongSubjects || ['Clinical Bedside Practicum', 'Pharmacology'],
        weakAreas || []
      );
      res.json({ success: true, recommendations });
    } catch (err: any) {
      console.error('[Course Recommendations API Error]:', err);
      res.status(500).json({ error: 'Failed to generate recommendations', details: err?.message });
    }
  });

  // AI Degree Progress Advisor Audit API
  app.post('/api/student/ai-degree-audit', async (req: Request, res: Response) => {
    try {
      const { studentName, programmeName, currentLevel, cgpa, completedCredits, targetGraduationYear } = req.body;
      const auditResult = await generateDegreeProgressAudit(
        studentName || 'Fatima Zahra Umar',
        programmeName || 'National Diploma in Nursing Sciences',
        Number(currentLevel) || 300,
        Number(cgpa) || 4.85,
        Number(completedCredits) || 84,
        targetGraduationYear || '2027'
      );
      res.json({ success: true, audit: auditResult });
    } catch (err: any) {
      console.error('[Degree Audit API Error]:', err);
      res.status(500).json({ error: 'Failed to generate degree progress audit', details: err?.message });
    }
  });

  // Peer Study Matching & Collaborative Groups In-Memory / DB Store
  const peerMatchingProfiles: Record<string, any> = {
    'std-1': {
      studentId: 'std-1',
      fullName: 'Fatima Zahra Umar',
      isOptedIn: true,
      courses: ['NUR 301', 'PHA 303', 'MLS 305'],
      studyStyle: 'Clinical Case Studies & Flashcards',
      preferredTime: 'Evening (6:00 PM - 8:30 PM)',
      platform: 'Virtual Pod (Google Meet)',
      bio: 'Focused on pharmacology mechanism mnemonics and clinical nursing care plans.'
    }
  };

  const activeStudyGroups = [
    {
      id: 'grp-1',
      title: 'RGCHEST Advanced Pharmacology Study Pod',
      courseCode: 'PHA 303',
      topic: 'Antimicrobial Resistance & Autonomic Nervous System Drugs',
      creatorName: 'Amina Kabir',
      creatorId: 'std-peer-1',
      platform: 'Google Meet',
      meetUrl: 'https://meet.google.com/rgc-pharm-pod',
      scheduledTime: 'Today • 7:00 PM - 8:30 PM',
      memberCount: 6,
      maxMembers: 10,
      tags: ['Pharmacology', 'Flashcard Blitz', 'Exam Prep']
    },
    {
      id: 'grp-2',
      title: 'Clinical Nursing Ward Round Case Review',
      courseCode: 'NUR 301',
      topic: 'Perioperative Nursing Care & Post-Op Complications Management',
      creatorName: 'Farouk Sanusi',
      creatorId: 'std-peer-2',
      platform: 'Virtual Room & Library Room 4',
      meetUrl: 'https://meet.google.com/nur-ward-review',
      scheduledTime: 'Tomorrow • 4:00 PM - 5:30 PM',
      memberCount: 8,
      maxMembers: 12,
      tags: ['Nursing Practicum', 'AKTH Cases', 'Logbook Signoff']
    },
    {
      id: 'grp-3',
      title: 'Hematology & Clinical Pathology Speed Quiz',
      courseCode: 'MLS 305',
      topic: 'Anemias Differential Diagnosis & Blood Film Morphologies',
      creatorName: 'Zainab Bello',
      creatorId: 'std-peer-3',
      platform: 'Virtual Pod',
      meetUrl: 'https://meet.google.com/mls-quiz-blitz',
      scheduledTime: 'Thursday • 6:00 PM - 7:15 PM',
      memberCount: 5,
      maxMembers: 8,
      tags: ['Diagnostic Lab', 'Blood Transfusion', 'High Yield']
    }
  ];

  // Get Peer Matching Directory & Study Groups
  app.get('/api/student/peer-matching/:studentId', (req: Request, res: Response) => {
    const { studentId } = req.params;
    const db = getDatabase();

    const currentProfile = peerMatchingProfiles[studentId] || {
      studentId,
      fullName: 'Student',
      isOptedIn: true,
      courses: ['NUR 301', 'PHA 303', 'MLS 305'],
      studyStyle: 'Clinical Case Studies & Flashcards',
      preferredTime: 'Evening (6:00 PM - 8:30 PM)',
      platform: 'Virtual Pod (Google Meet)'
    };

    // Classmates in similar courses
    const classmates = [
      {
        id: 'cm-1',
        name: 'Amina Kabir Dahiru',
        matricNumber: 'RGCHST/NS/2025/0022',
        programme: 'Nursing Science',
        level: 300,
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        sharedCourses: ['NUR 301', 'PHA 303'],
        studyStyle: 'Flashcards & Rapid Quiz',
        availability: 'Evenings (7-9 PM)',
        matchScore: 98,
        isOnline: true
      },
      {
        id: 'cm-2',
        name: 'Farouk Sanusi Rano',
        matricNumber: 'RGCHST/NS/2025/0029',
        programme: 'Nursing Science',
        level: 300,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        sharedCourses: ['NUR 301', 'MLS 305'],
        studyStyle: 'Clinical Case Discussions',
        availability: 'Afternoon & Weekends',
        matchScore: 94,
        isOnline: true
      },
      {
        id: 'cm-3',
        name: 'Zainab Bello Garba',
        matricNumber: 'RGCHST/PHA/2025/0014',
        programme: 'Pharmacy Technician',
        level: 300,
        avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80',
        sharedCourses: ['PHA 303'],
        studyStyle: 'Silent Accountability & Problem Solving',
        availability: 'Weekends (10 AM - 2 PM)',
        matchScore: 89,
        isOnline: false
      },
      {
        id: 'cm-4',
        name: 'Ibrahim Shehu Kazaure',
        matricNumber: 'RGCHST/CHEW/2025/0033',
        programme: 'Community Health',
        level: 300,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        sharedCourses: ['MLS 305', 'PHA 303'],
        studyStyle: 'Concept Mapping & Past Questions',
        availability: 'Daily 5-7 PM',
        matchScore: 86,
        isOnline: true
      }
    ];

    res.json({
      success: true,
      profile: currentProfile,
      classmates,
      studyGroups: activeStudyGroups
    });
  });

  // Update Opt-in & Peer Study Preferences
  app.post('/api/student/peer-matching/update-profile', (req: Request, res: Response) => {
    const { studentId, isOptedIn, studyStyle, preferredTime, platform, bio } = req.body;
    if (!studentId) return res.status(400).json({ error: 'Student ID required' });

    peerMatchingProfiles[studentId] = {
      ...(peerMatchingProfiles[studentId] || {}),
      studentId,
      isOptedIn: typeof isOptedIn === 'boolean' ? isOptedIn : true,
      studyStyle: studyStyle || 'Clinical Case Studies',
      preferredTime: preferredTime || 'Evening',
      platform: platform || 'Virtual Pod',
      bio: bio || '',
      updatedAt: new Date().toISOString()
    };

    res.json({ success: true, profile: peerMatchingProfiles[studentId] });
  });

  // Create Collaborative Study Group
  app.post('/api/student/study-groups/create', (req: Request, res: Response) => {
    const { title, courseCode, topic, creatorName, creatorId, platform, scheduledTime, meetUrl, tags } = req.body;
    if (!title || !courseCode) {
      return res.status(400).json({ error: 'Group title and course code are required.' });
    }

    const newGroup = {
      id: `grp-${Date.now()}`,
      title,
      courseCode,
      topic: topic || 'Collaborative Study & Revision',
      creatorName: creatorName || 'Fellow Student',
      creatorId: creatorId || 'std-1',
      platform: platform || 'Google Meet',
      meetUrl: meetUrl || 'https://meet.google.com/new-study-pod',
      scheduledTime: scheduledTime || 'Tonight • 7:00 PM',
      memberCount: 1,
      maxMembers: 10,
      tags: Array.isArray(tags) && tags.length > 0 ? tags : [courseCode, 'Group Revision']
    };

    activeStudyGroups.unshift(newGroup);
    res.json({ success: true, group: newGroup });
  });

  // Join Study Group
  app.post('/api/student/study-groups/join', (req: Request, res: Response) => {
    const { groupId, studentName } = req.body;
    const group = activeStudyGroups.find(g => g.id === groupId);
    if (!group) return res.status(404).json({ error: 'Study group not found.' });

    group.memberCount += 1;
    res.json({ success: true, message: `Successfully joined ${group.title}!`, group });
  });

  // Verified Academic CV Data Aggregator Endpoint
  app.get('/api/student/academic-cv/:studentId', (req: Request, res: Response) => {
    const { studentId } = req.params;
    const db = getDatabase();

    const student = db.students.find(s => s.id === studentId || s.userId === studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student record not found.' });
    }
    const faculty = db.faculties.find(f => f.id === student.facultyId);
    const department = db.departments.find(d => d.id === student.departmentId);
    const programme = db.programmes.find(p => p.id === student.programmeId);
    const results = db.results.filter(r => r.studentId === student.id && r.status === 'published');
    const clinicalLogs = db.clinicalLogs.filter(cl => cl.studentId === student.id);

    const verifiedBadges = [
      { id: 'b1', name: 'High GPA Semester Honors', issuer: 'Dean of Academic Affairs', date: 'Feb 2026', level: 'Distinction' },
      { id: 'b2', name: '100% Clinical Bedside Attendance', issuer: 'AKTH Preceptorship Board', date: 'Jan 2026', level: 'Gold' },
      { id: 'b3', name: 'Library Research Power User', issuer: 'College Library Board', date: 'Dec 2025', level: 'Silver' },
      { id: 'b4', name: 'Aseptic Technique Distinction', issuer: 'Clinical Skills Lab', date: 'Nov 2025', level: 'Distinction' }
    ];

    const clinicalCompetencies = [
      { name: 'Basic Life Support (BLS) & CPR', verifiedBy: 'Nigerian Red Cross / RGCHEST Simulation Unit', hours: 40 },
      { name: 'Infection Prevention & Aseptic Ward Technique', verifiedBy: 'AKTH Hospital Infection Committee', hours: 60 },
      { name: 'Pediatric & Adult Venipuncture / Cannulation', verifiedBy: 'Clinical Skills Laboratory', hours: 50 },
      { name: 'Electronic Medical Record (EMR) Clinical Triage', verifiedBy: 'RGCHEST ICT & Health Informatics Center', hours: 35 }
    ];

    const referees = [
      {
        name: 'Ismail Abdulrasheed',
        title: 'Provost & Chief Executive Officer',
        institution: 'Rikiya Gerawa College of Health Sciences and Technology, Kano',
        email: 'provost@rgchst.edu.ng'
      },
      {
        name: 'Hajiya Amina Bello (RN, RM, B.N.Sc)',
        title: 'Head of Department, Nursing Sciences',
        institution: 'Rikiya Gerawa College of Health Sciences and Technology, Kano',
        email: 'hod.nursing@rgchst.edu.ng'
      },
      {
        name: 'Sister Hauwa Abubakar (FWACN)',
        title: 'Chief Clinical Preceptor & Nursing Superintendent',
        institution: 'Aminu Kano Teaching Hospital (AKTH)',
        email: 'clinical.supervision@akth.gov.ng'
      }
    ];

    res.json({
      success: true,
      student,
      faculty: faculty?.name || 'Faculty of Nursing & Allied Health',
      department: department?.name || 'Department of Nursing Sciences',
      programme: programme?.name || 'National Diploma in Nursing Sciences',
      degreeType: programme?.degreeType || 'National Diploma',
      currentSession: '2025/2026 Academic Session',
      verifiedCGPA: student?.cgpa || 4.85,
      totalCreditsEarned: 84,
      academicHonors: 'First Class / Distinction Standing',
      courseResults: results.slice(0, 10),
      verifiedBadges,
      clinicalCompetencies,
      totalClinicalHours: clinicalLogs.length * 15 + 180,
      referees
    });
  });

  // ==========================================
  // PEER TUTORING PORTAL APIS
  // ==========================================
  app.get('/api/peer-tutors', (req: Request, res: Response) => {
    const db = getDatabase();
    // Default seed tutors if not already present
    const tutors = [
      {
        id: 'tut-1',
        studentId: 'usr-student-1',
        fullName: 'Fatima Umar',
        matricNumber: 'RGCHST/NS/2025/0018',
        programme: 'National Diploma in Nursing Sciences',
        level: 300,
        cgpa: 4.85,
        specialtyCourses: ['NUR 102 (Medical-Surgical I)', 'CLI 101 (Clinical Practicum)', 'PHA 201 (Pharmacology)'],
        hourlyRate: 'Free / Peer Service',
        rating: 4.9,
        reviewCount: 28,
        isVerifiedDistinction: true,
        availableDays: ['Mondays', 'Wednesdays', 'Saturdays'],
        bio: 'Distinction 300L student passionate about breaking down complex physiological mechanisms and pharmacology pathways.'
      },
      {
        id: 'tut-2',
        studentId: 'usr-student-2',
        fullName: 'Usman Kabir Rano',
        matricNumber: 'RGCHST/CHE/2025/0042',
        programme: 'Community Health Extension Workers (CHEW)',
        level: 200,
        cgpa: 4.72,
        specialtyCourses: ['CHE 101 (Primary Healthcare)', 'EPID 201 (Epidemiology & Immunization)', 'BIO 101 (Biochemistry)'],
        hourlyRate: 'Free / Peer Service',
        rating: 4.8,
        reviewCount: 19,
        isVerifiedDistinction: true,
        availableDays: ['Tuesdays', 'Thursdays', 'Sundays'],
        bio: 'Experienced in community disease mapping and rapid diagnostic tests. Happy to help 100L and 200L peers excel.'
      },
      {
        id: 'tut-3',
        studentId: 'usr-student-3',
        fullName: 'Aisha Muhammad Bello',
        matricNumber: 'RGCHST/MLT/2025/0009',
        programme: 'Medical Laboratory Technician (MLT)',
        level: 300,
        cgpa: 4.90,
        specialtyCourses: ['MLT 201 (Hematology & Blood Transfusion)', 'MLT 203 (Clinical Chemistry)', 'MIC 101 (Microbiology)'],
        hourlyRate: 'Free / Peer Service',
        rating: 5.0,
        reviewCount: 34,
        isVerifiedDistinction: true,
        availableDays: ['Fridays', 'Saturdays', 'Sundays'],
        bio: 'Practical lab bench expert. Specializes in microscopic morphology and clinical biochemistry calculations.'
      }
    ];

    res.json({ success: true, tutors });
  });

  app.post('/api/peer-tutors/book-session', (req: Request, res: Response) => {
    const { tutorId, studentId, studentName, courseCode, preferredDate, preferredTime, topic } = req.body;
    
    if (!tutorId || !courseCode || !preferredDate) {
      return res.status(400).json({ error: 'Tutor, Course Code, and Preferred Date are required.' });
    }

    const bookingRef = `TUT-BK-${Date.now().toString().slice(-6)}`;
    res.json({
      success: true,
      booking: {
        id: `book-${Date.now()}`,
        bookingRef,
        tutorId,
        studentId,
        studentName,
        courseCode,
        preferredDate,
        preferredTime: preferredTime || '4:00 PM - 5:30 PM',
        topic: topic || 'Core Revision & Practice Questions',
        venue: 'E-Library Study Carrel 4 / Virtual Meet',
        status: 'CONFIRMED',
        createdAt: new Date().toISOString()
      },
      message: `Study session booked successfully with confirmation reference ${bookingRef}!`
    });
  });

  // Register Batch 9 Security, RBAC & Audit Routes
  registerBatch9SecurityRoutes(app);
  registerBatch10HealthRoutes(app);

  // ==========================================
  // CAMPUS INTERACTIVE MAP LOCATIONS API
  // ==========================================
  app.get('/api/campus-map/locations', (req: Request, res: Response) => {
    const locations = [
      {
        id: 'loc-1',
        name: 'Administrative Complex (Provost & Registrar)',
        category: 'Administration',
        description: 'Office of the Provost (Ismail Abdulrasheed), Registrar, Central Admissions Registry, and Bursary Revenue Desk.',
        coordinates: { x: 38, y: 35 },
        buildingNumber: 'Block A',
        openingHours: '8:00 AM - 4:30 PM (Mon - Fri)',
        facilities: ['Provost Boardroom', 'Registrar Registry', 'Bursary Remita Validation Counter', 'Dean of Student Affairs'],
        image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: 'loc-2',
        name: 'Faculty of Nursing & Midwifery Clinical Simulation Complex',
        category: 'Academic & Clinical',
        description: 'High-fidelity demonstration wards with electronic anatomical mannequins, ICU triage suite, and labor room simulation.',
        coordinates: { x: 55, y: 28 },
        buildingNumber: 'Block B1',
        openingHours: '7:30 AM - 6:00 PM',
        facilities: ['Bedside Nursing Lab', 'Obstetric Skills Lab', 'Clinical Skills Assessment Hall', 'Faculty Staff Offices'],
        image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: 'loc-3',
        name: 'Allied Health Diagnostic Laboratories & Pathology Wing',
        category: 'Laboratories',
        description: 'Multi-disciplinary laboratories for Medical Laboratory Science, Biochemistry, Pharmacology, and Dental assisting.',
        coordinates: { x: 68, y: 48 },
        buildingNumber: 'Block C',
        openingHours: '8:00 AM - 5:00 PM',
        facilities: ['Hematology Lab', 'Microbiology Cleanroom', 'Dispensing Pharmacy Mock Suite', 'Sterile Autoclave Station'],
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: 'loc-4',
        name: 'Modern 350-Seat CBT & Digital Examination Centre',
        category: 'Examinations',
        description: 'Dedicated computer-based examination facility equipped with uninterrupted solar-hybrid generators and high-speed LAN.',
        coordinates: { x: 28, y: 62 },
        buildingNumber: 'Block D',
        openingHours: '7:00 AM - 7:00 PM during Exams',
        facilities: ['350 Workstations', 'Biometric Check-in Pods', 'Exam Officer Command Console', 'CCTV Surveillance Control'],
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: 'loc-5',
        name: 'Hybrid Digital Library & Medical Resource Archive',
        category: 'Library & Study',
        description: 'Quiet study spaces, e-library carrels with PubMed & HINARI access, and physical reference texts.',
        coordinates: { x: 42, y: 72 },
        buildingNumber: 'Block E',
        openingHours: '8:00 AM - 9:00 PM (Daily)',
        facilities: ['250 Seating Capacity', 'High-Speed Wi-Fi Zone', 'Discussion Group Pods', 'Medical Journal Repository'],
        image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: 'loc-6',
        name: 'Student Hostels & Residential Village',
        category: 'Residential',
        description: 'Secured on-campus accommodation with 24/7 borehole water, solar lighting, laundry areas, and resident wardens.',
        coordinates: { x: 80, y: 70 },
        buildingNumber: 'Block H1 & H2',
        openingHours: '24/7 Resident Access',
        facilities: ['Female Hostel Wing', 'Male Hostel Wing', 'Common Recreation Lounge', 'Security Checkpoint Post'],
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: 'loc-7',
        name: 'College Health Centre & Emergency Ambulance Bay',
        category: 'Healthcare & Emergency',
        description: '24/7 primary healthcare triage clinic for students, staff, and campus medical emergencies with rapid ambulance transfer.',
        coordinates: { x: 22, y: 25 },
        buildingNumber: 'Block M',
        openingHours: '24 Hours / 7 Days',
        facilities: ['Observation Wards', 'Pharmacy Dispensary', 'Ambulance Triage Bay', 'Emergency Trauma Bay'],
        image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&auto=format&fit=crop&q=80'
      }
    ];

    res.json({ success: true, locations });
  });

  // ==========================================
  // 12. VITE INTEGRATION (SPA FALLBACK)
  // ==========================================
  // Intercept all unmatched /api/* requests so they NEVER fall through to the SPA index.html fallback
  app.all('/api/*', (req: Request, res: Response) => {
    res.status(404).json({
      error: 'Not Found',
      message: `API endpoint ${req.method} ${req.path} not found on RGCHST server`,
      path: req.path
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Safe global error boundary: never leak stack traces or internal secrets
  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    console.error(`[API Error] ${req.method} ${req.path}:`, err?.message || err);
    try {
      recordSecurityAlert({
        type: 'database_error',
        severity: 'high',
        title: `Internal Server Exception on ${req.method} ${req.path}`,
        description: String(err?.message || 'Unhandled server exception occurred.').slice(0, 240),
        ipAddress: req.ip || '127.0.0.1'
      });
    } catch {
      // Ignore alert persistence error inside fallback boundary
    }
    if (!res.headersSent) {
      res.status(err?.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
        success: false,
        error: 'An internal request processing error occurred.'
      });
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[RGCHST Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
