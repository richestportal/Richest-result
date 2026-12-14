import crypto from 'crypto';
import { Express, Request, Response } from 'express';
import {
  DocumentBrandingConfig,
  DocumentTemplateRecord,
  DocumentTemplateVersion,
  DocumentTypeKey,
  GeneratedDocumentRecord,
  User
} from '../src/types';
import { addAuditLog, DatabaseSchema, getDatabase, saveDatabase } from './db';
import { requirePermission, requireSuperAdmin } from './super_admin_auth';

const APPROVED_RESULT_STATUSES = new Set(['hod_approved', 'exam_approved', 'published']);

const DOCUMENT_TYPE_LABELS: Record<DocumentTypeKey, string> = {
  admission_letter: 'Provisional Admission Letter',
  statement_of_results: 'Official Statement of Results',
  school_certificate: 'Official School Certificate',
  student_id_card: 'Official Student ID Card'
};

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

function validateSafeImageRef(
  value: unknown,
  label: string
): { ok: boolean; value: string; error?: string } {
  if (value === undefined || value === null || value === '') {
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, value: '', error: `${label} must be a valid image path or data URL.` };
  }
  const trimmed = value.trim();
  if (!trimmed) return { ok: true, value: '' };
  if (trimmed.length > 2_000_000) {
    return { ok: false, value: '', error: `${label} exceeds the 1.5MB image upload limit.` };
  }
  // Allow clean local static paths (no traversal) or safe raster/SVG data URIs
  if (trimmed.startsWith('/') && !trimmed.includes('..') && !trimmed.startsWith('//')) {
    return { ok: true, value: trimmed };
  }
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return { ok: true, value: trimmed };
  }
  return {
    ok: false,
    value: '',
    error: `${label} must be a local image asset path or PNG/JPEG/WEBP/SVG base64 upload.`
  };
}

function isValidDocumentType(val: unknown): val is DocumentTypeKey {
  return (
    val === 'admission_letter' ||
    val === 'statement_of_results' ||
    val === 'school_certificate' ||
    val === 'student_id_card'
  );
}

function generateDocumentReference(
  db: DatabaseSchema,
  documentType: DocumentTypeKey
): { referenceNumber: string; serialNumber: string } {
  const branding = db.documentBranding!;
  const seq = Number(branding.numbering?.nextSequence) || 1001;
  branding.numbering.nextSequence = seq + 1;

  const year = new Date().getFullYear();
  const seqStr = String(seq).padStart(5, '0');
  const randomSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();

  let prefix = branding.numbering.admissionLetterPrefix || 'RIGCHEST/ADM';
  if (documentType === 'statement_of_results') {
    prefix = branding.numbering.statementOfResultsPrefix || 'RIGCHEST/SOR';
  } else if (documentType === 'school_certificate') {
    prefix = branding.numbering.schoolCertificatePrefix || 'RIGCHEST/CERT';
  } else if (documentType === 'student_id_card') {
    prefix = branding.numbering.studentIdCardPrefix || 'RIG-ID';
  }

  const sep = documentType === 'student_id_card' ? '-' : '/';
  const referenceNumber = branding.numbering.includeYear
    ? `${prefix}${sep}${year}${sep}${seqStr}`
    : `${prefix}${sep}${seqStr}`;
  const serialNumber = `SN-${year}-${seqStr}-${randomSuffix}`;

  return { referenceNumber, serialNumber };
}

