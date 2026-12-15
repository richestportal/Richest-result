import crypto from 'crypto';
import { Express, Request, Response } from 'express';
import {
  CBTActiveSession,
  CBTExam,
  CBTExamCategoryConfig,
  CBTExamEvent,
  CBTExamSettings,
  CBTExamStatus,
  CBTOfflinePackageRecord,
  CBTQuestion,
  CBTQuestionType,
  CBTStudentGroup,
  ExamAttempt,
  Student,
  User
} from '../src/types';
import { addAuditLog, DatabaseSchema, getDatabase, saveDatabase } from './db';
import { requirePermission, requireSuperAdmin, verifyAdminSessionRequest } from './super_admin_auth';
import { buildCsvBuffer, buildXlsxBuffer, parseCsvText, parseXlsxBuffer } from './spreadsheet';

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

function appendCbtEvent(
  db: DatabaseSchema,
  event: Omit<CBTExamEvent, 'id' | 'timestamp'>
): CBTExamEvent {
  if (!Array.isArray(db.cbtEvents)) db.cbtEvents = [];
  const created: CBTExamEvent = {
    ...event,
    id: `cbtev-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    timestamp: new Date().toISOString()
  };
  db.cbtEvents.unshift(created);
  if (db.cbtEvents.length > 1000) {
    db.cbtEvents.length = 1000;
  }
  return created;
}

function isValidQuestionImageUrl(value: unknown): { ok: boolean; value: string; error?: string } {
  if (value === undefined || value === null || value === '') {
    return { ok: true, value: '' };
  }
  if (typeof value !== 'string') {
    return { ok: false, value: '', error: 'Question image must be a valid URL or image data URI.' };
  }
  const trimmed = value.trim();
  if (!trimmed) return { ok: true, value: '' };
  if (trimmed.length > 900_000) {
    return { ok: false, value: '', error: 'Question image exceeds maximum size (~650 KB).' };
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
    // invalid
  }
  return {
    ok: false,
    value: '',
    error: 'Invalid image format. Upload PNG/JPG/WEBP or use an http(s) URL.'
  };
}

export function sanitizeQuestionsForStudent(
  questions: CBTQuestion[],
  questionOrder?: string[],
  optionOrderMap?: Record<string, number[]>
) {
  const byId = new Map<string, CBTQuestion>();
  for (const q of questions || []) {
    byId.set(q.id, q);
  }
  const ordered: CBTQuestion[] =
    Array.isArray(questionOrder) && questionOrder.length > 0
      ? questionOrder.map((id) => byId.get(id)).filter(Boolean) as CBTQuestion[]
      : [...(questions || [])];

  // Append any newly added question missing from order
  for (const q of questions || []) {
    if (!ordered.some((item) => item.id === q.id)) ordered.push(q);
  }

  return ordered.map((q) => {
    const perm = optionOrderMap?.[q.id];
    const displayOptions =
      Array.isArray(perm) && perm.length === (q.options || []).length
        ? perm.map((origIdx) => q.options[origIdx])
        : [...(q.options || [])];

    return {
      id: q.id,
      questionText: q.questionText,
      questionType: q.questionType,
      options: displayOptions,
      marks: q.marks || 1,
      topic: q.topic || undefined,
      imageUrl: q.imageUrl || undefined
    };
  });
}

export function getExamWindowRange(exam: CBTExam): { startMs: number; endMs: number } {
  const startRaw = exam.startDate || (exam.examDate ? `${exam.examDate}T${exam.startTime || '00:00'}:00Z` : '');
  const endRaw = exam.endDate || (exam.examDate ? `${exam.examDate}T${exam.endTime || '23:59'}:59Z` : '');
  const startMs = startRaw ? Date.parse(startRaw) : NaN;
  const endMs = endRaw ? Date.parse(endRaw) : NaN;
  return {
    startMs: Number.isFinite(startMs) ? startMs : 0,
    endMs: Number.isFinite(endMs) ? endMs : Number.MAX_SAFE_INTEGER
  };
}

export function getEffectiveExamStatus(exam: CBTExam): CBTExamStatus {
  if (exam.status === 'cancelled') return 'cancelled';
  if (exam.status === 'archived') return 'archived';
  if (exam.status === 'paused' || exam.isActive === false) return 'paused';
  if (!exam.isPublished || exam.status === 'draft') return 'draft';

  const now = Date.now();
  const { startMs, endMs } = getExamWindowRange(exam);
  if (now > endMs) return 'completed';
  if (now < startMs) return 'scheduled';
  return 'active';
}

export function isStudentEligibleForExam(
  student: Student,
  exam: CBTExam,
  db: DatabaseSchema
): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (student.isSuspended || student.status === 'Suspended' || student.status === 'Withdrawn' || student.status === 'Inactive' || student.isActive === false) {
    reasons.push(`Account status is ${student.status || 'Inactive'}.`);
  }

  const rules = exam.assignmentRules;
  if (!rules) {
    return { eligible: reasons.length === 0, reasons };
  }

  if (rules.requireRegistered && student.isRegistered === false && student.registrationStatus !== 'approved') {
    reasons.push('Student registration is pending approval.');
  }
  if (rules.requireFeeClearance && student.isFeeCleared === false) {
    reasons.push('Student fee clearance is incomplete.');
  }

  const explicitIds = rules.explicitStudentIds || [];
  const groupIds = rules.approvedGroupIds || [];
  const studentInExplicit = explicitIds.includes(student.id);
  let studentInGroup = false;
  if (groupIds.length > 0) {
    const groups = (db.cbtStudentGroups || []).filter(
      (g) => g.isApproved && groupIds.includes(g.id)
    );
    studentInGroup = groups.some((g) => g.studentIds.includes(student.id));
  }

  if (explicitIds.length > 0 || groupIds.length > 0) {
    if (!studentInExplicit && !studentInGroup) {
      // Fall back to criteria match only if both explicit/group are empty; here at least one was configured
      const hasBroadCriteria =
        (rules.departmentIds?.length || 0) > 0 ||
        (rules.levels?.length || 0) > 0 ||
        (rules.courseIds?.length || 0) > 0;
      if (!hasBroadCriteria) {
        reasons.push('Student is not assigned to the approved examination cohort or group.');
      }
    }
  }

  if ((rules.departmentIds?.length || 0) > 0 && !studentInExplicit && !studentInGroup) {
    const studentDept = student.departmentId || (db.programmes || []).find((p) => p.id === student.programmeId)?.departmentId || '';
    if (!studentDept || !rules.departmentIds.includes(studentDept)) {
      reasons.push('Student department does not match examination assignment.');
    }
  }

  if ((rules.levels?.length || 0) > 0 && !studentInExplicit && !studentInGroup) {
    if (!rules.levels.includes(Number(student.level))) {
      reasons.push(`Academic level (${student.level}L) is outside assigned exam levels.`);
    }
  }

  if ((rules.sessions?.length || 0) > 0 && !studentInExplicit && !studentInGroup) {
    const stSession = student.session || student.academicSession || db.settings?.currentSession || '';
    if (stSession && !rules.sessions.includes(stSession)) {
      reasons.push(`Academic session (${stSession}) does not match assigned session.`);
    }
  }

  if ((rules.courseIds?.length || 0) > 0 && !studentInExplicit && !studentInGroup) {
    const hasReg = (db.courseRegistrations || []).some(
      (cr) => cr.studentId === student.id && rules.courseIds.includes(cr.courseId) && cr.status !== 'dropped'
    );
    const progCourses = (db.courses || []).filter(
      (c) => rules.courseIds.includes(c.id) && (c.programmeId === student.programmeId || c.departmentId === student.departmentId)
    );
    if (!hasReg && progCourses.length === 0) {
      reasons.push('Student is not registered or enrolled for the assigned course.');
    }
  }

  return { eligible: reasons.length === 0, reasons };
}

function detectScheduleConflicts(
  candidate: {
    id?: string;
    startDate: string;
    endDate: string;
    departmentId?: string;
    level?: number;
    session?: string;
    courseId?: string;
    assignmentRules?: CBTExam['assignmentRules'];
  },
  db: DatabaseSchema
) {
  const cStart = Date.parse(candidate.startDate);
  const cEnd = Date.parse(candidate.endDate);
  if (!Number.isFinite(cStart) || !Number.isFinite(cEnd)) return [];

  const conflicts: Array<{
    examId: string;
    title: string;
    courseCode: string;
    startDate: string;
    endDate: string;
    overlapReason: string;
  }> = [];

  for (const existing of db.cbtExams || []) {
    if (candidate.id && existing.id === candidate.id) continue;
    if (existing.status === 'cancelled' || existing.status === 'archived') continue;

    const { startMs, endMs } = getExamWindowRange(existing);
    const overlapsTime = cStart < endMs && cEnd > startMs;
    if (!overlapsTime) continue;

    const candDepts = new Set(candidate.assignmentRules?.departmentIds || (candidate.departmentId ? [candidate.departmentId] : []));
    const exDepts = new Set(existing.assignmentRules?.departmentIds || (existing.departmentId ? [existing.departmentId] : []));
    const candLevels = new Set(candidate.assignmentRules?.levels || (candidate.level ? [candidate.level] : []));
    const exLevels = new Set(existing.assignmentRules?.levels || (existing.level ? [existing.level] : []));

    const sharedDept = Array.from(candDepts).some((d) => exDepts.has(d));
    const sharedLevel = Array.from(candLevels).some((l) => exLevels.has(l));
    const sameCourse = Boolean(candidate.courseId && existing.courseId === candidate.courseId);

    if ((sharedDept && sharedLevel) || sameCourse) {
      conflicts.push({
        examId: existing.id,
        title: existing.title,
        courseCode: existing.courseCode,
        startDate: existing.startDate,
        endDate: existing.endDate,
        overlapReason: sameCourse
          ? `Overlapping window for same course (${existing.courseCode})`
          : `Overlapping schedule for same department & level`
      });
    }
  }

  return conflicts;
}

export function gradeAttemptAnswers(
  exam: CBTExam,
  rawAnswers: Record<string, number | string> | Array<{ questionId: string; selectedOption?: number; textResponse?: string }>,
  optionOrderMap?: Record<string, number[]>
) {
  const answerMap: Record<string, number | string> = {};
  if (Array.isArray(rawAnswers)) {
    for (const item of rawAnswers) {
      if (item && item.questionId) {
        if (typeof item.selectedOption === 'number') answerMap[item.questionId] = item.selectedOption;
        else if (typeof item.textResponse === 'string') answerMap[item.questionId] = item.textResponse;
      }
    }
  } else if (rawAnswers && typeof rawAnswers === 'object') {
    for (const [k, v] of Object.entries(rawAnswers)) {
      answerMap[k] = v;
    }
  }

  let earnedMarks = 0;
  let totalPossibleMarks = 0;
  let correctCount = 0;
  let objectiveQuestionsCount = 0;

  const questionReview = (exam.questions || []).map((q) => {
    const marks = Math.max(1, Number(q.marks) || 1);
    totalPossibleMarks += marks;
    const rawResp = answerMap[q.id];

    if (q.questionType === 'theory') {
      const textVal = typeof rawResp === 'string' ? rawResp.trim() : '';
      return {
        id: q.id,
        questionText: q.questionText,
        questionType: q.questionType,
        options: [],
        userSelectedOption: null,
        userTextResponse: textVal,
        correctOptionIndex: null,
        isCorrect: false,
        requiresManualGrading: true,
        marks,
        explanation: q.expectedAnswerGuide || q.explanation || ''
      };
    }

    objectiveQuestionsCount += 1;
    let selectedCanonicalIndex: number | null = null;
    if (typeof rawResp === 'number' && Number.isFinite(rawResp)) {
      const perm = optionOrderMap?.[q.id];
      selectedCanonicalIndex =
        Array.isArray(perm) && perm[rawResp] !== undefined ? perm[rawResp] : rawResp;
    }

    const isCorrect = selectedCanonicalIndex !== null && selectedCanonicalIndex === q.correctOptionIndex;
    if (isCorrect) {
      correctCount += 1;
      earnedMarks += marks;
    }

    return {
      id: q.id,
      questionText: q.questionText,
      questionType: q.questionType,
      options: q.options,
      userSelectedOption: selectedCanonicalIndex,
      correctOptionIndex: q.correctOptionIndex,
      isCorrect,
      marks,
      explanation: q.explanation || ''
    };
  });

  const maxScore = totalPossibleMarks > 0 ? totalPossibleMarks : Math.max(1, exam.questions.length);
  const percentage = maxScore > 0 ? Math.round((earnedMarks / maxScore) * 100) : 0;
  const passMarkPct = Number(exam.passMarkPercentage ?? exam.passPercentage ?? 50);
  const passed = percentage >= passMarkPct;

  return {
    score: earnedMarks,
    maxScore,
    correctCount,
    objectiveQuestionsCount,
    totalQuestions: exam.questions.length,
    percentage,
    passed,
    questionReview,
    normalizedAnswersArray: Object.entries(answerMap).map(([questionId, val]) =>
      typeof val === 'number' ? { questionId, selectedOption: val } : { questionId, textResponse: String(val) }
    )
  };
}

export function autoFinalizeExpiredSessions(db: DatabaseSchema): number {
  if (!Array.isArray(db.cbtSessions) || db.cbtSessions.length === 0) return 0;
  const now = Date.now();
  let changedCount = 0;

  for (const sess of db.cbtSessions) {
    if (sess.status !== 'in_progress' && sess.status !== 'disconnected') continue;
    const endMs = Date.parse(sess.serverEndAt);
    if (!Number.isFinite(endMs) || now <= endMs) continue;

    const exam = (db.cbtExams || []).find((e) => e.id === sess.examId);
    if (exam) {
      const graded = gradeAttemptAnswers(exam, sess.savedAnswers || {}, sess.optionOrderMap);
      const attempt: ExamAttempt = {
        id: `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        examId: exam.id,
        sessionId: sess.id,
        studentId: sess.studentId,
        studentName: sess.studentName,
        matricNumber: sess.matricNumber,
        startedAt: sess.startedAt,
        submittedAt: new Date(endMs).toISOString(),
        answers: graded.normalizedAnswersArray,
        score: graded.score,
        maxScore: graded.maxScore,
        percentage: graded.percentage,
        totalQuestions: graded.totalQuestions,
        passed: graded.passed,
        status: 'timed_out',
        syncMode: sess.syncMode || 'online',
        syncStatus: 'synced',
        syncedAt: new Date().toISOString()
      };
      if (!Array.isArray(db.examAttempts)) db.examAttempts = [];
      const dupAttempt = db.examAttempts.some((a) => a.sessionId === sess.id);
      if (!dupAttempt) {
        db.examAttempts.unshift(attempt);
      }
    }

    sess.status = 'timed_out';
    appendCbtEvent(db, {
      examId: sess.examId,
      examTitle: exam?.title,
      sessionId: sess.id,
      studentId: sess.studentId,
      studentName: sess.studentName,
      matricNumber: sess.matricNumber,
      eventType: 'timed_out',
      actor: 'CBT Timing Engine',
      actorRole: 'system',
      details: `Session automatically submitted at server deadline (${sess.answeredCount}/${sess.totalQuestions} answered).`,
      severity: 'info'
    });
    changedCount += 1;
  }

  // Flag stale heartbeats (> 90 seconds) without fabricating sessions
  for (const sess of db.cbtSessions) {
    if (sess.status === 'in_progress') {
      const hb = Date.parse(sess.lastHeartbeatAt);
      if (Number.isFinite(hb) && now - hb > 90_000) {
        sess.status = 'disconnected';
        changedCount += 1;
      }
    }
  }

  if (changedCount > 0) {
    saveDatabase();
  }
  return changedCount;
}

