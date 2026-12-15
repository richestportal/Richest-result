import { getDatabase } from '../server/db';

interface TestResult {
  suite: string;
  test: string;
  status: 'PASS' | 'FAIL';
  details: string;
}

const results: TestResult[] = [];

function record(suite: string, test: string, passed: boolean, details: string) {
  const item: TestResult = {
    suite,
    test,
    status: passed ? 'PASS' : 'FAIL',
    details
  };
  results.push(item);
  console.log(`[${item.status}] ${suite} -> ${test}: ${details}`);
}

async function run() {
  const baseUrl = 'http://127.0.0.1:3000';

  console.log('\n======================================================');
  console.log('BEGIN COMPLETE FUNCTIONAL AUDIT FOR RICHEST CBT SYSTEM');
  console.log('======================================================\n');

  // Authenticate Super Admin via real server login
  let adminToken = '';
  try {
    const loginRes = await fetch(`${baseUrl}/api/super-admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'wizardmaster979@gmail.com',
        password: 'Kasuwarkanawa@2025'
      })
    });
    const loginData = await loginRes.json();
    if (loginRes.ok && loginData.token) {
      adminToken = loginData.token;
      record('Super Admin Auth', 'Super Admin Login & Bearer Session', true,
        `Authenticated as ${loginData.user.fullName} (${loginData.user.role}). Session valid for ${loginData.expiresInSeconds}s`);
    } else {
      record('Super Admin Auth', 'Super Admin Login & Bearer Session', false, loginData.error || 'Login failed');
      return;
    }
  } catch (err: any) {
    record('Super Admin Auth', 'Super Admin Login & Bearer Session', false, err.message);
    return;
  }

  const authHeaders = {
    'Authorization': `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  };

  // ==========================================
  // 1. STUDENT CBT FUNCTIONALITY AUDIT
  // ==========================================
  console.log('\n--- 1. Testing Student CBT Functionality ---');

  // 1.1 Student Login by Registration Number
  let studentProfile: any = null;
  try {
    const res = await fetch(`${baseUrl}/api/auth/student-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ registrationNumber: 'RGCHST/NS/2025/0018' })
    });
    const data = await res.json();
    const passed = res.ok && data.success && data.student?.matricNumber === 'RGCHST/NS/2025/0018';
    if (passed) studentProfile = data.student;
    record('Student CBT', 'Student Login via Registration Number', passed,
      passed ? `Student authenticated: ${data.student.fullName} (${data.student.matricNumber})` : (data.error || 'Login failed'));
  } catch (err: any) {
    record('Student CBT', 'Student Login via Registration Number', false, err.message);
  }

  // 1.2 Student Identity Verification & Photo
  if (studentProfile) {
    const hasPhoto = Boolean(studentProfile.passportUrl);
    const hasProgramme = Boolean(studentProfile.departmentId || studentProfile.programmeId);
    record('Student CBT', 'Student Identity Verification & Photo Display', hasPhoto && hasProgramme,
      `Photo verified: ${studentProfile.passportUrl?.slice(0, 45)}... Level: ${studentProfile.level}L`);
  } else {
    record('Student CBT', 'Student Identity Verification & Photo Display', false, 'Student profile not loaded');
  }

  // 1.3 Course & Examination Assignment (Existing Exam cbt-1)
  const db = getDatabase();
  const existingExam = (db.cbtExams || []).find(e => e.id === 'cbt-1') || db.cbtExams?.[0];
  const examAssigned = Boolean(existingExam && existingExam.courseCode);
  record('Student CBT', 'Examination Assignment Check', examAssigned,
    existingExam ? `Exam '${existingExam.title}' (${existingExam.courseCode}) duration: ${existingExam.durationMinutes}m, questions: ${existingExam.questions?.length}` : 'No CBT exams found');

  // 1.4 Attempt Limit Enforcement on Existing Exam
  // std-1 already completed cbt-1, verify attempt limit of 1 blocks repeat attempt
  if (existingExam && studentProfile) {
    try {
      const res = await fetch(`${baseUrl}/api/cbt/session/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: existingExam.id, studentId: studentProfile.id })
      });
      const data = await res.json();
      const isBlocked = !res.ok && (data.code === 'MAX_ATTEMPTS_REACHED' || data.error?.includes('attempt'));
      record('Student CBT', 'Repeated Attempt Prevention', isBlocked,
        isBlocked ? `Correctly prevented duplicate attempt: "${data.error}"` : 'Security Failure: Duplicate attempt allowed!');
    } catch (err: any) {
      record('Student CBT', 'Repeated Attempt Prevention', false, err.message);
    }
  }

  // 1.5 Create an Audit Test Examination to verify end-to-end Session, Question Nav, Answers, and Submission
  let auditExamId = '';
  try {
    const examPayload = {
      title: 'Audit Quality Assurance Practical CBT Exam',
      courseCode: 'QA 101',
      courseTitle: 'Comprehensive Clinical & Laboratory QA',
      departmentId: 'dept-1',
      programmeId: 'prog-1',
      level: 100,
      durationMinutes: 10,
      totalMarks: 20,
      passPercentage: 50,
      isPublished: true,
      isActive: true,
      instructions: 'Answer all 4 questions. Each objective question carries equal marks.',
      settings: {
        randomizeQuestions: false,
        randomizeOptions: false,
        navigationRule: 'free',
        attemptLimit: 1,
        autoSubmitOnTimeout: true,
        resultVisibility: 'immediate'
      },
      questions: [
        {
          id: `q-audit-1`,
          questionText: 'What is the standard hand hygiene duration recommended by WHO using soap and water?',
          questionType: 'multiple_choice',
          options: ['10-15 seconds', '20-30 seconds', '40-60 seconds', '2-3 minutes', '5 minutes'],
          correctOptionIndex: 2,
          marks: 5,
          topic: 'Infection Control'
        },
        {
          id: `q-audit-2`,
          questionText: 'Which normal body temperature range in Celsius is considered normothermic for an adult?',
          questionType: 'multiple_choice',
          options: ['34.0 - 35.0 °C', '36.5 - 37.5 °C', '38.0 - 39.0 °C', '39.5 - 40.5 °C'],
          correctOptionIndex: 1,
          marks: 5,
          topic: 'Vital Signs'
        },
        {
          id: `q-audit-3`,
          questionText: 'Aseptic non-touch technique (ANTT) is required for invasive procedures.',
          questionType: 'true_false',
          options: ['True', 'False'],
          correctOptionIndex: 0,
          marks: 5,
          topic: 'Clinical Practice'
        },
        {
          id: `q-audit-4`,
          questionText: 'Which organ produces insulin in the human body?',
          questionType: 'multiple_choice',
          options: ['Liver', 'Pancreas', 'Kidney', 'Spleen', 'Gallbladder'],
          correctOptionIndex: 1,
          marks: 5,
          topic: 'Physiology'
        }
      ]
    };

    const res = await fetch(`${baseUrl}/api/super-admin/cbt/exams`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(examPayload)
    });
    const data = await res.json();
    const passed = res.ok && data.success && data.exam?.id;
    if (passed) auditExamId = data.exam.id;
    record('CBT Management', 'Create Examination with A-E Options', passed,
      passed ? `Created exam "${data.exam.title}" (${data.exam.id}) with 4 questions (including 5-option A-E questions).` : (data.error || 'Failed to create exam'));
  } catch (err: any) {
    record('CBT Management', 'Create Examination with A-E Options', false, err.message);
  }

  // 1.6 Student Examination Start & Key Stripping on New Exam
  let auditSessionId = '';
  let sanitizedQuestions: any[] = [];
  if (auditExamId) {
    try {
      // Use std-2 (Usman Kabir Rano)
      const res = await fetch(`${baseUrl}/api/cbt/session/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: auditExamId, studentId: 'std-2' })
      });
      const data = await res.json();
      auditSessionId = data.session?.id;
      sanitizedQuestions = data.questions || [];
      const keysStripped = sanitizedQuestions.every((q: any) => q.correctOptionIndex === undefined && q.expectedAnswerGuide === undefined);
      const passed = res.ok && Boolean(auditSessionId) && sanitizedQuestions.length === 4 && keysStripped;
      record('Student CBT', 'Examination Start & Question Key Stripping', passed,
        passed ? `Session started: ${auditSessionId}. 4 questions delivered with correctOptionIndex securely stripped.` : (data.error || 'Session start failed'));
    } catch (err: any) {
      record('Student CBT', 'Examination Start & Question Key Stripping', false, err.message);
    }
  }

  // 1.7 Objective Questions Options Check (A, B, C, D, E)
  if (sanitizedQuestions.length > 0) {
    const q1 = sanitizedQuestions[0];
    const hasFiveOptions = Array.isArray(q1.options) && q1.options.length === 5;
    record('Student CBT', 'Objective Questions with A, B, C, D, E Options', hasFiveOptions,
      hasFiveOptions ? `Question 1 verified with 5 options: [A: "${q1.options[0]}", B: "${q1.options[1]}", C: "${q1.options[2]}", D: "${q1.options[3]}", E: "${q1.options[4]}"]` : 'Option check failed');
  }

  // 1.8 Question Navigation & Answer Selection Persistence
  if (auditSessionId && sanitizedQuestions.length > 0) {
    try {
      const q1 = sanitizedQuestions[0];
      const res = await fetch(`${baseUrl}/api/cbt/session/save-answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: auditSessionId,
          questionId: q1.id,
          selectedAnswer: 2, // Option C: '40-60 seconds' (correct)
          currentQuestionIndex: 1
        })
      });
      const data = await res.json();
      const passed = res.ok && data.success && data.savedAnswers?.[q1.id] === 2;
      record('Student CBT', 'Answer Selection & Server Persistence Across Navigation', passed,
        passed ? `Answer for Q1 saved as Option Index 2. Session currentQuestionIndex: ${data.currentQuestionIndex}` : (data.error || 'Save answer failed'));
    } catch (err: any) {
      record('Student CBT', 'Answer Selection & Server Persistence Across Navigation', false, err.message);
    }
  }

  // 1.9 Candidate Tab-Switch Proctoring Telemetry
  if (auditSessionId) {
    try {
      const res = await fetch(`${baseUrl}/api/cbt/session/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: auditSessionId,
          eventType: 'tab_switch',
          details: 'Audit test: Candidate switched tab'
        })
      });
      const data = await res.json();
      const passed = res.ok && data.success && data.tabSwitchCount >= 1;
      record('Student CBT', 'Tab-Switch Proctoring & Integrity Telemetry', passed,
        passed ? `Integrity event recorded. Tab switch count incremented to ${data.tabSwitchCount}` : (data.error || 'Event recording failed'));
    } catch (err: any) {
      record('Student CBT', 'Tab-Switch Proctoring & Integrity Telemetry', false, err.message);
    }
  }

  // 1.10 Examination Submission & Automatic Marking
  let submittedResult: any = null;
  if (auditSessionId && auditExamId) {
    try {
      // Provide correct answers for Q1, Q2, Q3, Q4 to test full score calculation
      const answers: Record<string, number> = {};
      answers[sanitizedQuestions[0].id] = 2; // Correct
      answers[sanitizedQuestions[1].id] = 1; // Correct
      answers[sanitizedQuestions[2].id] = 0; // Correct
      answers[sanitizedQuestions[3].id] = 1; // Correct

      const res = await fetch(`${baseUrl}/api/cbt/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: auditSessionId,
          examId: auditExamId,
          studentId: 'std-2',
          answers,
          submissionType: 'manual'
        })
      });
      const data = await res.json();
      submittedResult = data.result;
      const passed = res.ok && data.success && submittedResult && submittedResult.score === 20 && submittedResult.percentage === 100 && submittedResult.passed === true;
      record('Student CBT', 'Examination Submission & Automatic Marking', passed,
        passed ? `Auto-marking verified: Score ${submittedResult.score}/${submittedResult.totalMarks || 20} (100%). Passed: ${submittedResult.passed}` : (data.error || 'Submission failed'));
    } catch (err: any) {
      record('Student CBT', 'Examination Submission & Automatic Marking', false, err.message);
    }
  }

  // ==========================================
  // 2. CBT EXAMINATION MANAGEMENT AUDIT
  // ==========================================
  console.log('\n--- 2. Testing CBT Examination Management ---');

  // 2.1 List CBT Examinations
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/cbt/exams`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && Array.isArray(data.exams) && data.exams.length > 0;
    record('CBT Management', 'List CBT Examinations', passed,
      passed ? `${data.exams.length} examinations listed. System active sessions: ${data.activeCount || 0}` : 'Exam list error');
  } catch (err: any) {
    record('CBT Management', 'List CBT Examinations', false, err.message);
  }

  // 2.2 Question Bank Retrieval
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/cbt/questions`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && Array.isArray(data.questions);
    record('CBT Management', 'Question Bank Management & Retrieval', passed,
      passed ? `Central Question Bank verified with ${data.questions.length} questions.` : 'Question bank error');
  } catch (err: any) {
    record('CBT Management', 'Question Bank Management & Retrieval', false, err.message);
  }

  // 2.3 Live Active Examination Sessions Monitoring
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/cbt/active-sessions`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && Array.isArray(data.activeSessions);
    record('CBT Management', 'Live Active Exam Monitoring', passed,
      passed ? `Active monitor responsive. Current active sessions: ${data.activeSessions.length}, Events: ${data.recentEvents?.length || 0}` : 'Active session monitoring error');
  } catch (err: any) {
    record('CBT Management', 'Live Active Exam Monitoring', false, err.message);
  }

  // 2.4 Offline Package Export & Checksum Generation
  try {
    const targetExamId = auditExamId || existingExam?.id || 'cbt-1';
    const res = await fetch(`${baseUrl}/api/super-admin/cbt/exams/${targetExamId}/export-offline-package`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ passphrase: 'AuditPassphrase2026!' })
    });
    const data = await res.json();
    const passed = res.ok && data.success && data.package && data.package.checksum;
    record('CBT Management', 'Offline Package Export & Checksum Generation', passed,
      passed ? `Package format: ${data.package.format}. SHA-256 Checksum: ${data.package.checksum.slice(0, 20)}... Payload size: ${data.package.encryptedPayload?.length || 0} bytes` : (data.error || 'Export failed'));
  } catch (err: any) {
    record('CBT Management', 'Offline Package Export & Checksum Generation', false, err.message);
  }

  // ==========================================
  // 3. OFFLINE & ONLINE CBT SYNCHRONIZATION AUDIT
  // ==========================================
  console.log('\n--- 3. Testing Offline & Online Synchronization ---');

  try {
    const syncPayload = {
      packageId: `offpkg-${Date.now()}`,
      examId: auditExamId || existingExam?.id || 'cbt-1',
      attempts: [
        {
          id: `synctest-${Date.now()}`,
          examId: auditExamId || existingExam?.id || 'cbt-1',
          studentId: 'std-1',
          matricNumber: 'RGCHST/NS/2025/0018',
          studentName: 'Fatima Zahra Umar',
          score: 18,
          totalQuestions: 20,
          percentage: 90,
          passed: true,
          submittedAt: new Date().toISOString(),
          answers: { 'q-1': 2, 'q-2': 1 }
        }
      ]
    };

    const res = await fetch(`${baseUrl}/api/super-admin/cbt/offline-sync/reconcile`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(syncPayload)
    });
    const data = await res.json();
    const passed = res.ok && data.success && data.summary && typeof data.summary.syncedCount === 'number';
    record('Offline/Online CBT', 'Offline Attempt Sync Reconciliation', passed,
      passed ? `Reconciled ${data.summary.syncedCount} offline record(s). Duplicate records handled: ${data.summary.duplicateCount}` : (data.error || 'Sync reconciliation failed'));
  } catch (err: any) {
    record('Offline/Online CBT', 'Offline Attempt Sync Reconciliation', false, err.message);
  }

  // ==========================================
  // 4. SUPER ADMIN CPANEL MODULES (BATCHES 1 - 10)
  // ==========================================
  console.log('\n--- 4. Testing All 10 Super Admin CPanel Batches ---');

  // Batch 1: Dashboard Metrics
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/metrics`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && data.success && data.metrics && typeof data.metrics.totalStudents === 'number';
    record('Batch 1: Foundation', 'Dashboard Real Metrics & Telemetry', passed,
      passed ? `Verified ${data.metrics.totalStudents} students, ${data.metrics.totalStaff} staff, ${data.metrics.totalExams} exams.` : 'Metrics error');
  } catch (err: any) {
    record('Batch 1: Foundation', 'Dashboard Real Metrics & Telemetry', false, err.message);
  }

  // Batch 2: Admins & RBAC
  try {
    const resAdmins = await fetch(`${baseUrl}/api/super-admin/admins`, { headers: authHeaders });
    const dataAdmins = await resAdmins.json();
    const resRbac = await fetch(`${baseUrl}/api/super-admin/rbac/roles`, { headers: authHeaders });
    const dataRbac = await resRbac.json();
    const passed = resAdmins.ok && resRbac.ok && Array.isArray(dataAdmins.admins) && Array.isArray(dataRbac.roles);
    record('Batch 2: User Mgmt & RBAC', 'Admin Accounts & RBAC Matrix Retrieval', passed,
      passed ? `${dataAdmins.admins.length} administrator(s) and ${dataRbac.roles.length} roles verified.` : 'Admin/RBAC fetch error');
  } catch (err: any) {
    record('Batch 2: User Mgmt & RBAC', 'Admin Accounts & RBAC Matrix Retrieval', false, err.message);
  }

  // Batch 3: Students & Academic
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/students`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && Array.isArray(data.students) && data.students.length > 0;
    record('Batch 3: Student & Academic', 'Student Registry & Academic Sessions', passed,
      passed ? `${data.students.length} student profile(s) loaded. Active session: ${data.activeSession || '2025/2026'}` : 'Students fetch error');
  } catch (err: any) {
    record('Batch 3: Student & Academic', 'Student Registry & Academic Sessions', false, err.message);
  }

  // Batch 4: CBT Control
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/cbt/categories`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && Array.isArray(data.categories);
    record('Batch 4: CBT Control', 'Exam Categories & Scheduling Configurations', passed,
      passed ? `${data.categories.length} exam categories verified.` : 'Categories fetch error');
  } catch (err: any) {
    record('Batch 4: CBT Control', 'Exam Categories & Scheduling Configurations', false, err.message);
  }

  // Batch 5: Results & Grading Rules
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/grading-rules`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && data.gradingScale && Array.isArray(data.gradingScale.grades);
    record('Batch 5: Results & Grading', 'Institutional Grading Scale & Pass Rules', passed,
      passed ? `${data.gradingScale.grades.length} grade definitions. Pass mark: ${data.gradingScale.passMark || 50}%` : 'Grading rules error');
  } catch (err: any) {
    record('Batch 5: Results & Grading', 'Institutional Grading Scale & Pass Rules', false, err.message);
  }

  // Batch 6: Document Templates
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/document-templates`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && Array.isArray(data.templates);
    record('Batch 6: Documents & Templates', 'Template Studio & Official Document Formats', passed,
      passed ? `${data.templates.length} official document templates configured.` : 'Templates error');
  } catch (err: any) {
    record('Batch 6: Documents & Templates', 'Template Studio & Official Document Formats', false, err.message);
  }

  // Batch 7: System Settings & Branding
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/system-settings`, { headers: authHeaders });
    const data = await res.json();
    const passed = res.ok && Boolean(data.institutionName || data.name);
    record('Batch 7: Settings & Branding', 'Institutional Branding & Operational Settings', passed,
      passed ? `Institution: ${data.institutionName || data.name}, Motto: ${data.motto || 'Knowledge For Serving Humanity'}` : 'Settings error');
  } catch (err: any) {
    record('Batch 7: Settings & Branding', 'Institutional Branding & Operational Settings', false, err.message);
  }

  // Batch 8: Database Stats & Backup Management
  try {
    const resStats = await fetch(`${baseUrl}/api/super-admin/database/stats`, { headers: authHeaders });
    const dataStats = await resStats.json();
    const resBackups = await fetch(`${baseUrl}/api/super-admin/backups`, { headers: authHeaders });
    const dataBackups = await resBackups.json();
    const passed = resStats.ok && resBackups.ok && dataStats.success && Array.isArray(dataBackups.backups);
    record('Batch 8: DB, Storage & Backup', 'Database Tables Stats & Backup Pipeline', passed,
      passed ? `Total database size: ${dataStats.stats.totalSizeKb} KB, Records: ${dataStats.stats.totalRecords}. Backups available: ${dataBackups.backups.length}` : 'Backup/DB stats error');
  } catch (err: any) {
    record('Batch 8: DB, Storage & Backup', 'Database Tables Stats & Backup Pipeline', false, err.message);
  }

  // Batch 9: Security Alert Engine & Tamper-Evident Audit Trail
  try {
    const resAudit = await fetch(`${baseUrl}/api/super-admin/audit-logs?limit=5`, { headers: authHeaders });
    const dataAudit = await resAudit.json();
    const resAlerts = await fetch(`${baseUrl}/api/super-admin/security/alerts`, { headers: authHeaders });
    const dataAlerts = await resAlerts.json();
    const passed = resAudit.ok && resAlerts.ok && Array.isArray(dataAudit.logs) && Array.isArray(dataAlerts.alerts);
    record('Batch 9: Security & Audit', 'Security Alert Engine & Tamper-Evident Audit Trail', passed,
      passed ? `${dataAudit.total || dataAudit.logs.length} audit logs in tamper-evident ledger. Active security alerts: ${dataAlerts.alerts.length}` : 'Audit/Security error');
  } catch (err: any) {
    record('Batch 9: Security & Audit', 'Security Alert Engine & Tamper-Evident Audit Trail', false, err.message);
  }

  // Batch 10: System Health, Live Probes & Integrations
  try {
    const resHealth = await fetch(`${baseUrl}/api/super-admin/health/telemetry`, { headers: authHeaders });
    const dataHealth = await resHealth.json();
    const resIntegrations = await fetch(`${baseUrl}/api/super-admin/health/integrations`, { headers: authHeaders });
    const dataIntegrations = await resIntegrations.json();
    const passed = resHealth.ok && resIntegrations.ok && dataHealth.success && Array.isArray(dataIntegrations.integrations);
    record('Batch 10: Health & Integrations', 'Real Service Probes & Integration Status', passed,
      passed ? `Overall system health: ${dataHealth.summary.overallStatus}. ${dataIntegrations.integrations.length} live integration probes active.` : 'Health/Integrations error');
  } catch (err: any) {
    record('Batch 10: Health & Integrations', 'Real Service Probes & Integration Status', false, err.message);
  }

  // ==========================================
  // 5. SCHOOL SYSTEM REGRESSION TEST
  // ==========================================
  console.log('\n--- 5. Testing Existing School System Regression ---');

  // 5.1 Public Homepage Data
  try {
    const res = await fetch(`${baseUrl}/api/public/data`);
    const data = await res.json();
    const passed = res.ok && Boolean(data.institution || data.settings);
    record('School Regression', 'Public Homepage Data API', passed,
      passed ? `Public data loaded. Institution: ${data.institution?.name || data.settings?.institutionName}` : 'Public data failed');
  } catch (err: any) {
    record('School Regression', 'Public Homepage Data API', false, err.message);
  }

  // 5.2 Staff Portal Data
  try {
    const res = await fetch(`${baseUrl}/api/staff/pending-logbooks`);
    const data = await res.json();
    const passed = res.ok && Array.isArray(data.pendingLogbooks);
    record('School Regression', 'Staff Portal & Clinical Logbook API', passed,
      passed ? `${data.pendingLogbooks.length} pending clinical logbook entries accessible.` : 'Staff data failed');
  } catch (err: any) {
    record('School Regression', 'Staff Portal & Clinical Logbook API', false, err.message);
  }

  // 5.3 Document Verification API
  try {
    const res = await fetch(`${baseUrl}/api/verify-credential?code=SAMPLE-INVALID`);
    const data = await res.json();
    const passed = res.status === 404 || data.verified === false || res.ok;
    record('School Regression', 'Credential Verification Endpoint', passed,
      passed ? `Verification endpoint active and handles lookups gracefully.` : 'Verification endpoint failed');
  } catch (err: any) {
    record('School Regression', 'Credential Verification Endpoint', false, err.message);
  }

  // ==========================================
  // 6. BACKEND 25-POINT QA TEST SUITE
  // ==========================================
  console.log('\n--- 6. Executing 25-Point Backend QA Test Suite ---');
  try {
    const res = await fetch(`${baseUrl}/api/super-admin/health/qa-test-suite/run`, {
      method: 'POST',
      headers: authHeaders
    });
    const data = await res.json();
    const passed = res.ok && data.summary && data.summary.passed >= 25 && data.summary.failed === 0;
    record('Batch 10: Final QA', 'Automated 25-Point Comprehensive Regression Suite', passed,
      passed ? `PASSED: 25 / 25 checks passed. Warnings: ${data.summary.warnings}, Failed: ${data.summary.failed}` : `QA Suite returned: ${data.summary?.passed}/25 passed, ${data.summary?.failed} failed`);
  } catch (err: any) {
    record('Batch 10: Final QA', 'Automated 25-Point Comprehensive Regression Suite', false, err.message);
  }

  // ==========================================
  // AUDIT SUMMARY
  // ==========================================
  console.log('\n======================================================');
  console.log('AUDIT EXECUTION COMPLETE');
  console.log('======================================================');

  const total = results.length;
  const passCount = results.filter(r => r.status === 'PASS').length;
  const failCount = results.filter(r => r.status === 'FAIL').length;

  console.log(`TOTAL AUDIT CHECKS: ${total}`);
  console.log(`PASSED: ${passCount}`);
  console.log(`FAILED: ${failCount}`);

  if (failCount === 0) {
    console.log('\n>>> SYSTEM STATUS: 100% OF AUDIT CHECKS PASSED <<<');
  } else {
    console.log(`\n>>> WARNING: ${failCount} TEST(S) FAILED <<<`);
  }
}

run().catch(console.error);