function resolveDocumentSource(
  db: DatabaseSchema,
  params: {
    documentType: DocumentTypeKey;
    subjectType?: 'student' | 'applicant';
    subjectId: string;
    session?: string;
    semester?: number | string;
    admissionDate?: string;
    admissionConditions?: string;
    qualificationAwarded?: string;
    awardDate?: string;
  }
) {
  const { documentType, subjectId } = params;
  const student = (db.students || []).find((s) => s.id === subjectId || s.matricNumber === subjectId);
  const applicant = (db.applicants || []).find((a) => a.id === subjectId || a.applicationNumber === subjectId);
  const resolvedType: 'student' | 'applicant' =
    params.subjectType === 'applicant' || (!student && applicant) ? 'applicant' : 'student';

  if (resolvedType === 'applicant' && !applicant) {
    return { ok: false as const, status: 404, error: 'Selected applicant record was not found.' };
  }
  if (resolvedType === 'student' && !student) {
    return { ok: false as const, status: 404, error: 'Selected student record was not found.' };
  }

  if (resolvedType === 'applicant' && documentType !== 'admission_letter') {
    return {
      ok: false as const,
      status: 400,
      error: `${DOCUMENT_TYPE_LABELS[documentType]} can only be generated for enrolled student records.`
    };
  }

  const branding = JSON.parse(JSON.stringify(db.documentBranding)) as DocumentBrandingConfig;

  if (resolvedType === 'applicant' && applicant) {
    const prog = (db.programmes || []).find(
      (p) => p.id === (applicant.admittedProgrammeId || applicant.programmeId)
    );
    const dept = (db.departments || []).find((d) => d.id === prog?.departmentId);
    const fac = (db.faculties || []).find((f) => f.id === prog?.facultyId);

    const errors: string[] = [];
    if (!applicant.fullName) errors.push('Applicant full name is missing.');
    if (!applicant.applicationNumber) errors.push('Application number is missing.');
    if (!prog?.name && !applicant.firstChoice) errors.push('Admitted programme is not assigned.');

    return {
      ok: true as const,
      subjectType: 'applicant' as const,
      subjectId: applicant.id,
      applicantId: applicant.id,
      studentId: undefined,
      errors,
      holder: {
        fullName: applicant.fullName,
        registrationNumber: applicant.assignedMatricNumber || applicant.applicationNumber,
        passportUrl: applicant.passportUrl || '',
        stateOfOrigin: applicant.stateOfOrigin || 'Kano State',
        lga: applicant.lga || '',
        programmeName: prog?.name || applicant.firstChoice || 'Health Science Programme',
        departmentName: dept?.name || 'Academic Directorate',
        facultyName: fac?.name || 'College of Health Sciences',
        level: 100,
        session: params.session || applicant.preferredSession || db.settings?.currentSession || '2025/2026',
        durationYears: prog?.durationYears || 2,
        admissionDate: params.admissionDate || applicant.submittedAt?.slice(0, 10) || new Date().toISOString().slice(0, 10),
        admissionConditions: params.admissionConditions || ''
      },
      resultsSummary: undefined,
      branding
    };
  }

  // Student source
  const st = student!;
  const prog = (db.programmes || []).find((p) => p.id === st.programmeId);
  const dept = (db.departments || []).find((d) => d.id === st.departmentId || d.id === prog?.departmentId);
  const fac = (db.faculties || []).find((f) => f.id === st.facultyId || f.id === prog?.facultyId);
  const sessionFilter = params.session && params.session !== 'all' ? params.session : st.session || db.settings?.currentSession || '2025/2026';
  const semFilter = params.semester && params.semester !== 'all' ? Number(params.semester) : 0;

  const errors: string[] = [];
  if (!st.fullName) errors.push('Student full name is missing.');
  if (!st.matricNumber) errors.push('Student matriculation/registration number is missing.');
  if (!prog?.name && !st.programme) errors.push('Assigned academic programme is missing.');

  let resultsSummary: GeneratedDocumentRecord['snapshot']['resultsSummary'];

  if (documentType === 'statement_of_results') {
    const approvedResults = (db.results || []).filter(
      (r) =>
        r.studentId === st.id &&
        APPROVED_RESULT_STATUSES.has(r.status) &&
        (!params.session || params.session === 'all' || r.session === params.session) &&
        (!semFilter || Number(r.semester) === semFilter)
    );

    if (approvedResults.length === 0) {
      errors.push(
        'No approved academic results exist for this student under the selected session/semester filter. Results must be approved in Results Management first.'
      );
    }

    const policy = db.settings?.gradingPolicy;
    const gpaSupported = Boolean(policy?.isConfigured && policy?.enableGpaCgpa);
    const totalCredits = approvedResults.reduce((acc, r) => acc + (Number(r.creditUnits) || 0), 0);
    const totalQp = approvedResults.reduce((acc, r) => acc + (Number(r.qualityPoint) || 0), 0);
    const allStudentApproved = (db.results || []).filter(
      (r) => r.studentId === st.id && APPROVED_RESULT_STATUSES.has(r.status)
    );
    const cumCredits = allStudentApproved.reduce((acc, r) => acc + (Number(r.creditUnits) || 0), 0);
    const cumQp = allStudentApproved.reduce((acc, r) => acc + (Number(r.qualityPoint) || 0), 0);
    const passMark = policy?.isConfigured && typeof policy?.passMark === 'number' ? policy.passMark : 40;

    resultsSummary = {
      rows: approvedResults.map((r) => ({
        courseCode: r.courseCode,
        courseTitle: r.courseTitle,
        creditUnits: Number(r.creditUnits) || 0,
        totalScore: Number(r.totalScore) || 0,
        grade: r.grade,
        gradePoint: Number(r.gradePoint) || 0,
        qualityPoint: Number(r.qualityPoint) || 0,
        remark: r.grade !== 'F' && r.totalScore >= passMark ? 'Pass' : 'Carry Over',
        session: r.session,
        semester: Number(r.semester) || 1
      })),
      totalCredits,
      totalQualityPoints: Number(totalQp.toFixed(2)),
      gpaSupported,
      gpa: gpaSupported && totalCredits > 0 ? Number((totalQp / totalCredits).toFixed(2)) : null,
      cgpa: gpaSupported && cumCredits > 0 ? Number((cumQp / cumCredits).toFixed(2)) : null
    };
  }

  if (documentType === 'school_certificate') {
    if (st.status === 'Suspended' || st.status === 'Withdrawn') {
      errors.push(`Student account status "${st.status}" is not eligible for certificate issuance.`);
    }
    if (!params.qualificationAwarded || !String(params.qualificationAwarded).trim()) {
      errors.push('Official Qualification Awarded is required before generating a School Certificate.');
    }
    if (!params.awardDate || !String(params.awardDate).trim()) {
      errors.push('Official Award Date is required before generating a School Certificate.');
    }
  }

  return {
    ok: true as const,
    subjectType: 'student' as const,
    subjectId: st.id,
    applicantId: undefined,
    studentId: st.id,
    errors,
    holder: {
      fullName: st.fullName,
      registrationNumber: st.matricNumber,
      passportUrl: st.passportUrl || '',
      stateOfOrigin: st.stateOfOrigin || 'Kano State',
      lga: st.lga || '',
      programmeName: prog?.name || st.programme || 'Health Science Programme',
      departmentName: dept?.name || 'Academic Department',
      facultyName: fac?.name || 'College of Health Sciences',
      level: st.level,
      session: sessionFilter,
      durationYears: prog?.durationYears || 2,
      admissionDate: params.admissionDate || new Date().toISOString().slice(0, 10),
      awardDate: params.awardDate || '',
      qualificationAwarded: params.qualificationAwarded || '',
      admissionConditions: params.admissionConditions || '',
      expiryLabel: `${new Date().getFullYear() + (prog?.durationYears || 2)}`
    },
    resultsSummary,
    branding
  };
}