function shuffleArray<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function enrichExamSummary(exam: CBTExam, db: DatabaseSchema) {
  const effectiveStatus = getEffectiveExamStatus(exam);
  const dept = (db.departments || []).find((d) => d.id === exam.departmentId);
  const course = (db.courses || []).find((c) => c.id === exam.courseId);
  const attempts = (db.examAttempts || []).filter((a) => a.examId === exam.id);
  const activeSessions = (db.cbtSessions || []).filter(
    (s) => s.examId === exam.id && (s.status === 'in_progress' || s.status === 'paused' || s.status === 'disconnected')
  );
  const eligibleStudents = (db.students || []).filter(
    (st) => isStudentEligibleForExam(st, exam, db).eligible
  );
  const conflicts = detectScheduleConflicts(exam, db);
  const totalMarks = (exam.questions || []).reduce((acc, q) => acc + (Number(q.marks) || 1), 0) || exam.totalMarks || 0;

  return {
    ...exam,
    effectiveStatus,
    departmentId: exam.departmentId || course?.departmentId || '',
    departmentName: dept?.name || exam.departmentName || 'General',
    level: exam.level || course?.level || 100,
    session: exam.session || db.settings?.currentSession || '2025/2026',
    examType: exam.examType || 'Examination',
    totalQuestions: (exam.questions || []).length,
    totalMarks,
    passMark: exam.passMark ?? Math.max(1, Math.round(((exam.passMarkPercentage || 50) / 100) * (totalMarks || 10))),
    attemptsCount: attempts.length,
    activeSessionsCount: activeSessions.length,
    eligibleStudentsCount: eligibleStudents.length,
    conflictsCount: conflicts.length,
    conflicts
  };
}

