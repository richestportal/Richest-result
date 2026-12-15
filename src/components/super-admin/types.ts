import {
  AccountStatus,
  AdminRoleKey,
  PermissionAction,
  PermissionCategoryKey,
  UserRole,
  DocumentTypeKey,
  DocumentBrandingConfig,
  DocumentTemplateRecord,
  GeneratedDocumentRecord
} from '../../types';

export type SuperAdminModuleKey =
  | 'overview'
  | 'admin_management'
  | 'student_management'
  | 'level100_roster'
  | 'academic_management'
  | 'cbt_management'
  | 'exam_monitoring'
  | 'results_management'
  | 'document_management'
  | 'system_settings'
  | 'database_backup'
  | 'security_audit_logs'
  | 'system_health';

export interface SuperAdminNavItem {
  key: SuperAdminModuleKey;
  label: string;
  implemented: boolean;
  description: string;
}

export const SUPER_ADMIN_NAV_ITEMS: SuperAdminNavItem[] = [
  {
    key: 'overview',
    label: 'Overview',
    implemented: true,
    description: 'Real-time institutional counts, infrastructure readiness, and recent administrative activity logs.'
  },
  {
    key: 'admin_management',
    label: 'Admin Management',
    implemented: true,
    description: 'Provisioning, profile updates, credential rotation, suspension controls, and active session governance for authorized Super Administrators.'
  },
  {
    key: 'student_management',
    label: 'Student Management',
    implemented: true,
    description: 'Enrollment registry, registration oversight, duplicate detection, profile administration, academic history, and validated CSV/Excel import-export.'
  },
  {
    key: 'level100_roster',
    label: '100 Level Students List (Roster)',
    implemented: true,
    description: 'Official 100 Level matriculated students roster, departmental breakdown, catchment ward filters, CSV export, and printable student slips.'
  },
  {
    key: 'academic_management',
    label: 'Academic Management',
    implemented: true,
    description: 'Course catalogue administration, department assignments, academic levels & progression rules, and session governance.'
  },
  {
    key: 'cbt_management',
    label: 'CBT Management',
    implemented: true,
    description: 'Examination setup, categories, schedules, question bank control centre, assignment rules, offline sync, and reports.'
  },
  {
    key: 'exam_monitoring',
    label: 'Examination Monitoring',
    implemented: true,
    description: 'Live examination session console, pause/resume/terminate controls, suspicious activity alerts, and incident history.'
  },
  {
    key: 'results_management',
    label: 'Results Management',
    implemented: true,
    description: 'Result processing, grading rules, approval workflows, immutable corrections, printable result sheets, and approved analytics.'
  },
  {
    key: 'document_management',
    label: 'Document Management',
    implemented: true,
    description: 'Admission letters, statements of results, school certificates, student ID cards, template versioning, and document verification.'
  },
  {
    key: 'system_settings',
    label: 'System Settings',
    implemented: true,
    description: 'College profile configuration, school branding, portal modules, academic/CBT/results defaults, website copy, and versioned rollback.'
  },
  {
    key: 'database_backup',
    label: 'Database & Backup',
    implemented: true,
    description: 'Database telemetry, encrypted backups, isolated restore testing, storage buckets, validated import/export, and CBT sync monitor.'
  },
  {
    key: 'security_audit_logs',
    label: 'Security & Audit Logs',
    implemented: true,
    description: 'Security dashboard, 9x9 RBAC governance, active sessions, account risk control, immutable audit trail, and security test suite.'
  },
  {
    key: 'system_health',
    label: 'System Health',
    implemented: true,
    description: 'Live health probes, performance telemetry, error monitoring, 12-module status, integrations, GitHub Pages deployment, maintenance mode, notifications, and 25-point QA suite.'
  }
];