export function verifyIssuedDocument(
  rawQuery: string,
  db: DatabaseSchema
): {
  found: boolean;
  status: 'Valid' | 'Revoked' | 'Not Found';
  verification: {
    documentType: DocumentTypeKey;
    documentTypeLabel: string;
    referenceNumber: string;
    serialNumber: string;
    holderName: string;
    registrationNumber: string;
    programmeName: string;
    departmentName: string;
    session: string;
    issueDate: string;
    status: 'Valid' | 'Revoked';
    revokedReason?: string;
    revokedAt?: string;
    institution: string;
    verifiedBy: string;
  } | null;
} {
  const clean = decodeURIComponent(rawQuery || '').trim().toUpperCase();
  if (!clean) {
    return { found: false, status: 'Not Found', verification: null };
  }

  const doc = (db.generatedDocuments || []).find(
    (d) =>
      d.referenceNumber.toUpperCase() === clean ||
      d.serialNumber.toUpperCase() === clean ||
      d.verificationHash.toUpperCase() === clean
  );

  if (!doc) {
    return { found: false, status: 'Not Found', verification: null };
  }

  const statusLabel: 'Valid' | 'Revoked' = doc.status === 'revoked' ? 'Revoked' : 'Valid';

  // Return strictly minimal non-confidential verification attributes (never email, phone, scores, or DOB)
  return {
    found: true,
    status: statusLabel,
    verification: {
      documentType: doc.documentType,
      documentTypeLabel: DOCUMENT_TYPE_LABELS[doc.documentType],
      referenceNumber: doc.referenceNumber,
      serialNumber: doc.serialNumber,
      holderName: doc.holderName,
      registrationNumber: doc.registrationNumber,
      programmeName: doc.programmeName,
      departmentName: doc.departmentName,
      session: doc.session,
      issueDate: doc.issueDate,
      status: statusLabel,
      revokedReason: doc.status === 'revoked' ? doc.revokedReason : undefined,
      revokedAt: doc.status === 'revoked' ? doc.revokedAt : undefined,
      institution: db.settings?.institutionName || 'Richest Gerawa College of Health Science and Technology Kano',
      verifiedBy: 'Office of the Registrar • RGCHST Document Verification Registry'
    }
  };
}