export function registerBatch4CbtRoutes(app: Express): void {
  // =====================================================================
  // A. HARDENED PUBLIC / STUDENT CBT ENGINE ENDPOINTS (BACKWARD COMPATIBLE)
  // =====================================================================

  app.get('/api/cbt/exams-list', (req: Request, res: Response) => {
    const db = getDatabase();
    autoFinalizeExpiredSessions(db);
    const studentId = typeof req.query.studentId === 'string' ? req.query.studentId.trim() : '';
    const student = studentId
      ? (db.students || []).find((s) => s.id === studentId || s.userId === studentId)
      : null;

    const exams = (db.cbtExams || [])
      .filter((e) => {
        const eff = getEffectiveExamStatus(e);
        if (eff === 'cancelled' || eff === 'archived') return false;
        if (student) {
          return isStudentEligibleForExam(student, e, db).eligible && e.isPublished;
        }
        return true;
      })
      .map((e) => ({
        id: e.id,
        courseId: e.courseId,
        courseCode: e.courseCode,
        courseTitle: e.courseTitle,
        departmentId: e.departmentId,
        level: e.level,
        session: e.session,
        examType: e.examType || 'Examination',
        title: e.title,
        instructions: e.instructions,
        durationMinutes: e.durationMinutes,
        totalQuestions: (e.questions || []).length,
        totalMarks: e.totalMarks || (e.questions || []).length,
        passMarkPercentage: e.passMarkPercentage,
        startDate: e.startDate,
        endDate: e.endDate,
        isPublished: e.isPublished,
        isActive: e.isActive !== false,
        status: getEffectiveExamStatus(e),
        settings: e.settings,
        createdBy: e.createdBy
      }));

    res.json({ exams });
  });

  app.get('/api/cbt/exam-questions/:examId', (req: Request, res: Response) => {
    const { examId } = req.params;
    const studentId = typeof req.query.studentId === 'string' ? req.query.studentId.trim() : '';
    const db = getDatabase();
    autoFinalizeExpiredSessions(db);

    const exam = (db.cbtExams || []).find((e) => e.id === examId);
    if (!exam) {
      return res.status(404).json({ error: 'CBT examination not found.' });
    }

    const eff = getEffectiveExamStatus(exam);
    if (eff === 'cancelled' || eff === 'archived' || eff === 'draft' || !exam.isPublished) {
      return res.status(403).json({
        code: 'EXAM_NOT_AVAILABLE',
        error: `This examination is currently ${eff} and cannot be accessed.`
      });
    }

    const adminCtx = verifyAdminSessionRequest(req, false);
    if (!adminCtx.valid) {
      if (!studentId) {
        return res.status(403).json({
          code: 'STUDENT_VERIFICATION_REQUIRED',
          error: 'Verified student identity or administrator session is required to access examination questions.'
        });
      }
      const student = (db.students || []).find((s) => s.id === studentId || s.userId === studentId);
      if (!student) {
        return res.status(403).json({ code: 'STUDENT_NOT_FOUND', error: 'Student account could not be verified.' });
      }
      const elig = isStudentEligibleForExam(student, exam, db);
      if (!elig.eligible) {
        return res.status(403).json({
          code: 'STUDENT_INELIGIBLE',
          error: `Student is not eligible for this examination: ${elig.reasons.join(' ')}`
        });
      }
    }

    // NEVER expose correctOptionIndex, expectedAnswerGuide, or explanation to student
    const sanitizedQuestions = sanitizeQuestionsForStudent(exam.questions || []);

    res.json({
      exam: {
        id: exam.id,
        courseCode: exam.courseCode,
        courseTitle: exam.courseTitle,
        examType: exam.examType || 'Examination',
        title: exam.title,
        instructions: exam.instructions,
        durationMinutes: exam.durationMinutes,
        totalQuestions: sanitizedQuestions.length,
        totalMarks: exam.totalMarks || sanitizedQuestions.length,
        passMarkPercentage: exam.passMarkPercentage,
        settings: exam.settings,
        status: eff
      },
      questions: sanitizedQuestions
    });
  });

  app.post('/api/cbt/session/start', (req: Request, res: Response) => {
    const { examId, studentId } = req.body || {};
    const db = getDatabase();
    autoFinalizeExpiredSessions(db);

    const exam = (db.cbtExams || []).find((e) => e.id === examId);
    if (!exam) {
      return res.status(404).json({ error: 'CBT examination not found.' });
    }

    const eff = getEffectiveExamStatus(exam);
    if (eff === 'cancelled' || eff === 'archived' || eff === 'draft' || !exam.isPublished) {
      return res.status(403).json({ code: 'EXAM_UNAVAILABLE', error: `Examination is ${eff}.` });
    }
    if (eff === 'paused' || exam.isActive === false) {
      return res.status(403).json({ code: 'EXAM_PAUSED', error: 'Examination is temporarily paused by administration.' });
    }
    if (eff === 'scheduled') {
      return res.status(403).json({
        code: 'EXAM_NOT_YET_OPEN',
        error: `Examination opens at ${exam.startDate}.`
      });
    }
    if (eff === 'completed') {
      return res.status(403).json({
        code: 'EXAM_WINDOW_CLOSED',
        error: 'The scheduled window for this examination has closed.'
      });
    }

    const student = (db.students || []).find((s) => s.id === studentId || s.userId === studentId);
    if (!student) {
      return res.status(403).json({ code: 'STUDENT_UNVERIFIED', error: 'Student identity is required to start CBT.' });
    }

    const elig = isStudentEligibleForExam(student, exam, db);
    if (!elig.eligible) {
      appendCbtEvent(db, {
        examId: exam.id,
        examTitle: exam.title,
        studentId: student.id,
        studentName: student.fullName,
        matricNumber: student.matricNumber,
        eventType: 'tab_switch',
        actor: student.fullName,
        actorRole: 'student',
        details: `Blocked unauthorized CBT attempt: ${elig.reasons.join(' ')}`,
        severity: 'warning'
      });
      saveDatabase();
      return res.status(403).json({
        code: 'INELIGIBLE_FOR_EXAM',
        error: `Access denied: ${elig.reasons.join(' ')}`
      });
    }

    if (!Array.isArray(db.cbtSessions)) db.cbtSessions = [];

    // Recover existing open or paused session for automatic answer & timer recovery
    const existingActive = db.cbtSessions.find(
      (s) =>
        s.examId === exam.id &&
        s.studentId === student.id &&
        (s.status === 'in_progress' || s.status === 'paused' || s.status === 'disconnected')
    );

    if (existingActive) {
      if (existingActive.status === 'disconnected') {
        existingActive.status = 'in_progress';
        existingActive.lastHeartbeatAt = new Date().toISOString();
        appendCbtEvent(db, {
          examId: exam.id,
          examTitle: exam.title,
          sessionId: existingActive.id,
          studentId: student.id,
          studentName: student.fullName,
          matricNumber: student.matricNumber,
          eventType: 'reconnected',
          actor: student.fullName,
          actorRole: 'student',
          details: 'Candidate reconnected and recovered saved answers and remaining server time.',
          severity: 'info'
        });
        saveDatabase();
      }

      const nowMs = Date.now();
      const endMs = Date.parse(existingActive.serverEndAt);
      const remainingSeconds =
        existingActive.status === 'paused' && existingActive.pausedAt
          ? Math.max(0, Math.floor((endMs - Date.parse(existingActive.pausedAt)) / 1000))
          : Math.max(0, Math.floor((endMs - nowMs) / 1000));

      return res.json({
        success: true,
        resumed: true,
        session: {
          id: existingActive.id,
          status: existingActive.status,
          startedAt: existingActive.startedAt,
          serverEndAt: existingActive.serverEndAt,
          remainingSeconds,
          savedAnswers: existingActive.savedAnswers,
          currentQuestionIndex: existingActive.currentQuestionIndex,
          tabSwitchCount: existingActive.tabSwitchCount
        },
        questions: sanitizeQuestionsForStudent(
          exam.questions || [],
          existingActive.questionOrder,
          existingActive.optionOrderMap
        ),
        settings: exam.settings
      });
    }

    // Check attempt limits / duplicate attempts
    const attemptLimit = Math.max(1, Number(exam.settings?.attemptLimit) || 1);
    const completedAttempts = (db.examAttempts || []).filter(
      (a) => a.examId === exam.id && (a.studentId === student.id || a.matricNumber === student.matricNumber)
    );
    const terminatedSessions = db.cbtSessions.filter(
      (s) => s.examId === exam.id && s.studentId === student.id && s.status === 'terminated'
    );
    if (completedAttempts.length + terminatedSessions.length >= attemptLimit) {
      return res.status(409).json({
        code: 'ATTEMPT_LIMIT_REACHED',
        error: `Maximum examination attempt limit (${attemptLimit}) has already been used for ${exam.courseCode}.`
      });
    }

    // Build question order & option permutation server-side
    const baseQuestions = exam.questions || [];
    const orderedQuestions = exam.settings?.randomizeQuestions
      ? shuffleArray(baseQuestions)
      : [...baseQuestions];
    const questionOrder = orderedQuestions.map((q) => q.id);

    const optionOrderMap: Record<string, number[]> = {};
    if (exam.settings?.randomizeOptions) {
      for (const q of orderedQuestions) {
        if (q.questionType === 'multiple_choice' && (q.options || []).length > 1) {
          optionOrderMap[q.id] = shuffleArray(q.options.map((_, idx) => idx));
        }
      }
    }

    const now = new Date();
    const serverEndAt = new Date(now.getTime() + Math.max(1, exam.durationMinutes) * 60 * 1000);

    const session: CBTActiveSession = {
      id: `cbtsess-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      examId: exam.id,
      studentId: student.id,
      studentName: student.fullName,
      matricNumber: student.matricNumber,
      departmentId: student.departmentId,
      level: student.level,
      startedAt: now.toISOString(),
      serverEndAt: serverEndAt.toISOString(),
      lastHeartbeatAt: now.toISOString(),
      questionOrder,
      optionOrderMap,
      savedAnswers: {},
      answeredCount: 0,
      totalQuestions: orderedQuestions.length,
      currentQuestionIndex: 0,
      status: 'in_progress',
      suspiciousCount: 0,
      tabSwitchCount: 0,
      incidentNotes: [],
      syncMode: 'online',
      syncStatus: 'synced',
      lastSyncAt: now.toISOString()
    };

    db.cbtSessions.unshift(session);
    appendCbtEvent(db, {
      examId: exam.id,
      examTitle: exam.title,
      sessionId: session.id,
      studentId: student.id,
      studentName: student.fullName,
      matricNumber: student.matricNumber,
      eventType: 'started',
      actor: student.fullName,
      actorRole: 'student',
      details: `Started secure CBT session (${orderedQuestions.length} questions, ${exam.durationMinutes} min server timer).`,
      severity: 'info'
    });
    saveDatabase();

    res.status(201).json({
      success: true,
      resumed: false,
      session: {
        id: session.id,
        status: session.status,
        startedAt: session.startedAt,
        serverEndAt: session.serverEndAt,
        remainingSeconds: exam.durationMinutes * 60,
        savedAnswers: {},
        currentQuestionIndex: 0,
        tabSwitchCount: 0
      },
      questions: sanitizeQuestionsForStudent(baseQuestions, questionOrder, optionOrderMap),
      settings: exam.settings
    });
  });

  app.post('/api/cbt/session/save-answer', (req: Request, res: Response) => {
    const { sessionId, questionId, selectedOption, textResponse, currentQuestionIndex } = req.body || {};
    const db = getDatabase();
    autoFinalizeExpiredSessions(db);

    const session = (db.cbtSessions || []).find((s) => s.id === sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Examination session not found.' });
    }
    if (session.status === 'terminated' || session.status === 'submitted' || session.status === 'timed_out') {
      return res.status(409).json({
        code: `SESSION_${session.status.toUpperCase()}`,
        status: session.status,
        error: `Session has already ended (${session.status}).`
      });
    }
    if (session.status === 'paused') {
      return res.status(423).json({
        code: 'SESSION_PAUSED',
        status: 'paused',
        error: 'Session is currently paused by the examination invigilator.'
      });
    }

    if (typeof questionId === 'string' && questionId) {
      if (typeof selectedOption === 'number') {
        session.savedAnswers[questionId] = selectedOption;
      } else if (typeof textResponse === 'string') {
        session.savedAnswers[questionId] = textResponse;
      }
    }
    if (typeof currentQuestionIndex === 'number' && currentQuestionIndex >= 0) {
      session.currentQuestionIndex = currentQuestionIndex;
    }
    session.answeredCount = Object.keys(session.savedAnswers).length;
    session.lastHeartbeatAt = new Date().toISOString();
    session.lastSyncAt = session.lastHeartbeatAt;
    saveDatabase();

    const remainingSeconds = Math.max(0, Math.floor((Date.parse(session.serverEndAt) - Date.now()) / 1000));
    res.json({
      success: true,
      status: session.status,
      answeredCount: session.answeredCount,
      remainingSeconds
    });
  });

  app.post('/api/cbt/session/event', (req: Request, res: Response) => {
    const { sessionId, eventType, details } = req.body || {};
    const db = getDatabase();
    autoFinalizeExpiredSessions(db);

    const session = (db.cbtSessions || []).find((s) => s.id === sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    const exam = (db.cbtExams || []).find((e) => e.id === session.examId);
    session.lastHeartbeatAt = new Date().toISOString();

    if (eventType === 'tab_switch') {
      session.tabSwitchCount += 1;
      session.suspiciousCount += 1;
      appendCbtEvent(db, {
        examId: session.examId,
        examTitle: exam?.title,
        sessionId: session.id,
        studentId: session.studentId,
        studentName: session.studentName,
        matricNumber: session.matricNumber,
        eventType: 'tab_switch',
        actor: session.studentName,
        actorRole: 'student',
        details: details || `Candidate switched away from examination window (#${session.tabSwitchCount}).`,
        severity: session.tabSwitchCount >= (exam?.settings?.maxTabSwitchWarnings || 3) ? 'critical' : 'warning'
      });
    }
    saveDatabase();

    const remainingSeconds =
      session.status === 'paused' && session.pausedAt
        ? Math.max(0, Math.floor((Date.parse(session.serverEndAt) - Date.parse(session.pausedAt)) / 1000))
        : Math.max(0, Math.floor((Date.parse(session.serverEndAt) - Date.now()) / 1000));

    res.json({
      success: true,
      status: session.status,
      remainingSeconds,
      tabSwitchCount: session.tabSwitchCount
    });
  });

  app.post(['/api/cbt/submit-attempt', '/api/cbt/submit'], (req: Request, res: Response) => {
    const { examId, studentId, sessionId, answers } = req.body || {};
    const db = getDatabase();
    autoFinalizeExpiredSessions(db);

    const exam = (db.cbtExams || []).find((e) => e.id === examId);
    if (!exam) {
      return res.status(404).json({ error: 'Examination record not found.' });
    }

    const eff = getEffectiveExamStatus(exam);
    if (eff === 'cancelled' || eff === 'archived') {
      return res.status(403).json({ error: `Cannot submit answers because examination is ${eff}.` });
    }

    if (!studentId || typeof studentId !== 'string') {
      return res.status(400).json({ error: 'Student identity is required to submit CBT answers.' });
    }
    const student = (db.students || []).find((s) => s.id === studentId || s.userId === studentId);

    if (!student) {
      return res.status(404).json({ error: 'Student record not found.' });
    }

    const elig = isStudentEligibleForExam(student, exam, db);
    if (!elig.eligible) {
      return res.status(403).json({
        code: 'INELIGIBLE_FOR_EXAM',
        error: `Unauthorized submission rejected: ${elig.reasons.join(' ')}`
      });
    }

    let activeSess: CBTActiveSession | undefined;
    if (sessionId) {
      activeSess = (db.cbtSessions || []).find((s) => s.id === sessionId);
      if (!activeSess) {
        return res.status(404).json({ error: 'CBT session not found.' });
      }
      if (activeSess.status === 'terminated') {
        return res.status(403).json({
          code: 'SESSION_TERMINATED',
          error: 'This examination session was terminated by the invigilator.'
        });
      }
      if (activeSess.status === 'submitted' || activeSess.status === 'timed_out') {
        const existingAttempt = (db.examAttempts || []).find((a) => a.sessionId === activeSess!.id);
        return res.status(409).json({
          code: 'DUPLICATE_SUBMISSION',
          error: 'This session has already been submitted.',
          attempt: existingAttempt || null
        });
      }
    } else {
      // Check duplicate attempts when submitting directly without sessionId
      const attemptLimit = Math.max(1, Number(exam.settings?.attemptLimit) || 1);
      const prior = (db.examAttempts || []).filter(
        (a) => a.examId === exam.id && a.studentId === student.id && a.status !== 'in_progress'
      );
      if (prior.length >= attemptLimit) {
        return res.status(409).json({
          code: 'ATTEMPT_LIMIT_REACHED',
          error: `Attempt limit (${attemptLimit}) already reached for this examination.`
        });
      }
    }

    const mergedAnswers = activeSess
      ? { ...(activeSess.savedAnswers || {}), ...(answers && !Array.isArray(answers) ? answers : {}) }
      : answers;

    const finalAnswersInput = Array.isArray(answers) && Object.keys(mergedAnswers || {}).length === 0 ? answers : mergedAnswers;
    const graded = gradeAttemptAnswers(exam, finalAnswersInput || {}, activeSess?.optionOrderMap);

    const nowIso = new Date().toISOString();
    const timedOutByServer =
      activeSess && Date.now() > Date.parse(activeSess.serverEndAt) + 5000;

    const attempt: ExamAttempt = {
      id: `att-${Date.now()}`,
      examId: exam.id,
      sessionId: activeSess?.id,
      studentId: student.id,
      studentName: student.fullName,
      matricNumber: student.matricNumber,
      startedAt: activeSess?.startedAt || new Date(Date.now() - exam.durationMinutes * 60 * 1000).toISOString(),
      submittedAt: nowIso,
      answers: graded.normalizedAnswersArray,
      score: graded.score,
      maxScore: graded.maxScore,
      percentage: graded.percentage,
      totalQuestions: graded.totalQuestions,
      passed: graded.passed,
      status: timedOutByServer ? 'timed_out' : 'submitted',
      syncMode: 'online',
      syncStatus: 'synced',
      syncedAt: nowIso
    };

    if (!Array.isArray(db.examAttempts)) db.examAttempts = [];
    db.examAttempts.unshift(attempt);

    if (activeSess) {
      activeSess.status = timedOutByServer ? 'timed_out' : 'submitted';
      activeSess.lastHeartbeatAt = nowIso;
      activeSess.lastSyncAt = nowIso;
    }

    appendCbtEvent(db, {
      examId: exam.id,
      examTitle: exam.title,
      sessionId: activeSess?.id,
      studentId: student.id,
      studentName: student.fullName,
      matricNumber: student.matricNumber,
      eventType: timedOutByServer ? 'timed_out' : 'submitted',
      actor: student.fullName,
      actorRole: 'student',
      details: `Submitted ${exam.courseCode} (${graded.score}/${graded.maxScore}, ${graded.percentage}%)`,
      severity: 'info'
    });
    saveDatabase();

    addAuditLog(
      student.userId || student.id,
      student.fullName,
      'student',
      'CBT Exam Submitted',
      'CBT System',
      `Completed ${exam.courseCode} CBT Exam with score ${graded.score}/${graded.maxScore} (${graded.percentage}%)`
    );

    const visibility = exam.settings?.resultVisibility || 'immediate';
    const showResultsNow =
      visibility === 'immediate' ||
      (visibility === 'after_close' && Date.now() > getExamWindowRange(exam).endMs);

    res.json({
      success: true,
      examId: exam.id,
      studentId: student.id,
      resultVisibility: visibility,
      score: showResultsNow ? graded.score : null,
      totalQuestions: graded.totalQuestions,
      totalMarks: graded.maxScore,
      percentage: showResultsNow ? graded.percentage : null,
      passed: showResultsNow ? graded.passed : null,
      date: attempt.submittedAt,
      attempt: showResultsNow ? attempt : { ...attempt, score: undefined, percentage: undefined, passed: undefined },
      questionReview: showResultsNow ? graded.questionReview : []
    });
  });

  // =====================================================================
  // B. SUPER ADMIN CBT OVERVIEW, EXAMS, SCHEDULING, ASSIGNMENT & SETTINGS
  // =====================================================================

  app.get(
    '/api/super-admin/cbt/overview',
    requirePermission('cbt_exam_creation', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      autoFinalizeExpiredSessions(db);

      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const statusFilter = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';
      const typeFilter = typeof req.query.examType === 'string' ? req.query.examType.trim().toLowerCase() : '';
      const deptFilter = typeof req.query.departmentId === 'string' ? req.query.departmentId.trim() : '';

      const enriched = (db.cbtExams || []).map((e) => enrichExamSummary(e, db));
      const filteredExams = enriched.filter((e) => {
        if (search) {
          const hay = `${e.title} ${e.courseCode} ${e.courseTitle} ${e.departmentName} ${e.examType}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        if (statusFilter && statusFilter !== 'all' && e.effectiveStatus !== statusFilter) return false;
        if (typeFilter && typeFilter !== 'all' && (e.examType || '').toLowerCase() !== typeFilter) return false;
        if (deptFilter && deptFilter !== 'all' && e.departmentId !== deptFilter) return false;
        return true;
      });

      const activeSessions = (db.cbtSessions || []).filter(
        (s) => s.status === 'in_progress' || s.status === 'paused' || s.status === 'disconnected'
      );
      const pendingOfflineCount =
        (db.cbtSessions || []).filter((s) => s.syncStatus === 'pending_sync').length +
        (db.examAttempts || []).filter((a) => a.syncStatus === 'pending_sync').length;

      res.json({
        success: true,
        exams: filteredExams,
        categories: db.cbtExamCategories || [],
        studentGroups: db.cbtStudentGroups || [],
        offlinePackages: db.cbtOfflinePackages || [],
        stats: {
          totalExams: enriched.length,
          publishedExams: enriched.filter((e) => e.isPublished && e.effectiveStatus !== 'cancelled').length,
          activeNowCount: enriched.filter((e) => e.effectiveStatus === 'active').length,
          scheduledCount: enriched.filter((e) => e.effectiveStatus === 'scheduled').length,
          questionBankCount: (db.cbtQuestionBank || []).length,
          totalAttempts: (db.examAttempts || []).length,
          liveSessionsCount: activeSessions.length,
          pendingOfflineSyncCount: pendingOfflineCount
        },
        lookups: {
          departments: db.departments || [],
          courses: db.courses || [],
          levels: (db.academicLevels || []).map((l) => ({ level: l.level, name: l.name })),
          sessions: (db.academicSessions || []).map((s) => ({ id: s.id, name: s.name, isCurrent: s.isCurrent })),
          students: (db.students || []).map((s) => ({
            id: s.id,
            fullName: s.fullName,
            matricNumber: s.matricNumber,
            departmentId: s.departmentId,
            programmeId: s.programmeId,
            level: s.level,
            session: s.session || db.settings?.currentSession,
            status: s.status || 'Active'
          }))
        }
      });
    }
  );

  // Configure CBT Exam Categories (Test, Examination, Classwork + custom)
  app.post(
    '/api/super-admin/cbt/categories',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { name, code, description = '', defaultWeightPercent = 30 } = req.body || {};

      const cleanName = typeof name === 'string' ? name.trim() : '';
      const cleanCode = (typeof code === 'string' && code.trim() ? code : cleanName).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!cleanName || cleanName.length < 2) {
        return res.status(400).json({ error: 'Category name is required.' });
      }
      if (!Array.isArray(db.cbtExamCategories)) db.cbtExamCategories = [];
      const dup = db.cbtExamCategories.find(
        (c) => c.name.toLowerCase() === cleanName.toLowerCase() || c.code === cleanCode
      );
      if (dup) {
        return res.status(409).json({ error: `Examination category "${cleanName}" already exists.` });
      }

      const created: CBTExamCategoryConfig = {
        id: `cat-${Date.now()}`,
        code: cleanCode,
        name: cleanName,
        description: String(description || ''),
        defaultWeightPercent: Math.min(100, Math.max(0, Number(defaultWeightPercent) || 0)),
        isDefault: false,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      db.cbtExamCategories.push(created);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created CBT Category',
        'CBT Management',
        `Added CBT examination category "${created.name}" (${created.code})`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, category: created, categories: db.cbtExamCategories });
    }
  );

  app.patch(
    '/api/super-admin/cbt/categories/:id',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const cat = (db.cbtExamCategories || []).find((c) => c.id === id);
      if (!cat) return res.status(404).json({ error: 'Examination category not found.' });

      const { name, description, defaultWeightPercent, isActive } = req.body || {};
      if (typeof name === 'string' && name.trim().length >= 2) {
        cat.name = name.trim();
      }
      if (description !== undefined) cat.description = String(description);
      if (defaultWeightPercent !== undefined) {
        cat.defaultWeightPercent = Math.min(100, Math.max(0, Number(defaultWeightPercent) || 0));
      }
      if (typeof isActive === 'boolean') {
        cat.isActive = isActive;
      }
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated CBT Category',
        'CBT Management',
        `Updated examination category ${cat.name} (Active: ${cat.isActive})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, category: cat, categories: db.cbtExamCategories });
    }
  );

  // Create CBT Examination
  app.post(
    '/api/super-admin/cbt/exams',
    requirePermission('cbt_exam_creation', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        title,
        courseId,
        departmentId,
        level = 100,
        session,
        examType = 'Examination',
        instructions = 'Read all questions carefully before selecting your answer. Do not leave the exam tab.',
        durationMinutes = 45,
        passMarkPercentage = 50,
        startDate,
        endDate,
        examDate,
        startTime,
        endTime,
        venue,
        isPublished = false,
        questionIds,
        assignmentRules,
        settings,
        confirmScheduleConflict = false
      } = req.body || {};

      const cleanTitle = typeof title === 'string' ? title.trim() : '';
      if (!cleanTitle || cleanTitle.length < 3) {
        return res.status(400).json({ error: 'Examination title (minimum 3 characters) is required.' });
      }
      const course = (db.courses || []).find((c) => c.id === courseId);
      if (!course) {
        return res.status(400).json({ error: 'Please select a valid course for the examination.' });
      }

      const resolvedDeptId = departmentId || course.departmentId;
      const resolvedLevel = Number(level) || course.level || 100;
      const resolvedSession = (typeof session === 'string' && session.trim()) || db.settings?.currentSession || '2025/2026';

      const computedStart =
        typeof startDate === 'string' && startDate.trim()
          ? startDate.trim()
          : `${examDate || new Date().toISOString().slice(0, 10)}T${startTime || '08:00'}:00Z`;
      const computedEnd =
        typeof endDate === 'string' && endDate.trim()
          ? endDate.trim()
          : `${examDate || new Date().toISOString().slice(0, 10)}T${endTime || '18:00'}:00Z`;

      if (Date.parse(computedEnd) <= Date.parse(computedStart)) {
        return res.status(400).json({ error: 'Examination end date/time must be after start date/time.' });
      }

      const mergedAssignment: CBTExam['assignmentRules'] = {
        courseIds: Array.isArray(assignmentRules?.courseIds) && assignmentRules.courseIds.length > 0 ? assignmentRules.courseIds : [course.id],
        departmentIds: Array.isArray(assignmentRules?.departmentIds) && assignmentRules.departmentIds.length > 0 ? assignmentRules.departmentIds : (resolvedDeptId ? [resolvedDeptId] : []),
        levels: Array.isArray(assignmentRules?.levels) && assignmentRules.levels.length > 0 ? assignmentRules.levels.map(Number) : [resolvedLevel],
        sessions: Array.isArray(assignmentRules?.sessions) && assignmentRules.sessions.length > 0 ? assignmentRules.sessions : [resolvedSession],
        approvedGroupIds: Array.isArray(assignmentRules?.approvedGroupIds) ? assignmentRules.approvedGroupIds : [],
        explicitStudentIds: Array.isArray(assignmentRules?.explicitStudentIds) ? assignmentRules.explicitStudentIds : [],
        requireRegistered: Boolean(assignmentRules?.requireRegistered),
        requireFeeClearance: Boolean(assignmentRules?.requireFeeClearance)
      };

      const conflicts = detectScheduleConflicts(
        {
          startDate: computedStart,
          endDate: computedEnd,
          departmentId: resolvedDeptId,
          level: resolvedLevel,
          session: resolvedSession,
          courseId: course.id,
          assignmentRules: mergedAssignment
        },
        db
      );

      if (conflicts.length > 0 && confirmScheduleConflict !== true) {
        return res.status(409).json({
          code: 'SCHEDULE_CONFLICT',
          error: `Schedule conflict detected with ${conflicts.length} existing examination(s). Confirm override or adjust dates.`,
          conflicts
        });
      }

      const selectedQuestions: CBTQuestion[] = Array.isArray(questionIds) && questionIds.length > 0
        ? (db.cbtQuestionBank || []).filter((q) => questionIds.includes(q.id))
        : (db.cbtQuestionBank || []).filter((q) => q.courseId === course.id);

      const totalMarks = selectedQuestions.reduce((acc, q) => acc + (Number(q.marks) || 1), 0) || selectedQuestions.length;
      const pct = Math.min(100, Math.max(1, Number(passMarkPercentage) || 50));
      const now = new Date().toISOString();

      const mergedSettings: CBTExamSettings = {
        randomizeQuestions: Boolean(settings?.randomizeQuestions),
        randomizeOptions: Boolean(settings?.randomizeOptions),
        navigationRule:
          settings?.navigationRule === 'sequential' || settings?.navigationRule === 'no_backtrack'
            ? settings.navigationRule
            : 'free',
        attemptLimit: Math.max(1, Number(settings?.attemptLimit) || 1),
        autoSubmitOnTimeout: settings?.autoSubmitOnTimeout !== false,
        resultVisibility:
          settings?.resultVisibility === 'after_close' ||
          settings?.resultVisibility === 'manual_release' ||
          settings?.resultVisibility === 'hidden'
            ? settings.resultVisibility
            : 'immediate',
        allowPauseResume: settings?.allowPauseResume !== false,
        maxTabSwitchWarnings: Math.max(1, Number(settings?.maxTabSwitchWarnings) || 3),
        deliveryMode:
          settings?.deliveryMode === 'online' || settings?.deliveryMode === 'offline'
            ? settings.deliveryMode
            : 'hybrid'
      };

      const created: CBTExam = {
        id: `cbt-${Date.now()}`,
        courseId: course.id,
        courseCode: course.code,
        courseTitle: course.title,
        departmentId: resolvedDeptId,
        level: resolvedLevel,
        session: resolvedSession,
        examType: String(examType || 'Examination'),
        title: cleanTitle,
        instructions: String(instructions || '').trim(),
        durationMinutes: Math.min(360, Math.max(5, Number(durationMinutes) || 45)),
        totalQuestions: selectedQuestions.length,
        totalMarks,
        passMarkPercentage: pct,
        passPercentage: pct,
        passMark: Math.max(1, Math.round((pct / 100) * (totalMarks || 10))),
        startDate: computedStart,
        endDate: computedEnd,
        examDate: examDate || computedStart.slice(0, 10),
        startTime: startTime || computedStart.slice(11, 16),
        endTime: endTime || computedEnd.slice(11, 16),
        scheduledDate: examDate || computedStart.slice(0, 10),
        venue: venue ? String(venue).trim() : 'College CBT Hall',
        status: isPublished ? 'scheduled' : 'draft',
        isPublished: Boolean(isPublished),
        isActive: true,
        assignmentRules: mergedAssignment,
        settings: mergedSettings,
        questions: selectedQuestions,
        createdBy: actor.fullName,
        createdAt: now,
        updatedAt: now
      };

      if (!Array.isArray(db.cbtExams)) db.cbtExams = [];
      db.cbtExams.unshift(created);
      appendCbtEvent(db, {
        examId: created.id,
        examTitle: created.title,
        eventType: created.isPublished ? 'published' : 'schedule_change',
        actor: actor.fullName,
        actorRole: actor.role,
        details: `Created ${created.examType} "${created.title}" for ${created.courseCode} (${selectedQuestions.length} questions, ${created.durationMinutes} mins)`,
        severity: 'info'
      });
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created CBT Examination',
        'CBT Management',
        `Created ${created.examType} "${created.title}" (${created.courseCode}, Published=${created.isPublished})`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, exam: enrichExamSummary(created, db) });
    }
  );

  // Edit / Schedule / Reschedule / Publish / Pause / Cancel / Archive / Settings / Assignment
  app.patch(
    '/api/super-admin/cbt/exams/:id',
    requirePermission('cbt_exam_creation', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const exam = (db.cbtExams || []).find((e) => e.id === id);
      if (!exam) {
        return res.status(404).json({ error: 'CBT examination not found.' });
      }

      const {
        title,
        courseId,
        departmentId,
        level,
        session,
        examType,
        instructions,
        durationMinutes,
        passMarkPercentage,
        startDate,
        endDate,
        examDate,
        startTime,
        endTime,
        venue,
        isPublished,
        isActive,
        status,
        cancellationReason,
        assignmentRules,
        settings,
        confirmScheduleConflict = false,
        confirmCancellation = false
      } = req.body || {};

      const changes: string[] = [];
      let eventType: CBTExamEvent['eventType'] = 'schedule_change';

      if (title !== undefined && typeof title === 'string' && title.trim().length >= 3) {
        if (title.trim() !== exam.title) {
          exam.title = title.trim();
          changes.push('title updated');
        }
      }
      if (courseId !== undefined && courseId !== exam.courseId) {
        const course = (db.courses || []).find((c) => c.id === courseId);
        if (!course) return res.status(400).json({ error: 'Selected course does not exist.' });
        exam.courseId = course.id;
        exam.courseCode = course.code;
        exam.courseTitle = course.title;
        if (!departmentId) exam.departmentId = course.departmentId;
        changes.push(`course changed to ${course.code}`);
      }
      if (departmentId !== undefined) exam.departmentId = departmentId;
      if (level !== undefined) exam.level = Number(level) || exam.level;
      if (session !== undefined) exam.session = String(session);
      if (examType !== undefined) {
        exam.examType = String(examType);
        changes.push(`type set to ${exam.examType}`);
      }
      if (instructions !== undefined) exam.instructions = String(instructions);
      if (venue !== undefined) exam.venue = String(venue);

      if (durationMinutes !== undefined) {
        exam.durationMinutes = Math.min(360, Math.max(5, Number(durationMinutes) || exam.durationMinutes));
        changes.push(`duration ${exam.durationMinutes} min`);
      }
      if (passMarkPercentage !== undefined) {
        const pct = Math.min(100, Math.max(1, Number(passMarkPercentage) || 50));
        exam.passMarkPercentage = pct;
        exam.passPercentage = pct;
        exam.passMark = Math.max(1, Math.round((pct / 100) * (exam.totalMarks || 10)));
        changes.push(`pass mark ${pct}%`);
      }

      if (startDate !== undefined || endDate !== undefined || examDate !== undefined) {
        const nextStart = startDate !== undefined ? String(startDate) : exam.startDate;
        const nextEnd = endDate !== undefined ? String(endDate) : exam.endDate;
        if (Date.parse(nextEnd) <= Date.parse(nextStart)) {
          return res.status(400).json({ error: 'Examination end date/time must be after start date/time.' });
        }
        const conflicts = detectScheduleConflicts(
          {
            id: exam.id,
            startDate: nextStart,
            endDate: nextEnd,
            departmentId: exam.departmentId,
            level: exam.level,
            session: exam.session,
            courseId: exam.courseId,
            assignmentRules: assignmentRules || exam.assignmentRules
          },
          db
        );
        if (conflicts.length > 0 && confirmScheduleConflict !== true) {
          return res.status(409).json({
            code: 'SCHEDULE_CONFLICT',
            error: `Rescheduling conflicts with ${conflicts.length} existing examination(s). Confirm override or choose another slot.`,
            conflicts
          });
        }
        exam.startDate = nextStart;
        exam.endDate = nextEnd;
        if (examDate !== undefined) {
          exam.examDate = String(examDate);
          exam.scheduledDate = String(examDate);
        }
        if (startTime !== undefined) exam.startTime = String(startTime);
        if (endTime !== undefined) exam.endTime = String(endTime);
        changes.push('schedule updated');
      }

      if (assignmentRules && typeof assignmentRules === 'object') {
        exam.assignmentRules = {
          courseIds: Array.isArray(assignmentRules.courseIds) ? assignmentRules.courseIds : exam.assignmentRules?.courseIds || [],
          departmentIds: Array.isArray(assignmentRules.departmentIds) ? assignmentRules.departmentIds : exam.assignmentRules?.departmentIds || [],
          levels: Array.isArray(assignmentRules.levels) ? assignmentRules.levels.map(Number) : exam.assignmentRules?.levels || [],
          sessions: Array.isArray(assignmentRules.sessions) ? assignmentRules.sessions : exam.assignmentRules?.sessions || [],
          approvedGroupIds: Array.isArray(assignmentRules.approvedGroupIds) ? assignmentRules.approvedGroupIds : exam.assignmentRules?.approvedGroupIds || [],
          explicitStudentIds: Array.isArray(assignmentRules.explicitStudentIds) ? assignmentRules.explicitStudentIds : exam.assignmentRules?.explicitStudentIds || [],
          requireRegistered: Boolean(assignmentRules.requireRegistered),
          requireFeeClearance: Boolean(assignmentRules.requireFeeClearance)
        };
        changes.push('eligibility assignment updated');
      }

      if (settings && typeof settings === 'object') {
        exam.settings = {
          ...(exam.settings || {
            randomizeQuestions: false,
            randomizeOptions: false,
            navigationRule: 'free',
            attemptLimit: 1,
            autoSubmitOnTimeout: true,
            resultVisibility: 'immediate'
          }),
          ...settings,
          attemptLimit: Math.max(1, Number(settings.attemptLimit ?? exam.settings?.attemptLimit) || 1),
          maxTabSwitchWarnings: Math.max(1, Number(settings.maxTabSwitchWarnings ?? exam.settings?.maxTabSwitchWarnings) || 3)
        };
        eventType = 'settings_change';
        changes.push('settings updated');
      }

      if (status === 'cancelled') {
        if (confirmCancellation !== true || !cancellationReason || String(cancellationReason).trim().length < 4) {
          return res.status(400).json({
            error: 'Cancelling an examination requires explicit confirmation and a valid reason.'
          });
        }
        exam.status = 'cancelled';
        exam.isPublished = false;
        exam.isActive = false;
        exam.cancellationReason = String(cancellationReason).trim();
        exam.cancelledAt = new Date().toISOString();
        exam.cancelledBy = actor.fullName;
        eventType = 'cancelled';
        changes.push(`cancelled (${exam.cancellationReason})`);
      } else if (status === 'archived') {
        exam.status = 'archived';
        exam.isActive = false;
        exam.archivedAt = new Date().toISOString();
        changes.push('archived examination');
      } else if (status === 'paused' || isActive === false) {
        exam.status = 'paused';
        exam.isActive = false;
        eventType = 'paused';
        changes.push('paused/deactivated');
      } else if (status === 'active' || isActive === true) {
        exam.isActive = true;
        if (exam.status === 'paused' || exam.status === 'cancelled') {
          exam.status = exam.isPublished ? 'active' : 'draft';
        }
        eventType = 'resumed';
        changes.push('activated');
      }

      if (typeof isPublished === 'boolean' && status !== 'cancelled') {
        if (isPublished && (exam.questions || []).length === 0) {
          return res.status(400).json({ error: 'Cannot publish an examination with zero questions.' });
        }
        exam.isPublished = isPublished;
        if (isPublished && (exam.status === 'draft' || !exam.status)) {
          exam.status = Date.now() < getExamWindowRange(exam).startMs ? 'scheduled' : 'active';
        } else if (!isPublished && exam.status !== 'archived' && exam.status !== 'paused') {
          exam.status = 'draft';
        }
        eventType = 'published';
        changes.push(isPublished ? 'published' : 'unpublished');
      }

      exam.updatedAt = new Date().toISOString();
      appendCbtEvent(db, {
        examId: exam.id,
        examTitle: exam.title,
        eventType,
        actor: actor.fullName,
        actorRole: actor.role,
        details: `${exam.courseCode} updated: ${changes.join('; ') || 'details saved'}`,
        severity: eventType === 'cancelled' ? 'warning' : 'info'
      });
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        status === 'cancelled' ? 'Cancelled CBT Examination' : 'Updated CBT Examination',
        'CBT Management',
        `${exam.courseCode} "${exam.title}": ${changes.join('; ') || 'updated'}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, exam: enrichExamSummary(exam, db) });
    }
  );

  // Eligible Students Preview per Examination
  app.get(
    '/api/super-admin/cbt/exams/:id/eligible-students',
    requirePermission('cbt_exam_creation', 'view'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const db = getDatabase();
      const exam = (db.cbtExams || []).find((e) => e.id === id);
      if (!exam) return res.status(404).json({ error: 'CBT examination not found.' });

      const evaluations = (db.students || []).map((st) => {
        const resElig = isStudentEligibleForExam(st, exam, db);
        const attemptsCount = (db.examAttempts || []).filter(
          (a) => a.examId === exam.id && a.studentId === st.id
        ).length;
        const activeSession = (db.cbtSessions || []).find(
          (s) => s.examId === exam.id && s.studentId === st.id && (s.status === 'in_progress' || s.status === 'paused')
        );
        return {
          id: st.id,
          fullName: st.fullName,
          matricNumber: st.matricNumber,
          departmentId: st.departmentId,
          level: st.level,
          session: st.session || db.settings?.currentSession,
          status: st.status || 'Active',
          eligible: resElig.eligible,
          reasons: resElig.reasons,
          attemptsCount,
          hasActiveSession: Boolean(activeSession)
        };
      });

      res.json({
        success: true,
        examId: exam.id,
        eligibleCount: evaluations.filter((e) => e.eligible).length,
        ineligibleCount: evaluations.filter((e) => !e.eligible).length,
        students: evaluations
      });
    }
  );

  // Approved Student Groups for CBT Assignment
  app.post(
    '/api/super-admin/cbt/student-groups',
    requirePermission('cbt_exam_creation', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { name, description = '', departmentId, level, session, studentIds = [], isApproved = true } = req.body || {};

      const cleanName = typeof name === 'string' ? name.trim() : '';
      if (!cleanName || cleanName.length < 2) {
        return res.status(400).json({ error: 'Student group name is required.' });
      }
      const validIds = Array.isArray(studentIds)
        ? studentIds.filter((sid) => (db.students || []).some((s) => s.id === sid))
        : [];

      const created: CBTStudentGroup = {
        id: `cbtgrp-${Date.now()}`,
        name: cleanName,
        description: String(description || ''),
        departmentId: departmentId || undefined,
        level: level ? Number(level) : undefined,
        session: session || db.settings?.currentSession,
        studentIds: validIds,
        isApproved: Boolean(isApproved),
        createdBy: actor.fullName,
        createdAt: new Date().toISOString()
      };
      if (!Array.isArray(db.cbtStudentGroups)) db.cbtStudentGroups = [];
      db.cbtStudentGroups.unshift(created);
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created CBT Student Group',
        'CBT Management',
        `Created group "${created.name}" (${created.studentIds.length} students, Approved=${created.isApproved})`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, group: created });
    }
  );

  // =====================================================================
  // C. QUESTION BANK CONTROL CENTRE
  // =====================================================================

  app.get(
    '/api/super-admin/cbt/questions',
    requirePermission('question_bank', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';
      const level = typeof req.query.level === 'string' ? Number(req.query.level) : 0;
      const topic = typeof req.query.topic === 'string' ? req.query.topic.trim().toLowerCase() : '';
      const qType = typeof req.query.questionType === 'string' ? req.query.questionType.trim() : '';

      const bank = (db.cbtQuestionBank || []).map((q) => {
        const linkedExams = (db.cbtExams || [])
          .filter((e) => (e.questions || []).some((eq) => eq.id === q.id))
          .map((e) => ({ id: e.id, title: e.title, courseCode: e.courseCode, status: getEffectiveExamStatus(e) }));
        return {
          ...q,
          linkedExamsCount: linkedExams.length,
          linkedExams
        };
      });

      const filtered = bank.filter((q) => {
        if (search) {
          const hay = `${q.questionText} ${q.topic || ''} ${q.courseCode || ''}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        if (courseId && courseId !== 'all' && q.courseId !== courseId) return false;
        if (level && q.level !== level) return false;
        if (topic && topic !== 'all' && (q.topic || '').toLowerCase() !== topic) return false;
        if (qType && qType !== 'all' && q.questionType !== qType) return false;
        return true;
      });

      const topics = Array.from(new Set(bank.map((q) => q.topic).filter(Boolean) as string[])).sort();

      res.json({
        success: true,
        questions: filtered,
        totalCount: bank.length,
        topics
      });
    }
  );

  app.post(
    '/api/super-admin/cbt/questions',
    requirePermission('question_bank', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        questionText,
        questionType = 'multiple_choice',
        options = [],
        correctOptionIndex = 0,
        expectedAnswerGuide = '',
        explanation = '',
        marks = 1,
        courseId,
        departmentId,
        level = 100,
        topic = 'General',
        imageUrl = '',
        difficulty = 'medium',
        assignToExamId
      } = req.body || {};

      const cleanText = typeof questionText === 'string' ? questionText.trim() : '';
      if (!cleanText || cleanText.length < 4) {
        return res.status(400).json({ error: 'Question text (minimum 4 characters) is required.' });
      }

      const validType: CBTQuestionType =
        questionType === 'true_false' || questionType === 'theory' ? questionType : 'multiple_choice';

      let cleanOptions: string[] = [];
      let resolvedCorrectIdx = 0;

      if (validType === 'multiple_choice') {
        cleanOptions = Array.isArray(options)
          ? options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 5)
          : [];
        if (cleanOptions.length < 2) {
          return res.status(400).json({ error: 'Multiple-choice questions require 2 to 5 answer options (A–E).' });
        }
        resolvedCorrectIdx = Number(correctOptionIndex);
        if (!Number.isInteger(resolvedCorrectIdx) || resolvedCorrectIdx < 0 || resolvedCorrectIdx >= cleanOptions.length) {
          return res.status(400).json({ error: 'Select a valid correct answer option (A–E).' });
        }
      } else if (validType === 'true_false') {
        cleanOptions = ['True', 'False'];
        resolvedCorrectIdx = Number(correctOptionIndex) === 1 ? 1 : 0;
      } else {
        cleanOptions = [];
        resolvedCorrectIdx = -1;
      }

      const imgCheck = isValidQuestionImageUrl(imageUrl);
      if (!imgCheck.ok) {
        return res.status(400).json({ error: imgCheck.error });
      }

      const course = (db.courses || []).find((c) => c.id === courseId);
      const now = new Date().toISOString();
      const created: CBTQuestion = {
        id: `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        questionText: cleanText,
        questionType: validType,
        options: cleanOptions,
        correctOptionIndex: resolvedCorrectIdx,
        expectedAnswerGuide: validType === 'theory' ? String(expectedAnswerGuide || '') : undefined,
        explanation: String(explanation || ''),
        marks: Math.min(100, Math.max(1, Number(marks) || 1)),
        courseId: course?.id || (typeof courseId === 'string' ? courseId : undefined),
        courseCode: course?.code || undefined,
        departmentId: departmentId || course?.departmentId || undefined,
        level: Number(level) || course?.level || 100,
        topic: String(topic || 'General').trim(),
        imageUrl: imgCheck.value || undefined,
        difficulty: difficulty === 'easy' || difficulty === 'hard' ? difficulty : 'medium',
        isActive: true,
        createdBy: actor.fullName,
        createdAt: now,
        updatedAt: now
      };

      if (!Array.isArray(db.cbtQuestionBank)) db.cbtQuestionBank = [];
      db.cbtQuestionBank.unshift(created);

      if (assignToExamId) {
        const exam = (db.cbtExams || []).find((e) => e.id === assignToExamId);
        if (exam && !exam.questions.some((eq) => eq.id === created.id)) {
          exam.questions.push(created);
          exam.totalQuestions = exam.questions.length;
          exam.totalMarks = exam.questions.reduce((acc, q) => acc + (Number(q.marks) || 1), 0);
        }
      }

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Created Question Bank Item',
        'Question Bank',
        `Added ${validType} question (${created.courseCode || 'General'}, ${created.level}L, Topic: ${created.topic}, ${created.marks} mk)`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, question: created });
    }
  );

  app.patch(
    '/api/super-admin/cbt/questions/:id',
    requirePermission('question_bank', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();
      const q = (db.cbtQuestionBank || []).find((item) => item.id === id);
      if (!q) return res.status(404).json({ error: 'Question not found.' });

      const {
        questionText,
        questionType,
        options,
        correctOptionIndex,
        expectedAnswerGuide,
        explanation,
        marks,
        courseId,
        departmentId,
        level,
        topic,
        imageUrl,
        difficulty
      } = req.body || {};

      if (typeof questionText === 'string' && questionText.trim().length >= 4) {
        q.questionText = questionText.trim();
      }
      if (questionType === 'multiple_choice' || questionType === 'true_false' || questionType === 'theory') {
        q.questionType = questionType;
      }
      if (q.questionType === 'true_false') {
        q.options = ['True', 'False'];
        q.correctOptionIndex = Number(correctOptionIndex ?? q.correctOptionIndex) === 1 ? 1 : 0;
      } else if (q.questionType === 'theory') {
        q.options = [];
        q.correctOptionIndex = -1;
        if (expectedAnswerGuide !== undefined) q.expectedAnswerGuide = String(expectedAnswerGuide);
      } else {
        if (Array.isArray(options)) {
          const clean = options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 5);
          if (clean.length < 2) {
            return res.status(400).json({ error: 'Multiple-choice questions require 2–5 options (A–E).' });
          }
          q.options = clean;
        }
        if (correctOptionIndex !== undefined) {
          const idx = Number(correctOptionIndex);
          if (!Number.isInteger(idx) || idx < 0 || idx >= q.options.length) {
            return res.status(400).json({ error: 'Correct option index is out of range.' });
          }
          q.correctOptionIndex = idx;
        }
      }

      if (imageUrl !== undefined) {
        const imgCheck = isValidQuestionImageUrl(imageUrl);
        if (!imgCheck.ok) return res.status(400).json({ error: imgCheck.error });
        q.imageUrl = imgCheck.value || undefined;
      }
      if (explanation !== undefined) q.explanation = String(explanation);
      if (marks !== undefined) q.marks = Math.min(100, Math.max(1, Number(marks) || 1));
      if (courseId !== undefined) {
        const course = (db.courses || []).find((c) => c.id === courseId);
        q.courseId = courseId;
        q.courseCode = course?.code || q.courseCode;
      }
      if (departmentId !== undefined) q.departmentId = departmentId;
      if (level !== undefined) q.level = Number(level) || q.level;
      if (topic !== undefined) q.topic = String(topic).trim();
      if (difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard') q.difficulty = difficulty;
      q.updatedAt = new Date().toISOString();

      // Propagate edits cleanly to linked exams
      for (const exam of db.cbtExams || []) {
        const exIdx = (exam.questions || []).findIndex((eq) => eq.id === q.id);
        if (exIdx >= 0) {
          exam.questions[exIdx] = { ...q };
          exam.totalMarks = exam.questions.reduce((acc, item) => acc + (Number(item.marks) || 1), 0);
          exam.totalQuestions = exam.questions.length;
        }
      }

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Question Bank Item',
        'Question Bank',
        `Updated question ${q.id} (${q.courseCode || 'General'})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, question: q });
    }
  );

  app.delete(
    '/api/super-admin/cbt/questions/:id',
    requirePermission('question_bank', 'delete'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { confirmed = false } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      if (confirmed !== true) {
        return res.status(400).json({ error: 'Explicit confirmation is required before deleting a question.' });
      }

      const idx = (db.cbtQuestionBank || []).findIndex((item) => item.id === id);
      if (idx < 0) return res.status(404).json({ error: 'Question not found.' });

      const activeExamRefs = (db.cbtExams || []).filter((e) => {
        const eff = getEffectiveExamStatus(e);
        return (eff === 'active' || eff === 'scheduled') && (e.questions || []).some((eq) => eq.id === id);
      });

      if (activeExamRefs.length > 0) {
        return res.status(409).json({
          code: 'QUESTION_IN_ACTIVE_EXAM',
          error: `Cannot delete question because it is attached to ${activeExamRefs.length} active/scheduled examination(s) (${activeExamRefs.map((e) => e.courseCode).join(', ')}). Remove it from scheduled exams first.`
        });
      }

      const removed = db.cbtQuestionBank[idx];
      db.cbtQuestionBank.splice(idx, 1);

      // Remove only from draft/paused exams safely
      for (const exam of db.cbtExams || []) {
        const before = exam.questions.length;
        exam.questions = (exam.questions || []).filter((eq) => eq.id !== id);
        if (exam.questions.length !== before) {
          exam.totalQuestions = exam.questions.length;
          exam.totalMarks = exam.questions.reduce((acc, item) => acc + (Number(item.marks) || 1), 0);
        }
      }

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Deleted Question Bank Item',
        'Question Bank',
        `Deleted question ${removed.id} (${removed.courseCode || 'General'})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true });
    }
  );

  // Assign Question Bank items to an examination
  app.post(
    '/api/super-admin/cbt/exams/:id/assign-questions',
    requirePermission('cbt_exam_creation', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { questionIds } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      const exam = (db.cbtExams || []).find((e) => e.id === id);
      if (!exam) return res.status(404).json({ error: 'CBT examination not found.' });
      if (!Array.isArray(questionIds)) {
        return res.status(400).json({ error: 'questionIds array is required.' });
      }

      const bankMap = new Map<string, CBTQuestion>();
      for (const q of db.cbtQuestionBank || []) bankMap.set(q.id, q);
      for (const q of exam.questions || []) {
        if (!bankMap.has(q.id)) bankMap.set(q.id, q);
      }

      const selected = questionIds.map((qid) => bankMap.get(String(qid))).filter(Boolean) as CBTQuestion[];
      exam.questions = selected.map((q) => ({ ...q }));
      exam.totalQuestions = exam.questions.length;
      exam.totalMarks = exam.questions.reduce((acc, q) => acc + (Number(q.marks) || 1), 0);
      const pct = Number(exam.passMarkPercentage ?? 50);
      exam.passMark = Math.max(1, Math.round((pct / 100) * (exam.totalMarks || 10)));
      exam.updatedAt = new Date().toISOString();

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Examination Questions',
        'CBT Management',
        `Assigned ${exam.questions.length} question(s) (${exam.totalMarks} total marks) to ${exam.courseCode}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, exam: enrichExamSummary(exam, db) });
    }
  );

  // Question Bank Template & Export (CSV / XLSX)
  app.get(
    '/api/super-admin/cbt/questions/template',
    requirePermission('question_bank', 'view'),
    (req: Request, res: Response) => {
      const format = String(req.query.format || 'csv').toLowerCase();
      const headers = [
        'courseCode',
        'level',
        'topic',
        'questionType',
        'questionText',
        'optionA',
        'optionB',
        'optionC',
        'optionD',
        'optionE',
        'correctOption',
        'marks',
        'explanation'
      ];
      const sample = [
        [
          'NUR 101',
          '100',
          'Infection Control',
          'multiple_choice',
          'Which antiseptic is standard for pre-operative surgical hand scrub?',
          'Chlorhexidine gluconate 4%',
          'Plain tap water only',
          'Isopropyl alcohol spray only',
          'Normal saline 0.9%',
          'Distilled water',
          'A',
          '2',
          '4% chlorhexidine provides persistent antimicrobial activity.'
        ],
        [
          'NUR 101',
          '100',
          'Ethics',
          'true_false',
          'Patient confidentiality remains binding even after patient discharge.',
          'True',
          'False',
          '',
          '',
          '',
          'A',
          '1',
          'Professional nursing ethics require ongoing confidentiality.'
        ]
      ];
      if (format === 'xlsx') {
        const buf = buildXlsxBuffer('Question Bank Template', headers, sample);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="richest_question_bank_template.xlsx"');
        return res.send(buf);
      }
      const buf = buildCsvBuffer(headers, sample);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="richest_question_bank_template.csv"');
      return res.send(buf);
    }
  );

  app.get(
    '/api/super-admin/cbt/questions/export',
    requirePermission('question_bank', 'view'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const format = String(req.query.format || 'csv').toLowerCase();
      const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';

      const items = (db.cbtQuestionBank || []).filter((q) => !courseId || courseId === 'all' || q.courseId === courseId);
      const headers = [
        'courseCode',
        'level',
        'topic',
        'questionType',
        'questionText',
        'optionA',
        'optionB',
        'optionC',
        'optionD',
        'optionE',
        'correctOption',
        'marks',
        'explanation'
      ];
      const letters = ['A', 'B', 'C', 'D', 'E'];
      const rows = items.map((q) => [
        q.courseCode || '',
        q.level || 100,
        q.topic || '',
        q.questionType,
        q.questionText,
        q.options?.[0] || '',
        q.options?.[1] || '',
        q.options?.[2] || '',
        q.options?.[3] || '',
        q.options?.[4] || '',
        q.questionType === 'theory' ? 'RUBRIC' : letters[q.correctOptionIndex] || 'A',
        q.marks || 1,
        q.explanation || q.expectedAnswerGuide || ''
      ]);

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        `Exported Question Bank (${format.toUpperCase()})`,
        'Question Bank',
        `Exported ${items.length} question(s)`,
        req.ip || '127.0.0.1'
      );

      if (format === 'xlsx') {
        const buf = buildXlsxBuffer('RICHEST Question Bank', headers, rows);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="richest_question_bank_export.xlsx"');
        return res.send(buf);
      }
      const buf = buildCsvBuffer(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="richest_question_bank_export.csv"');
      return res.send(buf);
    }
  );

  function parseAndValidateQuestionRows(headers: string[], rawRows: string[][], db: DatabaseSchema) {
    const norm = headers.map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
    const idxText = norm.findIndex((h) => h === 'questiontext' || h === 'question');
    const idxCourse = norm.findIndex((h) => h === 'coursecode' || h === 'course');
    const idxLevel = norm.findIndex((h) => h === 'level');
    const idxTopic = norm.findIndex((h) => h === 'topic');
    const idxType = norm.findIndex((h) => h === 'questiontype' || h === 'type');
    const idxOptA = norm.findIndex((h) => h === 'optiona' || h === 'a');
    const idxOptB = norm.findIndex((h) => h === 'optionb' || h === 'b');
    const idxOptC = norm.findIndex((h) => h === 'optionc' || h === 'c');
    const idxOptD = norm.findIndex((h) => h === 'optiond' || h === 'd');
    const idxOptE = norm.findIndex((h) => h === 'optione' || h === 'e');
    const idxCorrect = norm.findIndex((h) => h === 'correctoption' || h === 'answer');
    const idxMarks = norm.findIndex((h) => h === 'marks' || h === 'mark');
    const idxExpl = norm.findIndex((h) => h === 'explanation' || h === 'rubric');

    if (idxText < 0) {
      return { structureError: 'Missing required column "questionText" in uploaded question bank file.', rows: [] };
    }

    const existingTexts = new Set((db.cbtQuestionBank || []).map((q) => q.questionText.trim().toLowerCase()));
    const seenInFile = new Set<string>();
    const letters = ['A', 'B', 'C', 'D', 'E'];

    const validated = rawRows.map((cells, rIdx) => {
      const text = (cells[idxText] || '').trim();
      const courseRaw = idxCourse >= 0 ? (cells[idxCourse] || '').trim() : '';
      const matchedCourse = (db.courses || []).find(
        (c) => c.code.toLowerCase() === courseRaw.toLowerCase() || c.id === courseRaw
      );
      const qTypeRaw = idxType >= 0 ? (cells[idxType] || '').trim().toLowerCase() : 'multiple_choice';
      const qType: CBTQuestionType =
        qTypeRaw === 'true_false' || qTypeRaw === 'tf'
          ? 'true_false'
          : qTypeRaw === 'theory'
            ? 'theory'
            : 'multiple_choice';

      const opts =
        qType === 'true_false'
          ? ['True', 'False']
          : qType === 'theory'
            ? []
            : [idxOptA, idxOptB, idxOptC, idxOptD, idxOptE]
                .map((i) => (i >= 0 ? (cells[i] || '').trim() : ''))
                .filter(Boolean);

      const corrRaw = idxCorrect >= 0 ? (cells[idxCorrect] || '').trim().toUpperCase() : 'A';
      let corrIdx = letters.indexOf(corrRaw);
      if (corrIdx < 0 && /^\d+$/.test(corrRaw)) corrIdx = Number(corrRaw);
      if (qType === 'theory') corrIdx = -1;

      const errors: string[] = [];
      let status: 'valid' | 'duplicate' | 'error' = 'valid';

      if (!text || text.length < 4) errors.push('Question text missing/too short');
      if (qType === 'multiple_choice') {
        if (opts.length < 2) errors.push('Need at least 2 options (A–E)');
        if (corrIdx < 0 || corrIdx >= opts.length) errors.push('Invalid correctOption (use A–E)');
      }
      if (qType === 'true_false' && corrIdx !== 0 && corrIdx !== 1) {
        errors.push('True/False requires correctOption A (True) or B (False)');
      }

      const lowerText = text.toLowerCase();
      if (lowerText && (existingTexts.has(lowerText) || seenInFile.has(lowerText))) {
        status = 'duplicate';
        errors.push('Duplicate question already exists');
      } else if (errors.length > 0) {
        status = 'error';
      }
      if (lowerText) seenInFile.add(lowerText);

      return {
        rowNumber: rIdx + 2,
        questionText: text,
        questionType: qType,
        options: opts,
        correctOptionIndex: corrIdx,
        marks: idxMarks >= 0 ? Math.max(1, Number(cells[idxMarks]) || 1) : 1,
        courseId: matchedCourse?.id || undefined,
        courseCode: matchedCourse?.code || courseRaw || 'GEN',
        departmentId: matchedCourse?.departmentId || undefined,
        level: idxLevel >= 0 ? Number(cells[idxLevel]) || matchedCourse?.level || 100 : matchedCourse?.level || 100,
        topic: idxTopic >= 0 && cells[idxTopic]?.trim() ? cells[idxTopic].trim() : 'Imported',
        explanation: idxExpl >= 0 ? (cells[idxExpl] || '').trim() : '',
        validationStatus: status,
        errors
      };
    });

    return { structureError: null, rows: validated };
  }

  app.post(
    '/api/super-admin/cbt/questions/import/preview',
    requirePermission('question_bank', 'create'),
    (req: Request, res: Response) => {
      const { fileName = '', fileContentBase64, csvText } = req.body || {};
      const db = getDatabase();
      try {
        const lower = String(fileName).toLowerCase();
        const parsed =
          typeof csvText === 'string' && csvText.trim() && !lower.endsWith('.xlsx')
            ? parseCsvText(csvText)
            : typeof fileContentBase64 === 'string' && fileContentBase64.trim()
              ? (() => {
                  const clean = fileContentBase64.includes(',') ? fileContentBase64.split(',')[1] : fileContentBase64;
                  const buf = Buffer.from(clean, 'base64');
                  if (buf.length > 5 * 1024 * 1024) throw new Error('File exceeds 5 MB limit.');
                  return lower.endsWith('.xlsx') || (buf[0] === 0x50 && buf[1] === 0x4b)
                    ? parseXlsxBuffer(buf)
                    : parseCsvText(buf.toString('utf8'));
                })()
              : null;

        if (!parsed) return res.status(400).json({ error: 'Upload a valid .csv or .xlsx question file.' });
        const check = parseAndValidateQuestionRows(parsed.headers, parsed.rows, db);
        if (check.structureError) return res.status(400).json({ error: check.structureError });

        res.json({
          success: true,
          summary: {
            totalRows: check.rows.length,
            validCount: check.rows.filter((r) => r.validationStatus === 'valid').length,
            duplicateCount: check.rows.filter((r) => r.validationStatus === 'duplicate').length,
            errorCount: check.rows.filter((r) => r.validationStatus === 'error').length
          },
          rows: check.rows
        });
      } catch (err: any) {
        res.status(400).json({ error: err?.message || 'Unable to parse question bank file.' });
      }
    }
  );

  app.post(
    '/api/super-admin/cbt/questions/import/commit',
    requirePermission('question_bank', 'create'),
    (req: Request, res: Response) => {
      const { confirmed, rows, fileName = 'question_import' } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      if (confirmed !== true) {
        return res.status(400).json({ error: 'Explicit confirmation is required before importing questions.' });
      }
      if (!Array.isArray(rows) || rows.length === 0) {
        return res.status(400).json({ error: 'No validated question rows provided.' });
      }

      const existingTexts = new Set((db.cbtQuestionBank || []).map((q) => q.questionText.trim().toLowerCase()));
      if (!Array.isArray(db.cbtQuestionBank)) db.cbtQuestionBank = [];

      const now = new Date().toISOString();
      let insertedCount = 0;
      let skippedCount = 0;

      for (const r of rows) {
        const text = String(r.questionText || '').trim();
        if (r.validationStatus !== 'valid' || !text || text.length < 4 || existingTexts.has(text.toLowerCase())) {
          skippedCount += 1;
          continue;
        }
        existingTexts.add(text.toLowerCase());
        db.cbtQuestionBank.unshift({
          id: `q-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          questionText: text,
          questionType: r.questionType === 'true_false' || r.questionType === 'theory' ? r.questionType : 'multiple_choice',
          options: Array.isArray(r.options) ? r.options.slice(0, 5) : [],
          correctOptionIndex: typeof r.correctOptionIndex === 'number' ? r.correctOptionIndex : 0,
          expectedAnswerGuide: r.questionType === 'theory' ? String(r.explanation || '') : undefined,
          explanation: r.questionType !== 'theory' ? String(r.explanation || '') : undefined,
          marks: Math.max(1, Number(r.marks) || 1),
          courseId: r.courseId,
          courseCode: r.courseCode,
          departmentId: r.departmentId,
          level: Number(r.level) || 100,
          topic: String(r.topic || 'Imported'),
          isActive: true,
          createdBy: actor.fullName,
          createdAt: now,
          updatedAt: now
        });
        insertedCount += 1;
      }

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Imported Question Bank Items',
        'Question Bank',
        `Imported ${insertedCount} question(s) from "${fileName}" (${skippedCount} skipped)`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({ success: true, importedCount: insertedCount, skippedCount });
    }
  );

  // =====================================================================
  // D. LIVE EXAMINATION MONITORING CONSOLE (REAL SESSION TELEMETRY ONLY)
  // =====================================================================

  app.get(
    '/api/super-admin/cbt/monitoring',
    requirePermission('exam_monitoring', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      autoFinalizeExpiredSessions(db);
      const examIdFilter = typeof req.query.examId === 'string' ? req.query.examId.trim() : '';

      const now = Date.now();
      const sessions = (db.cbtSessions || [])
        .filter((s) => !examIdFilter || examIdFilter === 'all' || s.examId === examIdFilter)
        .map((s) => {
          const exam = (db.cbtExams || []).find((e) => e.id === s.examId);
          const endMs = Date.parse(s.serverEndAt);
          const remainingSeconds =
            s.status === 'submitted' || s.status === 'timed_out' || s.status === 'terminated'
              ? 0
              : s.status === 'paused' && s.pausedAt
                ? Math.max(0, Math.floor((endMs - Date.parse(s.pausedAt)) / 1000))
                : Math.max(0, Math.floor((endMs - now) / 1000));
          return {
            ...s,
            examTitle: exam?.title || s.examId,
            courseCode: exam?.courseCode || '',
            remainingSeconds,
            progressPercent: s.totalQuestions > 0 ? Math.round((s.answeredCount / s.totalQuestions) * 100) : 0
          };
        });

      const activeExams = (db.cbtExams || [])
        .filter((e) => getEffectiveExamStatus(e) === 'active')
        .map((e) => enrichExamSummary(e, db));

      const submittedAttempts = (db.examAttempts || []).filter(
        (a) => !examIdFilter || examIdFilter === 'all' || a.examId === examIdFilter
      );
      const events = (db.cbtEvents || [])
        .filter((ev) => !examIdFilter || examIdFilter === 'all' || ev.examId === examIdFilter)
        .slice(0, 120);

      const suspiciousAlerts = events.filter((ev) => ev.severity === 'warning' || ev.severity === 'critical');

      res.json({
        success: true,
        checkedAt: new Date().toISOString(),
        summary: {
          activeExaminationsCount: activeExams.length,
          studentsInProgressCount: sessions.filter((s) => s.status === 'in_progress').length,
          pausedSessionsCount: sessions.filter((s) => s.status === 'paused').length,
          disconnectedSessionsCount: sessions.filter((s) => s.status === 'disconnected').length,
          pendingSubmissionsCount: sessions.filter((s) => s.status === 'in_progress' || s.status === 'paused' || s.status === 'disconnected').length,
          submittedCount: submittedAttempts.length,
          suspiciousAlertsCount: suspiciousAlerts.length
        },
        activeExams,
        sessions,
        submittedAttempts: submittedAttempts.slice(0, 100),
        events,
        suspiciousAlerts
      });
    }
  );

  app.post(
    '/api/super-admin/cbt/monitoring/sessions/:sessionId/pause',
    requirePermission('exam_monitoring', 'edit'),
    (req: Request, res: Response) => {
      const { sessionId } = req.params;
      const { reason = 'Invigilator pause' } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      const session = (db.cbtSessions || []).find((s) => s.id === sessionId);
      if (!session) return res.status(404).json({ error: 'Examination session not found.' });
      if (session.status !== 'in_progress' && session.status !== 'disconnected') {
        return res.status(400).json({ error: `Cannot pause session in "${session.status}" state.` });
      }

      session.status = 'paused';
      session.pausedAt = new Date().toISOString();
      const exam = (db.cbtExams || []).find((e) => e.id === session.examId);
      appendCbtEvent(db, {
        examId: session.examId,
        examTitle: exam?.title,
        sessionId: session.id,
        studentId: session.studentId,
        studentName: session.studentName,
        matricNumber: session.matricNumber,
        eventType: 'paused',
        actor: actor.fullName,
        actorRole: actor.role,
        details: `Session paused: ${String(reason)}`,
        severity: 'warning'
      });
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Paused Student CBT Session',
        'Examination Monitoring',
        `Paused CBT session ${session.id} for ${session.studentName} (${session.matricNumber})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, session });
    }
  );

  app.post(
    '/api/super-admin/cbt/monitoring/sessions/:sessionId/resume',
    requirePermission('exam_monitoring', 'edit'),
    (req: Request, res: Response) => {
      const { sessionId } = req.params;
      const actor = getActor(req);
      const db = getDatabase();

      const session = (db.cbtSessions || []).find((s) => s.id === sessionId);
      if (!session) return res.status(404).json({ error: 'Examination session not found.' });
      if (session.status !== 'paused') {
        return res.status(400).json({ error: 'Only paused sessions can be resumed.' });
      }

      const nowMs = Date.now();
      const pausedMs = session.pausedAt ? Math.max(0, nowMs - Date.parse(session.pausedAt)) : 0;
      const prevEndMs = Date.parse(session.serverEndAt);
      if (Number.isFinite(prevEndMs) && pausedMs > 0) {
        session.serverEndAt = new Date(prevEndMs + pausedMs).toISOString();
        session.pausedTotalSeconds = (session.pausedTotalSeconds || 0) + Math.floor(pausedMs / 1000);
      }
      session.pausedAt = undefined;
      session.status = 'in_progress';
      session.lastHeartbeatAt = new Date(nowMs).toISOString();

      const exam = (db.cbtExams || []).find((e) => e.id === session.examId);
      appendCbtEvent(db, {
        examId: session.examId,
        examTitle: exam?.title,
        sessionId: session.id,
        studentId: session.studentId,
        studentName: session.studentName,
        matricNumber: session.matricNumber,
        eventType: 'resumed',
        actor: actor.fullName,
        actorRole: actor.role,
        details: `Resumed examination session (+${Math.floor(pausedMs / 1000)}s timer credit restored).`,
        severity: 'info'
      });
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Resumed Student CBT Session',
        'Examination Monitoring',
        `Resumed CBT session ${session.id} for ${session.studentName}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, session });
    }
  );

  app.post(
    '/api/super-admin/cbt/monitoring/sessions/:sessionId/terminate',
    requirePermission('exam_monitoring', 'approve'),
    (req: Request, res: Response) => {
      const { sessionId } = req.params;
      const { reason, confirmed } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      if (confirmed !== true || !reason || String(reason).trim().length < 4) {
        return res.status(400).json({
          error: 'Explicit confirmation and a clear incident reason (minimum 4 characters) are required to terminate a live session.'
        });
      }

      const session = (db.cbtSessions || []).find((s) => s.id === sessionId);
      if (!session) return res.status(404).json({ error: 'Examination session not found.' });
      if (session.status === 'submitted' || session.status === 'terminated') {
        return res.status(409).json({ error: `Session is already ${session.status}.` });
      }

      const cleanReason = String(reason).trim();
      const nowIso = new Date().toISOString();
      const exam = (db.cbtExams || []).find((e) => e.id === session.examId);

      session.status = 'terminated';
      session.terminationReason = cleanReason;
      session.terminatedBy = actor.fullName;
      session.incidentNotes.unshift({
        id: `inc-${Date.now()}`,
        note: `TERMINATED: ${cleanReason}`,
        actor: actor.fullName,
        timestamp: nowIso
      });

      if (exam) {
        const graded = gradeAttemptAnswers(exam, session.savedAnswers || {}, session.optionOrderMap);
        if (!Array.isArray(db.examAttempts)) db.examAttempts = [];
        db.examAttempts.unshift({
          id: `att-${Date.now()}`,
          examId: exam.id,
          sessionId: session.id,
          studentId: session.studentId,
          studentName: session.studentName,
          matricNumber: session.matricNumber,
          startedAt: session.startedAt,
          submittedAt: nowIso,
          answers: graded.normalizedAnswersArray,
          score: graded.score,
          maxScore: graded.maxScore,
          percentage: graded.percentage,
          totalQuestions: graded.totalQuestions,
          passed: false,
          status: 'terminated',
          syncMode: session.syncMode || 'online',
          syncStatus: 'synced',
          syncedAt: nowIso,
          incidentSummary: cleanReason
        });
      }

      appendCbtEvent(db, {
        examId: session.examId,
        examTitle: exam?.title,
        sessionId: session.id,
        studentId: session.studentId,
        studentName: session.studentName,
        matricNumber: session.matricNumber,
        eventType: 'terminated',
        actor: actor.fullName,
        actorRole: actor.role,
        details: `Session forcibly terminated: ${cleanReason}`,
        severity: 'critical'
      });
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Terminated Student CBT Session',
        'Examination Monitoring',
        `Terminated session ${session.id} (${session.matricNumber}): ${cleanReason}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, session });
    }
  );

  app.post(
    '/api/super-admin/cbt/monitoring/sessions/:sessionId/incident',
    requirePermission('exam_monitoring', 'edit'),
    (req: Request, res: Response) => {
      const { sessionId } = req.params;
      const { note, severity = 'warning' } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      if (!note || typeof note !== 'string' || note.trim().length < 3) {
        return res.status(400).json({ error: 'Incident note text is required.' });
      }
      const session = (db.cbtSessions || []).find((s) => s.id === sessionId);
      if (!session) return res.status(404).json({ error: 'Examination session not found.' });

      const cleanNote = note.trim();
      const nowIso = new Date().toISOString();
      session.incidentNotes.unshift({
        id: `inc-${Date.now()}`,
        note: cleanNote,
        actor: actor.fullName,
        timestamp: nowIso
      });
      if (severity === 'warning' || severity === 'critical') {
        session.suspiciousCount += 1;
      }

      const exam = (db.cbtExams || []).find((e) => e.id === session.examId);
      appendCbtEvent(db, {
        examId: session.examId,
        examTitle: exam?.title,
        sessionId: session.id,
        studentId: session.studentId,
        studentName: session.studentName,
        matricNumber: session.matricNumber,
        eventType: 'incident_note',
        actor: actor.fullName,
        actorRole: actor.role,
        details: cleanNote,
        severity: severity === 'critical' ? 'critical' : severity === 'info' ? 'info' : 'warning'
      });
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Recorded CBT Incident Note',
        'Examination Monitoring',
        `Incident note for ${session.matricNumber}: ${cleanNote}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, session });
    }
  );

  // =====================================================================
  // E. ONLINE & OFFLINE CBT CONTROL & SYNCHRONIZATION
  // =====================================================================

  app.get(
    '/api/super-admin/cbt/offline-status',
    requirePermission('cbt_exam_creation', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const cbtPortalBtn = (db.websiteButtons || []).find((b) => b.buttonKey === 'cbt_portal');
      const onlineEnabled = db.featureFlags?.cbtExaminations !== false && db.settings?.cbtActive !== false;

      const offlineAttempts = (db.examAttempts || []).filter((a) => a.syncMode === 'offline');
      const pendingAttempts = (db.examAttempts || []).filter((a) => a.syncStatus === 'pending_sync');
      const failedAttempts = (db.examAttempts || []).filter((a) => a.syncStatus === 'sync_failed');
      const syncedAttempts = (db.examAttempts || []).filter((a) => a.syncStatus === 'synced' && a.syncedAt);

      const lastSynced = syncedAttempts
        .map((a) => a.syncedAt || a.submittedAt || '')
        .filter(Boolean)
        .sort()
        .pop() || null;

      res.json({
        success: true,
        onlineStatus: {
          enabled: onlineEnabled,
          portalConfigured: Boolean(cbtPortalBtn?.targetViewOrUrl),
          activeOnlineExams: (db.cbtExams || []).filter((e) => getEffectiveExamStatus(e) === 'active').length
        },
        offlineStatus: {
          packagesCount: (db.cbtOfflinePackages || []).length,
          totalOfflineRecords: offlineAttempts.length,
          pendingSyncCount: pendingAttempts.length,
          failedSyncCount: failedAttempts.length,
          lastSuccessfulSyncAt: lastSynced,
          preservesUnsyncedPolicy: true
        },
        packages: db.cbtOfflinePackages || [],
        pendingRecords: pendingAttempts,
        failedRecords: failedAttempts
      });
    }
  );

  app.post(
    '/api/super-admin/cbt/exams/:id/export-offline-package',
    requirePermission('cbt_exam_creation', 'approve'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const actor = getActor(req);
      const db = getDatabase();

      const exam = (db.cbtExams || []).find((e) => e.id === id);
      if (!exam) return res.status(404).json({ error: 'Examination not found.' });
      if ((exam.questions || []).length === 0) {
        return res.status(400).json({ error: 'Cannot export offline package for an examination with zero questions.' });
      }

      const eligibleStudents = (db.students || [])
        .filter((st) => isStudentEligibleForExam(st, exam, db).eligible)
        .map((st) => ({
          id: st.id,
          matricNumber: st.matricNumber,
          fullName: st.fullName,
          level: st.level,
          departmentId: st.departmentId
        }));

      const version = `v${((db.cbtOfflinePackages || []).filter((p) => p.examId === exam.id).length + 1)}.0`;
      const nowIso = new Date().toISOString();

      // Safe offline examination package (no server secrets, no private LAN IPs)
      const packagePayload = {
        format: 'RICHEST-CBT-OFFLINE-PKG-1',
        packageVersion: version,
        exportedAt: nowIso,
        exam: {
          id: exam.id,
          courseCode: exam.courseCode,
          courseTitle: exam.courseTitle,
          examType: exam.examType || 'Examination',
          title: exam.title,
          instructions: exam.instructions,
          durationMinutes: exam.durationMinutes,
          passMarkPercentage: exam.passMarkPercentage,
          totalMarks: exam.totalMarks || exam.questions.length,
          startDate: exam.startDate,
          endDate: exam.endDate,
          settings: exam.settings
        },
        eligibleStudents,
        questions: sanitizeQuestionsForStudent(exam.questions)
      };

      const checksum = crypto
        .createHash('sha256')
        .update(JSON.stringify(packagePayload))
        .digest('hex')
        .slice(0, 16);

      if (!Array.isArray(db.cbtOfflinePackages)) db.cbtOfflinePackages = [];
      for (const prev of db.cbtOfflinePackages) {
        if (prev.examId === exam.id && prev.status === 'ready') prev.status = 'superseded';
      }

      const pkgRecord: CBTOfflinePackageRecord = {
        id: `offpkg-${Date.now()}`,
        examId: exam.id,
        examTitle: exam.title,
        courseCode: exam.courseCode,
        packageVersion: version,
        exportedAt: nowIso,
        exportedBy: actor.fullName,
        questionCount: exam.questions.length,
        eligibleStudentsCount: eligibleStudents.length,
        checksum,
        status: 'ready'
      };

      db.cbtOfflinePackages.unshift(pkgRecord);
      exam.offlinePackageVersion = version;
      exam.lastOfflineExportAt = nowIso;

      appendCbtEvent(db, {
        examId: exam.id,
        examTitle: exam.title,
        eventType: 'offline_sync',
        actor: actor.fullName,
        actorRole: actor.role,
        details: `Generated offline CBT package ${version} (${exam.questions.length} questions, ${eligibleStudents.length} eligible students, checksum ${checksum}).`,
        severity: 'info'
      });
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Exported Offline CBT Package',
        'CBT Management',
        `Generated offline CBT bundle ${version} for ${exam.courseCode} (checksum ${checksum})`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, packageRecord: pkgRecord, packageBundle: packagePayload });
    }
  );

  // Sync validated offline exam records without EVER deleting unsynchronized records
  app.post(
    '/api/super-admin/cbt/offline-sync/reconcile',
    requirePermission('cbt_exam_creation', 'edit'),
    (req: Request, res: Response) => {
      const { offlineAttempts = [], retryPending = false } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();
      if (!Array.isArray(db.examAttempts)) db.examAttempts = [];

      const nowIso = new Date().toISOString();
      let syncedCount = 0;
      let failedCount = 0;

      // Retry existing pending/failed records safely
      if (retryPending) {
        for (const att of db.examAttempts) {
          if (att.syncStatus === 'pending_sync' || att.syncStatus === 'sync_failed') {
            const exam = (db.cbtExams || []).find((e) => e.id === att.examId);
            if (!exam) {
              att.syncStatus = 'sync_failed';
              att.incidentSummary = 'Referenced examination not found during retry; preserved for manual inspection.';
              failedCount += 1;
            } else {
              att.syncStatus = 'synced';
              att.syncedAt = nowIso;
              syncedCount += 1;
            }
          }
        }
      }

      // Ingest uploaded offline result batch safely
      if (Array.isArray(offlineAttempts)) {
        for (const item of offlineAttempts) {
          const exam = (db.cbtExams || []).find((e) => e.id === item.examId);
          const student = (db.students || []).find(
            (s) =>
              s.id === item.studentId ||
              (item.matricNumber && s.matricNumber.toLowerCase() === String(item.matricNumber).trim().toLowerCase())
          );

          if (!exam || !student) {
            // Preserve failed record — NEVER drop unsynchronized offline records
            db.examAttempts.unshift({
              id: item.id || `off-fail-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              examId: String(item.examId || 'unknown'),
              studentId: String(item.studentId || 'unknown'),
              studentName: String(item.studentName || 'Unmatched Candidate'),
              matricNumber: String(item.matricNumber || 'UNKNOWN'),
              startedAt: item.startedAt || nowIso,
              submittedAt: item.submittedAt || nowIso,
              answers: item.answers || {},
              score: Number(item.score) || 0,
              percentage: Number(item.percentage) || 0,
              totalQuestions: Number(item.totalQuestions) || 0,
              passed: false,
              status: 'submitted',
              syncMode: 'offline',
              syncStatus: 'sync_failed',
              incidentSummary: !exam ? 'Exam ID not matched in central registry' : 'Student matric number not matched in central registry'
            });
            failedCount += 1;
            continue;
          }

          const duplicate = db.examAttempts.some(
            (a) =>
              (item.id && a.id === item.id) ||
              (a.examId === exam.id && a.studentId === student.id && a.submittedAt === item.submittedAt)
          );
          if (duplicate) continue;

          const graded = gradeAttemptAnswers(exam, item.answers || {});
          db.examAttempts.unshift({
            id: item.id || `att-off-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            examId: exam.id,
            studentId: student.id,
            studentName: student.fullName,
            matricNumber: student.matricNumber,
            startedAt: item.startedAt || nowIso,
            submittedAt: item.submittedAt || nowIso,
            answers: graded.normalizedAnswersArray,
            score: graded.score,
            maxScore: graded.maxScore,
            percentage: graded.percentage,
            totalQuestions: graded.totalQuestions,
            passed: graded.passed,
            status: 'submitted',
            syncMode: 'offline',
            syncStatus: 'synced',
            syncedAt: nowIso
          });
          syncedCount += 1;
        }
      }

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Reconciled Offline CBT Sync',
        'CBT Management',
        `Synchronized ${syncedCount} offline record(s), ${failedCount} retained as sync_failed for review`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, syncedCount, failedCount });
    }
  );

  // =====================================================================
  // F. EXAMINATION REPORTS & EXPORTS (CSV / XLSX / PRINT-READY DATA)
  // =====================================================================

  function buildReportsPayload(db: DatabaseSchema, examIdFilter: string) {
    const exams = (db.cbtExams || []).filter((e) => !examIdFilter || examIdFilter === 'all' || e.id === examIdFilter);
    const attempts = (db.examAttempts || []).filter((a) => !examIdFilter || examIdFilter === 'all' || a.examId === examIdFilter);
    const sessions = (db.cbtSessions || []).filter((s) => !examIdFilter || examIdFilter === 'all' || s.examId === examIdFilter);
    const incidents = (db.cbtEvents || []).filter(
      (ev) =>
        (!examIdFilter || examIdFilter === 'all' || ev.examId === examIdFilter) &&
        (ev.severity === 'warning' || ev.severity === 'critical' || ev.eventType === 'incident_note' || ev.eventType === 'terminated')
    );

    const examHistory = exams.map((exam) => {
      const exAttempts = attempts.filter((a) => a.examId === exam.id);
      const exSessions = sessions.filter((s) => s.examId === exam.id);
      const eligibleCount = (db.students || []).filter((s) => isStudentEligibleForExam(s, exam, db).eligible).length;
      const submittedCount = exAttempts.filter((a) => a.status === 'submitted' || a.status === 'timed_out').length;
      const pendingCount = exSessions.filter((s) => s.status === 'in_progress' || s.status === 'paused' || s.status === 'disconnected').length;
      const passedCount = exAttempts.filter((a) => a.passed).length;
      const avgPct =
        exAttempts.length > 0
          ? Math.round(exAttempts.reduce((acc, a) => acc + (Number(a.percentage) || 0), 0) / exAttempts.length)
          : 0;

      return {
        examId: exam.id,
        title: exam.title,
        courseCode: exam.courseCode,
        courseTitle: exam.courseTitle,
        examType: exam.examType || 'Examination',
        status: getEffectiveExamStatus(exam),
        eligibleCount,
        submittedCount,
        pendingCount,
        attendanceRatePercent: eligibleCount > 0 ? Math.min(100, Math.round((submittedCount / eligibleCount) * 100)) : 0,
        passedCount,
        passRatePercent: exAttempts.length > 0 ? Math.round((passedCount / exAttempts.length) * 100) : 0,
        averageScorePercent: avgPct
      };
    });

    const courseMap = new Map<string, { courseCode: string; courseTitle: string; attempts: number; passed: number; pctSum: number }>();
    for (const att of attempts) {
      const exam = (db.cbtExams || []).find((e) => e.id === att.examId);
      const key = exam?.courseCode || att.examId;
      const existing = courseMap.get(key) || {
        courseCode: key,
        courseTitle: exam?.courseTitle || '',
        attempts: 0,
        passed: 0,
        pctSum: 0
      };
      existing.attempts += 1;
      if (att.passed) existing.passed += 1;
      existing.pctSum += Number(att.percentage) || 0;
      courseMap.set(key, existing);
    }

    const coursePerformance = Array.from(courseMap.values()).map((c) => ({
      ...c,
      averagePercent: c.attempts > 0 ? Math.round(c.pctSum / c.attempts) : 0,
      passRatePercent: c.attempts > 0 ? Math.round((c.passed / c.attempts) * 100) : 0
    }));

    const studentPerformance = attempts.map((a) => {
      const exam = (db.cbtExams || []).find((e) => e.id === a.examId);
      return {
        attemptId: a.id,
        examId: a.examId,
        examTitle: exam?.title || a.examId,
        courseCode: exam?.courseCode || '',
        studentId: a.studentId,
        studentName: a.studentName,
        matricNumber: a.matricNumber,
        score: a.score,
        maxScore: a.maxScore || a.totalQuestions,
        percentage: a.percentage,
        passed: a.passed,
        status: a.status,
        syncMode: a.syncMode || 'online',
        submittedAt: a.submittedAt
      };
    });

    return {
      generatedAt: new Date().toISOString(),
      summary: {
        totalExams: exams.length,
        totalSubmissions: attempts.length,
        pendingSessions: sessions.filter((s) => s.status === 'in_progress' || s.status === 'paused' || s.status === 'disconnected').length,
        averageScorePercent:
          attempts.length > 0
            ? Math.round(attempts.reduce((acc, a) => acc + (Number(a.percentage) || 0), 0) / attempts.length)
            : 0,
        passRatePercent:
          attempts.length > 0
            ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
            : 0,
        incidentsCount: incidents.length
      },
      examHistory,
      coursePerformance,
      studentPerformance,
      incidents
    };
  }

  app.get(
    '/api/super-admin/cbt/reports',
    requirePermission('reports', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      autoFinalizeExpiredSessions(db);
      const examIdFilter = typeof req.query.examId === 'string' ? req.query.examId.trim() : '';
      res.json({ success: true, ...buildReportsPayload(db, examIdFilter) });
    }
  );

  app.get(
    '/api/super-admin/cbt/reports/export',
    requirePermission('reports', 'view'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const format = String(req.query.format || 'csv').toLowerCase();
      const examIdFilter = typeof req.query.examId === 'string' ? req.query.examId.trim() : '';
      const payload = buildReportsPayload(db, examIdFilter);

      const headers = [
        'Matric Number',
        'Student Name',
        'Course Code',
        'Examination',
        'Score',
        'Max Score',
        'Percentage',
        'Outcome',
        'Status',
        'Sync Mode',
        'Submitted At'
      ];
      const rows = payload.studentPerformance.map((p) => [
        p.matricNumber,
        p.studentName,
        p.courseCode,
        p.examTitle,
        p.score,
        p.maxScore,
        `${p.percentage}%`,
        p.passed ? 'PASSED' : 'FAILED',
        p.status,
        p.syncMode,
        p.submittedAt || ''
      ]);

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        `Exported CBT Examination Report (${format.toUpperCase()})`,
        'CBT Reports',
        `Exported ${rows.length} candidate performance record(s)`,
        req.ip || '127.0.0.1'
      );

      if (format === 'xlsx') {
        const buf = buildXlsxBuffer('CBT Performance Report', headers, rows);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="richest_cbt_examination_report.xlsx"');
        return res.send(buf);
      }

      const buf = buildCsvBuffer(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="richest_cbt_examination_report.csv"');
      return res.send(buf);
    }
  );
}
