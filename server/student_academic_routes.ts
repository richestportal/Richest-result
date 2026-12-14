import { Express, Request, Response } from 'express';
import { DatabaseSchema, addAuditLog, getDatabase, saveDatabase } from './db';
import { requirePermission, requireSuperAdmin } from './super_admin_auth';
import {
  buildCsvBuffer,
  buildXlsxBuffer,
  parseCsvText,
  parseXlsxBuffer
} from './spreadsheet';
import {
  AcademicLevelRecord,
  AcademicSessionRecord,
  Course,
  Department,
  Student,
  StudentAcademicHistoryItem,
  User
} from '../src/types';

function getActor(req: Request): User {
  const sa = (req as any).superAdmin?.user;
  const adminSess = (req as any).adminSession?.user;
  return (
    sa ||
    adminSess || {
      id: 'usr-admin',
      email: 'admin@rgchst.edu.ng',
      fullName: 'Super Administrator',
      role: 'super_admin',
      isActive: true,
      createdAt: new Date().toISOString()
    }
  );
}

function splitNameParts(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' ')
  };
}

function composeStudentFullName(input: {
  fullName?: unknown;
  firstName?: unknown;
  lastName?: unknown;
  otherNames?: unknown;
}): { firstName: string; lastName: string; otherNames: string; fullName: string } {
  const first = typeof input.firstName === 'string' ? input.firstName.trim() : '';
  const last = typeof input.lastName === 'string' ? input.lastName.trim() : '';
  const other = typeof input.otherNames === 'string' ? input.otherNames.trim() : '';
  const rawFull = typeof input.fullName === 'string' ? input.fullName.trim() : '';

  if (first || last) {
    const joined = [first, other, last].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    return {
      firstName: first,
      lastName: last,
      otherNames: other,
      fullName: joined
    };
  }
  const split = splitNameParts(rawFull);
  return {
    firstName: split.firstName,
    lastName: split.lastName,
    otherNames: other,
    fullName: rawFull
  };
}

function isValidPassportPhoto(value: unknown): { ok: boolean; value: string; error?: string } {
  if (value === undefined || value === null || value === '') {
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, value: '', error: 'Photograph must be a valid URL or image data URI.' };
  }
  const trimmed = value.trim();
  if (!trimmed) return { ok: true, value: '' };
  if (trimmed.length > 900_000) {
    return { ok: false, value: '', error: 'Uploaded photograph exceeds maximum allowed size (~650 KB).' };
  }
  if (trimmed.startsWith('/')) {
    return { ok: true, value: trimmed };
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return { ok: true, value: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { ok: true, value: trimmed };
    }
  } catch {
    // fall through to rejection
  }
  return {
    ok: false,
    value: '',
    error: 'Invalid photograph format. Upload a PNG/JPG/WEBP image or provide a valid http(s) URL.'
  };
}

function getEffectiveStudentStatus(s: Student): 'Active' | 'Inactive' | 'Suspended' | 'Graduated' | 'Withdrawn' {
  if (s.status === 'Suspended' || s.isSuspended) return 'Suspended';
  if (s.status === 'Inactive' || s.isActive === false) return 'Inactive';
  if (s.status === 'Graduated' || s.isGraduated) return 'Graduated';
  if (s.status === 'Withdrawn') return 'Withdrawn';
  return 'Active';
}

function collectExistingMatricSet(db: DatabaseSchema, excludeStudentId?: string): Set<string> {
  const existing = new Set<string>();
  for (const s of db.students || []) {
    if (excludeStudentId && s.id === excludeStudentId) continue;
    if (s.matricNumber) existing.add(s.matricNumber.trim().toLowerCase());
  }
  for (const a of db.applicants || []) {
    if (excludeStudentId) {
      const owner = (db.students || []).find((s) => s.id === excludeStudentId);
      if (owner?.applicationNumber && owner.applicationNumber === a.applicationNumber) continue;
    }
    if (a.assignedMatricNumber) existing.add(a.assignedMatricNumber.trim().toLowerCase());
  }
  return existing;
}

function generateNextMatricNumber(db: DatabaseSchema, progCodeRaw?: string, sessionRaw?: string): string {
  const progCode = (progCodeRaw || 'GEN').replace(/[^A-Za-z0-9-]/g, '').toUpperCase() || 'GEN';
  const yearMatch = (sessionRaw || db.settings?.currentSession || '').match(/^(\d{4})/);
  const year = yearMatch ? yearMatch[1] : String(new Date().getFullYear());
  const used = collectExistingMatricSet(db);

  // Preserve RGCHST/{PROG}/{YEAR}/{SEQ} rule used across admissions & database seeds
  let seq = (db.students || []).length + 1;
  while (seq < 99999) {
    const candidate = `RGCHST/${progCode}/${year}/${seq.toString().padStart(4, '0')}`;
    if (!used.has(candidate.toLowerCase())) {
      return candidate;
    }
    seq += 1;
  }
  return `RGCHST/${progCode}/${year}/${Date.now().toString().slice(-5)}`;
}

