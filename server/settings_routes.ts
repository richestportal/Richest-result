import { Express, Request, Response } from 'express';
import {
  AnnouncementItem,
  SystemSettingsVersionRecord,
  User
} from '../src/types';
import { addAuditLog, DatabaseSchema, getDatabase, saveDatabase } from './db';
import { requirePermission, requireSuperAdmin } from './super_admin_auth';

function getActor(req: Request): User {
  const ctx = (req as any).superAdmin || (req as any).adminSession;
  if (ctx?.user) return ctx.user as User;
  return {
    id: 'usr-admin',
    email: 'superadmin@richest.edu.ng',
    fullName: 'Super Administrator',
    role: 'super_admin',
    isActive: true,
    createdAt: new Date().toISOString()
  };
}

function validateSafeImageOrUrl(
  value: unknown,
  label: string,
  allowHttp = true
): { ok: boolean; value: string; error?: string } {
  if (value === undefined || value === null || value === '') {
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, value: '', error: `${label} must be a string path or image data URL.` };
  }
  const trimmed = value.trim();
  if (!trimmed) return { ok: true, value: '' };
  if (trimmed.length > 2_000_000) {
    return { ok: false, value: '', error: `${label} exceeds the 1.5MB image upload size limit.` };
  }
  if (/^(javascript|vbscript|data:text\/html):/i.test(trimmed)) {
    return { ok: false, value: '', error: `${label} contains a disallowed URL scheme.` };
  }
  if (trimmed.startsWith('/') && !trimmed.includes('..') && !trimmed.startsWith('//')) {
    return { ok: true, value: trimmed };
  }
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return { ok: true, value: trimmed };
  }
  if (allowHttp && /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
    return { ok: true, value: trimmed };
  }
  return {
    ok: false,
    value: '',
    error: `${label} must be an HTTPS/HTTP link, local asset path, or PNG/JPEG/WEBP/SVG base64 upload.`
  };
}

function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val.trim());
}

function getActiveExamSessionCount(db: DatabaseSchema): number {
  const now = Date.now();
  const activeSessions = (db.cbtSessions || []).filter(
    (s) => s.status === 'in_progress' || s.status === 'paused'
  ).length;
  const activeExams = (db.cbtExams || []).filter((e) => {
    if (e.status === 'cancelled' || e.status === 'archived' || !e.isPublished) return false;
    const startMs = new Date(e.startDate).getTime();
    const endMs = new Date(e.endDate).getTime();
    return Number.isFinite(startMs) && Number.isFinite(endMs) && now >= startMs && now <= endMs;
  }).length;
  return activeSessions > 0 ? activeSessions : activeExams;
}

function recordSettingsVersion(
  db: DatabaseSchema,
  actor: User,
  section: string,
  summary: string,
  changeNote: string
): SystemSettingsVersionRecord {
  if (!Array.isArray(db.systemSettingsVersions)) {
    db.systemSettingsVersions = [];
  }
  const maxVersion = db.systemSettingsVersions.reduce(
    (max, item) => Math.max(max, Number(item.version) || 0),
    0
  );
  const entry: SystemSettingsVersionRecord = {
    id: `cfg-v${maxVersion + 1}-${Date.now()}`,
    version: maxVersion + 1,
    section,
    summary,
    changeNote: changeNote || summary,
    savedBy: actor.fullName,
    savedByRole: actor.role,
    savedAt: new Date().toISOString(),
    snapshot: {
      settings: JSON.parse(JSON.stringify(db.settings)),
      featureFlags: JSON.parse(JSON.stringify(db.featureFlags || {})),
      documentBranding: db.documentBranding
        ? JSON.parse(JSON.stringify(db.documentBranding))
        : undefined,
      homepageConfig: db.homepageConfig
        ? JSON.parse(JSON.stringify(db.homepageConfig))
        : undefined,
      navigationMenus: db.navigationMenus
        ? JSON.parse(JSON.stringify(db.navigationMenus))
        : undefined
    }
  };
  db.systemSettingsVersions.unshift(entry);
  if (db.systemSettingsVersions.length > 50) {
    db.systemSettingsVersions = db.systemSettingsVersions.slice(0, 50);
  }
  return entry;
}

