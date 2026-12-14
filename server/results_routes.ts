import { Express, Request, Response } from 'express';
import {
  GradingPolicyConfig,
  Result,
  ResultApprovalDecision,
  ResultCorrectionRecord,
  ResultCorrectionSnapshot,
  User
} from '../src/types';
import { addAuditLog, DatabaseSchema, getDatabase, saveDatabase } from './db';
import { hasGranularPermission } from './rbac';
import { requirePermission, requireSuperAdmin } from './super_admin_auth';
import { buildCsvBuffer } from './spreadsheet';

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

const APPROVED_RESULT_STATUSES = new Set(['hod_approved', 'exam_approved', 'published']);
const PENDING_RESULT_STATUSES = new Set(['draft', 'submitted', 'reviewed']);
const CORRECTION_RESULT_STATUSES = new Set(['rejected', 'returned_for_correction']);

export function computeGradeFromScale(
  totalScore: number,
  creditUnits: number,
  gradingScale: DatabaseSchema['settings']['gradingScale']
): { grade: string; gradePoint: number; qualityPoint: number } {
  const cleanScore = Math.max(0, Math.min(100, Math.round(Number(totalScore) || 0)));
  const cleanUnits = Math.max(0, Number(creditUnits) || 0);
  let grade = 'F';
  let gradePoint = 0;

  for (const band of gradingScale || []) {
    if (cleanScore >= band.minScore && cleanScore <= band.maxScore) {
      grade = band.grade;
      gradePoint = Number(band.gradePoint) || 0;
      break;
    }
  }

  return {
    grade,
    gradePoint,
    qualityPoint: Number((cleanUnits * gradePoint).toFixed(2))
  };
}

function isPassingResult(r: Result, db: DatabaseSchema): boolean {
  const passMark = db.settings?.gradingPolicy?.passMark;
  if (db.settings?.gradingPolicy?.isConfigured && typeof passMark === 'number') {
    return r.totalScore >= passMark;
  }
  return r.grade !== 'F' && r.totalScore >= 40;
}

function enrichResultRecord(r: Result, db: DatabaseSchema) {
  const student = (db.students || []).find((s) => s.id === r.studentId);
  const course = (db.courses || []).find((c) => c.id === r.courseId);
  const deptId = r.departmentId || course?.departmentId || student?.departmentId || '';
  const dept = (db.departments || []).find((d) => d.id === deptId);
  return {
    ...r,
    departmentId: deptId,
    departmentName: dept?.name || 'General',
    passportUrl: student?.passportUrl || '',
    passed: isPassingResult(r, db),
    approvalHistory: r.approvalHistory || [],
    correctionHistory: r.correctionHistory || []
  };
}