function appendStudentHistory(
  student: Student,
  type: StudentAcademicHistoryItem['type'],
  summary: string,
  actorName: string
): void {
  if (!Array.isArray(student.academicHistoryLog)) {
    student.academicHistoryLog = [];
  }
  student.academicHistoryLog.unshift({
    id: `sh-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type,
    summary,
    actor: actorName,
    timestamp: new Date().toISOString()
  });
  if (student.academicHistoryLog.length > 100) {
    student.academicHistoryLog.length = 100;
  }
}

function enrichStudentRecord(s: Student, db: DatabaseSchema) {
  const prog = (db.programmes || []).find((p) => p.id === s.programmeId);
  const dept = (db.departments || []).find((d) => d.id === (s.departmentId || prog?.departmentId));
  const faculty = (db.faculties || []).find((f) => f.id === (s.facultyId || dept?.facultyId || prog?.facultyId));
  const nameParts = splitNameParts(s.fullName || '');
  const firstName = s.firstName || nameParts.firstName;
  const lastName = s.lastName || nameParts.lastName;
  const session = s.session || s.academicSession || s.currentSession || db.settings?.currentSession || '2025/2026';
  const normalizedStatus = getEffectiveStudentStatus(s);
  const matricLower = (s.matricNumber || '').toLowerCase();

  const courseRegistrationsCount = (db.courseRegistrations || []).filter(
    (cr) => cr.studentId === s.id
  ).length;
  const resultsCount = (db.results || []).filter(
    (r) => r.studentId === s.id || (matricLower && r.matricNumber?.toLowerCase() === matricLower)
  ).length;
  const examAttemptsCount = (db.examAttempts || []).filter(
    (a) => a.studentId === s.id || (matricLower && a.matricNumber?.toLowerCase() === matricLower)
  ).length;
  const documentsCount = (db.transcripts || []).filter(
    (t) => t.studentId === s.id || (matricLower && t.matricNumber?.toLowerCase() === matricLower)
  ).length;

  return {
    ...s,
    firstName,
    lastName,
    phone: s.phone || s.phoneNumber || '',
    departmentId: dept?.id || s.departmentId || '',
    departmentName: dept?.name || s.department || 'Unassigned Department',
    facultyId: faculty?.id || s.facultyId || '',
    facultyName: faculty?.name || '',
    programmeName: prog?.name || s.programme || 'Unassigned Programme',
    programmeCode: prog?.code || '',
    session,
    status: normalizedStatus,
    isActive: normalizedStatus === 'Active',
    isSuspended: normalizedStatus === 'Suspended',
    registrationStatus: s.registrationStatus || (s.isRegistered ? 'approved' : 'pending'),
    courseRegistrationsCount,
    resultsCount,
    examAttemptsCount,
    documentsCount
  };
}

function getCourseAcademicReferences(courseId: string, db: DatabaseSchema) {
  const registrations = (db.courseRegistrations || []).filter((r) => r.courseId === courseId);
  const results = (db.results || []).filter((r) => r.courseId === courseId);
  const cbtExams = (db.cbtExams || []).filter((e) => e.courseId === courseId);
  const attendance = (db.attendanceRecords || []).filter((a) => a.courseId === courseId);
  return {
    registrationsCount: registrations.length,
    resultsCount: results.length,
    cbtExamsCount: cbtExams.length,
    attendanceCount: attendance.length,
    totalCount: registrations.length + results.length + cbtExams.length + attendance.length
  };
}

function normalizeHeaderKey(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function mapSpreadsheetColumns(headers: string[]) {
  const colIndex: Record<string, number> = {};
  headers.forEach((h, idx) => {
    const k = normalizeHeaderKey(h);
    if (['registrationnumber', 'matricnumber', 'matricno', 'regno', 'regnumber', 'matric'].includes(k)) {
      colIndex.matricNumber = idx;
    } else if (['firstname', 'first'].includes(k)) {
      colIndex.firstName = idx;
    } else if (['lastname', 'surname', 'last'].includes(k)) {
      colIndex.lastName = idx;
    } else if (['othernames', 'middlename', 'othername'].includes(k)) {
      colIndex.otherNames = idx;
    } else if (['fullname', 'studentname', 'name'].includes(k)) {
      colIndex.fullName = idx;
    } else if (['email', 'emailaddress'].includes(k)) {
      colIndex.email = idx;
    } else if (['phone', 'phonenumber', 'mobile', 'tel'].includes(k)) {
      colIndex.phone = idx;
    } else if (['gender', 'sex'].includes(k)) {
      colIndex.gender = idx;
    } else if (['course', 'programme', 'programmecode', 'programmename', 'coursecode', 'program'].includes(k)) {
      colIndex.programme = idx;
    } else if (['department', 'departmentcode', 'departmentname', 'dept'].includes(k)) {
      colIndex.department = idx;
    } else if (['level', 'academiclevel'].includes(k)) {
      colIndex.level = idx;
    } else if (['academicsession', 'session', 'currentsession'].includes(k)) {
      colIndex.session = idx;
    } else if (['status', 'studentstatus', 'accountstatus'].includes(k)) {
      colIndex.status = idx;
    } else if (['stateoforigin', 'state'].includes(k)) {
      colIndex.stateOfOrigin = idx;
    } else if (['lga'].includes(k)) {
      colIndex.lga = idx;
    } else if (['dob', 'dateofbirth'].includes(k)) {
      colIndex.dob = idx;
    } else if (['address'].includes(k)) {
      colIndex.address = idx;
    }
  });
  return colIndex;
}

interface ValidatedImportRow {
  rowNumber: number;
  matricNumber: string;
  firstName: string;
  lastName: string;
  otherNames: string;
  fullName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  programmeId: string;
  programmeLabel: string;
  departmentId: string;
  departmentLabel: string;
  facultyId: string;
  level: number;
  session: string;
  status: 'Active' | 'Inactive' | 'Suspended' | 'Graduated' | 'Withdrawn';
  stateOfOrigin?: string;
  lga?: string;
  dob?: string;
  address?: string;
  validationStatus: 'valid' | 'duplicate' | 'error';
  errors: string[];
}

function validateImportRows(
  headers: string[],
  rawRows: string[][],
  db: DatabaseSchema
): { structureError?: string; rows: ValidatedImportRow[] } {
  if (headers.length === 0) {
    return { structureError: 'Uploaded file contains no column headers.', rows: [] };
  }
  const cols = mapSpreadsheetColumns(headers);
  const hasNameCol = cols.fullName !== undefined || cols.firstName !== undefined;
  const missingCols: string[] = [];
  if (cols.matricNumber === undefined) missingCols.push('Registration Number / Matric Number');
  if (!hasNameCol) missingCols.push('First Name / Full Name');
  if (cols.email === undefined) missingCols.push('Email');
  if (cols.programme === undefined) missingCols.push('Course / Programme');
  if (cols.level === undefined) missingCols.push('Level');

  if (missingCols.length > 0) {
    return {
      structureError: `Invalid template structure. Missing required column(s): ${missingCols.join(', ')}. Download the official CSV/Excel template and try again.`,
      rows: []
    };
  }

  if (rawRows.length > 500) {
    return {
      structureError: 'Batch import is limited to 500 rows per upload for safety.',
      rows: []
    };
  }

  const existingMatrics = collectExistingMatricSet(db);
  const existingEmails = new Set((db.students || []).map((s) => s.email.trim().toLowerCase()));
  const seenMatricsInFile = new Set<string>();
  const seenEmailsInFile = new Set<string>();
  const validLevelNums = new Set((db.academicLevels || []).map((l) => l.level));
  if (validLevelNums.size === 0) {
    validLevelNums.add(100);
    validLevelNums.add(200);
    validLevelNums.add(300);
  }

  const validated: ValidatedImportRow[] = rawRows.map((cells, index) => {
    const get = (idx: number | undefined) => (idx !== undefined && cells[idx] !== undefined ? String(cells[idx]).trim() : '');
    const rowNumber = index + 2;
    const errors: string[] = [];
    let isDuplicate = false;

    const matricNumber = get(cols.matricNumber);
    const composedName = composeStudentFullName({
      fullName: get(cols.fullName),
      firstName: get(cols.firstName),
      lastName: get(cols.lastName),
      otherNames: get(cols.otherNames)
    });
    const email = get(cols.email).toLowerCase();
    const phone = get(cols.phone);
    const genderRaw = get(cols.gender).toLowerCase();
    const gender: 'Male' | 'Female' = genderRaw === 'female' || genderRaw === 'f' ? 'Female' : 'Male';
    const rawProg = get(cols.programme);
    const rawDept = get(cols.department);
    const rawLevel = get(cols.level);
    const session = get(cols.session) || db.settings?.currentSession || '2025/2026';
    const rawStatus = get(cols.status).toLowerCase();

    if (!matricNumber) {
      errors.push('Missing Registration / Matric Number.');
    }
    if (!composedName.fullName || composedName.fullName.length < 3) {
      errors.push('Missing or invalid Student Name.');
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Missing or invalid email address.');
    }

    // Match Programme by ID, Code, or Name
    const matchedProg = (db.programmes || []).find(
      (p) =>
        p.id.toLowerCase() === rawProg.toLowerCase() ||
        p.code.toLowerCase() === rawProg.toLowerCase() ||
        p.name.toLowerCase() === rawProg.toLowerCase()
    );
    if (!matchedProg) {
      errors.push(`Unrecognized Course / Programme "${rawProg || '(blank)'}".`);
    }

    // Match Department if supplied, else derive from Programme
    let matchedDept = rawDept
      ? (db.departments || []).find(
          (d) =>
            d.id.toLowerCase() === rawDept.toLowerCase() ||
            d.code.toLowerCase() === rawDept.toLowerCase() ||
            d.name.toLowerCase() === rawDept.toLowerCase()
        )
      : undefined;
    if (rawDept && !matchedDept) {
      errors.push(`Unrecognized Department "${rawDept}".`);
    }
    if (!matchedDept && matchedProg) {
      matchedDept = (db.departments || []).find((d) => d.id === matchedProg.departmentId);
    }

    const parsedLevelNum = Number(rawLevel.replace(/[^0-9]/g, ''));
    if (!parsedLevelNum || !validLevelNums.has(parsedLevelNum)) {
      errors.push(`Invalid Level "${rawLevel}". Supported: ${Array.from(validLevelNums).sort((a, b) => a - b).join(', ')}.`);
    }

    // Duplicate detection (DB + intra-file)
    if (matricNumber) {
      const mLower = matricNumber.toLowerCase();
      if (existingMatrics.has(mLower)) {
        isDuplicate = true;
        errors.push(`Duplicate Registration Number already exists in database (${matricNumber}).`);
      } else if (seenMatricsInFile.has(mLower)) {
        isDuplicate = true;
        errors.push(`Duplicate Registration Number repeated within uploaded file (${matricNumber}).`);
      }
      seenMatricsInFile.add(mLower);
    }
    if (email) {
      if (existingEmails.has(email)) {
        isDuplicate = true;
        errors.push(`Duplicate email already registered in student database (${email}).`);
      } else if (seenEmailsInFile.has(email)) {
        isDuplicate = true;
        errors.push(`Duplicate email repeated within uploaded file (${email}).`);
      }
      seenEmailsInFile.add(email);
    }

    let status: ValidatedImportRow['status'] = 'Active';
    if (rawStatus === 'inactive') status = 'Inactive';
    else if (rawStatus === 'suspended') status = 'Suspended';
    else if (rawStatus === 'graduated') status = 'Graduated';
    else if (rawStatus === 'withdrawn') status = 'Withdrawn';

    const validationStatus: ValidatedImportRow['validationStatus'] = isDuplicate
      ? 'duplicate'
      : errors.length > 0
        ? 'error'
        : 'valid';

    return {
      rowNumber,
      matricNumber,
      firstName: composedName.firstName,
      lastName: composedName.lastName,
      otherNames: composedName.otherNames,
      fullName: composedName.fullName,
      email,
      phone,
      gender,
      programmeId: matchedProg?.id || '',
      programmeLabel: matchedProg ? `${matchedProg.code} · ${matchedProg.name}` : rawProg,
      departmentId: matchedDept?.id || '',
      departmentLabel: matchedDept?.name || rawDept || '—',
      facultyId: matchedProg?.facultyId || matchedDept?.facultyId || 'fac-1',
      level: parsedLevelNum || 100,
      session,
      status,
      stateOfOrigin: get(cols.stateOfOrigin),
      lga: get(cols.lga),
      dob: get(cols.dob),
      address: get(cols.address),
      validationStatus,
      errors
    };
  });

  return { rows: validated };
}

export function registerStudentAcademicRoutes(app: Express): void {
  // ======================================================
  // 1. STUDENT REGISTRY & STATIC ROUTES (BEFORE :id)
  // ======================================================

  app.get(
    '/api/super-admin/students',
    requirePermission('student_records', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const departmentId = typeof req.query.departmentId === 'string' ? req.query.departmentId.trim() : '';
      const programmeId = typeof req.query.programmeId === 'string' ? req.query.programmeId.trim() : '';
      const levelParam = typeof req.query.level === 'string' ? Number(req.query.level) : 0;
      const sessionParam = typeof req.query.session === 'string' ? req.query.session.trim() : '';
      const statusParam = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';
      const registrationStatusParam =
        typeof req.query.registrationStatus === 'string' ? req.query.registrationStatus.trim().toLowerCase() : '';

      const enriched = (db.students || []).map((s) => enrichStudentRecord(s, db));

      const filtered = enriched.filter((s) => {
        if (search) {
          const hay = `${s.fullName} ${s.firstName} ${s.lastName} ${s.matricNumber} ${s.email} ${s.applicationNumber || ''}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        if (departmentId && s.departmentId !== departmentId) return false;
        if (programmeId && s.programmeId !== programmeId) return false;
        if (levelParam && s.level !== levelParam) return false;
        if (sessionParam && s.session !== sessionParam) return false;
        if (statusParam && statusParam !== 'all' && s.status.toLowerCase() !== statusParam) return false;
        if (
          registrationStatusParam &&
          registrationStatusParam !== 'all' &&
          (s.registrationStatus || '').toLowerCase() !== registrationStatusParam
        ) {
          return false;
        }
        return true;
      });

      res.json({
        success: true,
        students: filtered,
        totalCount: enriched.length,
        filteredCount: filtered.length,
        filters: {
          departments: (db.departments || []).map((d) => ({ id: d.id, code: d.code, name: d.name })),
          programmes: (db.programmes || []).map((p) => ({
            id: p.id,
            code: p.code,
            name: p.name,
            departmentId: p.departmentId
          })),
          levels: (db.academicLevels || []).map((l) => ({ level: l.level, name: l.name, isActive: l.isActive })),
          sessions: (db.academicSessions || []).map((sess) => ({
            id: sess.id,
            name: sess.name,
            isCurrent: sess.isCurrent,
            isActive: sess.isActive
          }))
        }
      });
    }
  );

  app.get(
    '/api/super-admin/students/duplicates/check',
    requirePermission('student_registration', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const queryMatric = typeof req.query.matricNumber === 'string' ? req.query.matricNumber.trim().toLowerCase() : '';
      const excludeId = typeof req.query.excludeId === 'string' ? req.query.excludeId.trim() : '';

      if (queryMatric) {
        const matches = (db.students || [])
          .filter((s) => s.id !== excludeId && (s.matricNumber || '').trim().toLowerCase() === queryMatric)
          .map((s) => ({ id: s.id, fullName: s.fullName, matricNumber: s.matricNumber, email: s.email }));
        const applicantMatches = (db.applicants || [])
          .filter((a) => (a.assignedMatricNumber || '').trim().toLowerCase() === queryMatric)
          .map((a) => ({
            id: a.id,
            fullName: a.fullName,
            applicationNumber: a.applicationNumber,
            assignedMatricNumber: a.assignedMatricNumber
          }));
        return res.json({
          success: true,
          isDuplicate: matches.length > 0,
          studentMatches: matches,
          applicantMatches
        });
      }

      // Full database duplicate scan
      const matricGroups = new Map<string, Student[]>();
      const emailGroups = new Map<string, Student[]>();
      for (const s of db.students || []) {
        const mKey = (s.matricNumber || '').trim().toLowerCase();
        if (mKey) {
          const arr = matricGroups.get(mKey) || [];
          arr.push(s);
          matricGroups.set(mKey, arr);
        }
        const eKey = (s.email || '').trim().toLowerCase();
        if (eKey) {
          const arr = emailGroups.get(eKey) || [];
          arr.push(s);
          emailGroups.set(eKey, arr);
        }
      }

      const duplicateMatrics = Array.from(matricGroups.entries())
        .filter(([, arr]) => arr.length > 1)
        .map(([key, arr]) => ({
          value: arr[0].matricNumber,
          normalizedKey: key,
          count: arr.length,
          students: arr.map((s) => ({ id: s.id, fullName: s.fullName, email: s.email, level: s.level }))
        }));

      const duplicateEmails = Array.from(emailGroups.entries())
        .filter(([, arr]) => arr.length > 1)
        .map(([key, arr]) => ({
          value: arr[0].email,
          normalizedKey: key,
          count: arr.length,
          students: arr.map((s) => ({ id: s.id, fullName: s.fullName, matricNumber: s.matricNumber }))
        }));

      res.json({
        success: true,
        duplicateMatrics,
        duplicateEmails,
        totalConflicts: duplicateMatrics.length + duplicateEmails.length
      });
    }
  );

  app.get(
    '/api/super-admin/students/template',
    requirePermission('student_records', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const format = String(req.query.format || 'csv').toLowerCase();
      const firstProg = db.programmes?.[0]?.code || 'ND-NS';
      const firstDept = db.departments?.[0]?.code || 'NS';
      const currentSess = db.settings?.currentSession || '2025/2026';

      const headers = [
        'Registration Number',
        'First Name',
        'Last Name',
        'Other Names',
        'Email',
        'Phone',
        'Gender',
        'Department Code',
        'Programme Code',
        'Level',
        'Academic Session',
        'Status'
      ];
      const sampleRows = [
        [
          `RGCHST/${firstProg}/2025/0999`,
          'Amina',
          'Bello',
          'Sani',
          'amina.bello.sample@student.rgchst.edu.ng',
          '+234 803 000 0000',
          'Female',
          firstDept,
          firstProg,
          100,
          currentSess,
          'Active'
        ]
      ];

      if (format === 'xlsx') {
        const buf = buildXlsxBuffer('Students Template', headers, sampleRows);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="richest_student_import_template.xlsx"');
        return res.send(buf);
      }

      const buf = buildCsvBuffer(headers, sampleRows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="richest_student_import_template.csv"');
      return res.send(buf);
    }
  );

  app.get(
    '/api/super-admin/students/export',
    requirePermission('student_records', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const actor = getActor(req);
      const format = String(req.query.format || 'csv').toLowerCase() === 'xlsx' ? 'xlsx' : 'csv';
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const departmentId = typeof req.query.departmentId === 'string' ? req.query.departmentId.trim() : '';
      const programmeId = typeof req.query.programmeId === 'string' ? req.query.programmeId.trim() : '';
      const levelParam = typeof req.query.level === 'string' ? Number(req.query.level) : 0;
      const sessionParam = typeof req.query.session === 'string' ? req.query.session.trim() : '';
      const statusParam = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';

      const enriched = (db.students || []).map((s) => enrichStudentRecord(s, db));
      const filtered = enriched.filter((s) => {
        if (search) {
          const hay = `${s.fullName} ${s.matricNumber} ${s.email}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        if (departmentId && s.departmentId !== departmentId) return false;
        if (programmeId && s.programmeId !== programmeId) return false;
        if (levelParam && s.level !== levelParam) return false;
        if (sessionParam && s.session !== sessionParam) return false;
        if (statusParam && statusParam !== 'all' && s.status.toLowerCase() !== statusParam) return false;
        return true;
      });

      const headers = [
        'Registration Number',
        'First Name',
        'Last Name',
        'Full Name',
        'Email',
        'Phone',
        'Gender',
        'Department',
        'Course / Programme',
        'Level',
        'Academic Session',
        'Registration Status',
        'Student Status',
        'CGPA'
      ];

      const rows = filtered.map((s) => [
        s.matricNumber,
        s.firstName,
        s.lastName,
        s.fullName,
        s.email,
        s.phone,
        s.gender,
        s.departmentName,
        s.programmeName,
        s.level,
        s.session,
        s.registrationStatus,
        s.status,
        s.cgpa
      ]);

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        `Exported Student Records (${format.toUpperCase()})`,
        'Student Management',
        `Exported ${filtered.length} student record(s) as ${format.toUpperCase()}`,
        req.ip || '127.0.0.1'
      );

      if (format === 'xlsx') {
        const buf = buildXlsxBuffer('RICHEST Students', headers, rows);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="richest_students_export.xlsx"');
        return res.send(buf);
      }

      const buf = buildCsvBuffer(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="richest_students_export.csv"');
      return res.send(buf);
    }
  );

  app.post(
    '/api/super-admin/students/import/preview',
    requirePermission('student_records', 'create'),
    (req: Request, res: Response) => {
      const { fileName = '', fileContentBase64, csvText } = req.body || {};
      const db = getDatabase();

      try {
        let parsed;
        const lowerName = String(fileName).toLowerCase();
        if (typeof csvText === 'string' && csvText.trim().length > 0 && !lowerName.endsWith('.xlsx')) {
          parsed = parseCsvText(csvText);
        } else if (typeof fileContentBase64 === 'string' && fileContentBase64.trim().length > 0) {
          const cleanB64 = fileContentBase64.includes(',') ? fileContentBase64.split(',')[1] : fileContentBase64;
          const buf = Buffer.from(cleanB64, 'base64');
          if (buf.length > 5 * 1024 * 1024) {
            return res.status(400).json({ error: 'Uploaded file exceeds the 5 MB limit.' });
          }
          if (lowerName.endsWith('.xlsx') || (buf[0] === 0x50 && buf[1] === 0x4b)) {
            parsed = parseXlsxBuffer(buf);
          } else {
            parsed = parseCsvText(buf.toString('utf8'));
          }
        } else {
          return res.status(400).json({ error: 'Please upload a valid .csv or .xlsx student file.' });
        }

        const validation = validateImportRows(parsed.headers, parsed.rows, db);
        if (validation.structureError) {
          return res.status(400).json({ error: validation.structureError });
        }

        const validCount = validation.rows.filter((r) => r.validationStatus === 'valid').length;
        const duplicateCount = validation.rows.filter((r) => r.validationStatus === 'duplicate').length;
        const errorCount = validation.rows.filter((r) => r.validationStatus === 'error').length;

        res.json({
          success: true,
          fileName,
          headers: parsed.headers,
          summary: {
            totalRows: validation.rows.length,
            validCount,
            duplicateCount,
            errorCount
          },
          rows: validation.rows
        });
      } catch (err: any) {
        return res.status(400).json({
          error: err?.message || 'Unable to parse uploaded spreadsheet. Ensure it is a valid CSV or Excel (.xlsx) workbook.'
        });
      }
    }
  );

  app.post(
    '/api/super-admin/students/import/commit',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { confirmed, rows, fileName = 'student_import' } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      if (confirmed !== true) {
        return res.status(400).json({
          error: 'Explicit confirmation is required before importing validated student records.'
        });
      }
      if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ error: 'No validated student rows were provided for import.' });
      }

      // Re-validate strictly server-side from raw fields so nothing bypasses duplicate/field checks
      const headers = [
        'Registration Number',
        'First Name',
        'Last Name',
        'Other Names',
        'Email',
        'Phone',
        'Gender',
        'Department Code',
        'Programme Code',
        'Level',
        'Academic Session',
        'Status'
      ];
      const rawMatrix: string[][] = rows.map((r: any) => [
        String(r.matricNumber || ''),
        String(r.firstName || ''),
        String(r.lastName || ''),
        String(r.otherNames || ''),
        String(r.email || ''),
        String(r.phone || ''),
        String(r.gender || 'Male'),
        String(r.departmentId || r.departmentLabel || ''),
        String(r.programmeId || r.programmeLabel || ''),
        String(r.level || ''),
        String(r.session || ''),
        String(r.status || 'Active')
      ]);

      const check = validateImportRows(headers, rawMatrix, db);
      if (check.structureError) {
        return res.status(400).json({ error: check.structureError });
      }

      const validRows = check.rows.filter((r) => r.validationStatus === 'valid');
      const skippedCount = check.rows.length - validRows.length;

      if (validRows.length === 0) {
        return res.status(400).json({
          error: 'Zero valid non-duplicate student records available to import. Resolve errors or duplicates first.'
        });
      }

      const now = new Date().toISOString();
      const inserted: Student[] = [];
      for (const r of validRows) {
        const newStudent: Student = {
          id: `std-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          userId: `usr-student-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          matricNumber: r.matricNumber,
          fullName: r.fullName,
          firstName: r.firstName,
          lastName: r.lastName,
          otherNames: r.otherNames || undefined,
          email: r.email,
          phone: r.phone || '',
          phoneNumber: r.phone || '',
          gender: r.gender,
          dob: r.dob || undefined,
          stateOfOrigin: r.stateOfOrigin || undefined,
          lga: r.lga || undefined,
          address: r.address || undefined,
          facultyId: r.facultyId,
          departmentId: r.departmentId,
          programmeId: r.programmeId,
          level: r.level,
          session: r.session,
          academicSession: r.session,
          currentSemester: db.settings?.currentSemester || 1,
          cgpa: 0,
          gpa: 0,
          academicStatus: 'Good Standing',
          status: r.status,
          isActive: r.status === 'Active',
          isSuspended: r.status === 'Suspended',
          isRegistered: true,
          registrationStatus: 'approved',
          registrationReviewedBy: actor.fullName,
          registrationReviewedAt: now,
          createdAt: now,
          updatedAt: now,
          academicHistoryLog: [
            {
              id: `sh-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              type: 'registration',
              summary: `Imported into ${r.programmeLabel} (${r.level} Level, ${r.session}) from ${fileName}`,
              actor: actor.fullName,
              timestamp: now
            }
          ]
        };
        db.students.push(newStudent);
        inserted.push(newStudent);
      }

      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Imported Student Records',
        'Student Management',
        `Imported ${inserted.length} validated student(s) from "${fileName}" (${skippedCount} duplicate/invalid row(s) skipped without overwriting existing records)`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({
        success: true,
        importedCount: inserted.length,
        skippedCount,
        message: `Successfully imported ${inserted.length} student record(s).`
      });
    }
  );

  // ======================================================
  // 2. INDIVIDUAL STUDENT CRUD, PHOTO, STATUS & HISTORY
  // ======================================================

  app.get(
    '/api/super-admin/students/:id',
    requirePermission('student_records', 'view'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const db = getDatabase();
      const student = (db.students || []).find((s) => s.id === id);
      if (!student) {
        return res.status(404).json({ error: 'Student record not found.' });
      }

      const enriched = enrichStudentRecord(student, db);
      const matricLower = (student.matricNumber || '').trim().toLowerCase();
      const emailLower = (student.email || '').trim().toLowerCase();

      const admissionRecord =
        (db.applicants || []).find(
          (a) =>
            (student.applicationNumber && a.applicationNumber === student.applicationNumber) ||
            (a.userId && a.userId === student.userId) ||
            (emailLower && a.email?.toLowerCase() === emailLower)
        ) || null;

      const courseRegistrations = (db.courseRegistrations || []).filter((cr) => cr.studentId === student.id);
      const results = (db.results || []).filter(
        (r) => r.studentId === student.id || (matricLower && r.matricNumber?.toLowerCase() === matricLower)
      );
      const examAttempts = (db.examAttempts || [])
        .filter((a) => a.studentId === student.id || (matricLower && a.matricNumber?.toLowerCase() === matricLower))
        .map((a) => {
          const exam = (db.cbtExams || []).find((e) => e.id === a.examId);
          return {
            ...a,
            examTitle: exam?.title || a.examId,
            courseCode: exam?.courseCode || '',
            courseTitle: exam?.courseTitle || ''
          };
        });

      const transcripts = (db.transcripts || []).filter(
        (t) => t.studentId === student.id || (matricLower && t.matricNumber?.toLowerCase() === matricLower)
      );
      const practicalPostings = (db.practicalPostings || []).filter(
        (p) => matricLower && p.registrationNo?.toLowerCase() === matricLower
      );
      const clinicalPostings = (db.clinicalPostings || []).filter((cp) => cp.studentId === student.id);

      const distinctSessions = Array.from(
        new Set(
          [
            enriched.session,
            ...courseRegistrations.map((cr) => cr.session),
            ...results.map((r) => r.session),
            ...practicalPostings.map((p) => p.academicSession)
          ].filter(Boolean)
        )
      );

      const distinctLevels = Array.from(
        new Set(
          [
            student.level,
            ...courseRegistrations.map((cr) => cr.level),
            ...results.map((r) => r.level)
          ].filter((v) => typeof v === 'number' && v > 0)
        )
      ).sort((a, b) => a - b);

      const auditEvents = (db.auditLogs || [])
        .filter((log) => {
          const d = (log.details || '').toLowerCase();
          return (
            (matricLower && d.includes(matricLower)) ||
            (emailLower && d.includes(emailLower)) ||
            d.includes(student.id.toLowerCase())
          );
        })
        .slice(0, 60);

      res.json({
        success: true,
        student: enriched,
        academicHistory: {
          admissionRecord,
          courseRegistrations,
          results,
          examAttempts,
          transcripts,
          practicalPostings,
          clinicalPostings,
          sessionsAttended: distinctSessions,
          levelsAttended: distinctLevels,
          activityLog: student.academicHistoryLog || [],
          auditEvents
        }
      });
    }
  );

  app.post(
    '/api/super-admin/students',
    requirePermission('student_records', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        firstName,
        lastName,
        otherNames,
        fullName,
        matricNumber,
        autoGenerateMatric,
        email,
        phone,
        gender = 'Female',
        dob,
        stateOfOrigin,
        lga,
        address,
        passportUrl,
        programmeId,
        departmentId,
        level = 100,
        session,
        status = 'Active',
        registrationStatus = 'approved'
      } = req.body || {};

      const name = composeStudentFullName({ fullName, firstName, lastName, otherNames });
      if (!name.fullName || name.fullName.length < 3) {
        return res.status(400).json({ error: 'Student first and last name (minimum 3 characters) are required.' });
      }

      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Please provide a valid student email address.' });
      }

      const prog = (db.programmes || []).find((p) => p.id === programmeId);
      if (!prog) {
        return res.status(400).json({ error: 'Please select a valid accredited course/programme.' });
      }

      const dept =
        (departmentId && (db.departments || []).find((d) => d.id === departmentId)) ||
        (db.departments || []).find((d) => d.id === prog.departmentId);
      if (!dept) {
        return res.status(400).json({ error: 'Selected department does not exist.' });
      }

      const parsedLevel = Number(level);
      if (!parsedLevel || parsedLevel < 100) {
        return res.status(400).json({ error: 'Select a valid academic level (e.g., 100, 200, 300).' });
      }

      const cleanSession =
        typeof session === 'string' && session.trim()
          ? session.trim()
          : db.settings?.currentSession || '2025/2026';

      const photoCheck = isValidPassportPhoto(passportUrl);
      if (!photoCheck.ok) {
        return res.status(400).json({ error: photoCheck.error });
      }

      const existingMatrics = collectExistingMatricSet(db);
      let finalMatric = typeof matricNumber === 'string' ? matricNumber.trim() : '';
      if (!finalMatric && autoGenerateMatric !== false) {
        finalMatric = generateNextMatricNumber(db, prog.code, cleanSession);
      }
      if (!finalMatric) {
        return res.status(400).json({ error: 'Student registration / matric number is required.' });
      }
      if (existingMatrics.has(finalMatric.toLowerCase())) {
        return res.status(409).json({
          code: 'DUPLICATE_MATRIC_NUMBER',
          error: `Duplicate registration number detected: "${finalMatric}" is already assigned.`
        });
      }

      const duplicateEmail = (db.students || []).find((s) => s.email.trim().toLowerCase() === cleanEmail);
      if (duplicateEmail) {
        return res.status(409).json({
          code: 'DUPLICATE_EMAIL',
          error: `A student record with email "${cleanEmail}" already exists (${duplicateEmail.matricNumber}).`
        });
      }

      const now = new Date().toISOString();
      const normalizedStatus: Student['status'] =
        status === 'Inactive' || status === 'Suspended' || status === 'Graduated' || status === 'Withdrawn'
          ? status
          : 'Active';

      const newStudent: Student = {
        id: `std-${Date.now()}`,
        userId: `usr-student-${Date.now()}`,
        matricNumber: finalMatric,
        fullName: name.fullName,
        firstName: name.firstName,
        lastName: name.lastName,
        otherNames: name.otherNames || undefined,
        email: cleanEmail,
        phone: typeof phone === 'string' ? phone.trim() : '',
        phoneNumber: typeof phone === 'string' ? phone.trim() : '',
        gender: gender === 'Male' ? 'Male' : 'Female',
        dob: typeof dob === 'string' ? dob.trim() : undefined,
        stateOfOrigin: typeof stateOfOrigin === 'string' ? stateOfOrigin.trim() : undefined,
        lga: typeof lga === 'string' ? lga.trim() : undefined,
        address: typeof address === 'string' ? address.trim() : undefined,
        passportUrl: photoCheck.value || undefined,
        facultyId: prog.facultyId || dept.facultyId,
        departmentId: dept.id,
        programmeId: prog.id,
        level: parsedLevel,
        session: cleanSession,
        academicSession: cleanSession,
        currentSemester: db.settings?.currentSemester || 1,
        cgpa: 0,
        gpa: 0,
        academicStatus: 'Good Standing',
        status: normalizedStatus,
        isActive: normalizedStatus === 'Active',
        isSuspended: normalizedStatus === 'Suspended',
        isRegistered: registrationStatus === 'approved',
        registrationStatus:
          registrationStatus === 'pending' || registrationStatus === 'rejected' ? registrationStatus : 'approved',
        registrationReviewedBy: actor.fullName,
        registrationReviewedAt: now,
        createdAt: now,
        updatedAt: now,
        academicHistoryLog: [
          {
            id: `sh-${Date.now()}`,
            type: 'registration',
            summary: `Registered student (${finalMatric}) in ${prog.name}, ${parsedLevel} Level, ${cleanSession}`,
            actor: actor.fullName,
            timestamp: now
          }
        ]
      };

      db.students.push(newStudent);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created Student Record',
        'Student Management',
        `Registered student ${newStudent.fullName} (${newStudent.matricNumber}) in ${prog.code} (${parsedLevel} Level, ${cleanSession})`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({
        success: true,
        student: enrichStudentRecord(newStudent, db)
      });
    }
  );

  app.patch(
    '/api/super-admin/students/:id',
    requirePermission('student_records', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();

      const student = (db.students || []).find((s) => s.id === id);
      if (!student) {
        return res.status(404).json({ error: 'Student record not found.' });
      }

      const {
        firstName,
        lastName,
        otherNames,
        fullName,
        matricNumber,
        email,
        phone,
        gender,
        dob,
        stateOfOrigin,
        lga,
        address,
        passportUrl,
        programmeId,
        departmentId,
        level,
        session,
        status,
        suspensionReason,
        registrationStatus,
        registrationNotes,
        academicStatus
      } = req.body || {};

      const changes: string[] = [];
      const now = new Date().toISOString();

      // Name update
      if (firstName !== undefined || lastName !== undefined || fullName !== undefined) {
        const composed = composeStudentFullName({
          fullName: fullName ?? student.fullName,
          firstName: firstName ?? student.firstName,
          lastName: lastName ?? student.lastName,
          otherNames: otherNames ?? student.otherNames
        });
        if (!composed.fullName || composed.fullName.length < 3) {
          return res.status(400).json({ error: 'Student name must be at least 3 characters.' });
        }
        if (composed.fullName !== student.fullName) {
          changes.push(`name updated to "${composed.fullName}"`);
          student.fullName = composed.fullName;
        }
        student.firstName = composed.firstName;
        student.lastName = composed.lastName;
        if (composed.otherNames) student.otherNames = composed.otherNames;
      }

      // Registration number update with strict duplicate detection
      if (matricNumber !== undefined) {
        const cleanMatric = typeof matricNumber === 'string' ? matricNumber.trim() : '';
        if (!cleanMatric) {
          return res.status(400).json({ error: 'Registration number cannot be empty.' });
        }
        if (cleanMatric.toLowerCase() !== (student.matricNumber || '').toLowerCase()) {
          const used = collectExistingMatricSet(db, student.id);
          if (used.has(cleanMatric.toLowerCase())) {
            return res.status(409).json({
              code: 'DUPLICATE_MATRIC_NUMBER',
              error: `Duplicate registration number detected: "${cleanMatric}" already belongs to another record.`
            });
          }
          const prevMatric = student.matricNumber;
          student.matricNumber = cleanMatric;
          changes.push(`registration number changed from ${prevMatric} to ${cleanMatric}`);
          appendStudentHistory(student, 'registration', `Registration number changed from ${prevMatric} to ${cleanMatric}`, actor.fullName);
        }
      }

      if (email !== undefined) {
        const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          return res.status(400).json({ error: 'Please provide a valid email address.' });
        }
        if (cleanEmail !== student.email.toLowerCase()) {
          const emailDup = (db.students || []).find((s) => s.id !== student.id && s.email.toLowerCase() === cleanEmail);
          if (emailDup) {
            return res.status(409).json({
              code: 'DUPLICATE_EMAIL',
              error: `Email "${cleanEmail}" is already registered to ${emailDup.fullName}.`
            });
          }
          student.email = cleanEmail;
          changes.push('email updated');
        }
      }

      if (phone !== undefined) {
        const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
        if (cleanPhone !== (student.phone || '')) {
          student.phone = cleanPhone;
          student.phoneNumber = cleanPhone;
          changes.push('phone updated');
        }
      }

      if (gender === 'Male' || gender === 'Female') {
        student.gender = gender;
      }
      if (dob !== undefined) student.dob = typeof dob === 'string' ? dob.trim() : '';
      if (stateOfOrigin !== undefined) student.stateOfOrigin = typeof stateOfOrigin === 'string' ? stateOfOrigin.trim() : '';
      if (lga !== undefined) student.lga = typeof lga === 'string' ? lga.trim() : '';
      if (address !== undefined) student.address = typeof address === 'string' ? address.trim() : '';
      if (academicStatus !== undefined && typeof academicStatus === 'string') {
        student.academicStatus = academicStatus.trim();
      }

      if (passportUrl !== undefined) {
        const photoCheck = isValidPassportPhoto(passportUrl);
        if (!photoCheck.ok) {
          return res.status(400).json({ error: photoCheck.error });
        }
        if (photoCheck.value !== (student.passportUrl || '')) {
          student.passportUrl = photoCheck.value || undefined;
          changes.push('student photograph updated');
        }
      }

      if (programmeId !== undefined && programmeId !== student.programmeId) {
        const prog = (db.programmes || []).find((p) => p.id === programmeId);
        if (!prog) {
          return res.status(400).json({ error: 'Selected course/programme does not exist.' });
        }
        const oldProg = (db.programmes || []).find((p) => p.id === student.programmeId);
        student.programmeId = prog.id;
        student.programme = prog.name;
        student.facultyId = prog.facultyId;
        if (!departmentId) {
          student.departmentId = prog.departmentId;
        }
        changes.push(`course changed from ${oldProg?.code || student.programmeId} to ${prog.code}`);
        appendStudentHistory(student, 'course', `Course reassigned to ${prog.name} (${prog.code})`, actor.fullName);
      }

      if (departmentId !== undefined && departmentId !== student.departmentId) {
        const dept = (db.departments || []).find((d) => d.id === departmentId);
        if (!dept) {
          return res.status(400).json({ error: 'Selected department does not exist.' });
        }
        student.departmentId = dept.id;
        student.department = dept.name;
        student.facultyId = dept.facultyId;
        changes.push(`department assigned to ${dept.name}`);
        appendStudentHistory(student, 'course', `Department changed to ${dept.name}`, actor.fullName);
      }

      if (level !== undefined && Number(level) !== student.level) {
        const parsedLvl = Number(level);
        if (!parsedLvl || parsedLvl < 100) {
          return res.status(400).json({ error: 'Select a valid academic level.' });
        }
        const oldLvl = student.level;
        student.level = parsedLvl;
        changes.push(`level changed from ${oldLvl} to ${parsedLvl}`);
        appendStudentHistory(student, 'level', `Academic level updated from ${oldLvl} Level to ${parsedLvl} Level`, actor.fullName);
      }

      if (session !== undefined && typeof session === 'string' && session.trim() && session.trim() !== (student.session || student.academicSession)) {
        const nextSess = session.trim();
        const prevSess = student.session || student.academicSession || 'Unspecified';
        student.session = nextSess;
        student.academicSession = nextSess;
        student.currentSession = nextSess;
        changes.push(`session updated to ${nextSess}`);
        appendStudentHistory(student, 'session', `Academic session updated from ${prevSess} to ${nextSess}`, actor.fullName);
      }

      if (status !== undefined) {
        const validStatuses = ['Active', 'Inactive', 'Suspended', 'Graduated', 'Withdrawn'];
        if (!validStatuses.includes(status)) {
          return res.status(400).json({ error: 'Invalid student status value.' });
        }
        if (status !== getEffectiveStudentStatus(student)) {
          student.status = status;
          student.isActive = status === 'Active';
          student.isSuspended = status === 'Suspended';
          if (status === 'Suspended') {
            student.suspensionReason =
              typeof suspensionReason === 'string' && suspensionReason.trim()
                ? suspensionReason.trim().slice(0, 300)
                : 'Suspended by Super Administrator';
            student.suspendedAt = now;
            student.suspendedBy = actor.email;
            changes.push(`suspended (${student.suspensionReason})`);
            appendStudentHistory(student, 'status', `Student account suspended: ${student.suspensionReason}`, actor.fullName);
          } else {
            student.suspensionReason = undefined;
            student.suspendedAt = undefined;
            student.suspendedBy = undefined;
            changes.push(`status changed to ${status}`);
            appendStudentHistory(student, 'status', `Student status changed to ${status}`, actor.fullName);
          }
        }
      }

      if (registrationStatus !== undefined) {
        if (!['pending', 'approved', 'rejected'].includes(registrationStatus)) {
          return res.status(400).json({ error: 'Invalid registration status.' });
        }
        if (registrationStatus !== student.registrationStatus || registrationNotes !== undefined) {
          student.registrationStatus = registrationStatus;
          student.isRegistered = registrationStatus === 'approved';
          student.registrationReviewedBy = actor.fullName;
          student.registrationReviewedAt = now;
          if (typeof registrationNotes === 'string') student.registrationNotes = registrationNotes.trim();
          changes.push(`registration ${registrationStatus}`);
          appendStudentHistory(
            student,
            'registration',
            `Registration marked as ${registrationStatus}${student.registrationNotes ? ` (${student.registrationNotes})` : ''}`,
            actor.fullName
          );
        }
      }

      if (changes.length > 0 && !changes.some((c) => c.includes('registration') || c.includes('level') || c.includes('session') || c.includes('course') || c.includes('status') || c.includes('suspended'))) {
        appendStudentHistory(student, 'profile', `Profile updated: ${changes.join('; ')}`, actor.fullName);
      }

      student.updatedAt = now;
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Student Record',
        'Student Management',
        `Updated ${student.fullName} (${student.matricNumber}): ${changes.join('; ') || 'saved profile'}`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        student: enrichStudentRecord(student, db)
      });
    }
  );

  app.post(
    '/api/super-admin/students/:id/registration-review',
    requirePermission('student_registration', 'approve'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { decision, notes } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      const student = (db.students || []).find((s) => s.id === id);
      if (!student) {
        return res.status(404).json({ error: 'Student record not found.' });
      }
      if (decision !== 'approved' && decision !== 'rejected' && decision !== 'pending') {
        return res.status(400).json({ error: 'Decision must be approved, rejected, or pending.' });
      }

      const now = new Date().toISOString();
      student.registrationStatus = decision;
      student.isRegistered = decision === 'approved';
      student.registrationReviewedBy = actor.fullName;
      student.registrationReviewedAt = now;
      student.registrationNotes = typeof notes === 'string' ? notes.trim().slice(0, 300) : undefined;
      student.updatedAt = now;

      appendStudentHistory(
        student,
        'registration',
        `Registration ${decision} by ${actor.fullName}${student.registrationNotes ? ` — ${student.registrationNotes}` : ''}`,
        actor.fullName
      );
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        `Student Registration ${decision.toUpperCase()}`,
        'Student Registration',
        `Marked registration ${decision} for ${student.fullName} (${student.matricNumber})`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        student: enrichStudentRecord(student, db)
      });
    }
  );

  // ======================================================
  // 3. ACADEMIC OVERVIEW, COURSE, DEPARTMENT, LEVEL & SESSION CONTROL
  // ======================================================

  app.get(
    '/api/super-admin/academic/overview',
    requirePermission('course_management', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();

      const courses = (db.courses || []).map((course) => {
        const dept = (db.departments || []).find((d) => d.id === course.departmentId);
        const prog = (db.programmes || []).find((p) => p.id === course.programmeId);
        const refs = getCourseAcademicReferences(course.id, db);
        const directRegistrations = (db.courseRegistrations || []).filter((cr) => cr.courseId === course.id);
        const uniqueEnrolledIds = new Set(directRegistrations.map((cr) => cr.studentId));
        return {
          ...course,
          isActive: course.isActive !== false,
          departmentName: dept?.name || 'Unassigned',
          departmentCode: dept?.code || '',
          programmeName: prog?.name || 'Unassigned',
          programmeCode: prog?.code || '',
          enrolledCount: uniqueEnrolledIds.size,
          hasAcademicRecords: refs.totalCount > 0,
          academicReferences: refs
        };
      });

      const departments = (db.departments || []).map((dept) => {
        const fac = (db.faculties || []).find((f) => f.id === dept.facultyId);
        const deptCourses = (db.courses || []).filter((c) => c.departmentId === dept.id);
        const deptProgs = (db.programmes || []).filter((p) => p.departmentId === dept.id);
        const progIds = new Set(deptProgs.map((p) => p.id));
        const deptStudents = (db.students || []).filter(
          (s) => s.departmentId === dept.id || progIds.has(s.programmeId)
        );
        return {
          ...dept,
          isActive: dept.isActive !== false && dept.status !== 'inactive',
          status: dept.status || (dept.isActive === false ? 'inactive' : 'active'),
          facultyName: fac?.name || '',
          courseCount: deptCourses.length,
          programmeCount: deptProgs.length,
          studentCount: deptStudents.length
        };
      });

      const academicLevels = (db.academicLevels || [])
        .slice()
        .sort((a, b) => a.level - b.level)
        .map((lvl) => ({
          ...lvl,
          studentCount: (db.students || []).filter((s) => s.level === lvl.level).length,
          courseCount: (db.courses || []).filter((c) => c.level === lvl.level).length
        }));

      const academicSessions = (db.academicSessions || []).map((sess) => {
        const studentsInSess = (db.students || []).filter(
          (s) => (s.session || s.academicSession || s.currentSession) === sess.name
        );
        const regStudentIds = new Set(
          (db.courseRegistrations || [])
            .filter((cr) => cr.session === sess.name)
            .map((cr) => cr.studentId)
        );
        studentsInSess.forEach((s) => regStudentIds.add(s.id));

        const resultsCount = (db.results || []).filter((r) => r.session === sess.name).length;
        const startYear = sess.startDate ? sess.startDate.slice(0, 4) : '';
        const endYear = sess.endDate ? sess.endDate.slice(0, 4) : '';
        const examCount = (db.cbtExams || []).filter((ex) => {
          const exYear = (ex.startDate || '').slice(0, 4);
          return sess.isCurrent || (startYear && exYear === startYear) || (endYear && exYear === endYear);
        }).length;

        return {
          ...sess,
          registeredStudentsCount: regStudentIds.size,
          examCount,
          resultsCount
        };
      });

      res.json({
        success: true,
        currentSession: db.settings?.currentSession || '2025/2026',
        currentSemester: db.settings?.currentSemester || 1,
        faculties: db.faculties || [],
        departments,
        programmes: db.programmes || [],
        courses,
        academicLevels,
        academicSessions,
        staff: (db.staff || []).map((st) => ({
          id: st.id,
          fullName: st.fullName,
          departmentId: st.departmentId,
          designation: st.designation
        }))
      });
    }
  );

  app.get(
    '/api/super-admin/courses/:id/enrolled',
    requirePermission('course_management', 'view'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const db = getDatabase();
      const course = (db.courses || []).find((c) => c.id === id);
      if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
      }

      const regMap = new Map<string, { status: string; session: string; registeredAt: string }>();
      for (const cr of db.courseRegistrations || []) {
        if (cr.courseId === id) {
          regMap.set(cr.studentId, {
            status: cr.status,
            session: cr.session,
            registeredAt: cr.registeredAt
          });
        }
      }

      const enrolled = (db.students || [])
        .filter((s) => regMap.has(s.id))
        .map((s) => ({
          ...enrichStudentRecord(s, db),
          courseRegistration: regMap.get(s.id)
        }));

      res.json({
        success: true,
        course,
        enrolled
      });
    }
  );

  app.post(
    '/api/super-admin/courses',
    requirePermission('course_management', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        code,
        title,
        creditUnits = 2,
        departmentId,
        programmeId,
        level = 100,
        semester = 1,
        courseType = 'Core',
        lecturerName,
        description,
        isActive = true
      } = req.body || {};

      const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
      const cleanTitle = typeof title === 'string' ? title.trim() : '';
      if (!cleanCode || cleanCode.length < 3 || !cleanTitle || cleanTitle.length < 3) {
        return res.status(400).json({ error: 'Course code and course title are required.' });
      }

      const dept = (db.departments || []).find((d) => d.id === departmentId);
      if (!dept) {
        return res.status(400).json({ error: 'Please select a valid department.' });
      }

      const prog = programmeId ? (db.programmes || []).find((p) => p.id === programmeId) : (db.programmes || []).find((p) => p.departmentId === dept.id);
      if (!prog) {
        return res.status(400).json({ error: 'Please select a valid programme for this course.' });
      }

      const dup = (db.courses || []).find(
        (c) => c.code.trim().toUpperCase() === cleanCode && c.programmeId === prog.id
      );
      if (dup) {
        return res.status(409).json({
          error: `Course code "${cleanCode}" already exists in programme ${prog.code}.`
        });
      }

      const parsedUnits = Number(creditUnits);
      if (!Number.isFinite(parsedUnits) || parsedUnits < 1 || parsedUnits > 12) {
        return res.status(400).json({ error: 'Credit units must be between 1 and 12.' });
      }

      const newCourse: Course = {
        id: `crs-${Date.now()}`,
        code: cleanCode,
        title: cleanTitle,
        creditUnits: parsedUnits,
        departmentId: dept.id,
        programmeId: prog.id,
        level: Number(level) || 100,
        semester: Number(semester) === 2 ? 2 : 1,
        courseType: String(courseType || 'Core'),
        isElective: String(courseType).toLowerCase() === 'elective',
        isActive: Boolean(isActive),
        lecturerName: typeof lecturerName === 'string' ? lecturerName.trim() : undefined,
        description: typeof description === 'string' ? description.trim() : undefined
      };

      db.courses.push(newCourse);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created Course',
        'Academic Management',
        `Added course ${newCourse.code} — ${newCourse.title} (${newCourse.level} Level, ${dept.name})`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, course: newCourse });
    }
  );

  app.patch(
    '/api/super-admin/courses/:id',
    requirePermission('course_management', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const course = (db.courses || []).find((c) => c.id === id);
      if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
      }

      const {
        code,
        title,
        creditUnits,
        departmentId,
        programmeId,
        level,
        semester,
        courseType,
        lecturerName,
        description,
        isActive
      } = req.body || {};

      if (code !== undefined) {
        const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
        if (!cleanCode || cleanCode.length < 3) {
          return res.status(400).json({ error: 'Course code must be at least 3 characters.' });
        }
        course.code = cleanCode;
      }
      if (title !== undefined) {
        const cleanTitle = typeof title === 'string' ? title.trim() : '';
        if (!cleanTitle || cleanTitle.length < 3) {
          return res.status(400).json({ error: 'Course title must be at least 3 characters.' });
        }
        course.title = cleanTitle;
      }
      if (creditUnits !== undefined) {
        const units = Number(creditUnits);
        if (!Number.isFinite(units) || units < 1 || units > 12) {
          return res.status(400).json({ error: 'Credit units must be between 1 and 12.' });
        }
        course.creditUnits = units;
      }
      if (departmentId !== undefined) {
        const dept = (db.departments || []).find((d) => d.id === departmentId);
        if (!dept) return res.status(400).json({ error: 'Selected department does not exist.' });
        course.departmentId = dept.id;
      }
      if (programmeId !== undefined) {
        const prog = (db.programmes || []).find((p) => p.id === programmeId);
        if (!prog) return res.status(400).json({ error: 'Selected programme does not exist.' });
        course.programmeId = prog.id;
      }
      if (level !== undefined) {
        const lvl = Number(level);
        if (!lvl || lvl < 100) return res.status(400).json({ error: 'Invalid academic level.' });
        course.level = lvl;
      }
      if (semester !== undefined) {
        course.semester = Number(semester) === 2 ? 2 : 1;
      }
      if (courseType !== undefined) {
        course.courseType = String(courseType);
        course.isElective = String(courseType).toLowerCase() === 'elective';
      }
      if (lecturerName !== undefined) {
        course.lecturerName = typeof lecturerName === 'string' ? lecturerName.trim() : undefined;
      }
      if (description !== undefined) {
        course.description = typeof description === 'string' ? description.trim() : undefined;
      }
      if (typeof isActive === 'boolean') {
        course.isActive = isActive;
      }

      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Course',
        'Academic Management',
        `Updated course ${course.code} — ${course.title} (${course.level} Level, Active: ${course.isActive !== false})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, course });
    }
  );

  app.delete(
    '/api/super-admin/courses/:id',
    requirePermission('course_management', 'delete'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { migrateToCourseId, confirmMigration } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      const idx = (db.courses || []).findIndex((c) => c.id === id);
      if (idx < 0) {
        return res.status(404).json({ error: 'Course not found.' });
      }
      const course = db.courses[idx];
      const refs = getCourseAcademicReferences(course.id, db);

      if (refs.totalCount > 0) {
        if (!migrateToCourseId || confirmMigration !== true) {
          return res.status(409).json({
            code: 'COURSE_HAS_ACADEMIC_RECORDS',
            error: `Cannot delete ${course.code} because it has ${refs.totalCount} linked academic record(s) (${refs.registrationsCount} registrations, ${refs.resultsCount} results, ${refs.cbtExamsCount} CBT exams, ${refs.attendanceCount} attendance logs). Deactivate it or supply a target course with explicit confirmation.`,
            references: refs
          });
        }
        const target = db.courses.find((c) => c.id === migrateToCourseId && c.id !== id);
        if (!target) {
          return res.status(400).json({ error: 'Valid replacement course for migration was not found.' });
        }

        // Safely migrate academic records before removal
        for (const cr of db.courseRegistrations || []) {
          if (cr.courseId === id) {
            cr.courseId = target.id;
            cr.courseCode = target.code;
            cr.courseTitle = target.title;
          }
        }
        for (const r of db.results || []) {
          if (r.courseId === id) {
            r.courseId = target.id;
            r.courseCode = target.code;
            r.courseTitle = target.title;
          }
        }
        for (const ex of db.cbtExams || []) {
          if (ex.courseId === id) {
            ex.courseId = target.id;
            ex.courseCode = target.code;
            ex.courseTitle = target.title;
          }
        }
        for (const att of db.attendanceRecords || []) {
          if (att.courseId === id) {
            att.courseId = target.id;
            att.courseCode = target.code;
            att.courseTitle = target.title;
          }
        }
      }

      db.courses.splice(idx, 1);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Removed Course',
        'Academic Management',
        `Removed course ${course.code}${refs.totalCount > 0 ? ` after migrating ${refs.totalCount} record(s) to ${migrateToCourseId}` : ''}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, message: `Course ${course.code} removed safely.` });
    }
  );

  // ======================================================
  // 4. DEPARTMENT MANAGEMENT
  // ======================================================

  app.post(
    '/api/super-admin/departments',
    requirePermission('department_management', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { code, name, facultyId, hodName, hodEmail, description, isActive = true } = req.body || {};

      const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
      const cleanName = typeof name === 'string' ? name.trim() : '';
      if (!cleanCode || cleanCode.length < 2 || !cleanName || cleanName.length < 3) {
        return res.status(400).json({ error: 'Department code and name are required.' });
      }

      const fac = (db.faculties || []).find((f) => f.id === facultyId) || db.faculties?.[0];
      if (!fac) {
        return res.status(400).json({ error: 'No faculty configured.' });
      }

      const dup = (db.departments || []).find(
        (d) => d.code.toLowerCase() === cleanCode.toLowerCase() || d.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (dup) {
        return res.status(409).json({ error: 'A department with this code or name already exists.' });
      }

      const newDept: Department = {
        id: `dept-${Date.now()}`,
        facultyId: fac.id,
        code: cleanCode,
        name: cleanName,
        hodName: typeof hodName === 'string' && hodName.trim() ? hodName.trim() : 'Acting HOD',
        hodEmail: typeof hodEmail === 'string' ? hodEmail.trim() : undefined,
        description: typeof description === 'string' ? description.trim() : '',
        isActive: Boolean(isActive),
        status: isActive ? 'active' : 'inactive'
      };

      db.departments.push(newDept);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created Department',
        'Academic Management',
        `Created department ${newDept.name} (${newDept.code}) under ${fac.name}`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, department: newDept });
    }
  );

  app.patch(
    '/api/super-admin/departments/:id',
    requirePermission('department_management', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const dept = (db.departments || []).find((d) => d.id === id);
      if (!dept) {
        return res.status(404).json({ error: 'Department not found.' });
      }

      const { code, name, facultyId, hodName, hodEmail, description, isActive, assignCourseIds } = req.body || {};

      if (code !== undefined) {
        const cleanCode = typeof code === 'string' ? code.trim().toUpperCase() : '';
        if (!cleanCode) return res.status(400).json({ error: 'Department code cannot be empty.' });
        dept.code = cleanCode;
      }
      if (name !== undefined) {
        const cleanName = typeof name === 'string' ? name.trim() : '';
        if (!cleanName) return res.status(400).json({ error: 'Department name cannot be empty.' });
        dept.name = cleanName;
      }
      if (facultyId !== undefined) {
        const fac = (db.faculties || []).find((f) => f.id === facultyId);
        if (!fac) return res.status(400).json({ error: 'Selected faculty does not exist.' });
        dept.facultyId = fac.id;
      }
      if (hodName !== undefined) dept.hodName = String(hodName).trim();
      if (hodEmail !== undefined) dept.hodEmail = String(hodEmail).trim();
      if (description !== undefined) dept.description = String(description).trim();
      if (typeof isActive === 'boolean') {
        dept.isActive = isActive;
        dept.status = isActive ? 'active' : 'inactive';
      }

      let assignedCount = 0;
      if (Array.isArray(assignCourseIds)) {
        const idSet = new Set(assignCourseIds.filter((x): x is string => typeof x === 'string'));
        for (const course of db.courses || []) {
          if (idSet.has(course.id) && course.departmentId !== dept.id) {
            course.departmentId = dept.id;
            assignedCount += 1;
          }
        }
      }

      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Department',
        'Academic Management',
        `Updated department ${dept.name} (${dept.code}, Status: ${dept.status})${assignedCount > 0 ? `, assigned ${assignedCount} course(s)` : ''}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, department: dept, assignedCount });
    }
  );

  // ======================================================
  // 5. ACADEMIC LEVEL MANAGEMENT & APPROVED PROGRESSION
  // ======================================================

  app.post(
    '/api/super-admin/academic-levels',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        level,
        name,
        description = '',
        nextLevel = null,
        minCreditsForProgression = 24,
        minCgpaForProgression = 1.5,
        isActive = true
      } = req.body || {};

      const lvlNum = Number(level);
      if (!Number.isInteger(lvlNum) || lvlNum < 100 || lvlNum > 900) {
        return res.status(400).json({ error: 'Academic level must be a valid integer between 100 and 900.' });
      }
      if (!db.academicLevels) db.academicLevels = [];
      if (db.academicLevels.some((l) => l.level === lvlNum)) {
        return res.status(409).json({ error: `${lvlNum} Level already exists.` });
      }

      const created: AcademicLevelRecord = {
        id: `lvl-${lvlNum}`,
        level: lvlNum,
        name: typeof name === 'string' && name.trim() ? name.trim() : `${lvlNum} Level`,
        description: String(description || ''),
        nextLevel: nextLevel ? Number(nextLevel) : null,
        minCreditsForProgression: Number(minCreditsForProgression) || 24,
        minCgpaForProgression: Number(minCgpaForProgression) || 1.5,
        requiresApprovalWorkflow: true,
        isActive: Boolean(isActive),
        updatedAt: new Date().toISOString()
      };

      db.academicLevels.push(created);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created Academic Level',
        'Academic Management',
        `Created ${created.name} (min credits: ${created.minCreditsForProgression}, min CGPA: ${created.minCgpaForProgression})`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, level: created });
    }
  );

  app.patch(
    '/api/super-admin/academic-levels/:level',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const lvlNum = Number(req.params.level);
      const actor = getActor(req);
      const db = getDatabase();
      const record = (db.academicLevels || []).find((l) => l.level === lvlNum);
      if (!record) {
        return res.status(404).json({ error: 'Academic level not found.' });
      }

      const {
        name,
        description,
        nextLevel,
        minCreditsForProgression,
        minCgpaForProgression,
        isActive
      } = req.body || {};

      if (name !== undefined && String(name).trim()) record.name = String(name).trim();
      if (description !== undefined) record.description = String(description).trim();
      if (nextLevel !== undefined) record.nextLevel = nextLevel ? Number(nextLevel) : null;
      if (minCreditsForProgression !== undefined) record.minCreditsForProgression = Number(minCreditsForProgression);
      if (minCgpaForProgression !== undefined) record.minCgpaForProgression = Number(minCgpaForProgression);
      if (typeof isActive === 'boolean') record.isActive = isActive;
      record.requiresApprovalWorkflow = true; // Never allow unapproved auto-promotion
      record.updatedAt = new Date().toISOString();

      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Academic Level Rules',
        'Academic Management',
        `Updated progression rules for ${record.name} (Active: ${record.isActive}, Next: ${record.nextLevel ?? 'Graduation'})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, level: record });
    }
  );

  app.post(
    '/api/super-admin/academic-levels/promote',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { fromLevel, toLevel, studentIds, approvalReference, confirmProgression } = req.body || {};

      if (confirmProgression !== true) {
        return res.status(400).json({
          error: 'Student level progression requires explicit Super Admin approval confirmation.'
        });
      }
      if (!approvalReference || typeof approvalReference !== 'string' || !approvalReference.trim()) {
        return res.status(400).json({
          error: 'An approved Academic Board / Senate reference note is required to promote students.'
        });
      }
      if (!Array.isArray(studentIds) || studentIds.length === 0) {
        return res.status(400).json({ error: 'Select one or more eligible students to promote.' });
      }

      const fromNum = Number(fromLevel);
      const toNum = Number(toLevel);
      const targetLevelRec = (db.academicLevels || []).find((l) => l.level === toNum && l.isActive);
      if (!targetLevelRec) {
        return res.status(400).json({ error: `Destination level ${toNum} is not active or configured.` });
      }

      const promotedIds: string[] = [];
      for (const sid of studentIds) {
        const student = (db.students || []).find((s) => s.id === sid && s.level === fromNum);
        if (student && getEffectiveStudentStatus(student) === 'Active') {
          student.level = toNum;
          student.updatedAt = new Date().toISOString();
          appendStudentHistory(
            student,
            'level',
            `Approved level progression from ${fromNum} Level to ${toNum} Level (Ref: ${approvalReference.trim()})`,
            actor.fullName
          );
          promotedIds.push(student.id);
        }
      }

      if (promotedIds.length === 0) {
        return res.status(400).json({ error: 'No active students matched the selected source level.' });
      }

      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Approved Level Progression',
        'Academic Management',
        `Promoted ${promotedIds.length} student(s) from ${fromNum} Level to ${toNum} Level (Approval Ref: ${approvalReference.trim()})`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        promotedCount: promotedIds.length,
        promotedIds
      });
    }
  );

  // ======================================================
  // 6. ACADEMIC SESSION MANAGEMENT (PRESERVES HISTORICAL DATA)
  // ======================================================

  app.post(
    '/api/super-admin/academic-sessions',
    requirePermission('academic_session', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        name,
        startDate,
        endDate,
        currentSemester = 1,
        admissionOpen = false,
        courseRegistrationOpen = false,
        isActive = true,
        description = ''
      } = req.body || {};

      const cleanName = typeof name === 'string' ? name.trim() : '';
      if (!/^\d{4}\/\d{4}$/.test(cleanName)) {
        return res.status(400).json({
          error: 'Academic session name must follow YYYY/YYYY format (e.g., 2026/2027).'
        });
      }
      if (!db.academicSessions) db.academicSessions = [];
      if (db.academicSessions.some((s) => s.name.toLowerCase() === cleanName.toLowerCase())) {
        return res.status(409).json({ error: `Academic session "${cleanName}" already exists.` });
      }

      const now = new Date().toISOString();
      const created: AcademicSessionRecord = {
        id: `sess-${cleanName.replace(/[^a-zA-Z0-9]/g, '-')}`,
        name: cleanName,
        startDate: typeof startDate === 'string' && startDate ? startDate : `${cleanName.slice(0, 4)}-10-01`,
        endDate: typeof endDate === 'string' && endDate ? endDate : `${cleanName.slice(5, 9)}-08-31`,
        currentSemester: Number(currentSemester) === 2 ? 2 : 1,
        isCurrent: false, // Setting current session is an explicit governed step
        isActive: Boolean(isActive),
        admissionOpen: Boolean(admissionOpen),
        courseRegistrationOpen: Boolean(courseRegistrationOpen),
        description: String(description || ''),
        createdAt: now,
        updatedAt: now
      };

      db.academicSessions.push(created);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created Academic Session',
        'Academic Management',
        `Created academic session ${created.name} (${created.startDate} to ${created.endDate})`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, session: created });
    }
  );

  app.patch(
    '/api/super-admin/academic-sessions/:id',
    requirePermission('academic_session', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const sess = (db.academicSessions || []).find((s) => s.id === id);
      if (!sess) {
        return res.status(404).json({ error: 'Academic session not found.' });
      }

      const {
        startDate,
        endDate,
        currentSemester,
        admissionOpen,
        courseRegistrationOpen,
        isActive,
        isCurrent,
        description
      } = req.body || {};

      if (isCurrent === true && actor.role !== 'super_admin') {
        return res.status(403).json({
          code: 'UNAUTHORIZED_ROLE',
          error: 'Only an authorized Super Admin may switch the institution current academic session.'
        });
      }

      if (startDate !== undefined) sess.startDate = String(startDate);
      if (endDate !== undefined) sess.endDate = String(endDate);
      if (currentSemester !== undefined) sess.currentSemester = Number(currentSemester) === 2 ? 2 : 1;
      if (typeof admissionOpen === 'boolean') sess.admissionOpen = admissionOpen;
      if (typeof courseRegistrationOpen === 'boolean') sess.courseRegistrationOpen = courseRegistrationOpen;
      if (typeof isActive === 'boolean') {
        if (sess.isCurrent && isActive === false) {
          return res.status(400).json({
            error: 'Cannot deactivate the active current session. Switch current session first.'
          });
        }
        sess.isActive = isActive;
      }
      if (description !== undefined) sess.description = String(description);

      let switchedCurrent = false;
      if (isCurrent === true && !sess.isCurrent) {
        // Switch active institutional session WITHOUT modifying or overwriting historical records
        for (const item of db.academicSessions || []) {
          item.isCurrent = item.id === sess.id;
        }
        sess.isActive = true;
        db.settings.currentSession = sess.name;
        db.settings.currentSemester = sess.currentSemester;
        db.settings.admissionOpen = sess.admissionOpen;
        db.settings.courseRegistrationOpen = sess.courseRegistrationOpen;
        switchedCurrent = true;
      } else if (sess.isCurrent) {
        db.settings.currentSemester = sess.currentSemester;
        db.settings.admissionOpen = sess.admissionOpen;
        db.settings.courseRegistrationOpen = sess.courseRegistrationOpen;
      }

      sess.updatedAt = new Date().toISOString();
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        switchedCurrent ? 'Switched Current Academic Session' : 'Updated Academic Session',
        'Academic Management',
        switchedCurrent
          ? `Set current institutional session to ${sess.name} (Semester ${sess.currentSemester}); historical records preserved`
          : `Updated session ${sess.name} (Active: ${sess.isActive}, Semester: ${sess.currentSemester})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, session: sess, switchedCurrent });
    }
  );

  app.get(
    '/api/super-admin/academic-sessions/:id/records',
    requirePermission('academic_session', 'view'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const db = getDatabase();
      const sess = (db.academicSessions || []).find((s) => s.id === id);
      if (!sess) {
        return res.status(404).json({ error: 'Academic session not found.' });
      }

      const students = (db.students || [])
        .filter((s) => (s.session || s.academicSession || s.currentSession) === sess.name)
        .map((s) => enrichStudentRecord(s, db));

      const startYear = sess.startDate ? sess.startDate.slice(0, 4) : '';
      const endYear = sess.endDate ? sess.endDate.slice(0, 4) : '';
      const exams = (db.cbtExams || [])
        .filter((ex) => {
          const exYear = (ex.startDate || '').slice(0, 4);
          return sess.isCurrent || (startYear && exYear === startYear) || (endYear && exYear === endYear);
        })
        .map((ex) => ({
          id: ex.id,
          title: ex.title,
          courseCode: ex.courseCode,
          courseTitle: ex.courseTitle,
          startDate: ex.startDate,
          endDate: ex.endDate,
          isPublished: ex.isPublished,
          attemptsCount: (db.examAttempts || []).filter((a) => a.examId === ex.id).length
        }));

      res.json({
        success: true,
        session: sess,
        students,
        exams
      });
    }
  );
}