export function registerBatch7SettingsRoutes(app: Express): void {
  // =====================================================================
  // 1. UNIFIED SYSTEM SETTINGS & CONFIGURATION OVERVIEW
  // =====================================================================
  app.get(
    '/api/super-admin/settings/overview',
    requirePermission('system_settings', 'view'),
    (_req: Request, res: Response) => {
      const db = getDatabase();
      res.json({
        success: true,
        settings: db.settings,
        featureFlags: db.featureFlags,
        documentBranding: db.documentBranding,
        homepageConfig: db.homepageConfig,
        navigationMenus: db.navigationMenus || [],
        documentTemplates: db.documentTemplates || [],
        academic: {
          sessions: db.academicSessions || [],
          levels: db.academicLevels || [],
          departments: (db.departments || []).map((d) => ({
            id: d.id,
            code: d.code,
            name: d.name,
            hodName: d.hodName
          })),
          coursesCount: (db.courses || []).length,
          coursesSample: (db.courses || []).slice(0, 20).map((c) => ({
            id: c.id,
            code: c.code,
            title: c.title,
            creditUnits: c.creditUnits,
            level: c.level,
            semester: c.semester,
            departmentId: c.departmentId
          })),
          calendar: (db.academicCalendar || []).map((c) => ({
            id: c.id,
            title: c.title,
            dateRange: `${c.startDate} – ${c.endDate}`,
            semester: `Semester ${c.semester}`,
            category: c.category
          }))
        },
        cbtCategories: (db.cbtExamCategories || []).map((c) => ({
          id: c.id,
          code: c.code,
          name: c.name,
          defaultWeightPercent: c.defaultWeightPercent,
          isActive: c.isActive
        })),
        activeExamsCount: getActiveExamSessionCount(db),
        channelStatus: {
          inAppPortal: true,
          publicBanner: true,
          emailConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
          smsConfigured: Boolean(process.env.SMS_API_KEY || process.env.TERMII_API_KEY)
        },
        versions: db.systemSettingsVersions || []
      });
    }
  );

  // =====================================================================
  // 2. SCHOOL PROFILE MANAGEMENT
  // =====================================================================
  app.put(
    '/api/super-admin/settings/school-profile',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      const cleanName = String(body.institutionName ?? db.settings.institutionName).trim();
      const cleanShort = String(body.shortName ?? db.settings.shortName).trim();
      const cleanAbbr = String(body.abbreviation ?? db.settings.abbreviation ?? 'RICHEST').trim();
      const cleanEmail = String(body.email ?? db.settings.email).trim();

      if (cleanName.length < 5) {
        return res.status(400).json({ error: 'Official school name must be at least 5 characters.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'A valid official contact email address is required.' });
      }

      const logoCheck = validateSafeImageOrUrl(body.logoUrl, 'School Logo');
      if (!logoCheck.ok) {
        return res.status(400).json({ error: logoCheck.error });
      }

      const websiteCheck = validateSafeImageOrUrl(body.website ?? db.settings.website, 'Website URL');
      if (!websiteCheck.ok) {
        return res.status(400).json({ error: websiteCheck.error });
      }

      db.settings.institutionName = cleanName;
      db.settings.shortName = cleanShort || db.settings.shortName;
      db.settings.abbreviation = cleanAbbr || 'RICHEST';
      db.settings.motto = String(body.motto ?? db.settings.motto).trim();
      db.settings.address = String(body.address ?? db.settings.address).trim();
      db.settings.state = String(body.state ?? db.settings.state).trim();
      db.settings.phone = String(body.phone ?? db.settings.phone).trim();
      db.settings.email = cleanEmail;
      db.settings.website = websiteCheck.value || db.settings.website;
      db.settings.mission = String(body.mission ?? db.settings.mission ?? '').trim();
      db.settings.vision = String(body.vision ?? db.settings.vision ?? '').trim();
      db.settings.contactPerson = String(body.contactPerson ?? db.settings.contactPerson ?? '').trim();
      db.settings.logoUrl = logoCheck.value;

      if (body.syncToDocumentBranding && db.documentBranding) {
        db.documentBranding.schoolAddress = db.settings.address;
        db.documentBranding.schoolMotto = db.settings.motto;
        if (logoCheck.value) {
          db.documentBranding.logoMode = 'custom_image';
          db.documentBranding.logoUrl = logoCheck.value;
        }
        db.documentBranding.updatedBy = actor.fullName;
        db.documentBranding.updatedAt = new Date().toISOString();
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'School Profile',
        `Updated school profile for ${db.settings.abbreviation} (${db.settings.shortName})`,
        String(body.changeNote || 'School profile updated')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated School Profile Settings',
        'System Settings',
        `Updated official profile "${db.settings.institutionName}" (Version #${ver.version})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, settings: db.settings, version: ver, versions: db.systemSettingsVersions });
    }
  );

  // =====================================================================
  // 3. SCHOOL BRANDING & APPEARANCE CONTROL CENTRE
  // =====================================================================
  app.put(
    '/api/super-admin/settings/branding',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      const primaryColor = String(body.primaryColor ?? db.settings.branding?.primaryColor ?? '#062E22').trim();
      const secondaryColor = String(body.secondaryColor ?? db.settings.branding?.secondaryColor ?? '#10B981').trim();
      if (!isValidHexColor(primaryColor) || !isValidHexColor(secondaryColor)) {
        return res.status(400).json({ error: 'Primary and secondary colours must be valid 6-digit hex codes (e.g., #062E22).' });
      }

      const logoCheck = validateSafeImageOrUrl(body.logoUrl, 'School Logo Upload');
      if (!logoCheck.ok) {
        return res.status(400).json({ error: logoCheck.error });
      }

      db.settings.logoUrl = logoCheck.value;
      db.settings.branding = {
        primaryColor,
        secondaryColor,
        dashboardTheme: body.dashboardTheme === 'classic_slate_light' ? 'classic_slate_light' : 'forest_green_light',
        watermarkText: String(body.watermarkText ?? db.settings.branding?.watermarkText ?? 'RGCHEST KANO').trim(),
        showWatermark: Boolean(body.showWatermark),
        headerStyle: body.headerStyle === 'classic_light' ? 'classic_light' : 'forest_bar',
        footerTagline: String(body.footerTagline ?? db.settings.branding?.footerTagline ?? '').trim(),
        portalIdentityName: String(
          body.portalIdentityName ?? db.settings.branding?.portalIdentityName ?? 'RICHEST Portal & Academic Management System'
        ).trim()
      };

      if (db.documentBranding) {
        db.documentBranding.logoMode = body.logoMode === 'custom_image' && logoCheck.value ? 'custom_image' : 'official_seal';
        db.documentBranding.logoUrl = logoCheck.value;
        if (typeof body.documentSchoolTitle === 'string' && body.documentSchoolTitle.trim()) {
          db.documentBranding.schoolTitle = body.documentSchoolTitle.trim();
        }
        if (typeof body.officialStampLabel === 'string' && body.officialStampLabel.trim()) {
          db.documentBranding.officialStampLabel = body.officialStampLabel.trim();
        }
        db.documentBranding.updatedBy = actor.fullName;
        db.documentBranding.updatedAt = new Date().toISOString();
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'Branding & Appearance',
        `Updated branding palette (${primaryColor}/${secondaryColor}), theme, and portal identity`,
        String(body.changeNote || 'Branding settings updated')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated School Branding Settings',
        'System Settings',
        `Updated institutional branding colors ${primaryColor}/${secondaryColor}, theme=${db.settings.branding.dashboardTheme}, watermark=${db.settings.branding.showWatermark}`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        settings: db.settings,
        documentBranding: db.documentBranding,
        version: ver,
        versions: db.systemSettingsVersions
      });
    }
  );

  // =====================================================================
  // 4. ACADEMIC CONFIGURATION SETTINGS (PRESERVES HISTORICAL DATA)
  // =====================================================================
  app.put(
    '/api/super-admin/settings/academic',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      const nextSession = String(body.currentSession ?? db.settings.currentSession).trim();
      const nextSemester = Number(body.currentSemester ?? db.settings.currentSemester);
      if (!nextSession) {
        return res.status(400).json({ error: 'Current academic session is required.' });
      }
      if (nextSemester !== 1 && nextSemester !== 2) {
        return res.status(400).json({ error: 'Current semester must be 1 or 2.' });
      }

      db.settings.currentSession = nextSession;
      db.settings.currentSemester = nextSemester;
      if (body.courseRegistrationOpen !== undefined) {
        db.settings.courseRegistrationOpen = Boolean(body.courseRegistrationOpen);
      }
      if (typeof body.matricFormat === 'string' && body.matricFormat.trim()) {
        db.settings.matricFormat = body.matricFormat.trim();
      }

      db.settings.academicSettings = {
        registrationStartDate: String(body.registrationStartDate ?? db.settings.academicSettings?.registrationStartDate ?? '').trim(),
        registrationEndDate: String(body.registrationEndDate ?? db.settings.academicSettings?.registrationEndDate ?? '').trim(),
        examPeriodStartDate: String(body.examPeriodStartDate ?? db.settings.academicSettings?.examPeriodStartDate ?? '').trim(),
        examPeriodEndDate: String(body.examPeriodEndDate ?? db.settings.academicSettings?.examPeriodEndDate ?? '').trim(),
        calendarSummaryNote: String(body.calendarSummaryNote ?? db.settings.academicSettings?.calendarSummaryNote ?? '').trim()
      };

      // Sync active session pointer cleanly without deleting or rewriting historical sessions
      if (Array.isArray(db.academicSessions)) {
        const matched = db.academicSessions.find((s) => s.name === nextSession);
        if (matched) {
          for (const ses of db.academicSessions) {
            ses.isCurrent = ses.id === matched.id;
          }
          matched.currentSemester = nextSemester;
          matched.courseRegistrationOpen = db.settings.courseRegistrationOpen;
        }
      }

      if (db.featureFlags) {
        db.featureFlags.courseRegistration = db.settings.courseRegistrationOpen;
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'Academic Settings',
        `Set active academic cycle to ${nextSession} (Semester ${nextSemester})`,
        String(body.changeNote || 'Academic configuration updated')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Academic Settings',
        'System Settings',
        `Updated active session=${nextSession}, semester=${nextSemester}, courseRegistrationOpen=${db.settings.courseRegistrationOpen}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, settings: db.settings, version: ver, versions: db.systemSettingsVersions });
    }
  );

  // =====================================================================
  // 5. ADMISSION SETTINGS (NO UNAUTHORIZED FEE/PAYMENT INVENTIONS)
  // =====================================================================
  app.put(
    '/api/super-admin/settings/admission',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      db.settings.admissionOpen = body.admissionOpen !== undefined ? Boolean(body.admissionOpen) : db.settings.admissionOpen;
      if (typeof body.appNumberFormat === 'string' && body.appNumberFormat.trim()) {
        db.settings.appNumberFormat = body.appNumberFormat.trim();
      }
      db.settings.admissionSettings = {
        applicationStartDate: String(body.applicationStartDate ?? db.settings.admissionSettings?.applicationStartDate ?? '').trim(),
        applicationEndDate: String(body.applicationEndDate ?? db.settings.admissionSettings?.applicationEndDate ?? '').trim(),
        generalRequirements: String(body.generalRequirements ?? db.settings.admissionSettings?.generalRequirements ?? '').trim(),
        defaultConditions: String(body.defaultConditions ?? db.settings.admissionSettings?.defaultConditions ?? '').trim(),
        approvalWorkflow:
          body.approvalWorkflow === 'direct_registrar_approval'
            ? 'direct_registrar_approval'
            : 'admissions_officer_then_registrar',
        admissionAnnouncement: String(body.admissionAnnouncement ?? db.settings.admissionSettings?.admissionAnnouncement ?? '').trim()
      };

      if (db.featureFlags) {
        db.featureFlags.admissionsPortal = db.settings.admissionOpen;
      }

      if (db.documentBranding?.numbering && typeof body.admissionLetterPrefix === 'string' && body.admissionLetterPrefix.trim()) {
        db.documentBranding.numbering.admissionLetterPrefix = body.admissionLetterPrefix.trim();
      }

      if (typeof body.defaultAdmissionTemplateId === 'string' && body.defaultAdmissionTemplateId && Array.isArray(db.documentTemplates)) {
        const target = db.documentTemplates.find(
          (t) => t.id === body.defaultAdmissionTemplateId && t.documentType === 'admission_letter'
        );
        if (target) {
          for (const item of db.documentTemplates) {
            if (item.documentType === 'admission_letter') {
              item.isDefault = item.id === target.id;
            }
          }
        }
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'Admission Settings',
        `Updated admission window (open=${db.settings.admissionOpen}) & workflow (${db.settings.admissionSettings.approvalWorkflow})`,
        String(body.changeNote || 'Admission settings updated')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Admission Settings',
        'System Settings',
        `Updated admissionOpen=${db.settings.admissionOpen}, workflow=${db.settings.admissionSettings.approvalWorkflow}`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        settings: db.settings,
        documentBranding: db.documentBranding,
        documentTemplates: db.documentTemplates,
        version: ver,
        versions: db.systemSettingsVersions
      });
    }
  );

  // =====================================================================
  // 6. CBT SYSTEM SETTINGS (SAFE AGAINST INTERRUPTING ACTIVE EXAMS)
  // =====================================================================
  app.put(
    '/api/super-admin/settings/cbt',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      const activeCount = getActiveExamSessionCount(db);
      const nextCbtActive = body.cbtActive !== undefined ? Boolean(body.cbtActive) : db.settings.cbtActive;
      const nextOnlineEnabled =
        body.onlineEnabled !== undefined
          ? Boolean(body.onlineEnabled)
          : db.settings.cbtSettings?.onlineEnabled ?? true;

      if (activeCount > 0 && (!nextCbtActive || !nextOnlineEnabled) && body.confirmActiveExamSafe !== true) {
        return res.status(409).json({
          code: 'ACTIVE_EXAM_GUARD',
          activeExamsCount: activeCount,
          error: `${activeCount} active CBT examination session(s) are currently running. Explicit confirmation is required before disabling CBT access.`
        });
      }

      const duration = Number(body.defaultDurationMinutes ?? db.settings.cbtSettings?.defaultDurationMinutes ?? 60);
      if (!Number.isFinite(duration) || duration < 5 || duration > 360) {
        return res.status(400).json({ error: 'Default CBT duration must be between 5 and 360 minutes.' });
      }

      const syncMins = Number(body.offlineSyncIntervalMinutes ?? db.settings.cbtSettings?.offlineSyncIntervalMinutes ?? 5);
      if (!Number.isFinite(syncMins) || syncMins < 1 || syncMins > 120) {
        return res.status(400).json({ error: 'Offline sync interval must be between 1 and 120 minutes.' });
      }

      db.settings.cbtActive = nextCbtActive;
      db.settings.cbtSettings = {
        defaultDurationMinutes: Math.floor(duration),
        defaultNavigationRule:
          body.defaultNavigationRule === 'sequential' || body.defaultNavigationRule === 'no_backtrack'
            ? body.defaultNavigationRule
            : 'free',
        defaultRandomizeQuestions:
          body.defaultRandomizeQuestions !== undefined
            ? Boolean(body.defaultRandomizeQuestions)
            : db.settings.cbtSettings?.defaultRandomizeQuestions ?? true,
        defaultRandomizeOptions:
          body.defaultRandomizeOptions !== undefined
            ? Boolean(body.defaultRandomizeOptions)
            : db.settings.cbtSettings?.defaultRandomizeOptions ?? true,
        defaultAutoSubmitOnTimeout:
          body.defaultAutoSubmitOnTimeout !== undefined
            ? Boolean(body.defaultAutoSubmitOnTimeout)
            : db.settings.cbtSettings?.defaultAutoSubmitOnTimeout ?? true,
        defaultResultVisibility:
          body.defaultResultVisibility === 'immediate' ||
          body.defaultResultVisibility === 'manual_release' ||
          body.defaultResultVisibility === 'hidden'
            ? body.defaultResultVisibility
            : 'after_close',
        defaultInstructions: String(body.defaultInstructions ?? db.settings.cbtSettings?.defaultInstructions ?? '').trim(),
        onlineEnabled: nextOnlineEnabled,
        offlineSyncEnabled:
          body.offlineSyncEnabled !== undefined
            ? Boolean(body.offlineSyncEnabled)
            : db.settings.cbtSettings?.offlineSyncEnabled ?? true,
        offlineSyncIntervalMinutes: Math.floor(syncMins)
      };

      if (db.featureFlags) {
        db.featureFlags.cbtExaminations = nextCbtActive;
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'CBT Settings',
        `Updated CBT defaults (active=${nextCbtActive}, duration=${db.settings.cbtSettings.defaultDurationMinutes}m)`,
        String(body.changeNote || 'CBT defaults updated safely without interrupting active sessions')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated CBT Configuration Settings',
        'System Settings',
        `Updated CBT cbtActive=${nextCbtActive}, online=${nextOnlineEnabled}, defaultDuration=${db.settings.cbtSettings.defaultDurationMinutes}m`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, settings: db.settings, version: ver, versions: db.systemSettingsVersions });
    }
  );

  // =====================================================================
  // 7. RESULTS SETTINGS (PRESERVES BATCH 5 GRADING POLICY + CONFIRMATION)
  // =====================================================================
  app.put(
    '/api/super-admin/settings/results',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      if (body.confirmed !== true) {
        return res.status(400).json({
          error: 'Explicit Super Admin confirmation is required to modify institutional results publication and report rules.'
        });
      }

      db.settings.resultsSettings = {
        approvalWorkflow:
          body.approvalWorkflow === 'lecturer_exam_publish'
            ? 'lecturer_exam_publish'
            : 'lecturer_hod_exam_publish',
        defaultPublishedVisibleToStudents:
          body.defaultPublishedVisibleToStudents !== undefined
            ? Boolean(body.defaultPublishedVisibleToStudents)
            : db.settings.resultsSettings?.defaultPublishedVisibleToStudents ?? true,
        resultSheetHeaderNote: String(
          body.resultSheetHeaderNote ?? db.settings.resultsSettings?.resultSheetHeaderNote ?? ''
        ).trim(),
        includeGradeBreakdownOnSheet:
          body.includeGradeBreakdownOnSheet !== undefined
            ? Boolean(body.includeGradeBreakdownOnSheet)
            : db.settings.resultsSettings?.includeGradeBreakdownOnSheet ?? true,
        showRankOrStanding:
          body.showRankOrStanding !== undefined
            ? Boolean(body.showRankOrStanding)
            : db.settings.resultsSettings?.showRankOrStanding ?? false
      };

      if (db.featureFlags && body.resultsCheckingEnabled !== undefined) {
        db.featureFlags.resultsChecking = Boolean(body.resultsCheckingEnabled);
      }

      if (
        db.documentBranding?.numbering &&
        typeof body.statementOfResultsPrefix === 'string' &&
        body.statementOfResultsPrefix.trim()
      ) {
        db.documentBranding.numbering.statementOfResultsPrefix = body.statementOfResultsPrefix.trim();
      }

      if (typeof body.defaultSorTemplateId === 'string' && body.defaultSorTemplateId && Array.isArray(db.documentTemplates)) {
        const target = db.documentTemplates.find(
          (t) => t.id === body.defaultSorTemplateId && t.documentType === 'statement_of_results'
        );
        if (target) {
          for (const item of db.documentTemplates) {
            if (item.documentType === 'statement_of_results') {
              item.isDefault = item.id === target.id;
            }
          }
        }
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'Results Settings',
        `Updated results workflow (${db.settings.resultsSettings.approvalWorkflow}) & sheet defaults`,
        String(body.changeNote || 'Confirmed results settings update')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Results Configuration Settings',
        'System Settings',
        `Updated results workflow=${db.settings.resultsSettings.approvalWorkflow}, studentVisibility=${db.settings.resultsSettings.defaultPublishedVisibleToStudents}`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        settings: db.settings,
        featureFlags: db.featureFlags,
        documentBranding: db.documentBranding,
        documentTemplates: db.documentTemplates,
        version: ver,
        versions: db.systemSettingsVersions
      });
    }
  );

  // =====================================================================
  // 8. MODULE CONTROL CENTRE (PROTECTED AGAINST AUTH/DB SHUTDOWN OR UNCONFIRMED CBT CUTOFF)
  // =====================================================================
  app.put(
    '/api/super-admin/settings/modules',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};
      const incoming = body.featureFlags || {};

      // Critical security boundary: never allow toggling off auth, database, or audit controls
      const forbiddenKeys = ['disableAuth', 'disableSuperAdminAuth', 'disableDatabase', 'disableAuditLogs'];
      for (const k of forbiddenKeys) {
        if (k in incoming) {
          return res.status(400).json({
            error: `Critical security service "${k}" cannot be disabled from module settings.`
          });
        }
      }

      const activeCount = getActiveExamSessionCount(db);
      const turningOffCbt = incoming.cbtExaminations === false && db.featureFlags?.cbtExaminations !== false;
      const turningOnMaint = incoming.maintenanceMode === true && !db.featureFlags?.maintenanceMode;

      if (activeCount > 0 && (turningOffCbt || turningOnMaint) && body.confirmActiveExamSafe !== true) {
        return res.status(409).json({
          code: 'ACTIVE_EXAM_GUARD',
          activeExamsCount: activeCount,
          error: `${activeCount} active CBT examination(s) detected. Explicit confirmation is required to enable maintenance mode or disable CBT module access.`
        });
      }

      const allowedKeys: Array<keyof NonNullable<DatabaseSchema['featureFlags']>> = [
        'admissionsPortal',
        'admissionStatusChecker',
        'studentRegistration',
        'courseRegistration',
        'resultsChecking',
        'cbtExaminations',
        'onlinePayments',
        'digitalLibrary',
        'eclassrooms',
        'alumniPortal',
        'practicalPostings',
        'programmesDirectory',
        'staffDirectory',
        'academicCalendar',
        'newsAndEvents',
        'facilityReservation',
        'campusMap',
        'downloadCenter',
        'documentVerification',
        'level100StudentsList',
        'newsletterSignup',
        'provostOffice',
        'directorOffice',
        'ictDepartment',
        'aiAssistant',
        'emergencyHelpFab',
        'darkModeToggle',
        'maintenanceMode',
        'maintenanceNotice',
        'maintenanceUntil'
      ];

      if (!db.featureFlags) db.featureFlags = {} as any;
      for (const key of allowedKeys) {
        if (incoming[key] !== undefined) {
          (db.featureFlags as any)[key] = incoming[key];
        }
      }

      if (db.featureFlags.cbtExaminations !== undefined) {
        db.settings.cbtActive = Boolean(db.featureFlags.cbtExaminations);
      }
      if (db.featureFlags.admissionsPortal !== undefined) {
        db.settings.admissionOpen = Boolean(db.featureFlags.admissionsPortal);
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'Module Control',
        `Updated system module toggles (maintenance=${Boolean(db.featureFlags.maintenanceMode)}, cbt=${Boolean(db.featureFlags.cbtExaminations)})`,
        String(body.changeNote || 'System module availability updated')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Module Control Settings',
        'System Settings',
        `Updated portal feature flags (maintenanceMode=${Boolean(db.featureFlags.maintenanceMode)}, cbt=${Boolean(db.featureFlags.cbtExaminations)}, admissions=${Boolean(db.featureFlags.admissionsPortal)})`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        featureFlags: db.featureFlags,
        settings: db.settings,
        version: ver,
        versions: db.systemSettingsVersions
      });
    }
  );

  // =====================================================================
  // 9. NOTIFICATION SETTINGS (STRICTLY HONEST ABOUT SUPPORTED CHANNELS)
  // =====================================================================
  app.put(
    '/api/super-admin/settings/notifications',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      db.settings.notificationSettings = {
        systemAnnouncementEnabled:
          body.systemAnnouncementEnabled !== undefined
            ? Boolean(body.systemAnnouncementEnabled)
            : db.settings.notificationSettings?.systemAnnouncementEnabled ?? true,
        admissionNotificationsEnabled:
          body.admissionNotificationsEnabled !== undefined
            ? Boolean(body.admissionNotificationsEnabled)
            : db.settings.notificationSettings?.admissionNotificationsEnabled ?? true,
        examAnnouncementsEnabled:
          body.examAnnouncementsEnabled !== undefined
            ? Boolean(body.examAnnouncementsEnabled)
            : db.settings.notificationSettings?.examAnnouncementsEnabled ?? true,
        resultPublicationAlertsEnabled:
          body.resultPublicationAlertsEnabled !== undefined
            ? Boolean(body.resultPublicationAlertsEnabled)
            : db.settings.notificationSettings?.resultPublicationAlertsEnabled ?? true,
        adminAlertsEnabled:
          body.adminAlertsEnabled !== undefined
            ? Boolean(body.adminAlertsEnabled)
            : db.settings.notificationSettings?.adminAlertsEnabled ?? true,
        maintenanceAnnouncementsEnabled:
          body.maintenanceAnnouncementsEnabled !== undefined
            ? Boolean(body.maintenanceAnnouncementsEnabled)
            : db.settings.notificationSettings?.maintenanceAnnouncementsEnabled ?? true,
        bannerAnnouncement: String(
          body.bannerAnnouncement ?? db.settings.notificationSettings?.bannerAnnouncement ?? ''
        ).trim(),
        maintenanceNotice: String(
          body.maintenanceNotice ?? db.settings.notificationSettings?.maintenanceNotice ?? ''
        ).trim()
      };

      if (db.featureFlags && db.settings.notificationSettings.maintenanceNotice) {
        db.featureFlags.maintenanceNotice = db.settings.notificationSettings.maintenanceNotice;
      }

      if (body.publishBannerAnnouncement === true && db.settings.notificationSettings.bannerAnnouncement) {
        const ann: AnnouncementItem = {
          id: `ann-cfg-${Date.now()}`,
          title: 'Official Institutional Notice',
          message: db.settings.notificationSettings.bannerAnnouncement,
          content: db.settings.notificationSettings.bannerAnnouncement,
          date: new Date().toISOString(),
          publishedAt: new Date().toISOString(),
          priority: 'high',
          targetAudience: 'all',
          category: 'General',
          referenceNo: `RIGCHEST/SYS/${new Date().getFullYear()}/${String((db.announcements || []).length + 1).padStart(3, '0')}`,
          issuedBy: actor.fullName,
          isActive: true,
          isPinned: true
        };
        if (!Array.isArray(db.announcements)) db.announcements = [];
        db.announcements.unshift(ann);
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'Notification Settings',
        'Updated portal notification preferences and announcement banner settings',
        String(body.changeNote || 'Notification configuration updated')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Notification Settings',
        'System Settings',
        `Updated portal notification toggles & announcements (publishBanner=${Boolean(body.publishBannerAnnouncement)})`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        settings: db.settings,
        announcements: db.announcements,
        version: ver,
        versions: db.systemSettingsVersions
      });
    }
  );

  // =====================================================================
  // 10. WEBSITE CONFIGURATION (PRESERVES GITHUB PAGES ROUTING)
  // =====================================================================
  app.put(
    '/api/super-admin/settings/website',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};

      if (!db.homepageConfig) {
        return res.status(400).json({ error: 'Homepage configuration store is not initialized.' });
      }

      const hero = body.hero || {};
      const welcome = body.welcome || {};
      const visibility = body.sectionVisibility || {};

      db.homepageConfig = {
        ...db.homepageConfig,
        hero: {
          ...db.homepageConfig.hero,
          badgeText: String(hero.badgeText ?? db.homepageConfig.hero.badgeText).trim(),
          badgeActive:
            hero.badgeActive !== undefined ? Boolean(hero.badgeActive) : db.homepageConfig.hero.badgeActive,
          titlePrefix: String(hero.titlePrefix ?? db.homepageConfig.hero.titlePrefix).trim(),
          titleHighlight: String(hero.titleHighlight ?? db.homepageConfig.hero.titleHighlight).trim(),
          titleSuffix: String(hero.titleSuffix ?? db.homepageConfig.hero.titleSuffix).trim(),
          description: String(hero.description ?? db.homepageConfig.hero.description).trim(),
          cta1Label: String(hero.cta1Label ?? db.homepageConfig.hero.cta1Label).trim(),
          cta2Label: String(hero.cta2Label ?? db.homepageConfig.hero.cta2Label).trim(),
          announcementTickerActive:
            hero.announcementTickerActive !== undefined
              ? Boolean(hero.announcementTickerActive)
              : db.homepageConfig.hero.announcementTickerActive
        },
        welcome: {
          ...db.homepageConfig.welcome,
          sectionTitle: String(welcome.sectionTitle ?? db.homepageConfig.welcome.sectionTitle).trim(),
          sectionSubtitle: String(welcome.sectionSubtitle ?? db.homepageConfig.welcome.sectionSubtitle).trim(),
          officerGreeting: String(welcome.officerGreeting ?? db.homepageConfig.welcome.officerGreeting).trim(),
          officerBio: String(welcome.officerBio ?? db.homepageConfig.welcome.officerBio).trim(),
          quote: String(welcome.quote ?? db.homepageConfig.welcome.quote).trim()
        },
        sectionVisibility: {
          ...db.homepageConfig.sectionVisibility,
          ...visibility
        }
      };

      if (typeof body.footerTagline === 'string' && db.settings.branding) {
        db.settings.branding.footerTagline = body.footerTagline.trim();
      }
      if (typeof body.publicEmail === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.publicEmail.trim())) {
        db.settings.email = body.publicEmail.trim();
      }
      if (typeof body.publicPhone === 'string' && body.publicPhone.trim()) {
        db.settings.phone = body.publicPhone.trim();
      }
      if (typeof body.admissionAnnouncement === 'string' && db.settings.admissionSettings) {
        db.settings.admissionSettings.admissionAnnouncement = body.admissionAnnouncement.trim();
      }

      if (Array.isArray(body.navigationMenus)) {
        const sanitizedMenus = body.navigationMenus
          .filter((m: any) => m && typeof m.id === 'string' && typeof m.label === 'string')
          .map((m: any) => ({
            ...m,
            label: String(m.label).trim(),
            targetViewOrUrl: /^javascript:/i.test(String(m.targetViewOrUrl || ''))
              ? 'public_home'
              : String(m.targetViewOrUrl || 'public_home').trim(),
            isVisible: Boolean(m.isVisible)
          }));
        db.navigationMenus = sanitizedMenus;
      }

      const ver = recordSettingsVersion(
        db,
        actor,
        'Website Configuration',
        'Updated homepage hero, school introduction, contact links, navigation menus, and footer tagline',
        String(body.changeNote || 'Website configuration updated')
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Website Configuration',
        'System Settings',
        `Updated public website hero/intro/footer & ${Array.isArray(db.navigationMenus) ? db.navigationMenus.length : 0} nav links`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        homepageConfig: db.homepageConfig,
        navigationMenus: db.navigationMenus,
        settings: db.settings,
        version: ver,
        versions: db.systemSettingsVersions
      });
    }
  );

  // =====================================================================
  // 11. SETTINGS VERSION ROLLBACK (WITH CONFIRMATION, NEVER OVERWRITES ACADEMIC RECORDS)
  // =====================================================================
  app.post(
    '/api/super-admin/settings/rollback',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { versionId, confirmed, reason } = req.body || {};

      if (confirmed !== true) {
        return res.status(400).json({
          error: 'Explicit confirmation is required before rolling back system settings.'
        });
      }
      const cleanReason = typeof reason === 'string' ? reason.trim() : '';
      if (cleanReason.length < 5) {
        return res.status(400).json({ error: 'A rollback reason (minimum 5 characters) is required.' });
      }

      const target = (db.systemSettingsVersions || []).find((v) => v.id === versionId);
      if (!target) {
        return res.status(404).json({ error: 'Target configuration version snapshot was not found.' });
      }

      // Preserve Batch 5 gradingPolicy if current gradingPolicy is configured & target lacked it
      const currentGradingPolicy = db.settings?.gradingPolicy;
      db.settings = JSON.parse(JSON.stringify(target.snapshot.settings));
      if (!db.settings.gradingPolicy && currentGradingPolicy) {
        db.settings.gradingPolicy = currentGradingPolicy;
      }

      db.featureFlags = JSON.parse(JSON.stringify(target.snapshot.featureFlags));
      if (target.snapshot.documentBranding) {
        db.documentBranding = JSON.parse(JSON.stringify(target.snapshot.documentBranding));
      }
      if (target.snapshot.homepageConfig) {
        db.homepageConfig = JSON.parse(JSON.stringify(target.snapshot.homepageConfig));
      }
      if (target.snapshot.navigationMenus) {
        db.navigationMenus = JSON.parse(JSON.stringify(target.snapshot.navigationMenus));
      }

      const rollbackEntry = recordSettingsVersion(
        db,
        actor,
        'Settings Rollback',
        `Rolled back system settings to Version #${target.version} (${target.section})`,
        cleanReason
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Rolled Back System Settings',
        'System Settings',
        `Rolled back configuration to v${target.version} (${target.section}) into v${rollbackEntry.version}. Reason: ${cleanReason}`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        settings: db.settings,
        featureFlags: db.featureFlags,
        documentBranding: db.documentBranding,
        homepageConfig: db.homepageConfig,
        navigationMenus: db.navigationMenus,
        version: rollbackEntry,
        versions: db.systemSettingsVersions
      });
    }
  );
}