function filterResults(results: Result[], query: Record<string, any>, db: DatabaseSchema): Result[] {
  const search = typeof query.search === 'string' ? query.search.trim().toLowerCase() : '';
  const session = typeof query.session === 'string' ? query.session.trim() : '';
  const semester = typeof query.semester === 'string' && query.semester !== 'all' ? Number(query.semester) : 0;
  const courseId = typeof query.courseId === 'string' ? query.courseId.trim() : '';
  const departmentId = typeof query.departmentId === 'string' ? query.departmentId.trim() : '';
  const level = typeof query.level === 'string' && query.level !== 'all' ? Number(query.level) : 0;
  const status = typeof query.status === 'string' ? query.status.trim() : '';
  const examId = typeof query.examId === 'string' ? query.examId.trim() : '';
  const studentId = typeof query.studentId === 'string' ? query.studentId.trim() : '';

  return results.filter((r) => {
    const course = (db.courses || []).find((c) => c.id === r.courseId);
    const st = (db.students || []).find((s) => s.id === r.studentId);
    const rDept = r.departmentId || course?.departmentId || st?.departmentId || '';

    if (search) {
      const hay = `${r.studentName} ${r.matricNumber} ${r.courseCode} ${r.courseTitle} ${r.examTitle || ''}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (session && session !== 'all' && r.session !== session) return false;
    if (semester && Number(r.semester) !== semester) return false;
    if (courseId && courseId !== 'all' && r.courseId !== courseId) return false;
    if (departmentId && departmentId !== 'all' && rDept !== departmentId) return false;
    if (level && Number(r.level) !== level) return false;
    if (status && status !== 'all') {
      if (status === 'approved_any') {
        if (!APPROVED_RESULT_STATUSES.has(r.status)) return false;
      } else if (status === 'pending_any') {
        if (!PENDING_RESULT_STATUSES.has(r.status)) return false;
      } else if (status === 'correction_any') {
        if (!CORRECTION_RESULT_STATUSES.has(r.status) && !r.needsCorrection) return false;
      } else if (status === 'unpublished') {
        if (r.status === 'published') return false;
      } else if (r.status !== status) {
        return false;
      }
    }
    if (examId && examId !== 'all' && r.examId !== examId) return false;
    if (studentId && studentId !== 'all' && r.studentId !== studentId) return false;
    return true;
  });
}

function buildSnapshot(r: Result): ResultCorrectionSnapshot {
  return {
    caScore: Number(r.caScore) || 0,
    practicalScore: r.practicalScore !== undefined ? Number(r.practicalScore) : undefined,
    examScore: Number(r.examScore) || 0,
    totalScore: Number(r.totalScore) || 0,
    grade: r.grade,
    gradePoint: Number(r.gradePoint) || 0,
    qualityPoint: Number(r.qualityPoint) || 0,
    status: r.status
  };
}

function detectResultAnomalies(db: DatabaseSchema) {
  const results = db.results || [];
  const dupMap = new Map<string, Result[]>();
  for (const r of results) {
    const key = `${r.studentId}::${r.courseId}::${r.session}::${r.semester}`;
    const list = dupMap.get(key) || [];
    list.push(r);
    dupMap.set(key, list);
  }
  const duplicates = Array.from(dupMap.entries())
    .filter(([, arr]) => arr.length > 1)
    .map(([key, arr]) => ({
      key,
      studentName: arr[0].studentName,
      matricNumber: arr[0].matricNumber,
      courseCode: arr[0].courseCode,
      session: arr[0].session,
      semester: arr[0].semester,
      count: arr.length,
      resultIds: arr.map((x) => x.id)
    }));

  const missing: Array<{
    source: 'course_registration' | 'cbt_attempt';
    studentId: string;
    studentName: string;
    matricNumber: string;
    courseId: string;
    courseCode: string;
    courseTitle: string;
    session: string;
    semester: number;
    examId?: string;
    attemptId?: string;
  }> = [];

  for (const reg of db.courseRegistrations || []) {
    if (reg.status !== 'approved') continue;
    const exists = results.some(
      (r) =>
        r.studentId === reg.studentId &&
        r.courseId === reg.courseId &&
        r.session === reg.session &&
        Number(r.semester) === Number(reg.semester)
    );
    if (!exists) {
      const st = (db.students || []).find((s) => s.id === reg.studentId);
      if (st) {
        missing.push({
          source: 'course_registration',
          studentId: st.id,
          studentName: st.fullName,
          matricNumber: st.matricNumber,
          courseId: reg.courseId,
          courseCode: reg.courseCode,
          courseTitle: reg.courseTitle,
          session: reg.session,
          semester: reg.semester
        });
      }
    }
  }

  for (const att of db.examAttempts || []) {
    if (att.status !== 'submitted' && att.status !== 'timed_out') continue;
    const exam = (db.cbtExams || []).find((e) => e.id === att.examId);
    if (!exam) continue;
    const hasLinkedResult = results.some(
      (r) => r.attemptId === att.id || (r.studentId === att.studentId && r.courseId === exam.courseId && r.examId === exam.id)
    );
    if (!hasLinkedResult) {
      missing.push({
        source: 'cbt_attempt',
        studentId: att.studentId,
        studentName: att.studentName,
        matricNumber: att.matricNumber,
        courseId: exam.courseId,
        courseCode: exam.courseCode,
        courseTitle: exam.courseTitle,
        session: exam.session || db.settings?.currentSession || '2025/2026',
        semester: (db.courses || []).find((c) => c.id === exam.courseId)?.semester || 1,
        examId: exam.id,
        attemptId: att.id
      });
    }
  }

  return { duplicates, missing };
}

export function registerBatch5ResultsRoutes(app: Express): void {
  // =====================================================================
  // 1. RESULTS DASHBOARD OVERVIEW & CBT SUBMISSIONS QUEUE
  // =====================================================================
  app.get(
    '/api/super-admin/results/overview',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const results = db.results || [];

      const bySessionMap = new Map<string, { session: string; total: number; published: number; pending: number }>();
      const byCourseMap = new Map<string, { courseId: string; courseCode: string; courseTitle: string; total: number; published: number; avgScore: number; scoreSum: number }>();
      const byLevelMap = new Map<number, { level: number; total: number; published: number; pending: number }>();

      for (const r of results) {
        const sKey = r.session || db.settings?.currentSession || 'Unknown';
        const sObj = bySessionMap.get(sKey) || { session: sKey, total: 0, published: 0, pending: 0 };
        sObj.total += 1;
        if (r.status === 'published') sObj.published += 1;
        if (PENDING_RESULT_STATUSES.has(r.status)) sObj.pending += 1;
        bySessionMap.set(sKey, sObj);

        const cKey = r.courseId || r.courseCode;
        const cObj = byCourseMap.get(cKey) || {
          courseId: r.courseId,
          courseCode: r.courseCode,
          courseTitle: r.courseTitle,
          total: 0,
          published: 0,
          avgScore: 0,
          scoreSum: 0
        };
        cObj.total += 1;
        if (r.status === 'published') cObj.published += 1;
        cObj.scoreSum += Number(r.totalScore) || 0;
        cObj.avgScore = Math.round(cObj.scoreSum / cObj.total);
        byCourseMap.set(cKey, cObj);

        const lvl = Number(r.level) || 100;
        const lObj = byLevelMap.get(lvl) || { level: lvl, total: 0, published: 0, pending: 0 };
        lObj.total += 1;
        if (r.status === 'published') lObj.published += 1;
        if (PENDING_RESULT_STATUSES.has(r.status)) lObj.pending += 1;
        byLevelMap.set(lvl, lObj);
      }

      const anomalies = detectResultAnomalies(db);

      const cbtSubmissions = (db.examAttempts || []).map((att) => {
        const exam = (db.cbtExams || []).find((e) => e.id === att.examId);
        const linkedResult = results.find(
          (r) => r.attemptId === att.id || (exam && r.studentId === att.studentId && r.courseId === exam.courseId)
        );
        const theoryQuestions = (exam?.questions || []).filter((q) => q.questionType === 'theory');
        const theoryAnswers = theoryQuestions.map((q) => {
          const match = Array.isArray(att.answers) ? att.answers.find((a) => a.questionId === q.id) : null;
          return {
            questionId: q.id,
            questionText: q.questionText,
            maxMarks: q.marks || 1,
            expectedAnswerGuide: q.expectedAnswerGuide || '',
            candidateResponse: match?.textResponse || ''
          };
        });

        return {
          attemptId: att.id,
          examId: att.examId,
          examTitle: exam?.title || att.examId,
          courseId: exam?.courseId || '',
          courseCode: exam?.courseCode || 'CBT',
          courseTitle: exam?.courseTitle || '',
          studentId: att.studentId,
          studentName: att.studentName,
          matricNumber: att.matricNumber,
          objectiveScore: att.score,
          maxScore: att.maxScore || att.totalQuestions || 10,
          percentage: att.percentage,
          passed: att.passed,
          status: att.status,
          submittedAt: att.submittedAt,
          theoryQuestionsCount: theoryQuestions.length,
          theoryAnswers,
          linkedResultId: linkedResult?.id || null,
          linkedResultStatus: linkedResult?.status || null
        };
      });

      res.json({
        success: true,
        stats: {
          totalResults: results.length,
          pendingResults: results.filter((r) => PENDING_RESULT_STATUSES.has(r.status)).length,
          approvedResults: results.filter((r) => APPROVED_RESULT_STATUSES.has(r.status)).length,
          publishedResults: results.filter((r) => r.status === 'published').length,
          unpublishedResults: results.filter((r) => r.status !== 'published').length,
          awaitingCorrectionCount: results.filter(
            (r) => CORRECTION_RESULT_STATUSES.has(r.status) || Boolean(r.needsCorrection)
          ).length,
          duplicatesCount: anomalies.duplicates.length,
          missingCount: anomalies.missing.length
        },
        breakdowns: {
          bySession: Array.from(bySessionMap.values()),
          byCourse: Array.from(byCourseMap.values()),
          byLevel: Array.from(byLevelMap.values()).sort((a, b) => a.level - b.level)
        },
        anomalies,
        cbtSubmissions,
        gradingPolicy: db.settings?.gradingPolicy || { isConfigured: false },
        gradingScale: db.settings?.gradingScale || [],
        lookups: {
          students: (db.students || []).map((s) => ({
            id: s.id,
            fullName: s.fullName,
            matricNumber: s.matricNumber,
            departmentId: s.departmentId,
            level: s.level,
            session: s.session || db.settings?.currentSession,
            passportUrl: s.passportUrl || ''
          })),
          courses: db.courses || [],
          departments: db.departments || [],
          levels: (db.academicLevels || []).map((l) => ({ level: l.level, name: l.name })),
          sessions: (db.academicSessions || []).map((s) => ({ id: s.id, name: s.name, isCurrent: s.isCurrent })),
          exams: (db.cbtExams || []).map((e) => ({
            id: e.id,
            title: e.title,
            courseId: e.courseId,
            courseCode: e.courseCode
          }))
        }
      });
    }
  );

  // =====================================================================
  // 2. LIST & STUDENT RESULT VIEWER
  // =====================================================================
  app.get(
    '/api/super-admin/results/list',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const filtered = filterResults(db.results || [], req.query as Record<string, any>, db).map((r) =>
        enrichResultRecord(r, db)
      );
      res.json({ success: true, results: filtered, totalCount: filtered.length });
    }
  );

  app.get(
    '/api/super-admin/results/student/:studentId',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const { studentId } = req.params;
      const db = getDatabase();
      const student = (db.students || []).find(
        (s) => s.id === studentId || s.userId === studentId || s.matricNumber === studentId
      );
      if (!student) {
        return res.status(404).json({ error: 'Student record not found.' });
      }

      const dept = (db.departments || []).find((d) => d.id === student.departmentId);
      const prog = (db.programmes || []).find((p) => p.id === student.programmeId);
      const sessionFilter = typeof req.query.session === 'string' ? req.query.session.trim() : '';

      const studentResults = (db.results || [])
        .filter((r) => r.studentId === student.id && (!sessionFilter || sessionFilter === 'all' || r.session === sessionFilter))
        .map((r) => enrichResultRecord(r, db));

      const approvedForGpa = studentResults.filter((r) => APPROVED_RESULT_STATUSES.has(r.status));
      const totalCreditsAttempted = studentResults.reduce((sum, r) => sum + (Number(r.creditUnits) || 0), 0);
      const approvedCredits = approvedForGpa.reduce((sum, r) => sum + (Number(r.creditUnits) || 0), 0);
      const approvedQualityPoints = approvedForGpa.reduce((sum, r) => sum + (Number(r.qualityPoint) || 0), 0);

      const policy = db.settings?.gradingPolicy;
      const gpaSupported = Boolean(policy?.isConfigured && policy?.enableGpaCgpa);

      const allStudentApproved = (db.results || []).filter(
        (r) => r.studentId === student.id && APPROVED_RESULT_STATUSES.has(r.status)
      );
      const cumUnits = allStudentApproved.reduce((s, r) => s + (Number(r.creditUnits) || 0), 0);
      const cumQp = allStudentApproved.reduce((s, r) => s + (Number(r.qualityPoint) || 0), 0);

      const cbtAttempts = (db.examAttempts || [])
        .filter((a) => a.studentId === student.id)
        .map((a) => {
          const ex = (db.cbtExams || []).find((e) => e.id === a.examId);
          return {
            id: a.id,
            examId: a.examId,
            examTitle: ex?.title || a.examId,
            courseCode: ex?.courseCode || '',
            score: a.score,
            maxScore: a.maxScore || a.totalQuestions,
            percentage: a.percentage,
            passed: a.passed,
            submittedAt: a.submittedAt
          };
        });

      res.json({
        success: true,
        student: {
          id: student.id,
          fullName: student.fullName,
          matricNumber: student.matricNumber,
          passportUrl: student.passportUrl || '',
          departmentName: dept?.name || 'General',
          programmeName: prog?.name || student.programme || '',
          level: student.level,
          session: student.session || db.settings?.currentSession || ''
        },
        results: studentResults,
        cbtAttempts,
        totals: {
          coursesCount: studentResults.length,
          totalCreditsAttempted,
          approvedCredits,
          approvedQualityPoints
        },
        gpaCgpaPolicy: {
          supported: gpaSupported,
          gpa: gpaSupported && approvedCredits > 0 ? Number((approvedQualityPoints / approvedCredits).toFixed(2)) : null,
          cgpa: gpaSupported && cumUnits > 0 ? Number((cumQp / cumUnits).toFixed(2)) : null,
          message: !policy?.isConfigured
            ? 'Official GPA/CGPA rules are awaiting Super Admin configuration in Grading Configuration.'
            : !policy.enableGpaCgpa
              ? 'GPA/CGPA display is disabled by approved school grading policy.'
              : null
        }
      });
    }
  );

  // =====================================================================
  // 3. RESULT PROCESSING (CBT -> RESULT, MANUAL ENTRY, RECALCULATE)
  // =====================================================================
  app.post(
    '/api/super-admin/results/process-cbt',
    requirePermission('result_processing', 'create'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const {
        attemptId,
        caScore = 0,
        practicalScore = 0,
        theoryScore = 0,
        examScoreOverride,
        submitForReview = true
      } = req.body || {};

      if (!attemptId) {
        return res.status(400).json({ error: 'attemptId is required to process an examination submission.' });
      }
      const attempt = (db.examAttempts || []).find((a) => a.id === attemptId);
      if (!attempt) {
        return res.status(404).json({ error: 'CBT examination attempt not found.' });
      }
      const exam = (db.cbtExams || []).find((e) => e.id === attempt.examId);
      const student = (db.students || []).find((s) => s.id === attempt.studentId);
      const course = (db.courses || []).find((c) => c.id === exam?.courseId);
      if (!exam || !student || !course) {
        return res.status(404).json({ error: 'Linked exam, student, or course record could not be resolved.' });
      }

      const ca = Math.max(0, Math.min(40, Number(caScore) || 0));
      const prac = Math.max(0, Math.min(30, Number(practicalScore) || 0));
      const theory = Math.max(0, Number(theoryScore) || 0);
      const obj = Math.max(0, Number(attempt.score) || 0);

      let computedExamScore: number;
      if (examScoreOverride !== undefined && examScoreOverride !== null && examScoreOverride !== '') {
        computedExamScore = Math.max(0, Number(examScoreOverride) || 0);
      } else {
        const remainingExamMax = Math.max(0, 100 - ca - prac);
        const maxPossible = Math.max(1, Number(attempt.maxScore) || Number(attempt.totalQuestions) || 1);
        const combinedRaw = Math.min(maxPossible, obj + theory);
        computedExamScore = Math.round((combinedRaw / maxPossible) * remainingExamMax);
      }

      const totalScore = ca + prac + computedExamScore;
      if (totalScore > 100) {
        return res.status(400).json({ error: `Combined score (${totalScore}) exceeds 100%. Adjust CA, Practical, or Exam score.` });
      }

      if (!Array.isArray(db.results)) db.results = [];
      const existing = db.results.find(
        (r) =>
          r.attemptId === attempt.id ||
          (r.studentId === student.id &&
            r.courseId === course.id &&
            r.session === (exam.session || db.settings?.currentSession || '2025/2026'))
      );

      if (existing && APPROVED_RESULT_STATUSES.has(existing.status)) {
        return res.status(409).json({
          code: 'RESULT_ALREADY_APPROVED',
          error: `Result ${existing.id} is already "${existing.status}" and cannot be overwritten during CBT processing. Use Result Correction instead.`
        });
      }

      const graded = computeGradeFromScale(totalScore, course.creditUnits, db.settings?.gradingScale || []);
      const now = new Date().toISOString();
      const targetStatus: Result['status'] = submitForReview ? 'submitted' : 'draft';

      const decision: ResultApprovalDecision = {
        id: `decn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        action: 'generated',
        previousStatus: existing?.status || 'none',
        newStatus: targetStatus,
        reason: `Processed from CBT attempt ${attempt.id} (Objective: ${obj}/${attempt.maxScore || attempt.totalQuestions}, Manual Theory: ${theory})`,
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        timestamp: now
      };

      let savedResult: Result;
      if (existing) {
        existing.caScore = ca;
        existing.practicalScore = prac;
        existing.examScore = computedExamScore;
        existing.totalScore = totalScore;
        existing.grade = graded.grade;
        existing.gradePoint = graded.gradePoint;
        existing.qualityPoint = graded.qualityPoint;
        existing.objectiveScore = obj;
        existing.theoryScore = theory;
        existing.examId = exam.id;
        existing.examTitle = exam.title;
        existing.attemptId = attempt.id;
        existing.sourceType = 'cbt';
        existing.status = targetStatus;
        existing.updatedAt = now;
        existing.approvalHistory = [decision, ...(existing.approvalHistory || [])];
        savedResult = existing;
      } else {
        savedResult = {
          id: `res-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          studentId: student.id,
          studentName: student.fullName,
          matricNumber: student.matricNumber,
          departmentId: course.departmentId || student.departmentId,
          courseId: course.id,
          courseCode: course.code,
          courseTitle: course.title,
          creditUnits: course.creditUnits,
          session: exam.session || db.settings?.currentSession || '2025/2026',
          semester: course.semester || 1,
          level: exam.level || course.level || student.level,
          caScore: ca,
          practicalScore: prac,
          examScore: computedExamScore,
          totalScore,
          grade: graded.grade,
          gradePoint: graded.gradePoint,
          qualityPoint: graded.qualityPoint,
          status: targetStatus,
          sourceType: 'cbt',
          examId: exam.id,
          examTitle: exam.title,
          attemptId: attempt.id,
          objectiveScore: obj,
          theoryScore: theory,
          approvalHistory: [decision],
          correctionHistory: [],
          lecturerId: actor.id,
          lecturerName: actor.fullName,
          createdAt: now,
          updatedAt: now
        };
        db.results.unshift(savedResult);
      }

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Processed CBT Result',
        'Results Management',
        `Processed ${student.matricNumber} for ${course.code}: Total ${totalScore}% (${graded.grade}) from CBT ${exam.id}`,
        req.ip || '127.0.0.1'
      );

      res.status(existing ? 200 : 201).json({ success: true, result: enrichResultRecord(savedResult, db) });
    }
  );

  app.post(
    '/api/super-admin/results/recalculate',
    requirePermission('result_processing', 'edit'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { resultIds, includeApproved = false, confirmed = false } = req.body || {};

      if (includeApproved && actor.role !== 'super_admin') {
        return res.status(403).json({
          error: 'Only an authorized Super Admin can recalculate previously approved or published results.'
        });
      }
      if (includeApproved && confirmed !== true) {
        return res.status(400).json({ error: 'Explicit confirmation is required to recalculate approved results.' });
      }

      const targets = Array.isArray(resultIds) && resultIds.length > 0
        ? (db.results || []).filter((r) => resultIds.includes(r.id))
        : (db.results || []);

      let updatedCount = 0;
      let skippedApprovedCount = 0;
      const now = new Date().toISOString();

      for (const r of targets) {
        if (APPROVED_RESULT_STATUSES.has(r.status) && !includeApproved) {
          skippedApprovedCount += 1;
          continue;
        }
        const total = (Number(r.caScore) || 0) + (Number(r.practicalScore) || 0) + (Number(r.examScore) || 0);
        const course = (db.courses || []).find((c) => c.id === r.courseId);
        const units = Number(r.creditUnits) || course?.creditUnits || 0;
        const graded = computeGradeFromScale(total, units, db.settings?.gradingScale || []);
        r.totalScore = total;
        r.creditUnits = units;
        r.grade = graded.grade;
        r.gradePoint = graded.gradePoint;
        r.qualityPoint = graded.qualityPoint;
        r.updatedAt = now;
        updatedCount += 1;
      }

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Recalculated Results',
        'Results Management',
        `Recalculated ${updatedCount} result record(s) using active grading scale (${skippedApprovedCount} approved record(s) preserved).`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, updatedCount, skippedApprovedCount });
    }
  );

  // =====================================================================
  // 4. RESULT APPROVAL WORKFLOW (REVIEW -> APPROVE -> PUBLISH / UNPUBLISH)
  // =====================================================================
  app.post(
    '/api/super-admin/results/:id/workflow',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { action, reason = '', confirmed = false, approvalStage = 'exam_approved' } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      const result = (db.results || []).find((r) => r.id === id);
      if (!result) return res.status(404).json({ error: 'Result record not found.' });

      const prevStatus = result.status;
      const cleanReason = typeof reason === 'string' ? reason.trim() : '';
      const now = new Date().toISOString();
      let newStatus: Result['status'] = result.status;
      let auditAction = 'Updated Result Workflow';

      if (action === 'review') {
        if (actor.role !== 'super_admin' && !hasGranularPermission(actor, 'result_processing', 'edit')) {
          return res.status(403).json({ error: 'Permission denied to review results.' });
        }
        newStatus = 'reviewed';
        auditAction = 'Reviewed Result';
      } else if (action === 'approve') {
        if (actor.role !== 'super_admin' && !hasGranularPermission(actor, 'result_approval', 'approve')) {
          return res.status(403).json({ error: 'Permission denied: result_approval.approve privilege required.' });
        }
        newStatus = approvalStage === 'hod_approved' ? 'hod_approved' : 'exam_approved';
        result.approvedBy = actor.fullName;
        result.approvedAt = now;
        result.needsCorrection = false;
        result.rejectionReason = undefined;
        auditAction = 'Approved Result';
      } else if (action === 'reject' || action === 'return_for_correction') {
        if (actor.role !== 'super_admin' && !hasGranularPermission(actor, 'result_approval', 'approve')) {
          return res.status(403).json({ error: 'Permission denied: result_approval.approve privilege required.' });
        }
        if (cleanReason.length < 4) {
          return res.status(400).json({ error: 'A clear reason (minimum 4 characters) is required when rejecting or returning a result.' });
        }
        newStatus = action === 'reject' ? 'rejected' : 'returned_for_correction';
        result.needsCorrection = true;
        result.rejectionReason = cleanReason;
        auditAction = action === 'reject' ? 'Rejected Result' : 'Returned Result For Correction';
      } else if (action === 'publish') {
        if (actor.role !== 'super_admin' && !hasGranularPermission(actor, 'result_approval', 'approve')) {
          return res.status(403).json({ error: 'Permission denied: only authorized approval officers or Super Admin can publish results.' });
        }
        if (result.status !== 'hod_approved' && result.status !== 'exam_approved' && result.status !== 'published') {
          return res.status(409).json({
            code: 'APPROVAL_REQUIRED_BEFORE_PUBLISH',
            error: `Cannot publish result directly from "${result.status}" state. Result must be approved first.`
          });
        }
        newStatus = 'published';
        result.publishedAt = now;
        result.publishedBy = actor.fullName;
        auditAction = 'Published Result';
      } else if (action === 'unpublish') {
        if (actor.role !== 'super_admin') {
          return res.status(403).json({ error: 'Only an authorized Super Admin may withdraw/unpublish a published result.' });
        }
        if (confirmed !== true || cleanReason.length < 4) {
          return res.status(400).json({
            error: 'Explicit confirmation and withdrawal reason (minimum 4 characters) are required to unpublish a result.'
          });
        }
        newStatus = 'exam_approved';
        result.unpublishedBy = actor.fullName;
        result.unpublishedAt = now;
        auditAction = 'Unpublished Result';
      } else {
        return res.status(400).json({ error: 'Unsupported workflow action.' });
      }

      result.status = newStatus;
      result.updatedAt = now;
      if (!Array.isArray(result.approvalHistory)) result.approvalHistory = [];
      result.approvalHistory.unshift({
        id: `decn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        action,
        previousStatus: prevStatus,
        newStatus,
        reason: cleanReason || undefined,
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        timestamp: now
      });

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        auditAction,
        'Results Management',
        `${result.matricNumber} (${result.courseCode}): ${prevStatus} -> ${newStatus}${cleanReason ? ` (${cleanReason})` : ''}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, result: enrichResultRecord(result, db) });
    }
  );

  // =====================================================================
  // 5. RESULT CORRECTION WITH ORIGINAL SNAPSHOT & IMMUTABLE HISTORY
  // =====================================================================
  app.post(
    '/api/super-admin/results/:id/correct',
    requirePermission('result_processing', 'edit'),
    (req: Request, res: Response) => {
      const { id } = req.params;
      const { caScore, practicalScore, examScore, reason, confirmed } = req.body || {};
      const actor = getActor(req);
      const db = getDatabase();

      const result = (db.results || []).find((r) => r.id === id);
      if (!result) return res.status(404).json({ error: 'Result record not found.' });

      if (APPROVED_RESULT_STATUSES.has(result.status) && actor.role !== 'super_admin' && !hasGranularPermission(actor, 'result_approval', 'approve')) {
        return res.status(403).json({
          error: 'Modifying a previously approved or published result requires Super Admin or Result Approval authority.'
        });
      }

      const cleanReason = typeof reason === 'string' ? reason.trim() : '';
      if (confirmed !== true || cleanReason.length < 5) {
        return res.status(400).json({
          error: 'Result correction requires explicit confirmation and a detailed correction reason (min 5 characters).'
        });
      }

      const nextCa = caScore !== undefined ? Number(caScore) : Number(result.caScore) || 0;
      const nextPrac = practicalScore !== undefined ? Number(practicalScore) : Number(result.practicalScore) || 0;
      const nextExam = examScore !== undefined ? Number(examScore) : Number(result.examScore) || 0;

      if (nextCa < 0 || nextPrac < 0 || nextExam < 0 || nextCa + nextPrac + nextExam > 100) {
        return res.status(400).json({ error: 'Invalid marks: component scores must be non-negative and sum to at most 100.' });
      }

      const originalSnapshot = buildSnapshot(result);
      const nextTotal = nextCa + nextPrac + nextExam;
      const graded = computeGradeFromScale(nextTotal, result.creditUnits, db.settings?.gradingScale || []);
      const wasApproved = APPROVED_RESULT_STATUSES.has(result.status);
      const now = new Date().toISOString();

      result.caScore = nextCa;
      result.practicalScore = practicalScore !== undefined || result.practicalScore !== undefined ? nextPrac : undefined;
      result.examScore = nextExam;
      result.totalScore = nextTotal;
      result.grade = graded.grade;
      result.gradePoint = graded.gradePoint;
      result.qualityPoint = graded.qualityPoint;
      result.needsCorrection = false;
      result.rejectionReason = undefined;
      if (wasApproved) {
        // Require re-approval & re-publication after correcting an approved/published record
        result.status = 'submitted';
      }
      result.updatedAt = now;

      const correctedSnapshot = buildSnapshot(result);
      const correctionEntry: ResultCorrectionRecord = {
        id: `corr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        reason: cleanReason,
        originalResult: originalSnapshot,
        correctedResult: correctedSnapshot,
        correctedById: actor.id,
        correctedByName: actor.fullName,
        correctedByRole: actor.role,
        timestamp: now
      };

      if (!Array.isArray(result.correctionHistory)) result.correctionHistory = [];
      result.correctionHistory.unshift(correctionEntry);

      saveDatabase();
      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Corrected Student Result',
        'Results Management',
        `Corrected ${result.matricNumber} (${result.courseCode}): ${originalSnapshot.totalScore}% (${originalSnapshot.grade}) -> ${correctedSnapshot.totalScore}% (${correctedSnapshot.grade}). Reason: ${cleanReason}`,
        req.ip || '127.0.0.1'
      );

      res.json({ success: true, result: enrichResultRecord(result, db), correction: correctionEntry });
    }
  );

  // =====================================================================
  // 6. OFFICIAL GRADING CONFIGURATION (NO INVENTED RULES)
  // =====================================================================
  app.get(
    '/api/super-admin/results/grading-config',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      const policy = db.settings?.gradingPolicy || { isConfigured: false };
      res.json({
        success: true,
        gradingScale: db.settings?.gradingScale || [],
        gradingPolicy: policy,
        discoveredLegacyScale: {
          present: Array.isArray(db.settings?.gradingScale) && db.settings.gradingScale.length > 0,
          bandsCount: (db.settings?.gradingScale || []).length,
          maxGradePoint: Math.max(0, ...(db.settings?.gradingScale || []).map((s) => Number(s.gradePoint) || 0))
        }
      });
    }
  );

  app.put(
    '/api/super-admin/results/grading-config',
    requireSuperAdmin,
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      const { gradingScale, gradingPolicy } = req.body || {};

      if (!Array.isArray(gradingScale) || gradingScale.length < 2) {
        return res.status(400).json({ error: 'Provide at least 2 grade boundary bands.' });
      }

      const normalizedScale = gradingScale.map((b: any) => ({
        grade: String(b.grade || '').trim().toUpperCase(),
        minScore: Number(b.minScore),
        maxScore: Number(b.maxScore),
        gradePoint: Number(b.gradePoint),
        description: String(b.description || '').trim() || 'Grade Band'
      }));

      for (const b of normalizedScale) {
        if (!b.grade || !Number.isFinite(b.minScore) || !Number.isFinite(b.maxScore) || !Number.isFinite(b.gradePoint)) {
          return res.status(400).json({ error: 'All grade bands must have valid grade letter, minScore, maxScore, and gradePoint.' });
        }
        if (b.minScore < 0 || b.maxScore > 100 || b.minScore > b.maxScore) {
          return res.status(400).json({ error: `Invalid score boundary for grade ${b.grade} (${b.minScore}–${b.maxScore}).` });
        }
      }

      // Check overlapping ranges
      const sorted = [...normalizedScale].sort((a, b) => a.minScore - b.minScore);
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i].minScore <= sorted[i - 1].maxScore) {
          return res.status(400).json({
            error: `Overlapping grade boundaries between ${sorted[i - 1].grade} (${sorted[i - 1].minScore}–${sorted[i - 1].maxScore}) and ${sorted[i].grade} (${sorted[i].minScore}–${sorted[i].maxScore}).`
          });
        }
      }

      const passMarkNum = Number(gradingPolicy?.passMark);
      if (!Number.isFinite(passMarkNum) || passMarkNum < 1 || passMarkNum > 100) {
        return res.status(400).json({ error: 'Official pass mark (1–100) is required.' });
      }

      const now = new Date().toISOString();
      const updatedPolicy: GradingPolicyConfig = {
        isConfigured: true,
        scaleName: String(gradingPolicy?.scaleName || 'Official RICHEST Grading Scale').trim(),
        passMark: passMarkNum,
        failureCondition: String(gradingPolicy?.failureCondition || '').trim(),
        creditUnitRule: String(gradingPolicy?.creditUnitRule || '').trim(),
        enableGpaCgpa: Boolean(gradingPolicy?.enableGpaCgpa),
        gpaCalculationRule: String(gradingPolicy?.gpaCalculationRule || '').trim(),
        cgpaCalculationRule: String(gradingPolicy?.cgpaCalculationRule || '').trim(),
        carryOverThresholdScore:
          gradingPolicy?.carryOverThresholdScore !== undefined && gradingPolicy?.carryOverThresholdScore !== ''
            ? Number(gradingPolicy.carryOverThresholdScore)
            : passMarkNum,
        maxCreditUnitsPerSemester:
          gradingPolicy?.maxCreditUnitsPerSemester !== undefined && gradingPolicy?.maxCreditUnitsPerSemester !== ''
            ? Number(gradingPolicy.maxCreditUnitsPerSemester)
            : null,
        configuredBy: db.settings.gradingPolicy?.configuredBy || actor.fullName,
        configuredAt: db.settings.gradingPolicy?.configuredAt || now,
        updatedAt: now
      };

      db.settings.gradingScale = sorted.reverse(); // descending A..F
      db.settings.gradingPolicy = updatedPolicy;
      saveDatabase();

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Updated Grading Configuration',
        'Grading Configuration',
        `Saved official grading rules (Pass Mark: ${passMarkNum}%, GPA/CGPA Enabled: ${updatedPolicy.enableGpaCgpa}, Bands: ${sorted.length})`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        gradingScale: db.settings.gradingScale,
        gradingPolicy: db.settings.gradingPolicy
      });
    }
  );

  // =====================================================================
  // 7. OFFICIAL RESULT SHEETS & CSV EXPORT + REAL PERFORMANCE ANALYTICS
  // =====================================================================
  function buildSheetRows(db: DatabaseSchema, query: Record<string, any>) {
    const scope = typeof query.scope === 'string' ? query.scope : 'session';
    const filtered = filterResults(db.results || [], query, db).map((r) => enrichResultRecord(r, db));
    const policy = db.settings?.gradingPolicy;
    const gpaSupported = Boolean(policy?.isConfigured && policy?.enableGpaCgpa);

    const totalCredits = filtered.reduce((sum, r) => sum + (Number(r.creditUnits) || 0), 0);
    const totalQualityPoints = filtered.reduce((sum, r) => sum + (Number(r.qualityPoint) || 0), 0);
    const passedCount = filtered.filter((r) => r.passed).length;
    const avgScore =
      filtered.length > 0 ? Math.round(filtered.reduce((s, r) => s + (Number(r.totalScore) || 0), 0) / filtered.length) : 0;

    return {
      scope,
      generatedAt: new Date().toISOString(),
      institution: {
        name: db.settings?.institutionName,
        shortName: db.settings?.shortName,
        registrarName: db.settings?.registrarName,
        provostName: db.settings?.provostName
      },
      rows: filtered,
      totals: {
        recordsCount: filtered.length,
        passedCount,
        failedCount: filtered.length - passedCount,
        averageScore: avgScore,
        totalCredits,
        totalQualityPoints,
        computedGpa: gpaSupported && totalCredits > 0 ? Number((totalQualityPoints / totalCredits).toFixed(2)) : null,
        gpaSupported
      }
    };
  }

  app.get(
    '/api/super-admin/results/sheets',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      res.json({ success: true, ...buildSheetRows(db, req.query as Record<string, any>) });
    }
  );

  app.get(
    '/api/super-admin/results/sheets/export',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const db = getDatabase();
      if (actor.role !== 'super_admin' && !hasGranularPermission(actor, 'reports', 'view')) {
        return res.status(403).json({ error: 'Permission denied to export result sheets.' });
      }
      const sheet = buildSheetRows(db, req.query as Record<string, any>);
      const headers = [
        'Matric Number',
        'Student Name',
        'Department',
        'Course Code',
        'Course Title',
        'Level',
        'Session',
        'Semester',
        'Credit Units',
        'CA Score',
        'Practical Score',
        'Exam Score',
        'Total Score',
        'Grade',
        'Grade Point',
        'Quality Point',
        'Status'
      ];
      const csvRows = sheet.rows.map((r) => [
        r.matricNumber,
        r.studentName,
        r.departmentName,
        r.courseCode,
        r.courseTitle,
        r.level,
        r.session,
        r.semester,
        r.creditUnits,
        r.caScore,
        r.practicalScore ?? 0,
        r.examScore,
        r.totalScore,
        r.grade,
        r.gradePoint,
        r.qualityPoint,
        r.status
      ]);

      addAuditLog(
        actor.id,
        actor.fullName,
        actor.role,
        'Exported Result Sheet (CSV)',
        'Results Management',
        `Exported ${csvRows.length} result record(s) under scope "${sheet.scope}"`,
        req.ip || '127.0.0.1'
      );

      const buf = buildCsvBuffer(headers, csvRows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="richest_result_sheet_${sheet.scope}.csv"`);
      return res.send(buf);
    }
  );

  app.get(
    '/api/super-admin/results/analytics',
    requirePermission('result_processing', 'view'),
    (req: Request, res: Response) => {
      const db = getDatabase();
      // Analytics strictly from REAL APPROVED results ONLY
      const approved = (db.results || []).filter((r) => APPROVED_RESULT_STATUSES.has(r.status));
      const enriched = approved.map((r) => enrichResultRecord(r, db));

      const passed = enriched.filter((r) => r.passed).length;
      const failed = enriched.length - passed;
      const avgScore =
        enriched.length > 0 ? Math.round(enriched.reduce((acc, r) => acc + (Number(r.totalScore) || 0), 0) / enriched.length) : 0;

      const groupAvg = <T extends string | number>(
        items: typeof enriched,
        getKey: (item: (typeof enriched)[number]) => T,
        getLabel: (item: (typeof enriched)[number]) => string
      ) => {
        const m = new Map<T, { key: T; label: string; count: number; passed: number; failed: number; avgScore: number; passRate: number; scoreSum: number }>();
        for (const it of items) {
          const k = getKey(it);
          const cur = m.get(k) || {
            key: k,
            label: getLabel(it),
            count: 0,
            passed: 0,
            failed: 0,
            avgScore: 0,
            passRate: 0,
            scoreSum: 0
          };
          cur.count += 1;
          if (it.passed) cur.passed += 1;
          else cur.failed += 1;
          cur.scoreSum += Number(it.totalScore) || 0;
          cur.avgScore = Math.round(cur.scoreSum / cur.count);
          cur.passRate = Math.round((cur.passed / cur.count) * 100);
          m.set(k, cur);
        }
        return Array.from(m.values());
      };

      const cbtExamStats = (db.cbtExams || []).map((ex) => {
        const linked = enriched.filter((r) => r.examId === ex.id);
        const attempts = (db.examAttempts || []).filter((a) => a.examId === ex.id);
        const passedAtt = attempts.filter((a) => a.passed).length;
        return {
          examId: ex.id,
          examTitle: ex.title,
          courseCode: ex.courseCode,
          attemptsCount: attempts.length,
          approvedResultsCount: linked.length,
          averageAttemptPercent:
            attempts.length > 0 ? Math.round(attempts.reduce((s, a) => s + (Number(a.percentage) || 0), 0) / attempts.length) : 0,
          passRatePercent: attempts.length > 0 ? Math.round((passedAtt / attempts.length) * 100) : 0
        };
      });

      res.json({
        success: true,
        approvedRecordsCount: enriched.length,
        passFail: {
          passed,
          failed,
          passRatePercent: enriched.length > 0 ? Math.round((passed / enriched.length) * 100) : 0,
          averageScore: avgScore
        },
        byCourse: groupAvg(enriched, (r) => r.courseCode, (r) => `${r.courseCode} — ${r.courseTitle}`),
        byStudent: groupAvg(enriched, (r) => r.studentId, (r) => `${r.studentName} (${r.matricNumber})`),
        bySession: groupAvg(enriched, (r) => r.session, (r) => r.session),
        byLevel: groupAvg(enriched, (r) => r.level, (r) => `${r.level} Level`),
        byDepartment: groupAvg(enriched, (r) => r.departmentId, (r) => r.departmentName),
        byExamination: cbtExamStats
      });
    }
  );
}