export function registerBatch6DocumentRoutes(app: Express): void {
  // =====================================================================
  // 1. DOCUMENT MANAGEMENT DASHBOARD OVERVIEW (REAL STATS ONLY)
  // =====================================================================
  app.get(
    '/api/super-admin/documents/overview',
    requirePermission('document_generation', 'view'),
    (_req: Request, res: Response) => {
      const db = getDatabase();
      const docs = db.generatedDocuments || [];
      const templates = db.documentTemplates || [];

      const pendingTranscriptRequests = (db.transcripts || []).filter(
        (t) => t.status === 'processing'
      ).length;
      const pendingAdmissionOffers = (db.applicants || []).filter(
        (a) => a.status === 'submitted' || a.status === 'under_review'
      ).length;

      res.json({
        success: true,
        stats: {
          admissionLettersCount: docs.filter((d) => d.documentType === 'admission_letter').length,
          statementsOfResultsCount: docs.filter((d) => d.documentType === 'statement_of_results').length,
          schoolCertificatesCount: docs.filter((d) => d.documentType === 'school_certificate').length,
          studentIdCardsCount: docs.filter((d) => d.documentType === 'student_id_card').length,
          pendingRequestsCount: pendingTranscriptRequests + pendingAdmissionOffers,
          pendingTranscriptRequests,
          pendingAdmissionOffers,
          totalGeneratedCount: docs.length,
          validDocumentsCount: docs.filter((d) => d.status === 'valid').length,
          revokedDocumentsCount: docs.filter((d) => d.status === 'revoked').length,
          legacyTranscriptsCount: (db.transcripts || []).length
        },
        recentDocuments: docs.slice(0, 15),
        templates,
        branding: db.documentBranding,
        gradingPolicy: db.settings?.gradingPolicy || { isConfigured: false, enableGpaCgpa: false },
        lookups: {
          students: (db.students || []).map((s) => {
            const prog = (db.programmes || []).find((p) => p.id === s.programmeId);
            const dept = (db.departments || []).find((d) => d.id === s.departmentId);
            return {
              id: s.id,
              fullName: s.fullName,
              matricNumber: s.matricNumber,
              programmeId: s.programmeId,
              programmeName: prog?.name || s.programme || '',
              departmentName: dept?.name || '',
              level: s.level,
              session: s.session || db.settings?.currentSession || '2025/2026',
              status: s.status,
              passportUrl: s.passportUrl || ''
            };
          }),
          applicants: (db.applicants || []).map((a) => {
            const prog = (db.programmes || []).find(
              (p) => p.id === (a.admittedProgrammeId || a.programmeId)
            );
            return {
              id: a.id,
              fullName: a.fullName,
              applicationNumber: a.applicationNumber,
              status: a.status,
              programmeName: prog?.name || a.firstChoice || '',
              preferredSession: a.preferredSession || db.settings?.currentSession || '2025/2026',
              passportUrl: a.passportUrl || ''
            };
          }),
          programmes: db.programmes || [],
          departments: db.departments || [],
          sessions: (db.academicSessions || []).map((s) => ({
            id: s.id,
            name: s.name,
            isCurrent: s.isCurrent
          }))
        }
      });
    }
  );

  // =====================================================================
  // 2. DOCUMENT TEMPLATE STUDIO & BRANDING GOVERNANCE (SUPER ADMIN ONLY FOR MUTATIONS)
  // =====================================================================
  app.get(
    '/api/super-admin/documents/templates',
    requirePermission('document_templates', 'view'),
    (_req: Request, res: Response) => {
      const db = getDatabase();
      res.json({
        success: true,
        templates: db.documentTemplates || [],
        branding: db.documentBranding
      });
    }
  );

  app.post(
    '/api/super-admin/documents/templates',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { documentType, name, description = '', content } = req.body || {};

      if (!isValidDocumentType(documentType)) {
        return res.status(400).json({ error: 'Valid documentType is required.' });
      }
      const cleanName = typeof name === 'string' ? name.trim() : '';
      if (cleanName.length < 3) {
        return res.status(400).json({ error: 'Template name (minimum 3 characters) is required.' });
      }

      const now = new Date().toISOString();
      const v1: DocumentTemplateVersion = {
        version: 1,
        title: String(content?.title || DOCUMENT_TYPE_LABELS[documentType]).trim(),
        headerSubtitle: String(content?.headerSubtitle || 'OFFICE OF THE REGISTRAR').trim(),
        subjectHeading: String(content?.subjectHeading || DOCUMENT_TYPE_LABELS[documentType]).trim(),
        introText: String(content?.introText || '').trim(),
        bodyClauses: Array.isArray(content?.bodyClauses)
          ? content.bodyClauses.map((x: any) => String(x).trim()).filter(Boolean)
          : [],
        footerNote: String(content?.footerNote || '').trim(),
        accentColor: typeof content?.accentColor === 'string' ? content.accentColor.trim() : '#062E22',
        showQrCode: content?.showQrCode !== false,
        showPassportPhoto: Boolean(content?.showPassportPhoto),
        showOfficialStamp: content?.showOfficialStamp !== false,
        showSecondarySignature: Boolean(content?.showSecondarySignature),
        savedBy: actor.fullName,
        savedAt: now,
        changeNote: 'Initial template version created'
      };

      const tpl: DocumentTemplateRecord = {
        id: `tpl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        documentType,
        name: cleanName,
        description: String(description).trim(),
        status: 'draft',
        isDefault: false,
        currentVersion: 1,
        publishedVersion: null,
        content: v1,
        versions: [v1],
        createdBy: actor.fullName,
        createdAt: now,
        updatedAt: now
      };

      if (!Array.isArray(db.documentTemplates)) db.documentTemplates = [];
      db.documentTemplates.push(tpl);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created Document Template',
        'Document Management',
        `Created template "${tpl.name}" (${tpl.documentType}) v1`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, template: tpl });
    }
  );

  app.put(
    '/api/super-admin/documents/templates/:id',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const tpl = (db.documentTemplates || []).find((t) => t.id === id);
      if (!tpl) return res.status(404).json({ error: 'Document template not found.' });

      const { name, description, content, changeNote } = req.body || {};
      const now = new Date().toISOString();
      const nextVersionNum = (tpl.currentVersion || tpl.versions.length || 1) + 1;

      const prev = tpl.content;
      const nextVersion: DocumentTemplateVersion = {
        version: nextVersionNum,
        title: String(content?.title ?? prev.title).trim(),
        headerSubtitle: String(content?.headerSubtitle ?? prev.headerSubtitle).trim(),
        subjectHeading: String(content?.subjectHeading ?? prev.subjectHeading).trim(),
        introText: String(content?.introText ?? prev.introText).trim(),
        bodyClauses: Array.isArray(content?.bodyClauses)
          ? content.bodyClauses.map((x: any) => String(x).trim()).filter(Boolean)
          : prev.bodyClauses,
        footerNote: String(content?.footerNote ?? prev.footerNote).trim(),
        accentColor: typeof content?.accentColor === 'string' ? content.accentColor.trim() : prev.accentColor,
        showQrCode: content?.showQrCode !== undefined ? Boolean(content.showQrCode) : prev.showQrCode,
        showPassportPhoto:
          content?.showPassportPhoto !== undefined ? Boolean(content.showPassportPhoto) : prev.showPassportPhoto,
        showOfficialStamp:
          content?.showOfficialStamp !== undefined ? Boolean(content.showOfficialStamp) : prev.showOfficialStamp,
        showSecondarySignature:
          content?.showSecondarySignature !== undefined
            ? Boolean(content.showSecondarySignature)
            : prev.showSecondarySignature,
        savedBy: actor.fullName,
        savedAt: now,
        changeNote: String(changeNote || `Updated to version ${nextVersionNum}`).trim()
      };

      if (typeof name === 'string' && name.trim().length >= 3) {
        tpl.name = name.trim();
      }
      if (typeof description === 'string') {
        tpl.description = description.trim();
      }
      tpl.currentVersion = nextVersionNum;
      tpl.content = nextVersion;
      tpl.versions.unshift(nextVersion);
      tpl.updatedAt = now;

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Edited Document Template',
        'Document Management',
        `Saved version v${nextVersionNum} of template "${tpl.name}" (${tpl.documentType})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, template: tpl });
    }
  );

  app.post(
    '/api/super-admin/documents/templates/:id/publish',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const tpl = (db.documentTemplates || []).find((t) => t.id === id);
      if (!tpl) return res.status(404).json({ error: 'Document template not found.' });

      tpl.status = 'published';
      tpl.publishedVersion = tpl.currentVersion;
      tpl.updatedAt = new Date().toISOString();
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Published Document Template',
        'Document Management',
        `Published template "${tpl.name}" (${tpl.documentType}) at v${tpl.currentVersion}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, template: tpl });
    }
  );

  app.post(
    '/api/super-admin/documents/templates/:id/set-default',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const tpl = (db.documentTemplates || []).find((t) => t.id === id);
      if (!tpl) return res.status(404).json({ error: 'Document template not found.' });

      for (const item of db.documentTemplates || []) {
        if (item.documentType === tpl.documentType) {
          item.isDefault = item.id === tpl.id;
        }
      }
      tpl.status = 'published';
      tpl.publishedVersion = tpl.publishedVersion || tpl.currentVersion;
      tpl.updatedAt = new Date().toISOString();
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Changed Default Document Template',
        'Document Management',
        `Set "${tpl.name}" as default template for ${tpl.documentType}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, template: tpl });
    }
  );

  app.post(
    '/api/super-admin/documents/templates/:id/restore',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { versionNumber } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();
      const tpl = (db.documentTemplates || []).find((t) => t.id === id);
      if (!tpl) return res.status(404).json({ error: 'Document template not found.' });

      const target = tpl.versions.find((v) => v.version === Number(versionNumber));
      if (!target) {
        return res.status(404).json({ error: `Template version v${versionNumber} was not found.` });
      }

      const now = new Date().toISOString();
      const nextVer = (tpl.currentVersion || tpl.versions.length) + 1;
      const restored: DocumentTemplateVersion = {
        ...target,
        bodyClauses: [...(target.bodyClauses || [])],
        version: nextVer,
        savedBy: actor.fullName,
        savedAt: now,
        changeNote: `Restored from v${target.version}`
      };

      tpl.currentVersion = nextVer;
      tpl.content = restored;
      tpl.versions.unshift(restored);
      tpl.updatedAt = now;
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Restored Document Template Version',
        'Document Management',
        `Restored template "${tpl.name}" from v${target.version} into v${nextVer}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, template: tpl });
    }
  );

  app.put(
    '/api/super-admin/documents/branding',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const body = req.body || {};
      const cur = db.documentBranding!;

      const logoCheck = validateSafeImageRef(body.logoUrl, 'School Logo');
      if (!logoCheck.ok) return res.status(400).json({ error: logoCheck.error });

      const regSigCheck = validateSafeImageRef(body.registrarSignatureUrl, 'Registrar Signature Image');
      if (!regSigCheck.ok) return res.status(400).json({ error: regSigCheck.error });

      const provSigCheck = validateSafeImageRef(body.provostSignatureUrl, 'Provost Signature Image');
      if (!provSigCheck.ok) return res.status(400).json({ error: provSigCheck.error });

      const stampCheck = validateSafeImageRef(body.officialStampUrl, 'Official Stamp Image');
      if (!stampCheck.ok) return res.status(400).json({ error: stampCheck.error });

      const nextNum = body.numbering || {};
      const nextSeq = Number(nextNum.nextSequence ?? cur.numbering.nextSequence);
      if (!Number.isFinite(nextSeq) || nextSeq < 1) {
        return res.status(400).json({ error: 'Document sequence number must be a positive integer.' });
      }

      db.documentBranding = {
        logoMode: body.logoMode === 'custom_image' && logoCheck.value ? 'custom_image' : 'official_seal',
        logoUrl: logoCheck.value,
        schoolTitle: String(body.schoolTitle ?? cur.schoolTitle).trim() || cur.schoolTitle,
        schoolSubtitle: String(body.schoolSubtitle ?? cur.schoolSubtitle).trim(),
        schoolAddress: String(body.schoolAddress ?? cur.schoolAddress).trim(),
        schoolMotto: String(body.schoolMotto ?? cur.schoolMotto).trim(),
        accreditationLine: String(body.accreditationLine ?? cur.accreditationLine).trim(),
        registrarSignatoryName: String(body.registrarSignatoryName ?? cur.registrarSignatoryName).trim(),
        registrarSignatoryTitle: String(body.registrarSignatoryTitle ?? cur.registrarSignatoryTitle).trim(),
        registrarSignatureUrl: regSigCheck.value,
        provostSignatoryName: String(body.provostSignatoryName ?? cur.provostSignatoryName).trim(),
        provostSignatoryTitle: String(body.provostSignatoryTitle ?? cur.provostSignatoryTitle).trim(),
        provostSignatureUrl: provSigCheck.value,
        officialStampUrl: stampCheck.value,
        officialStampLabel: String(body.officialStampLabel ?? cur.officialStampLabel).trim() || 'OFFICIAL REGISTRY SEAL',
        securityHotline: String(body.securityHotline ?? cur.securityHotline).trim(),
        numbering: {
          admissionLetterPrefix: String(nextNum.admissionLetterPrefix ?? cur.numbering.admissionLetterPrefix).trim() || 'RIGCHEST/ADM',
          statementOfResultsPrefix: String(nextNum.statementOfResultsPrefix ?? cur.numbering.statementOfResultsPrefix).trim() || 'RIGCHEST/SOR',
          schoolCertificatePrefix: String(nextNum.schoolCertificatePrefix ?? cur.numbering.schoolCertificatePrefix).trim() || 'RIGCHEST/CERT',
          studentIdCardPrefix: String(nextNum.studentIdCardPrefix ?? cur.numbering.studentIdCardPrefix).trim() || 'RIG-ID',
          includeYear: nextNum.includeYear !== undefined ? Boolean(nextNum.includeYear) : cur.numbering.includeYear,
          nextSequence: Math.floor(nextSeq)
        },
        updatedBy: actor.fullName,
        updatedAt: new Date().toISOString()
      };

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Document Branding & Signatures',
        'Document Management',
        `Updated institutional branding, signatory seals, and document numbering rules (nextSeq=${db.documentBranding.numbering.nextSequence})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, branding: db.documentBranding });
    }
  );

  // =====================================================================
  // 3. LIVE PREVIEW SOURCE & OFFICIAL DOCUMENT GENERATION
  // =====================================================================
  app.get(
    '/api/super-admin/documents/preview-source',
    requirePermission('document_generation', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const documentType = req.query.documentType;
      const subjectId = String(req.query.subjectId || '').trim();
      const subjectType = req.query.subjectType === 'applicant' ? 'applicant' : 'student';

      if (!isValidDocumentType(documentType)) {
        return res.status(400).json({ error: 'Valid documentType query parameter is required.' });
      }
      if (!subjectId) {
        return res.status(400).json({ error: 'subjectId is required.' });
      }

      const resolved = resolveDocumentSource(db, {
        documentType,
        subjectType,
        subjectId,
        session: typeof req.query.session === 'string' ? req.query.session : undefined,
        semester: typeof req.query.semester === 'string' ? req.query.semester : undefined,
        admissionDate: typeof req.query.admissionDate === 'string' ? req.query.admissionDate : undefined,
        admissionConditions: typeof req.query.admissionConditions === 'string' ? req.query.admissionConditions : undefined,
        qualificationAwarded: typeof req.query.qualificationAwarded === 'string' ? req.query.qualificationAwarded : undefined,
        awardDate: typeof req.query.awardDate === 'string' ? req.query.awardDate : undefined
      });

      if (!resolved.ok) {
        return res.status(resolved.status).json({ error: resolved.error });
      }

      res.json({
        success: true,
        validForGeneration: resolved.errors.length === 0,
        validationErrors: resolved.errors,
        subjectType: resolved.subjectType,
        subjectId: resolved.subjectId,
        holder: resolved.holder,
        resultsSummary: resolved.resultsSummary,
        branding: resolved.branding
      });
    }
  );

  app.post(
    '/api/super-admin/documents/generate',
    requirePermission('document_generation', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        documentType,
        subjectType,
        subjectId,
        templateId,
        session,
        semester,
        admissionDate,
        admissionConditions,
        qualificationAwarded,
        awardDate
      } = req.body || {};

      if (!isValidDocumentType(documentType)) {
        return res.status(400).json({ error: 'Valid documentType is required.' });
      }
      if (!subjectId) {
        return res.status(400).json({ error: 'Target student or applicant ID is required.' });
      }

      const templates = db.documentTemplates || [];
      const template =
        (templateId ? templates.find((t) => t.id === templateId && t.documentType === documentType) : null) ||
        templates.find((t) => t.documentType === documentType && t.isDefault) ||
        templates.find((t) => t.documentType === documentType);

      if (!template) {
        return res.status(404).json({ error: `No template configured for ${DOCUMENT_TYPE_LABELS[documentType]}.` });
      }

      const resolved = resolveDocumentSource(db, {
        documentType,
        subjectType,
        subjectId: String(subjectId),
        session,
        semester,
        admissionDate,
        admissionConditions,
        qualificationAwarded,
        awardDate
      });

      if (!resolved.ok) {
        return res.status(resolved.status).json({ error: resolved.error });
      }

      if (resolved.errors.length > 0) {
        return res.status(400).json({
          error: resolved.errors[0],
          validationErrors: resolved.errors
        });
      }

      const { referenceNumber, serialNumber } = generateDocumentReference(db, documentType);
      const now = new Date().toISOString();
      const verificationHash = crypto
        .createHash('sha256')
        .update(`${referenceNumber}|${serialNumber}|${resolved.holder.registrationNumber}|${now}`)
        .digest('hex')
        .slice(0, 16)
        .toUpperCase();

      const record: GeneratedDocumentRecord = {
        id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        documentType,
        referenceNumber,
        serialNumber,
        verificationHash,
        templateId: template.id,
        templateName: template.name,
        templateVersion: template.currentVersion,
        subjectType: resolved.subjectType,
        subjectId: resolved.subjectId,
        studentId: resolved.studentId,
        applicantId: resolved.applicantId,
        holderName: resolved.holder.fullName,
        registrationNumber: resolved.holder.registrationNumber,
        programmeName: resolved.holder.programmeName,
        departmentName: resolved.holder.departmentName,
        session: resolved.holder.session,
        level: resolved.holder.level,
        issueDate: now.slice(0, 10),
        status: 'valid',
        generatedById: actor.id,
        generatedByName: actor.fullName,
        generatedByRole: actor.role,
        generatedAt: now,
        reprintCount: 0,
        reprintHistory: [],
        snapshot: {
          branding: resolved.branding,
          templateContent: JSON.parse(JSON.stringify(template.content)),
          holder: resolved.holder,
          resultsSummary: resolved.resultsSummary
        }
      };

      if (!Array.isArray(db.generatedDocuments)) db.generatedDocuments = [];
      db.generatedDocuments.unshift(record);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        `Generated ${DOCUMENT_TYPE_LABELS[documentType]}`,
        'Document Management',
        `Issued ${record.referenceNumber} (${record.serialNumber}) for ${record.holderName} [${record.registrationNumber}] using template v${record.templateVersion}`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, document: record });
    }
  );

  // =====================================================================
  // 4. DOCUMENT HISTORY, REPRINTING & REVOCATION
  // =====================================================================
  app.get(
    '/api/super-admin/documents/history',
    requirePermission('document_generation', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const documentType = typeof req.query.documentType === 'string' ? req.query.documentType : 'all';
      const status = typeof req.query.status === 'string' ? req.query.status : 'all';
      const studentId = typeof req.query.studentId === 'string' ? req.query.studentId : 'all';

      const filtered = (db.generatedDocuments || []).filter((d) => {
        if (documentType !== 'all' && d.documentType !== documentType) return false;
        if (status !== 'all' && d.status !== status) return false;
        if (studentId !== 'all' && d.studentId !== studentId && d.subjectId !== studentId) return false;
        if (search) {
          const hay = `${d.holderName} ${d.registrationNumber} ${d.referenceNumber} ${d.serialNumber} ${d.programmeName}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

      res.json({ success: true, documents: filtered, totalCount: filtered.length });
    }
  );

  app.post(
    '/api/super-admin/documents/:id/reprint',
    requirePermission('document_generation', 'view'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const doc = (db.generatedDocuments || []).find((d) => d.id === id);
      if (!doc) return res.status(404).json({ error: 'Issued document record not found.' });

      if (doc.status === 'revoked') {
        return res.status(409).json({
          code: 'DOCUMENT_REVOKED',
          error: `Document ${doc.referenceNumber} has been revoked (${doc.revokedReason || 'Official cancellation'}) and cannot be reprinted as valid.`
        });
      }

      const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : 'Authorized CPanel reprint';
      if (!Array.isArray(doc.reprintHistory)) doc.reprintHistory = [];
      doc.reprintHistory.unshift({
        id: `rep-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        reprintedById: actor.id,
        reprintedByName: actor.fullName,
        reprintedByRole: actor.role,
        reason,
        timestamp: new Date().toISOString()
      });
      doc.reprintCount = (doc.reprintCount || 0) + 1;
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Reprinted Official Document',
        'Document Management',
        `Reprinted ${doc.referenceNumber} (${doc.holderName}) — Reprint #${doc.reprintCount}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, document: doc });
    }
  );

  app.post(
    '/api/super-admin/documents/:id/revoke',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { reason, confirmed } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();
      const doc = (db.generatedDocuments || []).find((d) => d.id === id);
      if (!doc) return res.status(404).json({ error: 'Issued document record not found.' });

      const cleanReason = typeof reason === 'string' ? reason.trim() : '';
      if (confirmed !== true || cleanReason.length < 5) {
        return res.status(400).json({
          error: 'Explicit confirmation and a revocation reason (minimum 5 characters) are required.'
        });
      }

      doc.status = 'revoked';
      doc.revokedReason = cleanReason;
      doc.revokedBy = actor.fullName;
      doc.revokedAt = new Date().toISOString();
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Revoked Official Document',
        'Document Management',
        `Revoked ${doc.referenceNumber} (${doc.holderName}): ${cleanReason}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, document: doc });
    }
  );

  // =====================================================================
  // 5. AUTHORIZED CPANEL DOCUMENT VERIFICATION ENDPOINT
  // =====================================================================
  app.get(
    '/api/super-admin/documents/verify/:reference',
    requirePermission('document_generation', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const result = verifyIssuedDocument(req.params.reference, db);
      res.status(result.found ? 200 : 404).json({ success: true, ...result });
    }
  );
}