export interface SuperAdminOverviewData {
  success: boolean;
  generatedAt: string;
  institution: {
    name: string | null;
    shortName: string | null;
    currentSession: string | null;
    currentSemester: number | null;
  };
  metrics: {
    totalStudents: number | null;
    totalAdministrators: number | null;
    totalCourses: number | null;
    totalExaminations: number | null;
    totalAdmissionRecords: number | null;
    totalGeneratedDocuments: number | null;
  };
  systemStatus: {
    database: {
      status: string;
      engine: string;
      firebaseConfigured: boolean;
    };
    api: {
      status: string;
      uptimeSeconds: number;
      checkedAt: string;
    };
    cbtSystem: {
      status: string;
      portalUrl: string | null;
      configured: boolean;
      localExamCount: number | null;
    };
  };
  recentActivities: Array<{
    id: string;
    userId: string;
    userName: string;
    userRole: string;
    action: string;
    module: string;
    details: string;
    ipAddress: string;
    timestamp: string;
  }>;
  session: {
    expiresAt: number;
    remainingSeconds: number;
  };
}

export interface SuperAdminAccountRecord {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  roleDisplayName?: string;
  phoneNumber?: string;
  departmentId?: string;
  departmentName?: string;
  designation?: string;
  address?: string;
  passportUrl?: string;
  isActive: boolean;
  accountStatus: AccountStatus;
  suspensionReason?: string;
  suspendedAt?: string;
  suspendedBy?: string;
  hasProvisionedPassword: boolean;
  usesEnvFallback?: boolean;
  passwordResetRequired?: boolean;
  lastPasswordResetAt?: string;
  customPermissions?: string[];
  deniedPermissions?: string[];
  effectivePermissionsCount?: number;
  activeSessionCount?: number;
  lastLogin?: string;
  updatedAt?: string;
  createdAt: string;
  createdBy?: string;
}

export interface SuperAdminSessionRecord {
  sessionRef: string;
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  roleDisplayName?: string;
  issuedAt: number;
  expiresAt: number;
  ip: string;
  isCurrent: boolean;
}

export interface DepartmentSummary {
  id: string;
  code: string;
  name: string;
}

export interface AdminRoleSummary {
  role: AdminRoleKey;
  displayName: string;
  shortLabel: string;
  description: string;
  scopeSummary: string;
  isSystemProtected: boolean;
}

export interface PermissionCategoryMeta {
  key: PermissionCategoryKey;
  label: string;
  description: string;
  allowedActions: PermissionAction[];
  superAdminOnlyActions?: PermissionAction[];
}

export interface RoleDefinitionRecord extends AdminRoleSummary {
  restrictedFromSuperAdminPanel: boolean;
  defaultPermissions: string[];
  disallowedPermissions: string[];
  permissions: string[];
  userCount: number;
  activeUserCount: number;
}

export interface AuditActivityRecord {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

export interface AdminAccountDetailsPayload {
  success: boolean;
  admin: SuperAdminAccountRecord;
  baselinePermissions: string[];
  effectivePermissions: string[];
  sessions: SuperAdminSessionRecord[];
  activityHistory: AuditActivityRecord[];
}

export interface EnrichedStudentRecord {
  id: string;
  userId: string;
  matricNumber: string;
  applicationNumber?: string;
  fullName: string;
  firstName: string;
  lastName: string;
  otherNames?: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  dob?: string;
  stateOfOrigin?: string;
  lga?: string;
  address?: string;
  passportUrl?: string;
  facultyId?: string;
  facultyName?: string;
  departmentId: string;
  departmentName: string;
  programmeId: string;
  programmeName: string;
  programmeCode: string;
  level: number;
  session: string;
  currentSemester?: 1 | 2;
  cgpa: number;
  gpa?: number;
  academicStatus?: string;
  status: 'Active' | 'Inactive' | 'Suspended' | 'Graduated' | 'Withdrawn' | string;
  suspensionReason?: string;
  suspendedAt?: string;
  suspendedBy?: string;
  isActive: boolean;
  isSuspended: boolean;
  isRegistered?: boolean;
  registrationStatus: 'pending' | 'approved' | 'rejected';
  registrationReviewedBy?: string;
  registrationReviewedAt?: string;
  registrationNotes?: string;
  courseRegistrationsCount: number;
  resultsCount: number;
  examAttemptsCount: number;
  documentsCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentProfileDetailsPayload {
  success: boolean;
  student: EnrichedStudentRecord;
  academicHistory: {
    admissionRecord: any | null;
    courseRegistrations: Array<{
      id: string;
      courseId: string;
      courseCode: string;
      courseTitle: string;
      creditUnits: number;
      session: string;
      semester: number;
      level: number;
      status: string;
      registeredAt: string;
    }>;
    results: Array<{
      id: string;
      courseId: string;
      courseCode: string;
      courseTitle: string;
      creditUnits: number;
      session: string;
      semester: number;
      level: number;
      caScore: number;
      practicalScore?: number;
      examScore: number;
      totalScore: number;
      grade: string;
      gradePoint: number;
      qualityPoint: number;
      status: string;
      lecturerName: string;
      updatedAt: string;
    }>;
    examAttempts: Array<{
      id: string;
      examId: string;
      examTitle: string;
      courseCode: string;
      courseTitle: string;
      startedAt: string;
      submittedAt?: string;
      score: number;
      percentage: number;
      totalQuestions: number;
      passed: boolean;
      status: string;
    }>;
    transcripts: Array<{
      id: string;
      verificationCode: string;
      programme: string;
      department: string;
      issuedAt: string;
      cgpa: number;
      academicStanding: string;
      destination: string;
      status: string;
      registrarName: string;
    }>;
    practicalPostings: Array<{
      id: string;
      registrationNo: string;
      facilityType?: string;
      localGovernment: string;
      level: number;
      programme: string;
      academicSession: string;
      institutionName: string;
      status: string;
    }>;
    clinicalPostings: Array<{
      id: string;
      facilityName: string;
      ward: string;
      supervisorName: string;
      startDate: string;
      endDate: string;
      status: string;
      grade?: string;
    }>;
    sessionsAttended: string[];
    levelsAttended: number[];
    activityLog: Array<{
      id: string;
      type: string;
      summary: string;
      actor: string;
      timestamp: string;
    }>;
    auditEvents: AuditActivityRecord[];
  };
}

export interface ImportPreviewRow {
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
  status: string;
  validationStatus: 'valid' | 'duplicate' | 'error';
  errors: string[];
}

export interface ImportPreviewPayload {
  success: boolean;
  fileName: string;
  headers: string[];
  summary: {
    totalRows: number;
    validCount: number;
    duplicateCount: number;
    errorCount: number;
  };
  rows: ImportPreviewRow[];
}

export interface AcademicCourseRecord {
  id: string;
  code: string;
  title: string;
  creditUnits: number;
  departmentId: string;
  departmentName: string;
  departmentCode: string;
  programmeId: string;
  programmeName: string;
  programmeCode: string;
  level: number;
  semester: 1 | 2;
  courseType: string;
  isActive: boolean;
  lecturerName?: string;
  description?: string;
  enrolledCount: number;
  hasAcademicRecords: boolean;
  academicReferences: {
    registrationsCount: number;
    resultsCount: number;
    cbtExamsCount: number;
    attendanceCount: number;
    totalCount: number;
  };
}

export interface AcademicDepartmentRecord {
  id: string;
  facultyId: string;
  facultyName: string;
  code: string;
  name: string;
  hodName: string;
  hodEmail?: string;
  description?: string;
  isActive: boolean;
  status: 'active' | 'inactive';
  courseCount: number;
  programmeCount: number;
  studentCount: number;
}

export interface AcademicLevelOverviewRecord {
  id: string;
  level: number;
  name: string;
  description: string;
  nextLevel?: number | null;
  minCreditsForProgression?: number;
  minCgpaForProgression?: number;
  requiresApprovalWorkflow: boolean;
  isActive: boolean;
  studentCount: number;
  courseCount: number;
  updatedAt?: string;
}

export interface AcademicSessionOverviewRecord {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  currentSemester: 1 | 2;
  isCurrent: boolean;
  isActive: boolean;
  admissionOpen: boolean;
  courseRegistrationOpen: boolean;
  description?: string;
  registeredStudentsCount: number;
  examCount: number;
  resultsCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface AcademicOverviewPayload {
  success: boolean;
  currentSession: string;
  currentSemester: 1 | 2;
  faculties: Array<{ id: string; code: string; name: string; deanName: string }>;
  departments: AcademicDepartmentRecord[];
  programmes: Array<{
    id: string;
    code: string;
    name: string;
    departmentId: string;
    facultyId: string;
    degreeType: string;
    isActive: boolean;
  }>;
  courses: AcademicCourseRecord[];
  academicLevels: AcademicLevelOverviewRecord[];
  academicSessions: AcademicSessionOverviewRecord[];
  staff: Array<{ id: string; fullName: string; departmentId?: string; designation: string }>;
}

export interface CBTScheduleConflict {
  examId: string;
  title: string;
  courseCode: string;
  startDate: string;
  endDate: string;
  overlapReason: string;
}

export interface EnrichedCBTExamRecord {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  departmentId?: string;
  departmentName?: string;
  level?: number;
  session?: string;
  examType?: string;
  title: string;
  instructions: string;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks?: number;
  passMarkPercentage: number;
  passMark?: number;
  startDate: string;
  endDate: string;
  examDate?: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  status?: string;
  effectiveStatus: 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'cancelled' | 'archived';
  cancellationReason?: string;
  isPublished: boolean;
  isActive?: boolean;
  assignmentRules?: {
    courseIds: string[];
    departmentIds: string[];
    levels: number[];
    sessions: string[];
    approvedGroupIds: string[];
    explicitStudentIds: string[];
    requireRegistered?: boolean;
    requireFeeClearance?: boolean;
  };
  settings?: {
    randomizeQuestions: boolean;
    randomizeOptions: boolean;
    navigationRule: 'free' | 'sequential' | 'no_backtrack';
    attemptLimit: number;
    autoSubmitOnTimeout: boolean;
    resultVisibility: 'immediate' | 'after_close' | 'manual_release' | 'hidden';
    allowPauseResume?: boolean;
    maxTabSwitchWarnings?: number;
    deliveryMode?: 'online' | 'offline' | 'hybrid';
  };
  questions: Array<{
    id: string;
    questionText: string;
    questionType: 'multiple_choice' | 'true_false' | 'theory';
    options: string[];
    correctOptionIndex: number;
    expectedAnswerGuide?: string;
    explanation?: string;
    marks: number;
    courseId?: string;
    courseCode?: string;
    level?: number;
    topic?: string;
    imageUrl?: string;
  }>;
  attemptsCount: number;
  activeSessionsCount: number;
  eligibleStudentsCount: number;
  conflictsCount: number;
  conflicts: CBTScheduleConflict[];
  offlinePackageVersion?: string;
  lastOfflineExportAt?: string;
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CBTExamCategoryItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  defaultWeightPercent?: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CBTStudentGroupItem {
  id: string;
  name: string;
  description?: string;
  departmentId?: string;
  level?: number;
  session?: string;
  studentIds: string[];
  isApproved: boolean;
  createdBy: string;
  createdAt: string;
}

export interface CBTOverviewPayload {
  success: boolean;
  exams: EnrichedCBTExamRecord[];
  categories: CBTExamCategoryItem[];
  studentGroups: CBTStudentGroupItem[];
  offlinePackages: Array<{
    id: string;
    examId: string;
    examTitle: string;
    courseCode: string;
    packageVersion: string;
    exportedAt: string;
    exportedBy: string;
    questionCount: number;
    eligibleStudentsCount: number;
    checksum: string;
    status: 'ready' | 'superseded' | 'synced';
  }>;
  stats: {
    totalExams: number;
    publishedExams: number;
    activeNowCount: number;
    scheduledCount: number;
    questionBankCount: number;
    totalAttempts: number;
    liveSessionsCount: number;
    pendingOfflineSyncCount: number;
  };
  lookups: {
    departments: Array<{ id: string; code: string; name: string }>;
    courses: Array<{ id: string; code: string; title: string; departmentId: string; level: number }>;
    levels: Array<{ level: number; name: string }>;
    sessions: Array<{ id: string; name: string; isCurrent: boolean }>;
    students: Array<{
      id: string;
      fullName: string;
      matricNumber: string;
      departmentId: string;
      programmeId: string;
      level: number;
      session?: string;
      status: string;
    }>;
  };
}

export interface CBTQuestionBankItem {
  id: string;
  questionText: string;
  questionType: 'multiple_choice' | 'true_false' | 'theory';
  options: string[];
  correctOptionIndex: number;
  expectedAnswerGuide?: string;
  explanation?: string;
  marks: number;
  courseId?: string;
  courseCode?: string;
  departmentId?: string;
  level?: number;
  topic?: string;
  imageUrl?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  isActive?: boolean;
  linkedExamsCount?: number;
  linkedExams?: Array<{ id: string; title: string; courseCode: string; status: string }>;
  createdBy?: string;
  createdAt?: string;
}

export interface CBTQuestionImportRow {
  rowNumber: number;
  questionText: string;
  questionType: 'multiple_choice' | 'true_false' | 'theory';
  options: string[];
  correctOptionIndex: number;
  marks: number;
  courseId?: string;
  courseCode: string;
  departmentId?: string;
  level: number;
  topic: string;
  explanation: string;
  validationStatus: 'valid' | 'duplicate' | 'error';
  errors: string[];
}

export interface CBTMonitoringSessionItem {
  id: string;
  examId: string;
  examTitle: string;
  courseCode: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  departmentId?: string;
  level?: number;
  startedAt: string;
  serverEndAt: string;
  lastHeartbeatAt: string;
  pausedAt?: string;
  answeredCount: number;
  totalQuestions: number;
  progressPercent: number;
  remainingSeconds: number;
  status: 'in_progress' | 'paused' | 'disconnected' | 'submitted' | 'timed_out' | 'terminated';
  suspiciousCount: number;
  tabSwitchCount: number;
  terminationReason?: string;
  terminatedBy?: string;
  incidentNotes: Array<{ id: string; note: string; actor: string; timestamp: string }>;
  syncMode: 'online' | 'offline';
  syncStatus: 'synced' | 'pending_sync' | 'sync_failed';
}

export interface CBTMonitoringEventItem {
  id: string;
  examId: string;
  examTitle?: string;
  sessionId?: string;
  studentId?: string;
  studentName?: string;
  matricNumber?: string;
  eventType: string;
  actor: string;
  actorRole: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: string;
}

export interface CBTMonitoringPayload {
  success: boolean;
  checkedAt: string;
  summary: {
    activeExaminationsCount: number;
    studentsInProgressCount: number;
    pausedSessionsCount: number;
    disconnectedSessionsCount: number;
    pendingSubmissionsCount: number;
    submittedCount: number;
    suspiciousAlertsCount: number;
  };
  activeExams: EnrichedCBTExamRecord[];
  sessions: CBTMonitoringSessionItem[];
  submittedAttempts: Array<{
    id: string;
    examId: string;
    studentName: string;
    matricNumber: string;
    score: number;
    maxScore?: number;
    percentage: number;
    passed: boolean;
    status: string;
    submittedAt?: string;
    syncMode?: string;
  }>;
  events: CBTMonitoringEventItem[];
  suspiciousAlerts: CBTMonitoringEventItem[];
}

export interface CBTOfflineStatusPayload {
  success: boolean;
  onlineStatus: {
    enabled: boolean;
    portalConfigured: boolean;
    activeOnlineExams: number;
  };
  offlineStatus: {
    packagesCount: number;
    totalOfflineRecords: number;
    pendingSyncCount: number;
    failedSyncCount: number;
    lastSuccessfulSyncAt: string | null;
    preservesUnsyncedPolicy: boolean;
  };
  packages: CBTOverviewPayload['offlinePackages'];
  pendingRecords: any[];
  failedRecords: any[];
}

export interface CBTReportsPayload {
  success: boolean;
  generatedAt: string;
  summary: {
    totalExams: number;
    totalSubmissions: number;
    pendingSessions: number;
    averageScorePercent: number;
    passRatePercent: number;
    incidentsCount: number;
  };
  examHistory: Array<{
    examId: string;
    title: string;
    courseCode: string;
    courseTitle: string;
    examType: string;
    status: string;
    eligibleCount: number;
    submittedCount: number;
    pendingCount: number;
    attendanceRatePercent: number;
    passedCount: number;
    passRatePercent: number;
    averageScorePercent: number;
  }>;
  coursePerformance: Array<{
    courseCode: string;
    courseTitle: string;
    attempts: number;
    passed: number;
    averagePercent: number;
    passRatePercent: number;
  }>;
  studentPerformance: Array<{
    attemptId: string;
    examId: string;
    examTitle: string;
    courseCode: string;
    studentId: string;
    studentName: string;
    matricNumber: string;
    score: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
    status: string;
    syncMode: string;
    submittedAt?: string;
  }>;
  incidents: CBTMonitoringEventItem[];
}

export interface EnrichedAcademicResult {
  id: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  departmentId: string;
  departmentName: string;
  passportUrl?: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  session: string;
  semester: 1 | 2;
  level: number;
  caScore: number;
  practicalScore?: number;
  examScore: number;
  totalScore: number;
  grade: string;
  gradePoint: number;
  qualityPoint: number;
  passed: boolean;
  status:
    | 'draft'
    | 'submitted'
    | 'reviewed'
    | 'hod_approved'
    | 'exam_approved'
    | 'rejected'
    | 'returned_for_correction'
    | 'published';
  sourceType?: 'manual' | 'cbt' | 'merged';
  examId?: string;
  examTitle?: string;
  attemptId?: string;
  objectiveScore?: number;
  theoryScore?: number;
  needsCorrection?: boolean;
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: string;
  publishedBy?: string;
  publishedAt?: string;
  approvalHistory: Array<{
    id: string;
    action: string;
    previousStatus: string;
    newStatus: string;
    reason?: string;
    actorId: string;
    actorName: string;
    actorRole: string;
    timestamp: string;
  }>;
  correctionHistory: Array<{
    id: string;
    reason: string;
    originalResult: {
      caScore: number;
      practicalScore?: number;
      examScore: number;
      totalScore: number;
      grade: string;
      gradePoint: number;
      qualityPoint: number;
      status: string;
    };
    correctedResult: {
      caScore: number;
      practicalScore?: number;
      examScore: number;
      totalScore: number;
      grade: string;
      gradePoint: number;
      qualityPoint: number;
      status: string;
    };
    correctedById: string;
    correctedByName: string;
    correctedByRole: string;
    timestamp: string;
  }>;
  lecturerName: string;
  updatedAt: string;
}

export interface ResultsOverviewPayload {
  success: boolean;
  stats: {
    totalResults: number;
    pendingResults: number;
    approvedResults: number;
    publishedResults: number;
    unpublishedResults: number;
    awaitingCorrectionCount: number;
    duplicatesCount: number;
    missingCount: number;
  };
  breakdowns: {
    bySession: Array<{ session: string; total: number; published: number; pending: number }>;
    byCourse: Array<{ courseId: string; courseCode: string; courseTitle: string; total: number; published: number; avgScore: number }>;
    byLevel: Array<{ level: number; total: number; published: number; pending: number }>;
  };
  anomalies: {
    duplicates: Array<{
      key: string;
      studentName: string;
      matricNumber: string;
      courseCode: string;
      session: string;
      semester: number;
      count: number;
      resultIds: string[];
    }>;
    missing: Array<{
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
    }>;
  };
  cbtSubmissions: Array<{
    attemptId: string;
    examId: string;
    examTitle: string;
    courseId: string;
    courseCode: string;
    courseTitle: string;
    studentId: string;
    studentName: string;
    matricNumber: string;
    objectiveScore: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
    status: string;
    submittedAt?: string;
    theoryQuestionsCount: number;
    theoryAnswers: Array<{
      questionId: string;
      questionText: string;
      maxMarks: number;
      expectedAnswerGuide: string;
      candidateResponse: string;
    }>;
    linkedResultId: string | null;
    linkedResultStatus: string | null;
  }>;
  gradingPolicy: {
    isConfigured: boolean;
    scaleName?: string;
    passMark?: number | null;
    failureCondition?: string;
    creditUnitRule?: string;
    enableGpaCgpa?: boolean;
    gpaCalculationRule?: string;
    cgpaCalculationRule?: string;
    carryOverThresholdScore?: number | null;
    maxCreditUnitsPerSemester?: number | null;
    configuredBy?: string;
    configuredAt?: string;
    updatedAt?: string;
  };
  gradingScale: Array<{
    grade: string;
    minScore: number;
    maxScore: number;
    gradePoint: number;
    description: string;
  }>;
  lookups: {
    students: Array<{
      id: string;
      fullName: string;
      matricNumber: string;
      departmentId?: string;
      level: number;
      session?: string;
      passportUrl?: string;
    }>;
    courses: Array<{ id: string; code: string; title: string; creditUnits: number; departmentId: string; level: number; semester: number }>;
    departments: Array<{ id: string; code: string; name: string }>;
    levels: Array<{ level: number; name: string }>;
    sessions: Array<{ id: string; name: string; isCurrent: boolean }>;
    exams: Array<{ id: string; title: string; courseId: string; courseCode: string }>;
  };
}

export interface StudentResultViewerPayload {
  success: boolean;
  student: {
    id: string;
    fullName: string;
    matricNumber: string;
    passportUrl?: string;
    departmentName: string;
    programmeName: string;
    level: number;
    session: string;
  };
  results: EnrichedAcademicResult[];
  cbtAttempts: Array<{
    id: string;
    examId: string;
    examTitle: string;
    courseCode: string;
    score: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
    submittedAt?: string;
  }>;
  totals: {
    coursesCount: number;
    totalCreditsAttempted: number;
    approvedCredits: number;
    approvedQualityPoints: number;
  };
  gpaCgpaPolicy: {
    supported: boolean;
    gpa: number | null;
    cgpa: number | null;
    message: string | null;
  };
}

export interface ResultAnalyticsPayload {
  success: boolean;
  approvedRecordsCount: number;
  passFail: {
    passed: number;
    failed: number;
    passRatePercent: number;
    averageScore: number;
  };
  byCourse: Array<{ key: string; label: string; count: number; passed: number; failed: number; avgScore: number; passRate: number }>;
  byStudent: Array<{ key: string; label: string; count: number; passed: number; failed: number; avgScore: number; passRate: number }>;
  bySession: Array<{ key: string; label: string; count: number; passed: number; failed: number; avgScore: number; passRate: number }>;
  byLevel: Array<{ key: number; label: string; count: number; passed: number; failed: number; avgScore: number; passRate: number }>;
  byDepartment: Array<{ key: string; label: string; count: number; passed: number; failed: number; avgScore: number; passRate: number }>;
  byExamination: Array<{
    examId: string;
    examTitle: string;
    courseCode: string;
    attemptsCount: number;
    approvedResultsCount: number;
    averageAttemptPercent: number;
    passRatePercent: number;
  }>;
}

export interface DocumentsOverviewPayload {
  success: boolean;
  stats: {
    admissionLettersCount: number;
    statementsOfResultsCount: number;
    schoolCertificatesCount: number;
    studentIdCardsCount: number;
    pendingRequestsCount: number;
    pendingTranscriptRequests: number;
    pendingAdmissionOffers: number;
    totalGeneratedCount: number;
    validDocumentsCount: number;
    revokedDocumentsCount: number;
    legacyTranscriptsCount: number;
  };
  recentDocuments: GeneratedDocumentRecord[];
  templates: DocumentTemplateRecord[];
  branding: DocumentBrandingConfig;
  gradingPolicy: {
    isConfigured: boolean;
    enableGpaCgpa?: boolean;
  };
  lookups: {
    students: Array<{
      id: string;
      fullName: string;
      matricNumber: string;
      programmeId: string;
      programmeName: string;
      departmentName: string;
      level: number;
      session: string;
      status: string;
      passportUrl?: string;
    }>;
    applicants: Array<{
      id: string;
      fullName: string;
      applicationNumber: string;
      status: string;
      programmeName: string;
      preferredSession: string;
      passportUrl?: string;
    }>;
    programmes: Array<{ id: string; code: string; name: string; durationYears?: number }>;
    departments: Array<{ id: string; code: string; name: string }>;
    sessions: Array<{ id: string; name: string; isCurrent: boolean }>;
  };
}

export interface DocumentPreviewSourcePayload {
  success: boolean;
  validForGeneration: boolean;
  validationErrors: string[];
  subjectType: 'student' | 'applicant';
  subjectId: string;
  holder: GeneratedDocumentRecord['snapshot']['holder'];
  resultsSummary?: GeneratedDocumentRecord['snapshot']['resultsSummary'];
  branding: DocumentBrandingConfig;
}

export interface DocumentVerificationPayload {
  success: boolean;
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
}

export interface SystemSettingsOverviewPayload {
  success: boolean;
  settings: import('../../types').SystemSettings;
  featureFlags: import('../../types').FeatureFlags;
  documentBranding: DocumentBrandingConfig;
  homepageConfig: import('../../types').HomepageConfig;
  navigationMenus: import('../../types').NavigationMenuItem[];
  documentTemplates: DocumentTemplateRecord[];
  academic: {
    sessions: Array<{ id: string; name: string; startDate: string; endDate: string; currentSemester: 1 | 2; isCurrent: boolean; isActive: boolean; admissionOpen: boolean; courseRegistrationOpen: boolean }>;
    levels: Array<{ id: string; level: number; name: string; isActive: boolean }>;
    departments: Array<{ id: string; code: string; name: string; hodName: string }>;
    coursesCount: number;
    coursesSample: Array<{ id: string; code: string; title: string; creditUnits: number; level: number; semester: 1 | 2; departmentId: string }>;
    calendar: Array<{ id: string; title: string; dateRange: string; semester: string; category: string }>;
  };
  cbtCategories: Array<{ id: string; code: string; name: string; defaultWeightPercent?: number; isActive: boolean }>;
  activeExamsCount: number;
  channelStatus: {
    inAppPortal: boolean;
    publicBanner: boolean;
    emailConfigured: boolean;
    smsConfigured: boolean;
  };
  versions: import('../../types').SystemSettingsVersionRecord[];
}

export interface DatabaseTableStat {
  tableName: string;
  label: string;
  category: 'Core' | 'Academic' | 'CBT' | 'Documents & CMS' | 'Governance';
  recordCount: number;
  sizeBytes: number;
  primaryKey: string;
  indexes: string[];
}

export interface DatabaseOverviewPayload {
  success: boolean;
  database: {
    status: 'Connected' | 'Unavailable';
    provider: string;
    engineVersion: string;
    fileName: string;
    fileSizeBytes: number;
    lastModifiedAt: string | null;
    totalCollections: number;
    totalRecords: number;
    readWriteHealthy: boolean;
    errorSummary: string | null;
    uptimeSeconds: number;
    firebase: {
      configured: boolean;
      projectId: string | null;
      firestoreDatabaseId: string | null;
      storageBucket: string | null;
      collectionsCount: number;
      collectionPaths: string[];
    };
    supabase: {
      configured: boolean;
      pointInTimeRecoverySupported: boolean;
      reason: string;
    };
  };
  tables: DatabaseTableStat[];
  migrations: import('../../types').DatabaseMigrationRecord[];
  backups: import('../../types').DatabaseBackupRecord[];
  backupPolicy: import('../../types').BackupRetentionPolicy;
  restoreHistory: import('../../types').DatabaseRestoreRecord[];
  storage: {
    buckets: Array<
      import('../../types').StorageBucketPolicy & {
        fileCount: number;
        totalSizeBytes: number;
      }
    >;
    files: Array<
      import('../../types').StorageFileRecord & {
        source: 'uploaded_file' | 'linked_record';
      }
    >;
    totalFiles: number;
    totalSizeBytes: number;
  };
  cbtSync: {
    onlineEnabled: boolean;
    pendingCount: number;
    syncedCount: number;
    failedCount: number;
    totalOfflineRecords: number;
    lastSuccessfulSyncAt: string | null;
    pendingRecords: Array<{
      id: string;
      examId: string;
      studentName: string;
      matricNumber: string;
      submittedAt: string;
      syncMode: string;
      syncStatus: string;
    }>;
    failedRecords: Array<{
      id: string;
      examId: string;
      studentName: string;
      matricNumber: string;
      submittedAt: string;
      incidentSummary?: string;
    }>;
    syncHistory: import('../../types').CbtSyncRunRecord[];
    offlinePackagesCount: number;
  };
  recentDatabaseLogs: AuditActivityRecord[];
}






