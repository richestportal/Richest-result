import fs from 'fs';
import path from 'path';
import {
  User,
  Faculty,
  Department,
  Programme,
  Course,
  Student,
  Staff,
  Applicant,
  CourseRegistration,
  Result,
  Invoice,
  Payment,
  CBTExam,
  ExamAttempt,
  AttendanceRecord,
  ClinicalFacility,
  ClinicalPosting,
  ClinicalLog,
  CompetencyItem,
  StudentCompetencyProgress,
  TimetableSlot,
  LibraryBook,
  LibraryLoan,
  TranscriptRecord,
  Notification,
  InternalMessage,
  NewsArticle,
  EventItem,
  AnnouncementItem,
  AcademicCalendarItem,
  AuditLog,
  SystemSettings,
  PracticalPostingItem,
  EClassMaterial,
  EClassAssignment,
  SupportTicket,
  HomepageConfig,
  WebsitePage,
  NavigationMenuItem,
  WebsiteCTAButton,
  MediaItem,
  FAQItem,
  FeatureFlags,
  RolePermissionDefinition,
  FeeScheduleItem,
  AcademicLevelRecord,
  AcademicSessionRecord,
  CBTQuestion,
  CBTExamCategoryConfig,
  CBTStudentGroup,
  CBTActiveSession,
  CBTExamEvent,
  CBTOfflinePackageRecord,
  DocumentBrandingConfig,
  DocumentTemplateRecord,
  GeneratedDocumentRecord,
  SystemSettingsVersionRecord,
  DatabaseBackupRecord,
  BackupRetentionPolicy,
  DatabaseRestoreRecord,
  StorageBucketPolicy,
  StorageFileRecord,
  CbtSyncRunRecord,
  DatabaseMigrationRecord,
  SecurityPolicyConfig,
  SecurityAlertRecord,
  SecurityAlertType,
  SecurityAlertSeverity,
  SystemErrorRecord,
  MaintenanceHistoryRecord,
  SystemNotificationRecord,
  PerformanceSampleRecord
} from '../src/types';
import {
  initialHomepageConfig,
  initialWebsitePages,
  initialNavigationMenus,
  initialWebsiteCTAButtons,
  initialMediaLibrary,
  initialFAQs,
  initialFeatureFlags,
  initialRolesAndPermissions,
  initialFeeSchedules
} from './cpanel_seeds';
import {
  isAdministrativeUserRole,
  buildSeededRoleDefinitions,
  getEffectiveAccountStatus,
  VALID_PERMISSION_KEYS
} from './rbac';

export interface DatabaseSchema {
  users: User[];
  faculties: Faculty[];
  departments: Department[];
  programmes: Programme[];
  courses: Course[];
  students: Student[];
  staff: Staff[];
  applicants: Applicant[];
  courseRegistrations: CourseRegistration[];
  results: Result[];
  invoices: Invoice[];
  payments: Payment[];
  cbtExams: CBTExam[];
  examAttempts: ExamAttempt[];
  attendanceRecords: AttendanceRecord[];
  clinicalFacilities: ClinicalFacility[];
  clinicalPostings: ClinicalPosting[];
  practicalPostings: PracticalPostingItem[];
  clinicalLogs: ClinicalLog[];
  competencies: CompetencyItem[];
  competencyProgress: { [studentId: string]: StudentCompetencyProgress[] };
  timetable: TimetableSlot[];
  libraryBooks: LibraryBook[];
  libraryLoans: LibraryLoan[];
  transcripts: TranscriptRecord[];
  notifications: Notification[];
  messages: InternalMessage[];
  news: NewsArticle[];
  events: EventItem[];
  announcements: AnnouncementItem[];
  academicCalendar: AcademicCalendarItem[];
  auditLogs: AuditLog[];
  settings: SystemSettings;
  eclassMaterials?: EClassMaterial[];
  eclassAssignments?: EClassAssignment[];
  supportTickets?: SupportTicket[];
  homepageConfig?: HomepageConfig;
  websitePages?: WebsitePage[];
  navigationMenus?: NavigationMenuItem[];
  websiteButtons?: WebsiteCTAButton[];
  mediaLibrary?: MediaItem[];
  faqs?: FAQItem[];
  featureFlags?: FeatureFlags;
  rolesAndPermissions?: RolePermissionDefinition[];
  feeSchedules?: FeeScheduleItem[];
  academicLevels?: AcademicLevelRecord[];
  academicSessions?: AcademicSessionRecord[];
  cbtQuestionBank?: CBTQuestion[];
  cbtExamCategories?: CBTExamCategoryConfig[];
  cbtStudentGroups?: CBTStudentGroup[];
  cbtSessions?: CBTActiveSession[];
  cbtEvents?: CBTExamEvent[];
  cbtOfflinePackages?: CBTOfflinePackageRecord[];
  documentBranding?: DocumentBrandingConfig;
  documentTemplates?: DocumentTemplateRecord[];
  generatedDocuments?: GeneratedDocumentRecord[];
  systemSettingsVersions?: SystemSettingsVersionRecord[];
  databaseBackups?: DatabaseBackupRecord[];
  backupPolicy?: BackupRetentionPolicy;
  databaseRestoreHistory?: DatabaseRestoreRecord[];
  storageBuckets?: StorageBucketPolicy[];
  storageFiles?: StorageFileRecord[];
  cbtSyncHistory?: CbtSyncRunRecord[];
  databaseMigrations?: DatabaseMigrationRecord[];
  securityPolicy?: SecurityPolicyConfig;
  securityAlerts?: SecurityAlertRecord[];
  systemErrors?: SystemErrorRecord[];
  maintenanceHistory?: MaintenanceHistoryRecord[];
  systemNotifications?: SystemNotificationRecord[];
  performanceSnapshots?: PerformanceSampleRecord[];
  integrationToggles?: Record<string, boolean>;
  lastHealthCheckAt?: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'rgchst_db.json');

function getInitialData(): DatabaseSchema {
  const defaultSettings: SystemSettings = {
    institutionName: 'Richest Gerawa College of Health Science and Technology Kano (RIGCHEST)',
    shortName: 'RIGCHEST KANO',
    motto: 'Knowledge For Serving Humanity',
    address: 'Plot 14-22 Gerawa Health Sciences Complex, Along Zaria Road, Kano State, Nigeria',
    state: 'Kano State',
    email: 'admissions@rigchest.edu.ng',
    phone: '+234 803 123 4567 / +234 809 987 6543',
    website: 'https://rigchest.edu.ng',
    currentSession: '2025/2026',
    currentSemester: 1,
    admissionOpen: true,
    courseRegistrationOpen: true,
    cbtActive: true,
    matricFormat: 'RIGCHEST/{PROG}/{YEAR}/{SEQ}',
    appNumberFormat: 'RIGCHEST/APP/{YEAR}/{SEQ}',
    currency: 'NGN',
    provostName: 'Ismail Abdulrasheed',
    provostTitle: 'Provost & Chief Executive Officer',
    directorName: 'Eng. Nuhu Bala',
    directorTitle: 'School Director',
    ictOfficerName: 'Abdullahi Saidu Yakasai',
    ictOfficerTitle: 'Chief ICT Officer & Head of Digital Infrastructure',
    registrarName: 'Mal. Abubakar Sadiq Umar, MNIM',
    bursarName: 'Hajiya Maryam Garba Kano, FCNA',
    aiProviderMode: 'auto',
    gradingScale: [
      { grade: 'A', minScore: 70, maxScore: 100, gradePoint: 5, description: 'Excellent' },
      { grade: 'B', minScore: 60, maxScore: 69, gradePoint: 4, description: 'Very Good' },
      { grade: 'C', minScore: 50, maxScore: 59, gradePoint: 3, description: 'Good' },
      { grade: 'D', minScore: 45, maxScore: 49, gradePoint: 2, description: 'Pass' },
      { grade: 'E', minScore: 40, maxScore: 44, gradePoint: 1, description: 'Poor Pass' },
      { grade: 'F', minScore: 0, maxScore: 39, gradePoint: 0, description: 'Fail' }
    ]
  };

  const faculties: Faculty[] = [
    {
      id: 'fac-1',
      code: 'FNM',
      name: 'Faculty of Nursing and Midwifery',
      description: 'Accredited professional training for registered nurses, midwives, and specialized nursing practitioners.',
      deanName: 'Dr. (Mrs) Fatima Zahra Mohammed, RN, RM, PhD'
    },
    {
      id: 'fac-2',
      code: 'FCHS',
      name: 'Faculty of Community Health Sciences',
      description: 'Primary healthcare leadership, epidemiology, community health extension (CHEW/JCHEW), and public health.',
      deanName: 'Dr. Salisu Abdullahi Kano, MBBS, MPH'
    },
    {
      id: 'fac-3',
      code: 'FAHS',
      name: 'Faculty of Allied Health Sciences',
      description: 'Medical Laboratory Sciences, Pharmacy Technician, Environmental Health, Dental Therapy, and Health Informatics.',
      deanName: 'Dr. Garba Shehu Rano, FMLSCN, PhD'
    }
  ];

  const departments: Department[] = [
    { id: 'dept-1', facultyId: 'fac-1', code: 'NS', name: 'Department of Nursing Science', hodName: 'Hajiya Amina Bello, MSc (Nursing)', hodEmail: 'amina.bello@rigchest.edu.ng' },
    { id: 'dept-2', facultyId: 'fac-1', code: 'MW', name: 'Department of Midwifery', hodName: 'Mrs. Zainab Sani, RM, MSc', hodEmail: 'zainab.sani@rigchest.edu.ng' },
    { id: 'dept-3', facultyId: 'fac-2', code: 'CHE', name: 'Department of Community Health (CHEW & JCHEW)', hodName: 'Mal. Mukhtar Danladi, CHO, MPH', hodEmail: 'mukhtar.danladi@rigchest.edu.ng' },
    { id: 'dept-4', facultyId: 'fac-2', code: 'PH', name: 'Department of Public Health Technology', hodName: 'Dr. Usman Aliyu, DrPH', hodEmail: 'usman.aliyu@rigchest.edu.ng' },
    { id: 'dept-5', facultyId: 'fac-3', code: 'MLT', name: 'Department of Medical Laboratory Science', hodName: 'Mal. Idris Baba, AMLSCN', hodEmail: 'idris.baba@rigchest.edu.ng' },
    { id: 'dept-6', facultyId: 'fac-3', code: 'PHT', name: 'Department of Pharmacy Technician', hodName: 'Pharm. Kabiru Musa, B.Pharm, MSc', hodEmail: 'kabiru.musa@rigchest.edu.ng' },
    { id: 'dept-7', facultyId: 'fac-3', code: 'EVH', name: 'Department of Environmental Health Technology', hodName: 'Sanitarian Lawal Garba, MSc, REHO', hodEmail: 'lawal.garba@rigchest.edu.ng' },
    { id: 'dept-8', facultyId: 'fac-3', code: 'HIM', name: 'Department of Health Information Management', hodName: 'Mrs. Halima Zubairu, HND, BSc', hodEmail: 'halima.zubairu@rigchest.edu.ng' },
    { id: 'dept-9', facultyId: 'fac-3', code: 'DNT', name: 'Department of Dental Health Therapy', hodName: 'Dr. Nura Yakubu, BDS', hodEmail: 'nura.yakubu@rigchest.edu.ng' }
  ];

  const programmes: Programme[] = [
    {
      id: 'prog-3',
      departmentId: 'dept-3',
      facultyId: 'fac-2',
      code: 'CHEW',
      name: 'Community Health Extension Workers (CHEW)',
      degreeType: 'Diploma',
      durationYears: 3,
      annualFee: 155000,
      acceptanceFee: 20000,
      admissionRequirements: ['Five (5) O-Level Credits in English, Mathematics, Biology, Chemistry, and Physics (WAEC/NECO/NABTEB)', 'Accredited by Community Health Practitioners Registration Board of Nigeria (CHPRBN)'],
      isActive: true,
      description: 'Primary healthcare leadership, immunization, rural clinical epidemiology, maternal & child health intervention, and disease surveillance.'
    },
    {
      id: 'prog-8',
      departmentId: 'dept-3',
      facultyId: 'fac-2',
      code: 'JCHEW',
      name: 'Junior Community Health Extension Workers (JCHEW)',
      degreeType: 'Certificate',
      durationYears: 2,
      annualFee: 135000,
      acceptanceFee: 15000,
      admissionRequirements: ['Four (4) O-Level Passes/Credits including English, Mathematics, Biology, and science subjects in not more than two sittings', 'CHPRBN statutory certification standard'],
      isActive: true,
      description: 'Grassroots primary healthcare delivery, community health mobilization, basic first aid, hygiene education, and household health surveys.'
    },
    {
      id: 'prog-5',
      departmentId: 'dept-6',
      facultyId: 'fac-3',
      code: 'PHT',
      name: 'Pharmacy Technician',
      degreeType: 'Diploma',
      durationYears: 3,
      annualFee: 160000,
      acceptanceFee: 20000,
      admissionRequirements: ['Five (5) O-Level Credits in English Language, Mathematics, Chemistry, Biology, and Physics in WAEC/NECO/NABTEB', 'Regulated by Pharmacists Council of Nigeria (PCN)'],
      isActive: true,
      description: 'Pharmaceutical compounding, pharmacology, drug dispensing, inventory control, clinical pharmacy assistance, and patient medication counseling.'
    },
    {
      id: 'prog-4',
      departmentId: 'dept-5',
      facultyId: 'fac-3',
      code: 'MLT',
      name: 'Medical Laboratory Technician (MLT)',
      degreeType: 'ND',
      durationYears: 3,
      annualFee: 165000,
      acceptanceFee: 20000,
      admissionRequirements: ['Five (5) O-Level Science Credits including English, Mathematics, Chemistry, Biology, Physics', 'Accredited by Medical Laboratory Science Council of Nigeria (MLSCN)'],
      isActive: true,
      description: 'Diagnostic medical pathology, clinical microbiology, hematology, blood transfusion science, parasitology, chemical pathology, and histopathology.'
    },
    {
      id: 'prog-9',
      departmentId: 'dept-7',
      facultyId: 'fac-3',
      code: 'EVT',
      name: 'Environmental Health Technology',
      degreeType: 'ND',
      durationYears: 3,
      annualFee: 150000,
      acceptanceFee: 20000,
      admissionRequirements: ['Five (5) O-Level Credits in English, Mathematics, Biology, Chemistry, and Physics or Geography', 'Accredited by Environmental Health Officers Registration Council of Nigeria (EHORECON)'],
      isActive: true,
      description: 'Sanitation inspection, occupational safety, disease vector management, environmental toxicology, waste management, and food safety standards.'
    },
    {
      id: 'prog-10',
      departmentId: 'dept-4',
      facultyId: 'fac-2',
      code: 'PH',
      name: 'Public Health Technology',
      degreeType: 'ND',
      durationYears: 3,
      annualFee: 155000,
      acceptanceFee: 20000,
      admissionRequirements: ['Five (5) O-Level Credits in English, Mathematics, Biology, Chemistry, and Physics in WAEC/NECO', 'Pass in College Entrance Aptitude Test'],
      isActive: true,
      description: 'Public health epidemiology, health promotion, global biosecurity, community health surveillance, and policy implementation.'
    },
    {
      id: 'prog-1',
      departmentId: 'dept-1',
      facultyId: 'fac-1',
      code: 'ND-NS',
      name: 'National Diploma in Nursing Science',
      degreeType: 'ND',
      durationYears: 3,
      annualFee: 185000,
      acceptanceFee: 25000,
      admissionRequirements: ['Five (5) O-Level Credits in English, Mathematics, Biology, Chemistry, and Physics (WAEC/NECO/NABTEB) in not more than two sittings', 'Minimum JAMB UTME score or College Entrance CBT Pass', 'Valid Medical Fitness Certificate'],
      isActive: true,
      description: 'Comprehensive theoretical and clinical nursing education accredited by the Nursing and Midwifery Council of Nigeria (NMCN).'
    },
    {
      id: 'prog-2',
      departmentId: 'dept-2',
      facultyId: 'fac-1',
      code: 'ND-MW',
      name: 'Basic Midwifery Programme',
      degreeType: 'ND',
      durationYears: 3,
      annualFee: 175000,
      acceptanceFee: 25000,
      admissionRequirements: ['Five (5) O-Level Credits in English, Mathematics, Biology, Chemistry, Physics', 'Aptitude Test & Oral Interview'],
      isActive: true,
      description: 'Specialized maternal, neonatal, and reproductive healthcare training empowering competent midwives.'
    },
    {
      id: 'prog-6',
      departmentId: 'dept-8',
      facultyId: 'fac-3',
      code: 'HIM',
      name: 'Health Information Management (HIM)',
      degreeType: 'ND',
      durationYears: 2,
      annualFee: 140000,
      acceptanceFee: 15000,
      admissionRequirements: ['Five O-Level Credits including English, Mathematics, Biology, and Chemistry/Physics'],
      isActive: true,
      description: 'Health informatics, Electronic Medical Records (EMR), biostatistics, and hospital data archiving.'
    },
    {
      id: 'prog-7',
      departmentId: 'dept-9',
      facultyId: 'fac-3',
      code: 'DNT',
      name: 'Dental Therapy & Oral Hygiene',
      degreeType: 'ND',
      durationYears: 3,
      annualFee: 155000,
      acceptanceFee: 20000,
      admissionRequirements: ['Five O-Level Credits in Science subjects'],
      isActive: true,
      description: 'Preventive dentistry, oral prophylaxis, tooth restoration, and clinical dental assistance.'
    }
  ];

  const courses: Course[] = [
    { id: 'crs-1', code: 'NUR 101', title: 'Foundations of Professional Nursing', creditUnits: 3, departmentId: 'dept-1', programmeId: 'prog-1', level: 100, semester: 1, courseType: 'Core', lecturerId: 'staff-1', lecturerName: 'Hajiya Amina Bello, MSc' },
    { id: 'crs-2', code: 'ANA 101', title: 'Human Anatomy & Histology I', creditUnits: 3, departmentId: 'dept-1', programmeId: 'prog-1', level: 100, semester: 1, courseType: 'Core', lecturerId: 'staff-2', lecturerName: 'Dr. Sani Mustapha, MBBS' },
    { id: 'crs-3', code: 'PHS 101', title: 'Medical Physiology I', creditUnits: 3, departmentId: 'dept-1', programmeId: 'prog-1', level: 100, semester: 1, courseType: 'Core', lecturerId: 'staff-2', lecturerName: 'Dr. Sani Mustapha, MBBS' },
    { id: 'crs-4', code: 'BIO 101', title: 'General Biology & Genetics', creditUnits: 2, departmentId: 'dept-1', programmeId: 'prog-1', level: 100, semester: 1, courseType: 'General', lecturerId: 'staff-3', lecturerName: 'Mal. Bashir Lawan, MSc' },
    { id: 'crs-5', code: 'CHM 101', title: 'Medical Chemistry & Biochemistry', creditUnits: 2, departmentId: 'dept-1', programmeId: 'prog-1', level: 100, semester: 1, courseType: 'General', lecturerId: 'staff-3', lecturerName: 'Mal. Bashir Lawan, MSc' },
    { id: 'crs-6', code: 'GNS 101', title: 'Use of English & Communication Skills', creditUnits: 2, departmentId: 'dept-1', programmeId: 'prog-1', level: 100, semester: 1, courseType: 'General', lecturerId: 'staff-4', lecturerName: 'Mrs. Aisha Haruna, MA' },
    { id: 'crs-7', code: 'CLN 101', title: 'Basic Nursing Clinical Skills & Lab', creditUnits: 3, departmentId: 'dept-1', programmeId: 'prog-1', level: 100, semester: 1, courseType: 'Clinical', lecturerId: 'staff-1', lecturerName: 'Hajiya Amina Bello, MSc' },
    { id: 'crs-8', code: 'CHE 101', title: 'Introduction to Primary Health Care', creditUnits: 3, departmentId: 'dept-3', programmeId: 'prog-3', level: 100, semester: 1, courseType: 'Core', lecturerId: 'staff-5', lecturerName: 'Mal. Mukhtar Danladi, MPH' },
    { id: 'crs-9', code: 'MLT 101', title: 'Introduction to Medical Laboratory Science', creditUnits: 3, departmentId: 'dept-5', programmeId: 'prog-4', level: 100, semester: 1, courseType: 'Core', lecturerId: 'staff-6', lecturerName: 'Mal. Idris Baba, AMLSCN' },
    { id: 'crs-10', code: 'PHT 101', title: 'Introduction to Pharmacology & Dispensing', creditUnits: 3, departmentId: 'dept-6', programmeId: 'prog-5', level: 100, semester: 1, courseType: 'Core', lecturerId: 'staff-7', lecturerName: 'Pharm. Kabiru Musa, MSc' },
    // 200 Level Courses
    { id: 'crs-11', code: 'NUR 201', title: 'Medical-Surgical Nursing I', creditUnits: 4, departmentId: 'dept-1', programmeId: 'prog-1', level: 200, semester: 1, courseType: 'Core', lecturerId: 'staff-1', lecturerName: 'Hajiya Amina Bello, MSc' },
    { id: 'crs-12', code: 'MCB 201', title: 'Medical Microbiology & Parasitology', creditUnits: 3, departmentId: 'dept-1', programmeId: 'prog-1', level: 200, semester: 1, courseType: 'Core', lecturerId: 'staff-6', lecturerName: 'Mal. Idris Baba, AMLSCN' },
    { id: 'crs-13', code: 'CLN 201', title: 'Hospital Clinical Posting I (AKTH)', creditUnits: 4, departmentId: 'dept-1', programmeId: 'prog-1', level: 200, semester: 1, courseType: 'Clinical', lecturerId: 'staff-8', lecturerName: 'Sister Hauwa Abubakar, RN' }
  ];

  const users: User[] = [
    {
      id: 'usr-admin',
      email: 'admin@rgchst.edu.ng',
      fullName: 'Super Administrator',
      role: 'super_admin',
      phoneNumber: '+234 803 000 1122',
      isActive: true,
      createdAt: '2025-01-01T08:00:00Z'
    },
    {
      id: 'usr-admin1',
      email: 'admin1@rgchst.edu.ng',
      fullName: 'Super Administrator',
      role: 'super_admin',
      phoneNumber: '+234 803 000 1122',
      isActive: true,
      createdAt: '2025-01-01T08:00:00Z'
    }
  ];

  const staff: Staff[] = [
    {
      id: 'staff-1',
      userId: 'usr-hod',
      staffId: 'RGCHST/STAFF/004',
      fullName: 'Hajiya Amina Bello',
      email: 'amina.bello@rgchst.edu.ng',
      phone: '+234 803 666 7788',
      departmentId: 'dept-1',
      designation: 'Head of Department / Senior Lecturer in Nursing',
      qualification: 'RN, RM, BNSc, MSc (Maternal & Child Nursing)',
      specialization: 'Maternal-Child Health & Clinical Nursing',
      passportUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&auto=format&fit=crop&q=80',
      assignedCourseIds: ['crs-1', 'crs-7', 'crs-11']
    },
    {
      id: 'staff-2',
      userId: 'usr-lecturer',
      staffId: 'RGCHST/STAFF/009',
      fullName: 'Dr. Sani Mustapha',
      email: 'sani.mustapha@rgchst.edu.ng',
      phone: '+234 803 777 8899',
      departmentId: 'dept-1',
      designation: 'Senior Lecturer in Anatomy & Physiology',
      qualification: 'MBBS, MSc (Human Anatomy)',
      specialization: 'Medical Histology & Neuroanatomy',
      passportUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=200&auto=format&fit=crop&q=80',
      assignedCourseIds: ['crs-2', 'crs-3']
    },
    {
      id: 'staff-8',
      userId: 'usr-supervisor',
      staffId: 'RGCHST/STAFF/014',
      fullName: 'Sister Hauwa Abubakar, RN',
      email: 'clinical@rgchst.edu.ng',
      phone: '+234 803 888 9900',
      departmentId: 'dept-1',
      designation: 'Chief Clinical Nursing Preceptor / Hospital Liaison',
      qualification: 'RN, FWACN, Post-Basic Perioperative Nursing',
      specialization: 'Surgical & Emergency Nursing Preceptorship',
      passportUrl: 'https://images.unsplash.com/photo-1594824813576-0e1b12b591b6?w=200&auto=format&fit=crop&q=80',
      assignedCourseIds: ['crs-7', 'crs-13']
    }
  ];

  const students: Student[] = [
    {
      id: 'std-1',
      userId: 'usr-student-1',
      matricNumber: 'RGCHST/NS/2025/0018',
      applicationNumber: 'RGCHST/APP/2025/00018',
      fullName: 'Fatima Zahra Umar',
      email: 'fatima.umar@student.rgchst.edu.ng',
      phone: '+234 814 555 1212',
      gender: 'Female',
      dob: '2004-05-14',
      stateOfOrigin: 'Kano State',
      lga: 'Nasarawa LGA',
      nationality: 'Nigerian',
      address: 'No 45 Gidan Murtala Housing Estate, Kano',
      passportUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&auto=format&fit=crop&q=80',
      facultyId: 'fac-1',
      departmentId: 'dept-1',
      programmeId: 'prog-1',
      level: 100,
      session: '2025/2026',
      currentSemester: 1,
      cgpa: 4.62,
      gpa: 4.62,
      academicStatus: 'Excellent',
      isFeeCleared: true,
      isRegistered: true,
      emergencyContactName: 'Alhaji Umar Garba (Father)',
      emergencyContactPhone: '+234 803 555 9988',
      bloodGroup: 'O+',
      genotype: 'AA'
    },
    {
      id: 'std-2',
      userId: 'usr-student-2',
      matricNumber: 'RGCHST/CHE/2025/0045',
      applicationNumber: 'RGCHST/APP/2025/00045',
      fullName: 'Usman Kabir Rano',
      email: 'usman.kabir@student.rgchst.edu.ng',
      phone: '+234 813 666 3434',
      gender: 'Male',
      dob: '2003-11-20',
      stateOfOrigin: 'Kano State',
      lga: 'Rano LGA',
      nationality: 'Nigerian',
      address: 'Emir Palace Road, Rano, Kano State',
      passportUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&auto=format&fit=crop&q=80',
      facultyId: 'fac-2',
      departmentId: 'dept-3',
      programmeId: 'prog-3',
      level: 100,
      session: '2025/2026',
      currentSemester: 1,
      cgpa: 3.85,
      gpa: 3.85,
      academicStatus: 'Good Standing',
      isFeeCleared: true,
      isRegistered: true,
      emergencyContactName: 'Kabir Rano (Brother)',
      emergencyContactPhone: '+234 803 777 1122',
      bloodGroup: 'B+',
      genotype: 'AS'
    }
  ];

  const applicants: Applicant[] = [
    {
      id: 'app-1',
      userId: 'usr-applicant-1',
      applicationNumber: 'RGCHST/APP/2026/000101',
      fullName: 'Zubaida Haruna Abdullahi',
      email: 'applicant@gmail.com',
      phone: '+234 802 999 8877',
      gender: 'Female',
      dob: '2005-08-12',
      stateOfOrigin: 'Kano State',
      lga: 'Dala LGA',
      nationality: 'Nigerian',
      address: 'No 18 Kurna Babban Layi, Dala, Kano',
      passportUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
      programmeId: 'prog-1',
      preferredSession: '2025/2026',
      studyMode: 'Full Time',
      previousSchool: 'Government Girls College, Dala, Kano',
      qualification: 'SSCE (WAEC)',
      examType: 'WAEC',
      examNumber: '4201992011',
      examYear: '2024',
      oLevelSubjects: [
        { subject: 'English Language', grade: 'B3' },
        { subject: 'General Mathematics', grade: 'A1' },
        { subject: 'Biology', grade: 'A1' },
        { subject: 'Chemistry', grade: 'B2' },
        { subject: 'Physics', grade: 'B3' },
        { subject: 'Civic Education', grade: 'A1' }
      ],
      uploadedDocs: [
        { type: 'O-Level Certificate', name: 'waec_result_2024.pdf', url: 'https://rgchst.edu.ng/docs/waec_sample.pdf', uploadedAt: '2026-01-15T10:00:00Z', status: 'verified' },
        { type: 'Birth Certificate', name: 'birth_declaration_npcon.pdf', url: 'https://rgchst.edu.ng/docs/birth_sample.pdf', uploadedAt: '2026-01-15T10:05:00Z', status: 'verified' },
        { type: 'Indigene Certificate', name: 'dala_lga_indigene.pdf', url: 'https://rgchst.edu.ng/docs/indigene_sample.pdf', uploadedAt: '2026-01-15T10:08:00Z', status: 'verified' },
        { type: 'Passport Photo', name: 'passport_photo.jpg', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80', uploadedAt: '2026-01-15T10:10:00Z', status: 'verified' }
      ],
      status: 'admitted',
      applicationFeePaid: true,
      applicationFeeRef: 'PAY-APP-2026-98172',
      admittedProgrammeId: 'prog-1',
      admissionRemark: 'Congratulations! You have been granted provisional admission into the National Diploma in Nursing Science for the 2025/2026 academic session.',
      createdAt: '2026-01-15T09:30:00Z',
      submittedAt: '2026-01-15T11:00:00Z'
    },
    {
      id: 'app-2',
      userId: 'usr-applicant-2',
      applicationNumber: 'RGCHST/APP/2026/000102',
      fullName: 'Mustapha Sunusi Danbatta',
      email: 'mustapha.danbatta@gmail.com',
      phone: '+234 809 111 4455',
      gender: 'Male',
      dob: '2004-03-25',
      stateOfOrigin: 'Kano State',
      lga: 'Danbatta LGA',
      nationality: 'Nigerian',
      address: 'Danbatta Town, Kano State',
      passportUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      programmeId: 'prog-4',
      preferredSession: '2025/2026',
      studyMode: 'Full Time',
      previousSchool: 'Rumfa College Kano',
      qualification: 'SSCE (NECO)',
      examType: 'NECO',
      examNumber: '9201882736',
      examYear: '2024',
      oLevelSubjects: [
        { subject: 'English Language', grade: 'C4' },
        { subject: 'General Mathematics', grade: 'B3' },
        { subject: 'Biology', grade: 'B2' },
        { subject: 'Chemistry', grade: 'B3' },
        { subject: 'Physics', grade: 'C5' }
      ],
      uploadedDocs: [
        { type: 'O-Level Certificate', name: 'neco_result.pdf', url: 'https://rgchst.edu.ng/docs/neco_sample.pdf', uploadedAt: '2026-02-01T10:00:00Z', status: 'pending' }
      ],
      status: 'under_review',
      applicationFeePaid: true,
      applicationFeeRef: 'PAY-APP-2026-77312',
      createdAt: '2026-02-01T09:00:00Z',
      submittedAt: '2026-02-01T10:30:00Z'
    }
  ];

  const courseRegistrations: CourseRegistration[] = [
    { id: 'cr-1', studentId: 'std-1', courseId: 'crs-1', courseCode: 'NUR 101', courseTitle: 'Foundations of Professional Nursing', creditUnits: 3, session: '2025/2026', semester: 1, level: 100, status: 'approved', registeredAt: '2025-02-15T09:00:00Z' },
    { id: 'cr-2', studentId: 'std-1', courseId: 'crs-2', courseCode: 'ANA 101', courseTitle: 'Human Anatomy & Histology I', creditUnits: 3, session: '2025/2026', semester: 1, level: 100, status: 'approved', registeredAt: '2025-02-15T09:00:00Z' },
    { id: 'cr-3', studentId: 'std-1', courseId: 'crs-3', courseCode: 'PHS 101', courseTitle: 'Medical Physiology I', creditUnits: 3, session: '2025/2026', semester: 1, level: 100, status: 'approved', registeredAt: '2025-02-15T09:00:00Z' },
    { id: 'cr-4', studentId: 'std-1', courseId: 'crs-4', courseCode: 'BIO 101', title: 'General Biology & Genetics', creditUnits: 2, session: '2025/2026', semester: 1, level: 100, status: 'approved', registeredAt: '2025-02-15T09:00:00Z' } as any,
    { id: 'cr-5', studentId: 'std-1', courseId: 'crs-5', courseCode: 'CHM 101', courseTitle: 'Medical Chemistry & Biochemistry', creditUnits: 2, session: '2025/2026', semester: 1, level: 100, status: 'approved', registeredAt: '2025-02-15T09:00:00Z' },
    { id: 'cr-6', studentId: 'std-1', courseId: 'crs-6', courseCode: 'GNS 101', courseTitle: 'Use of English & Communication Skills', creditUnits: 2, session: '2025/2026', semester: 1, level: 100, status: 'approved', registeredAt: '2025-02-15T09:00:00Z' },
    { id: 'cr-7', studentId: 'std-1', courseId: 'crs-7', courseCode: 'CLN 101', courseTitle: 'Basic Nursing Clinical Skills & Lab', creditUnits: 3, session: '2025/2026', semester: 1, level: 100, status: 'approved', registeredAt: '2025-02-15T09:00:00Z' }
  ];

  const results: Result[] = [
    {
      id: 'res-1',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      courseId: 'crs-1',
      courseCode: 'NUR 101',
      courseTitle: 'Foundations of Professional Nursing',
      creditUnits: 3,
      session: '2025/2026',
      semester: 1,
      level: 100,
      caScore: 28,
      practicalScore: 9,
      examScore: 54,
      totalScore: 91,
      grade: 'A',
      gradePoint: 5,
      qualityPoint: 15,
      status: 'published',
      lecturerId: 'staff-1',
      lecturerName: 'Hajiya Amina Bello, MSc',
      updatedAt: '2025-07-20T12:00:00Z',
      publishedAt: '2025-08-01T08:00:00Z'
    },
    {
      id: 'res-2',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      courseId: 'crs-2',
      courseCode: 'ANA 101',
      courseTitle: 'Human Anatomy & Histology I',
      creditUnits: 3,
      session: '2025/2026',
      semester: 1,
      level: 100,
      caScore: 26,
      examScore: 52,
      totalScore: 78,
      grade: 'A',
      gradePoint: 5,
      qualityPoint: 15,
      status: 'published',
      lecturerId: 'staff-2',
      lecturerName: 'Dr. Sani Mustapha, MBBS',
      updatedAt: '2025-07-20T12:00:00Z',
      publishedAt: '2025-08-01T08:00:00Z'
    },
    {
      id: 'res-3',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      courseId: 'crs-3',
      courseCode: 'PHS 101',
      courseTitle: 'Medical Physiology I',
      creditUnits: 3,
      session: '2025/2026',
      semester: 1,
      level: 100,
      caScore: 25,
      examScore: 48,
      totalScore: 73,
      grade: 'A',
      gradePoint: 5,
      qualityPoint: 15,
      status: 'published',
      lecturerId: 'staff-2',
      lecturerName: 'Dr. Sani Mustapha, MBBS',
      updatedAt: '2025-07-20T12:00:00Z',
      publishedAt: '2025-08-01T08:00:00Z'
    },
    {
      id: 'res-4',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      courseId: 'crs-7',
      courseCode: 'CLN 101',
      courseTitle: 'Basic Nursing Clinical Skills & Lab',
      creditUnits: 3,
      session: '2025/2026',
      semester: 1,
      level: 100,
      caScore: 29,
      practicalScore: 10,
      examScore: 56,
      totalScore: 95,
      grade: 'A',
      gradePoint: 5,
      qualityPoint: 15,
      status: 'published',
      lecturerId: 'staff-1',
      lecturerName: 'Hajiya Amina Bello, MSc',
      updatedAt: '2025-07-20T12:00:00Z',
      publishedAt: '2025-08-01T08:00:00Z'
    }
  ];

  const invoices: Invoice[] = [
    {
      id: 'inv-1',
      invoiceNumber: 'INV-2025-000841',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      session: '2025/2026',
      semester: 1,
      title: '100 Level Nursing Science Academic Session Fees',
      items: [
        { name: 'Tuition Fee', amount: 110000 },
        { name: 'Clinical Posting & Preceptorship Fee', amount: 35000 },
        { name: 'Medical Laboratory Consumables', amount: 20000 },
        { name: 'ICT & CBT Portal Fee', amount: 10000 },
        { name: 'Library & Digital E-Resource Fee', amount: 5000 },
        { name: 'Student Identity Smart Card', amount: 5000 }
      ],
      totalAmount: 185000,
      amountPaid: 185000,
      balance: 0,
      status: 'paid',
      dueDate: '2025-03-31',
      createdAt: '2025-02-10T10:00:00Z'
    },
    {
      id: 'inv-2',
      invoiceNumber: 'INV-2025-000955',
      studentId: 'std-2',
      studentName: 'Usman Kabir Rano',
      matricNumber: 'RGCHST/CHE/2025/0045',
      session: '2025/2026',
      semester: 1,
      title: '100 Level Community Health Extension Session Fees',
      items: [
        { name: 'Tuition Fee', amount: 95000 },
        { name: 'Primary Healthcare Practical & Field Posting', amount: 30000 },
        { name: 'Laboratory Consumables', amount: 15000 },
        { name: 'ICT & Examination Fee', amount: 10000 },
        { name: 'Student Smart ID Card', amount: 5000 }
      ],
      totalAmount: 155000,
      amountPaid: 155000,
      balance: 0,
      status: 'paid',
      dueDate: '2025-03-31',
      createdAt: '2025-02-10T10:00:00Z'
    }
  ];

  const payments: Payment[] = [
    {
      id: 'pay-1',
      transactionRef: 'RGCHST-PAY-2025-881928',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      invoiceId: 'inv-1',
      invoiceTitle: '100 Level Nursing Science Academic Session Fees',
      amount: 185000,
      paymentMethod: 'Remita',
      status: 'successful',
      receiptNumber: 'REC-2025-00812',
      channelReference: 'RRR-2401-9982-1104',
      paidAt: '2025-02-12T14:30:00Z'
    },
    {
      id: 'pay-2',
      transactionRef: 'RGCHST-PAY-2025-992019',
      studentId: 'std-2',
      studentName: 'Usman Kabir Rano',
      matricNumber: 'RGCHST/CHE/2025/0045',
      invoiceId: 'inv-2',
      invoiceTitle: '100 Level Community Health Extension Session Fees',
      amount: 155000,
      paymentMethod: 'Paystack',
      status: 'successful',
      receiptNumber: 'REC-2025-00941',
      channelReference: 'pstk_ref_9928172648',
      paidAt: '2025-02-14T11:15:00Z'
    }
  ];

  const cbtExams: CBTExam[] = [
    {
      id: 'cbt-1',
      courseId: 'crs-1',
      courseCode: 'NUR 101',
      courseTitle: 'Foundations of Professional Nursing',
      title: 'First Semester Mid-Term Nursing CBT Examination',
      instructions: 'Please answer all 10 questions carefully. Each question carries equal marks. The timer starts immediately after you click Start Exam. Once submitted, your score will be instantly evaluated.',
      durationMinutes: 15,
      totalQuestions: 10,
      passMarkPercentage: 60,
      startDate: '2025-03-01T08:00:00Z',
      endDate: '2026-12-31T23:59:59Z',
      isPublished: true,
      createdBy: 'Hajiya Amina Bello, MSc',
      questions: [
        {
          id: 'q-1',
          questionText: 'Who is internationally recognized as the pioneer founder of modern professional nursing?',
          questionType: 'multiple_choice',
          options: ['Florence Nightingale', 'Mary Seacole', 'Virginia Henderson', 'Dorothea Orem'],
          correctOptionIndex: 0,
          explanation: 'Florence Nightingale established the foundation of modern professional nursing during the Crimean War in 1854.'
        },
        {
          id: 'q-2',
          questionText: 'What is the first step in the 5-stage Nursing Process cycle?',
          questionType: 'multiple_choice',
          options: ['Nursing Diagnosis', 'Assessment', 'Planning', 'Implementation'],
          correctOptionIndex: 1,
          explanation: 'Assessment is the systematic collection, verification, and analysis of patient data.'
        },
        {
          id: 'q-3',
          questionText: 'Which vital sign parameter reflects the arterial blood pressure during ventricular contraction?',
          questionType: 'multiple_choice',
          options: ['Diastolic pressure', 'Pulse pressure', 'Systolic pressure', 'Mean arterial pressure'],
          correctOptionIndex: 2,
          explanation: 'Systolic pressure measures the maximum force exerted against arterial walls during left ventricular systole.'
        },
        {
          id: 'q-4',
          questionText: 'Normal resting adult respiratory rate typically ranges between:',
          questionType: 'multiple_choice',
          options: ['8 - 12 breaths/min', '12 - 20 breaths/min', '24 - 32 breaths/min', '35 - 45 breaths/min'],
          correctOptionIndex: 1,
          explanation: 'The standard normal adult respiratory rate at rest is 12 to 20 cycles per minute.'
        },
        {
          id: 'q-5',
          questionText: 'Medical asepsis (clean technique) aims primarily to:',
          questionType: 'multiple_choice',
          options: ['Eliminate all spores completely', 'Reduce the number and transfer of pathogens', 'Sterilize all surgical instruments', 'Replace personal protective equipment'],
          correctOptionIndex: 1,
          explanation: 'Medical asepsis focuses on reducing pathogen load and preventing cross-transmission through hand hygiene and clean practices.'
        },
        {
          id: 'q-6',
          questionText: 'Which regulatory body governs nursing education and practice licensing across Nigeria?',
          questionType: 'multiple_choice',
          options: ['Medical and Dental Council of Nigeria (MDCN)', 'Nursing and Midwifery Council of Nigeria (NMCN)', 'Pharmacists Council of Nigeria (PCN)', 'National Universities Commission (NUC)'],
          correctOptionIndex: 1,
          explanation: 'NMCN (Nursing and Midwifery Council of Nigeria) is the statutory body regulating nursing and midwifery.'
        },
        {
          id: 'q-7',
          questionText: 'The anatomical site most commonly utilized for measuring radial pulse in conscious adults is:',
          questionType: 'multiple_choice',
          options: ['Inner wrist along thumb line', 'Carotid triangle in the neck', 'Apex of the heart with stethoscope', 'Popliteal fossa behind knee'],
          correctOptionIndex: 0,
          explanation: 'The radial pulse is palpated on the thumb side of the inner wrist over the radial artery.'
        },
        {
          id: 'q-8',
          questionText: 'True or False: Hand hygiene performed with soap and water for at least 20 seconds is the single most effective barrier against nosocomial infections.',
          questionType: 'true_false',
          options: ['True', 'False'],
          correctOptionIndex: 0,
          explanation: 'Correct hand washing is the cornerstone of standard infection control.'
        },
        {
          id: 'q-9',
          questionText: 'When administering intramuscular (IM) injection in the deltoid muscle, the recommended needle angle is:',
          questionType: 'multiple_choice',
          options: ['15 degrees', '45 degrees', '90 degrees', '180 degrees'],
          correctOptionIndex: 2,
          explanation: 'Intramuscular injections must be delivered at a 90-degree angle directly into muscle tissue.'
        },
        {
          id: 'q-10',
          questionText: 'Which of the following describes the therapeutic communication technique of "Active Listening"?',
          questionType: 'multiple_choice',
          options: ['Interrupting the patient frequently to give medical facts', 'Maintaining eye contact, nodding, and summarizing patient concerns', 'Staring at the computer monitor without looking at the patient', 'Giving immediate unsolicited personal advice'],
          correctOptionIndex: 1,
          explanation: 'Active listening involves focused non-verbal engagement, reflection, and validating patient verbalization.'
        }
      ]
    }
  ];

  const examAttempts: ExamAttempt[] = [
    {
      id: 'att-1',
      examId: 'cbt-1',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      startedAt: '2025-03-05T09:00:00Z',
      submittedAt: '2025-03-05T09:11:32Z',
      answers: [
        { questionId: 'q-1', selectedOption: 0 },
        { questionId: 'q-2', selectedOption: 1 },
        { questionId: 'q-3', selectedOption: 2 },
        { questionId: 'q-4', selectedOption: 1 },
        { questionId: 'q-5', selectedOption: 1 },
        { questionId: 'q-6', selectedOption: 1 },
        { questionId: 'q-7', selectedOption: 0 },
        { questionId: 'q-8', selectedOption: 0 },
        { questionId: 'q-9', selectedOption: 2 },
        { questionId: 'q-10', selectedOption: 1 }
      ],
      score: 10,
      percentage: 100,
      totalQuestions: 10,
      passed: true,
      status: 'submitted'
    }
  ];

  const attendanceRecords: AttendanceRecord[] = [
    {
      id: 'att-rec-1',
      courseId: 'crs-1',
      courseCode: 'NUR 101',
      courseTitle: 'Foundations of Professional Nursing',
      lecturerId: 'staff-1',
      lecturerName: 'Hajiya Amina Bello, MSc',
      date: '2025-02-18',
      type: 'Lecture',
      topic: 'History of Nursing and Professional Ethics',
      attendees: [
        { studentId: 'std-1', studentName: 'Fatima Zahra Umar', matricNumber: 'RGCHST/NS/2025/0018', status: 'present', markedAt: '2025-02-18T09:05:00Z' },
        { studentId: 'std-2', studentName: 'Usman Kabir Rano', matricNumber: 'RGCHST/CHE/2025/0045', status: 'present', markedAt: '2025-02-18T09:07:00Z' }
      ]
    },
    {
      id: 'att-rec-2',
      courseId: 'crs-7',
      courseCode: 'CLN 101',
      courseTitle: 'Basic Nursing Clinical Skills & Lab',
      lecturerId: 'staff-8',
      lecturerName: 'Sister Hauwa Abubakar, RN',
      date: '2025-02-22',
      type: 'Clinical',
      topic: 'Demonstration of Vital Signs Measurement & IV Cannulation Simulation',
      attendees: [
        { studentId: 'std-1', studentName: 'Fatima Zahra Umar', matricNumber: 'RGCHST/NS/2025/0018', status: 'present', markedAt: '2025-02-22T10:02:00Z' }
      ]
    }
  ];

  const clinicalFacilities: ClinicalFacility[] = [
    {
      id: 'fac-hosp-1',
      name: 'Aminu Kano Teaching Hospital (AKTH), Kano',
      type: 'Teaching Hospital',
      location: 'Zaria Road, Tarauni, Kano State',
      state: 'Kano State',
      wards: ['Female Medical Ward', 'Male Surgical Ward', 'Labour & Delivery Ward', 'Pediatric ICU', 'Accident & Emergency (A&E)'],
      supervisorName: 'Matron Hadiza Danbatta, FWACN',
      contactPhone: '+234 803 400 5500',
      capacity: 80,
      description: 'Premier tertiary healthcare and teaching institution with state-of-the-art diagnostic and clinical wards.'
    },
    {
      id: 'fac-hosp-2',
      name: 'Murtala Muhammad Specialist Hospital (MMSH), Kano',
      type: 'Specialist Hospital',
      location: 'Kofar Mata, Kano Municipal',
      state: 'Kano State',
      wards: ['Antenatal Ward', 'Postnatal Ward', 'Gynecology Ward', 'General Outpatient Dept (GOPD)', 'Orthopedic Ward'],
      supervisorName: 'Chief Nursing Officer Garba Aliyu',
      contactPhone: '+234 803 500 6600',
      capacity: 65,
      description: 'One of West Africa largest specialist secondary healthcare centers, ideal for high-volume obstetric and maternal clinical experience.'
    },
    {
      id: 'fac-hosp-3',
      name: 'Muhammad Abdullahi Wase Teaching Hospital (Nassarawa Hospital)',
      type: 'Teaching Hospital',
      location: 'Nasarawa GRA, Kano State',
      state: 'Kano State',
      wards: ['Intensive Care Unit (ICU)', 'Ophthalmic Clinic', 'Neonatal Unit', 'Cardiology Ward'],
      supervisorName: 'Sister Bilkisu Ibrahim, RN',
      contactPhone: '+234 803 600 7700',
      capacity: 50,
      description: 'Specialized clinical hospital renowned for cardiology, pediatric intensive care, and neonatal care.'
    },
    {
      id: 'fac-hosp-4',
      name: 'Kano Municipal Comprehensive Primary Health Centre',
      type: 'Primary Health Centre',
      location: 'Gidan Murtala, Kano',
      state: 'Kano State',
      wards: ['Immunization Clinic', 'Nutrition & Growth Monitoring', 'Family Planning Unit', 'Community Outreach'],
      supervisorName: 'Mal. Nura Sanusi (CHO)',
      contactPhone: '+234 803 700 8800',
      capacity: 40,
      description: 'Model primary healthcare and community health extension field posting center.'
    }
  ];

  const clinicalPostings: ClinicalPosting[] = [
    {
      id: 'post-1',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      programmeName: 'National Diploma in Nursing Science',
      facilityId: 'fac-hosp-1',
      facilityName: 'Aminu Kano Teaching Hospital (AKTH), Kano',
      ward: 'Female Medical Ward & A&E',
      supervisorName: 'Sister Hauwa Abubakar & Matron Hadiza Danbatta',
      startDate: '2025-04-01',
      endDate: '2025-05-30',
      status: 'active',
      grade: 'A',
      completionScore: 92,
      supervisorRemarks: 'Exceptional clinical vigilance, compassionate patient interaction, and impeccable aseptic technique.'
    },
    {
      id: 'post-2',
      studentId: 'std-2',
      studentName: 'Usman Kabir Rano',
      matricNumber: 'RGCHST/CHE/2025/0045',
      programmeName: 'Community Health Extension Workers (CHEW)',
      facilityId: 'fac-hosp-4',
      facilityName: 'Kano Municipal Comprehensive Primary Health Centre',
      ward: 'Immunization & Maternal Child Health Clinic',
      supervisorName: 'Mal. Mukhtar Danladi & Mal. Nura Sanusi (CHO)',
      startDate: '2025-04-01',
      endDate: '2025-05-30',
      status: 'active',
      grade: 'B+',
      completionScore: 86,
      supervisorRemarks: 'Demonstrates strong leadership in community mobilization, cold chain maintenance, and vaccine administration.'
    }
  ];

  const practicalPostings: PracticalPostingItem[] = [
    {
      id: 'prc-post-1',
      sn: 1,
      studentName: 'AISHA HAMZA UMAR',
      registrationNo: 'RIGCHEST/25A/CHEW/033',
      address: 'HAYI',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Aminu Hayi & Preceptor Bilkisu',
      supervisorPhone: '+234 803 111 0033',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Community mobilization, vital checks, maternal & child health unit'
    },
    {
      id: 'prc-post-2',
      sn: 2,
      studentName: 'SAID MUHAMMAD',
      registrationNo: 'RIGCHEST/25A/CHEW/040',
      address: 'NASSARAWA',
      facilityType: 'Comprehensive Primary Health Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Sister Hauwa Nassarawa, RN',
      supervisorPhone: '+234 803 222 0040',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Primary health clinical rotation and immunization depot'
    },
    {
      id: 'prc-post-3',
      sn: 3,
      studentName: 'HUSNA MUHAMMAD',
      registrationNo: 'RIGCHEST/25A/CHEW/004',
      address: 'NASSARAWA',
      facilityType: 'Comprehensive Primary Health Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Sister Hauwa Nassarawa, RN',
      supervisorPhone: '+234 803 222 0004',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Antenatal care assessment, triage, and health education'
    },
    {
      id: 'prc-post-4',
      sn: 4,
      studentName: 'UMMA SALMA SAID MUSA',
      registrationNo: 'RIGCHEST/25A/CHEW/021',
      address: 'NASSARAWA',
      facilityType: 'Comprehensive Primary Health Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Sister Hauwa Nassarawa, RN',
      supervisorPhone: '+234 803 222 0021',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Child growth monitoring and nutritional guidance'
    },
    {
      id: 'prc-post-5',
      sn: 5,
      studentName: 'UMMA SALAMA BALA',
      registrationNo: 'RIGCHEST/25A/CHEW/034',
      address: 'YANKABA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Sani Yankaba',
      supervisorPhone: '+234 803 333 0034',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'EPI vaccination program and family planning clinic'
    },
    {
      id: 'prc-post-6',
      sn: 6,
      studentName: 'SAIFULAHI ALI UWAL UMAR',
      registrationNo: 'RIGCHEST/25A/CHEW/047',
      address: 'YANKABA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Sani Yankaba',
      supervisorPhone: '+234 803 333 0047',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Rural environmental sanitation and disease surveillance'
    },
    {
      id: 'prc-post-7',
      sn: 7,
      studentName: 'ESTHER DANIEL',
      registrationNo: 'RIGCHEST/25A/CHEW/009',
      address: 'YANKABA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Sani Yankaba',
      supervisorPhone: '+234 803 333 0009',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'First aid, wound dressing and outpatient triage'
    },
    {
      id: 'prc-post-8',
      sn: 8,
      studentName: 'ZAINAB GARBA',
      registrationNo: 'RIGCHEST/25A/CHEW/015',
      address: 'D/WADA NSS',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Mal. Ibrahim D/Wada, CHEW',
      supervisorPhone: '+234 803 444 0015',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Community outreach and home visitation health check'
    },
    {
      id: 'prc-post-9',
      sn: 9,
      studentName: 'RAHMA ABDULLAHI',
      registrationNo: 'RIGCHEST/25A/CHEW/079',
      address: 'NASSARAWA',
      facilityType: 'Comprehensive Primary Health Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Sister Hauwa Nassarawa, RN',
      supervisorPhone: '+234 803 222 0079',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Antenatal documentation and maternal health screening'
    },
    {
      id: 'prc-post-10',
      sn: 10,
      studentName: 'MANSURA HAMZA',
      registrationNo: 'RIGCHEST/25A/CHEW/011',
      address: 'YANKABA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Sani Yankaba',
      supervisorPhone: '+234 803 333 0011',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Maternal-child health & nutrition clinic'
    },
    {
      id: 'prc-post-11',
      sn: 11,
      studentName: 'NAFISA HUDU SULAIMAN',
      registrationNo: 'RIGCHEST/25A/CHEW/029',
      address: 'KAWAKI',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Malama Jamila Kawaki (CHO)',
      supervisorPhone: '+234 803 555 0029',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Childhood immunization cold chain & record keeping'
    },
    {
      id: 'prc-post-12',
      sn: 12,
      studentName: 'AMINA ABDULLAHI SUNUSI',
      registrationNo: 'RIGCHEST/25A/CHEW/014',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0014',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'General consultation triage and health promotion'
    },
    {
      id: 'prc-post-13',
      sn: 13,
      studentName: 'NUSAIBA KABIR',
      registrationNo: 'RIGCHEST/25A/CHEW/076',
      address: 'YANKABA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Sani Yankaba',
      supervisorPhone: '+234 803 333 0076',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Family planning & community hygiene sensitization'
    },
    {
      id: 'prc-post-14',
      sn: 14,
      studentName: 'ABUBAKAR ADAMU',
      registrationNo: 'RIGCHEST/25A/CHEW/058',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0058',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Vital signs, diagnostic rapid testing (Malaria RDT) and records'
    },
    {
      id: 'prc-post-15',
      sn: 15,
      studentName: 'FATIMA MUSTAPHA UMAR',
      registrationNo: 'RIGCHEST/25A/CHEW/054',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0054',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Immunization tracking and community health talks'
    },
    {
      id: 'prc-post-16',
      sn: 16,
      studentName: 'SAFIYYA MUTTAQA',
      registrationNo: 'RIGCHEST/25A/CHEW/019',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0019',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Postnatal follow-up and neonatal wellness check'
    },
    {
      id: 'prc-post-17',
      sn: 17,
      studentName: 'RAHILA HAMISU',
      registrationNo: 'RIGCHEST/25A/CHEW/004',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0004',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Maternal health and nutritional counseling'
    },
    {
      id: 'prc-post-18',
      sn: 18,
      studentName: 'FATIMA IBRAHIM JALO',
      registrationNo: 'RIGCHEST/25A/CHEW/002',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0002',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Outpatient clinic and oral rehydration therapy unit'
    },
    {
      id: 'prc-post-19',
      sn: 19,
      studentName: 'AISHA MUSTAPHA YUSUF',
      registrationNo: 'RIGCHEST/25A/CHEW/077',
      address: 'HOTORO',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Mal. Bello Hotoro, CHEW Preceptor',
      supervisorPhone: '+234 803 777 0077',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Primary health care outreach and antenatal triage'
    },
    {
      id: 'prc-post-20',
      sn: 20,
      studentName: 'FATIMA IBRAHIM SULAIMAN',
      registrationNo: 'RIGCHEST/25A/CHEW/008',
      address: 'T/WADA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Sister Zainab T/Wada, RN',
      supervisorPhone: '+234 803 888 0008',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Maternal child health, immunization & community census'
    },
    {
      id: 'prc-post-21',
      sn: 21,
      studentName: "HAUWA'U LAWAL JIBRIL",
      registrationNo: 'RIGCHEST/25A/CHEW/026',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0026',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Clinical observations, patient history taking & health education'
    },
    {
      id: 'prc-post-22',
      sn: 22,
      studentName: "HA'UWA USMAN DAKO",
      registrationNo: 'RIGCHEST/25A/CHEW/018',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0018',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Routine immunization clinic and child growth charting'
    },
    {
      id: 'prc-post-23',
      sn: 23,
      studentName: 'SALMA MUHD BELLO',
      registrationNo: 'RIGCHEST/25A/CHEW/045',
      address: 'KAWAJI',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Malama Jamila Kawaji (CHO)',
      supervisorPhone: '+234 803 555 0045',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Community mobilization and household health profiling'
    },
    {
      id: 'prc-post-24',
      sn: 24,
      studentName: 'ZAINAB AHMAD JIBRIL',
      registrationNo: 'RIGCHEST/25A/CHEW/049',
      address: 'HOTORO',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Mal. Bello Hotoro, CHEW Preceptor',
      supervisorPhone: '+234 803 777 0049',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Family planning counseling, ANC screening and triage'
    },
    {
      id: 'prc-post-25',
      sn: 25,
      studentName: 'FATIMA LAWAN ZUBAIRU',
      registrationNo: 'RIGCHEST/25A/CHEW/046',
      address: 'K/DAKATA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Mal. Suleiman K/Dakata (CHO)',
      supervisorPhone: '+234 803 999 0046',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Community sanitation inspection and water hygiene survey'
    },
    {
      id: 'prc-post-26',
      sn: 26,
      studentName: 'SADIYA SABO ABDULLAHI',
      registrationNo: 'RIGCHEST/25A/CHEW/074',
      address: 'JIGIRYA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Haruna Jigirya',
      supervisorPhone: '+234 803 123 0074',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Maternal health, infant immunization and health record registers'
    },
    {
      id: 'prc-post-27',
      sn: 27,
      studentName: 'FATIMA NASIR',
      registrationNo: 'RIGCHEST/25A/CHEW/023',
      address: 'YANKABA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Sani Yankaba',
      supervisorPhone: '+234 803 333 0023',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Outpatient consultations assistance and health education'
    },
    {
      id: 'prc-post-28',
      sn: 28,
      studentName: 'ALIYU SUFYANU',
      registrationNo: 'RIGCHEST/25A/CHEW/010',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0010',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Environmental health monitoring and community vector control'
    },
    {
      id: 'prc-post-29',
      sn: 29,
      studentName: 'SADIYA BABA MUHD',
      registrationNo: 'RIGCHEST/25A/CHEW/084',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0084',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Antenatal clinic & infant nutrition counseling'
    },
    {
      id: 'prc-post-30',
      sn: 30,
      studentName: 'MUSA ABDULLAHI ALHASSAN',
      registrationNo: 'RIGCHEST/25A/CHEW/089',
      address: 'JIGIRYA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Haruna Jigirya',
      supervisorPhone: '+234 803 123 0089',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Primary health care outreach and community surveys'
    },
    {
      id: 'prc-post-31',
      sn: 31,
      studentName: 'ABRAHMAN KABIR YUNUS',
      registrationNo: 'RIGCHEST/25A/CHEW/083',
      address: 'JIGIRYA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Haruna Jigirya',
      supervisorPhone: '+234 803 123 0083',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Vaccination logistics and community mobilization'
    },
    {
      id: 'prc-post-32',
      sn: 32,
      studentName: 'MUHD USMAN ILIYASU',
      registrationNo: 'RIGCHEST/25A/CHEW/080',
      address: 'SAUNA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Usman Sauna',
      supervisorPhone: '+234 803 234 0080',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Outpatient clinic triage and community health survey'
    },
    {
      id: 'prc-post-33',
      sn: 33,
      studentName: 'KHADIJA HUSSAIN ABDUL',
      registrationNo: 'RIGCHEST/25A/CHEW/096',
      address: 'TOKARAWA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'CHO Mal. Yusuf Tokarawa',
      supervisorPhone: '+234 803 666 0096',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Maternal health clinic and child nutrition monitoring'
    },
    {
      id: 'prc-post-34',
      sn: 34,
      studentName: 'ABUBAKAR ABDULLAHI',
      registrationNo: 'RIGCHEST/25A/CHEW/062',
      address: 'HOTORO',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Mal. Bello Hotoro, CHEW Preceptor',
      supervisorPhone: '+234 803 777 0062',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Community outreach, vital sign charting and triage'
    },
    {
      id: 'prc-post-35',
      sn: 35,
      studentName: 'FATIMA LAWAN ZUBAIRU',
      registrationNo: 'RIGCHEST/25A/CHEW/046',
      address: 'K/DAKATA',
      facilityType: 'Primary Health Care Centre',
      localGovernment: 'NASSARAWA LOCAL GOVERNMENT',
      level: 100,
      programme: 'Community Health Extension Workers (CHEW)',
      academicSession: '2025/2026',
      institutionName: 'RAKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY (RIGCHEST)',
      supervisorName: 'Mal. Kabiru Dakata (CHO)',
      supervisorPhone: '+234 803 456 0046',
      startDate: '2025-04-01',
      endDate: '2025-06-30',
      status: 'in_progress',
      notes: 'Primary healthcare center rotations and immunization records'
    }
  ];

  const clinicalLogs: ClinicalLog[] = [
    {
      id: 'log-1',
      postingId: 'post-1',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      facilityName: 'Aminu Kano Teaching Hospital (AKTH), Kano',
      ward: 'Female Medical Ward',
      procedureName: 'Vital Signs Profiling & Blood Glucose Monitoring',
      patientAgeGender: '52 yrs / Female (Diabetic Ketoacidosis recovery)',
      date: '2025-04-08',
      skillsAcquired: 'Accurate manual BP measurement using sphygmomanometer, calibrated glucometer sampling, charting on fluid balance record.',
      reflectionNotes: 'Patient showed signs of mild hypoglycemia (sweating, tremor). Promptly alerted Ward Sister and administered oral glucose per protocol.',
      supervisorSignoff: 'approved',
      supervisorFeedback: 'Well handled. Clinical observation was sharp and timely.',
      signedBy: 'Sister Hauwa Abubakar, RN',
      signedAt: '2025-04-08T16:00:00Z'
    },
    {
      id: 'log-2',
      postingId: 'post-1',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      facilityName: 'Aminu Kano Teaching Hospital (AKTH), Kano',
      ward: 'Female Medical Ward',
      procedureName: 'Aseptic Wound Dressing for Post-Laparotomy Incision',
      patientAgeGender: '38 yrs / Female (Day 4 Post-Op)',
      date: '2025-04-15',
      skillsAcquired: 'Sterile glove donning, sterile drape placement, wound cleansing from clean to less clean zone with normal saline, hydrocolloid dressing application.',
      reflectionNotes: 'Maintained strict sterile field throughout. Patient reported minimal discomfort during dressing change.',
      supervisorSignoff: 'approved',
      supervisorFeedback: 'Flawless sterile technique demonstrated. Keep up the high standard.',
      signedBy: 'Sister Hauwa Abubakar, RN',
      signedAt: '2025-04-15T15:30:00Z'
    }
  ];

  const competencies: CompetencyItem[] = [
    { id: 'comp-1', category: 'Basic Clinical Nursing', name: 'Vital Signs Measurement & Charting', description: 'Accurately measuring Temperature, Pulse, Respiration, and Blood Pressure across diverse patient demographics.', targetCount: 30 },
    { id: 'comp-2', category: 'Basic Clinical Nursing', name: 'Aseptic Hand Hygiene & Sterile Gloving', description: 'World Health Organization 5 Moments of Hand Hygiene and non-touch surgical sterile gloving technique.', targetCount: 40 },
    { id: 'comp-3', category: 'Medication Administration', name: 'Intramuscular & Subcutaneous Injections', description: '5 Rights of Medication Administration, anatomical site identification, Z-track IM method.', targetCount: 25 },
    { id: 'comp-4', category: 'Medication Administration', name: 'Intravenous Cannulation & Infusion Set-Up', description: 'Peripheral IV line insertion, flow rate calculation, and aseptic spike connection.', targetCount: 20 },
    { id: 'comp-5', category: 'Wound Care', name: 'Surgical & Chronic Wound Dressing', description: 'Aseptic dressing changes, wound bed assessment, exudate monitoring, and drainage recording.', targetCount: 20 },
    { id: 'comp-6', category: 'Patient Care & Hygiene', name: 'Bed Making & Pressure Injury Prevention', description: 'Occupied/unoccupied bed making, 2-hourly patient turning schedule, Braden Scale scoring.', targetCount: 30 },
    { id: 'comp-7', category: 'Emergency Response', name: 'Basic Life Support (BLS) & CPR Simulation', description: 'Adult/Pediatric cardiopulmonary resuscitation, automated external defibrillator (AED) usage.', targetCount: 10 },
    { id: 'comp-8', category: 'Documentation', name: 'Nursing Care Plan & Shift Handover Reporting', description: 'ISBAR structured clinical communication and SOAPIE nursing progress documentation.', targetCount: 25 }
  ];

  const competencyProgress: { [studentId: string]: StudentCompetencyProgress[] } = {
    'std-1': [
      { competencyId: 'comp-1', completedCount: 28, status: 'competent', verifiedBy: 'Sister Hauwa Abubakar, RN', verifiedAt: '2025-04-10' },
      { competencyId: 'comp-2', completedCount: 40, status: 'verified', verifiedBy: 'Sister Hauwa Abubakar, RN', verifiedAt: '2025-04-12' },
      { competencyId: 'comp-3', completedCount: 20, status: 'competent', verifiedBy: 'Sister Hauwa Abubakar, RN', verifiedAt: '2025-04-18' },
      { competencyId: 'comp-4', completedCount: 16, status: 'learning' },
      { competencyId: 'comp-5', completedCount: 18, status: 'competent', verifiedBy: 'Sister Hauwa Abubakar, RN', verifiedAt: '2025-04-20' },
      { competencyId: 'comp-6', completedCount: 25, status: 'competent' },
      { competencyId: 'comp-7', completedCount: 8, status: 'learning' },
      { competencyId: 'comp-8', completedCount: 22, status: 'competent' }
    ]
  };

  const timetable: TimetableSlot[] = [
    { id: 'tt-1', day: 'Monday', startTime: '08:00 AM', endTime: '10:00 AM', courseCode: 'NUR 101', courseTitle: 'Foundations of Professional Nursing', lecturerName: 'Hajiya Amina Bello, MSc', venue: 'Lecture Hall A1 (Nursing Amphitheatre)', level: 100, programmeId: 'prog-1', programmeName: 'ND Nursing Science', type: 'Lecture' },
    { id: 'tt-2', day: 'Monday', startTime: '10:30 AM', endTime: '12:30 PM', courseCode: 'ANA 101', courseTitle: 'Human Anatomy & Histology I', lecturerName: 'Dr. Sani Mustapha, MBBS', venue: 'Anatomy Demonstration Laboratory', level: 100, programmeId: 'prog-1', programmeName: 'ND Nursing Science', type: 'Lecture' },
    { id: 'tt-3', day: 'Tuesday', startTime: '09:00 AM', endTime: '01:00 PM', courseCode: 'CLN 101', courseTitle: 'Basic Nursing Clinical Skills & Lab', lecturerName: 'Sister Hauwa Abubakar, RN', venue: 'Clinical Demonstration Skills Ward', level: 100, programmeId: 'prog-1', programmeName: 'ND Nursing Science', type: 'Clinical' },
    { id: 'tt-4', day: 'Wednesday', startTime: '08:00 AM', endTime: '10:00 AM', courseCode: 'PHS 101', courseTitle: 'Medical Physiology I', lecturerName: 'Dr. Sani Mustapha, MBBS', venue: 'Physiology Lab / Hall B', level: 100, programmeId: 'prog-1', programmeName: 'ND Nursing Science', type: 'Lecture' },
    { id: 'tt-5', day: 'Thursday', startTime: '11:00 AM', endTime: '01:00 PM', courseCode: 'GNS 101', courseTitle: 'Use of English & Communication', lecturerName: 'Mrs. Aisha Haruna, MA', venue: 'E-Library Resource Theatre', level: 100, programmeId: 'prog-1', programmeName: 'ND Nursing Science', type: 'Lecture' },
    { id: 'tt-6', day: 'Friday', startTime: '08:30 AM', endTime: '11:30 AM', courseCode: 'CHM 101', courseTitle: 'Medical Chemistry & Biochemistry', lecturerName: 'Mal. Bashir Lawan, MSc', venue: 'Biochemistry Lab 2', level: 100, programmeId: 'prog-1', programmeName: 'ND Nursing Science', type: 'Practical' }
  ];

  const libraryBooks: LibraryBook[] = [
    { id: 'bk-1', title: 'Brunner & Suddarth’s Textbook of Medical-Surgical Nursing (15th Edition)', author: 'Janice L. Hinkle & Kerry H. Cheever', isbn: '978-1975124465', category: 'Nursing', totalCopies: 15, availableCopies: 11, locationShelf: 'Shelf N-04', coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=200&auto=format&fit=crop&q=80' },
    { id: 'bk-2', title: 'Guyton and Hall Textbook of Medical Physiology (14th Edition)', author: 'John E. Hall & Michael E. Hall', isbn: '978-0323597128', category: 'Physiology', totalCopies: 12, availableCopies: 8, locationShelf: 'Shelf P-02', coverUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e37271?w=200&auto=format&fit=crop&q=80' },
    { id: 'bk-3', title: 'Fundamentals of Nursing: The Art and Science of Person-Centered Care', author: 'Carol Taylor, Pamela Lynn, Priscilla LeMone', isbn: '978-1975168155', category: 'Nursing', totalCopies: 20, availableCopies: 16, locationShelf: 'Shelf N-01', coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=200&auto=format&fit=crop&q=80' },
    { id: 'bk-4', title: 'Clinical Microbiology Made Ridiculously Simple', author: 'Mark Gladwin & William Trattler', isbn: '978-1935660156', category: 'Microbiology', totalCopies: 10, availableCopies: 7, locationShelf: 'Shelf M-03', coverUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=200&auto=format&fit=crop&q=80' }
  ];

  const libraryLoans: LibraryLoan[] = [
    {
      id: 'loan-1',
      bookId: 'bk-1',
      bookTitle: 'Brunner & Suddarth’s Textbook of Medical-Surgical Nursing',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      borrowDate: '2025-02-20',
      dueDate: '2025-03-20',
      status: 'active'
    }
  ];

  const transcripts: TranscriptRecord[] = [
    {
      id: 'trans-1',
      studentId: 'std-1',
      studentName: 'Fatima Zahra Umar',
      matricNumber: 'RGCHST/NS/2025/0018',
      programme: 'National Diploma in Nursing Science',
      department: 'Department of Nursing Science',
      faculty: 'Faculty of Nursing and Midwifery',
      verificationCode: 'TR-RGCHST-2025-99201',
      issuedAt: '2025-08-15',
      cgpa: 4.62,
      academicStanding: 'Distinction / Excellent Standing',
      destination: 'Nursing and Midwifery Council of Nigeria (NMCN) Licensing Office',
      status: 'issued',
      registrarName: 'Mal. Abubakar Sadiq Umar, MNIM'
    }
  ];

  const notifications: Notification[] = [
    {
      id: 'notif-1',
      userId: 'all',
      title: 'Resumption of 2025/2026 Academic Session & Lectures',
      message: 'All new and returning students are hereby reminded that first semester lectures commenced fully across all faculties. Registration portal closes shortly.',
      type: 'info',
      isRead: false,
      createdAt: '2025-02-10T08:00:00Z'
    },
    {
      id: 'notif-2',
      userId: 'std-1',
      title: 'Clinical Ward Posting Allocation Confirmed (AKTH)',
      message: 'Your clinical posting schedule for Aminu Kano Teaching Hospital (Female Medical Ward) has been confirmed. Please report to Sister Hauwa Abubakar with your Clinical Logbook.',
      type: 'success',
      isRead: false,
      createdAt: '2025-03-28T10:00:00Z'
    },
    {
      id: 'notif-3',
      userId: 'usr-applicant-1',
      title: 'Provisional Admission Offered - ND Nursing Science',
      message: 'Congratulations! Your application has been approved. Please print your provisional admission letter and proceed with acceptance fee payment.',
      type: 'success',
      isRead: false,
      createdAt: '2026-01-20T12:00:00Z'
    }
  ];

  const messages: InternalMessage[] = [
    {
      id: 'msg-1',
      senderId: 'usr-hod',
      senderName: 'Hajiya Amina Bello (HOD Nursing)',
      senderRole: 'hod',
      receiverId: 'usr-student-1',
      receiverName: 'Fatima Zahra Umar',
      subject: 'Commendation on Clinical Performance at AKTH',
      body: 'Dear Fatima, the clinical preceptor report from AKTH Female Medical Ward commended your precision in vital signs tracking and aseptic technique. Keep up the high standard!',
      isRead: false,
      sentAt: '2025-04-22T14:30:00Z'
    }
  ];

  const news: NewsArticle[] = [
    {
      id: 'news-1',
      title: 'RGCHST Kano Secures Full NMCN Accreditation for Nursing and Midwifery Programmes',
      slug: 'rgchst-secures-full-nmcn-accreditation',
      summary: 'The Nursing and Midwifery Council of Nigeria has granted full accreditation status to Rikiya Gerawa College of Health Sciences and Technology following comprehensive facility inspections.',
      content: 'The Management of Rikiya Gerawa College of Health Sciences and Technology, Kano is delighted to announce that following a rigorous on-site accreditation exercise conducted by the Nursing and Midwifery Council of Nigeria (NMCN), our National Diploma in Nursing Science and Basic Midwifery programmes have received full statutory accreditation. The Provost, Ismail Abdulrasheed, expressed heartfelt gratitude to the College Board of Trustees, dedicated faculty members, and clinical partner hospitals including Aminu Kano Teaching Hospital (AKTH) and MMSH Kano for their unwavering commitment to excellence.',
      category: 'Academic',
      author: 'College Information & Protocol Unit',
      publishDate: '2025-01-28',
      imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80',
      isFeatured: true
    },
    {
      id: 'news-2',
      title: 'Commissioning of Ultra-Modern Clinical Simulation Laboratory and E-Library Complex',
      slug: 'commissioning-of-clinical-simulation-lab',
      summary: 'State-of-the-art anatomical models, high-fidelity patient mannequins, and high-speed fiber e-library officially unveiled at the Gerawa Campus.',
      content: 'In line with our mission of producing globally competitive healthcare practitioners, the College has officially commissioned its advanced Clinical Skills & Simulation Theatre equipped with electronic patient simulators, surgical instrumentation bays, and neonatal resuscitation units.',
      category: 'Campus',
      author: 'College Public Relations Office',
      publishDate: '2025-02-14',
      imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&auto=format&fit=crop&q=80',
      isFeatured: true
    },
    {
      id: 'news-3',
      title: '2025/2026 Supplementary Admission Portal Now Open for Health Sciences Candidates',
      slug: '2025-2026-admission-portal-open',
      summary: 'Qualified applicants are invited to apply for accredited programmes in Community Health (CHEW), Medical Laboratory Technician, Pharmacy Technician, and HIM.',
      content: 'Applications are hereby invited from suitably qualified candidates for admission into our full-time National Diploma and Professional Certificate programmes for the 2025/2026 academic session. Prospective applicants can register online via the College Admission Portal.',
      category: 'Admission',
      author: 'Registrar Office',
      publishDate: '2025-02-25',
      imageUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=800&auto=format&fit=crop&q=80',
      isFeatured: false
    }
  ];

  const events: EventItem[] = [
    {
      id: 'evt-1',
      title: '14th Annual Matriculation Ceremony for Fresh Students',
      description: 'Formal induction and oath-taking ceremony for newly admitted students across all faculties.',
      date: '2025-03-22',
      time: '10:00 AM',
      venue: 'College Grand Convocation Arena, Gerawa Campus',
      category: 'Ceremony',
      isPublic: true
    },
    {
      id: 'evt-2',
      title: 'Clinical Induction & White Coat Ceremony',
      description: 'Official white coat investiture for 200 Level nursing and allied health science clinical trainees.',
      date: '2025-04-12',
      time: '09:30 AM',
      venue: 'Prof. Danbatta Auditorium, RGCHST',
      category: 'Clinical',
      isPublic: true
    },
    {
      id: 'evt-3',
      title: 'Annual College Health Outreach & Free Community Medical Screening',
      description: 'Free hypertension, diabetes, maternal health screening and health education in Kano Municipal.',
      date: '2025-05-18',
      time: '08:00 AM',
      venue: 'Kano Central Primary Health Ground',
      category: 'Community',
      isPublic: true
    }
  ];

  const announcements: AnnouncementItem[] = [
    {
      id: 'ann-1',
      title: 'Official 2025/2026 Supplementary Admission Window & Entrance CBT Screening',
      message: 'The Central Admissions Board announces that the online application portal is open for ND Nursing Science, Community Health (CHEW/JCHEW), Pharmacy Tech, and MLT. Screening tests hold bi-weekly.',
      date: '2026-03-01',
      priority: 'high',
      targetAudience: 'applicants',
      category: 'Admission',
      referenceNo: 'RIGCHEST/ADM/2026/012',
      issuedBy: 'Central Admissions Board & Registrar',
      actionUrl: 'admission_wizard',
      actionLabel: 'Apply for Admission',
      isPinned: true
    },
    {
      id: 'ann-2',
      title: 'Mandatory Submission of Mid-Semester Clinical Logbooks & AKTH Preceptor Sign-off',
      message: 'All 200L & 300L students on clinical postings at Aminu Kano Teaching Hospital (AKTH), MMSH, and Nassarawa Hospital must submit their digital logbooks for mid-rotation review.',
      date: '2026-02-28',
      priority: 'urgent',
      targetAudience: 'students',
      category: 'Clinical',
      referenceNo: 'RIGCHEST/CLN/2026/044',
      issuedBy: 'Directorate of Clinical Preceptorship',
      actionUrl: 'download_center',
      actionLabel: 'Clinical Logbook Guide',
      isPinned: true
    },
    {
      id: 'ann-3',
      title: 'Course Registration Deadline for 2025/2026 Academic Session',
      message: 'Online semester course registration closes strictly at midnight on March 28, 2026. Students who have not registered will forfeit Continuous Assessment (CA) scores.',
      date: '2026-02-25',
      priority: 'high',
      targetAudience: 'students',
      category: 'Academic',
      referenceNo: 'RIGCHEST/REG/2026/089',
      issuedBy: 'Office of the Registrar',
      actionUrl: 'academic_calendar',
      actionLabel: 'View Academic Calendar',
      isPinned: false
    },
    {
      id: 'ann-4',
      title: 'First Semester CBT Examination Clearance & Biometric Check-In',
      message: 'All students are reminded to print their Exam Clearance Slips with verified biometric passkeys before the CBT examination simulation week begins in Block D Exam Complex.',
      date: '2026-02-20',
      priority: 'normal',
      targetAudience: 'students',
      category: 'Examination',
      referenceNo: 'RIGCHEST/EXM/2026/003',
      issuedBy: 'Examination & Records Bureau',
      actionUrl: 'academic_calendar',
      actionLabel: 'View Exam Schedule',
      isPinned: false
    },
    {
      id: 'ann-5',
      title: 'Remita RRR Electronic Fee Payment Reconciliations Notice',
      message: 'The Bursary Department advises students making tuition and acceptance fee installments to verify their RRR receipts through the automated verification portal for instant clearance.',
      date: '2026-02-15',
      priority: 'normal',
      targetAudience: 'all',
      category: 'Bursary',
      referenceNo: 'RIGCHEST/BUR/2026/017',
      issuedBy: 'Bursary Department (Treasury)',
      actionUrl: 'verification_portal',
      actionLabel: 'Verify Payment Receipt',
      isPinned: false
    },
    {
      id: 'ann-6',
      title: 'Academic Senate & Provost Consultative Assembly on Accreditation',
      message: 'A statutory plenary session of the Academic Board and Heads of Departments is convened by the Provost to review the upcoming NMCN and MLSCN resource verification visitations.',
      date: '2026-02-10',
      priority: 'normal',
      targetAudience: 'staff',
      category: 'Academic',
      referenceNo: 'RIGCHEST/SEN/2026/002',
      issuedBy: 'Office of the Provost & CEO',
      isPinned: false
    }
  ];

  const academicCalendar: AcademicCalendarItem[] = [
    { id: 'cal-1', title: 'Fresh Student Resumption & Online Clearance', session: '2025/2026', semester: 1, startDate: '2025-02-03', endDate: '2025-02-14', category: 'Registration', description: 'Verification of credentials, biometric capture, and fee payment.' },
    { id: 'cal-2', title: 'First Semester Lectures Commence', session: '2025/2026', semester: 1, startDate: '2025-02-17', endDate: '2025-05-16', category: 'Lectures', description: '12 weeks of rigorous classroom, laboratory, and hospital demonstrations.' },
    { id: 'cal-3', title: 'Hospital Clinical Posting (1st Phase)', session: '2025/2026', semester: 1, startDate: '2025-04-01', endDate: '2025-05-30', category: 'Clinical Posting', description: 'Intensive ward rotations at AKTH, MMSH, and Nassarawa Hospital.' },
    { id: 'cal-4', title: 'First Semester Revision & CBT Mock Week', session: '2025/2026', semester: 1, startDate: '2025-05-19', endDate: '2025-05-23', category: 'Revision', description: 'Tutorial reviews and computer-based test simulations.' },
    { id: 'cal-5', title: 'First Semester Examinations & Practical OSCE', session: '2025/2026', semester: 1, startDate: '2025-05-26', endDate: '2025-06-13', category: 'Examination', description: 'Standardized theory papers, CBT exams, and Objective Structured Clinical Examinations (OSCE).' }
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'log-aud-1',
      userId: 'usr-admin',
      userName: 'Dr. Mansur Aliyu Gerawa',
      userRole: 'super_admin',
      action: 'System Initialization',
      module: 'System Settings',
      details: 'Configured academic session 2025/2026, matriculation format RGCHST/{PROG}/{YEAR}/{SEQ}, and grading scale.',
      ipAddress: '197.210.44.18',
      timestamp: '2025-01-01T08:00:00Z'
    },
    {
      id: 'log-aud-2',
      userId: 'usr-admission',
      userName: 'Mrs. Safiya Ahmed Bichi',
      userRole: 'admission_officer',
      action: 'Admission Approved',
      module: 'Admissions',
      details: 'Approved application RGCHST/APP/2026/000101 for Zubaida Haruna Abdullahi (ND Nursing Science).',
      ipAddress: '197.210.44.20',
      timestamp: '2026-01-20T11:45:00Z'
    },
    {
      id: 'log-aud-3',
      userId: 'usr-bursar',
      userName: 'Hajiya Maryam Garba Kano',
      userRole: 'bursar',
      action: 'Payment Reconciled',
      module: 'Bursary & Finance',
      details: 'Verified Remita transaction RGCHST-PAY-2025-881928 of N185,000 for student Fatima Zahra Umar.',
      ipAddress: '197.210.44.22',
      timestamp: '2025-02-12T14:35:00Z'
    }
  ];

  const eclassMaterials: EClassMaterial[] = [
    {
      id: 'mat-1',
      courseCode: 'NUR101',
      courseTitle: 'Foundations of Nursing & Clinical Health Practices',
      departmentId: 'dept-1',
      programmeId: 'prog-1',
      title: 'Module 1: Principles of Patient Vital Signs Assessment & Triage',
      description: 'Comprehensive clinical guide detailing arterial blood pressure, apical pulse, thermometry, and Glasgow Coma Scale.',
      type: 'pdf',
      url: 'https://rgchst.edu.ng/eclass/materials/nur101_vitals_guide.pdf',
      fileSize: '4.2 MB',
      uploadedDate: '2026-02-10T08:30:00Z',
      lecturerName: 'Dr. Amina Kabir (Chief Nursing Officer)',
      weekNumber: 2
    },
    {
      id: 'mat-2',
      courseCode: 'CHE101',
      courseTitle: 'Introduction to Primary Healthcare Administration',
      departmentId: 'dept-2',
      programmeId: 'prog-2',
      title: 'Module 2: Community Mobilization & Primary Health System in Kano',
      description: 'Lecture slides and guidelines on organizing village health committees, ward development teams, and cold chain logistics.',
      type: 'pdf',
      url: 'https://rgchst.edu.ng/eclass/materials/che101_primary_health.pdf',
      fileSize: '3.8 MB',
      uploadedDate: '2026-02-12T10:00:00Z',
      lecturerName: 'Mal. Ibrahim Bello, CHO',
      weekNumber: 3
    },
    {
      id: 'mat-3',
      courseCode: 'MLT101',
      courseTitle: 'General Clinical Microbiology & Diagnostic Parasitology',
      departmentId: 'dept-3',
      programmeId: 'prog-3',
      title: 'Demonstration Video: Gram Staining & Malaria Rapid Diagnostic Testing',
      description: 'Step-by-step laboratory video demonstration illustrating safety asepsis, staining protocols, and microscopic analysis.',
      type: 'video',
      url: 'https://rgchst.edu.ng/eclass/videos/mlt101_gram_staining.mp4',
      fileSize: '48.5 MB',
      uploadedDate: '2026-02-14T14:15:00Z',
      lecturerName: 'Pharm. Balarabe Usman',
      weekNumber: 4
    },
    {
      id: 'mat-4',
      courseCode: 'PHA101',
      courseTitle: 'Essential Pharmacology & Drug Dosage Calculations',
      departmentId: 'dept-4',
      programmeId: 'prog-4',
      title: 'Clinical Manual: Paediatric and Adult Dosage Calculations & Metric Conversions',
      description: 'Complete workbook with solved clinical drug calculation problems, IV infusion drop rates, and contraindication tables.',
      type: 'manual',
      url: 'https://rgchst.edu.ng/eclass/materials/pha101_calculations_manual.pdf',
      fileSize: '5.1 MB',
      uploadedDate: '2026-02-18T09:00:00Z',
      lecturerName: 'Hajiya Aisha Mohammed',
      weekNumber: 5
    }
  ];

  const eclassAssignments: EClassAssignment[] = [
    {
      id: 'asg-1',
      courseCode: 'NUR101',
      courseTitle: 'Foundations of Nursing & Clinical Health Practices',
      programmeId: 'prog-1',
      title: 'Term Paper: Nosocomial Infection Control Protocols in Rural Clinics',
      instructions: 'Submit a 1,500-word critical evaluation on hospital-acquired infection vectors and aseptic barrier techniques in northern Nigerian healthcare facilities.',
      dueDate: '2026-04-15T23:59:59Z',
      totalMarks: 20,
      submitted: false
    },
    {
      id: 'asg-2',
      courseCode: 'CHE101',
      courseTitle: 'Introduction to Primary Healthcare Administration',
      programmeId: 'prog-2',
      title: 'Case Analysis: Child Immunization Coverage Survey for Dala LGA',
      instructions: 'Analyze maternal and infant immunization records, outline vaccine hesitancy remediation strategies, and present a cold-chain distribution plan.',
      dueDate: '2026-04-20T23:59:59Z',
      totalMarks: 25,
      submitted: true,
      submissionDate: '2026-03-01T11:20:00Z',
      submittedFile: 'che101_dala_immunization_survey.pdf',
      score: 22,
      feedback: 'Excellent epidemiological breakdown of vaccine coverage and well-articulated cultural engagement strategies.'
    }
  ];

  const supportTickets: SupportTicket[] = [
    {
      id: 'tkt-1',
      applicantOrStudentId: 'app-1',
      name: 'Zubaida Haruna Abdullahi',
      email: 'applicant@gmail.com',
      subject: 'Inquiry regarding verification of O-Level scratch card pin',
      category: 'Documentation',
      priority: 'normal',
      message: 'Good day Admissions Office, I uploaded my WAEC 2024 statement of result and attached the e-PIN scratch card details for online verification.',
      status: 'resolved',
      createdAt: '2026-01-16T09:00:00Z',
      replies: [
        {
          sender: 'Safiya Bichi (Admissions Officer)',
          text: 'Dear Zubaida, your WAEC result scratch card has been verified successfully against the WAEC Direct portal. Your admission status has now been updated.',
          date: '2026-01-16T14:30:00Z',
          role: 'support'
        }
      ]
    }
  ];

  return {
    users,
    faculties,
    departments,
    programmes,
    courses,
    students,
    staff,
    applicants,
    courseRegistrations,
    results,
    invoices,
    payments,
    cbtExams,
    examAttempts,
    attendanceRecords,
    clinicalFacilities,
    clinicalPostings,
    practicalPostings,
    clinicalLogs,
    competencies,
    competencyProgress,
    timetable,
    libraryBooks,
    libraryLoans,
    transcripts,
    notifications,
    messages,
    news,
    events,
    announcements,
    academicCalendar,
    auditLogs,
    settings: defaultSettings,
    eclassMaterials,
    eclassAssignments,
    supportTickets,
    homepageConfig: initialHomepageConfig,
    websitePages: initialWebsitePages,
    navigationMenus: initialNavigationMenus,
    websiteButtons: initialWebsiteCTAButtons,
    mediaLibrary: initialMediaLibrary,
    faqs: initialFAQs,
    featureFlags: initialFeatureFlags,
    rolesAndPermissions: initialRolesAndPermissions,
    feeSchedules: initialFeeSchedules,
    academicLevels: [
      {
        id: 'lvl-100',
        level: 100,
        name: '100 Level',
        description: 'Foundation year across accredited health science diplomas and certificates.',
        nextLevel: 200,
        minCreditsForProgression: 24,
        minCgpaForProgression: 1.5,
        requiresApprovalWorkflow: true,
        isActive: true
      },
      {
        id: 'lvl-200',
        level: 200,
        name: '200 Level',
        description: 'Intermediate clinical postings, diagnostic practicals, and core departmental modules.',
        nextLevel: 300,
        minCreditsForProgression: 48,
        minCgpaForProgression: 1.5,
        requiresApprovalWorkflow: true,
        isActive: true
      },
      {
        id: 'lvl-300',
        level: 300,
        name: '300 Level',
        description: 'Final qualifying professional year, licensing council indexing, and clinical preceptorship.',
        nextLevel: null,
        minCreditsForProgression: 72,
        minCgpaForProgression: 1.5,
        requiresApprovalWorkflow: true,
        isActive: true
      }
    ],
    academicSessions: [
      {
        id: 'sess-2025-2026',
        name: defaultSettings.currentSession,
        startDate: '2025-10-01',
        endDate: '2026-08-31',
        currentSemester: defaultSettings.currentSemester,
        isCurrent: true,
        isActive: true,
        admissionOpen: defaultSettings.admissionOpen,
        courseRegistrationOpen: defaultSettings.courseRegistrationOpen,
        description: 'Active academic session configured in institutional settings.',
        createdAt: '2025-09-01T08:00:00Z'
      }
    ]
  };
}

let dbInstance: DatabaseSchema | null = null;

function hydrateMissingCPanelEntities(db: DatabaseSchema): boolean {
  let modified = false;
  if (!db.practicalPostings || db.practicalPostings.length === 0) {
    db.practicalPostings = getInitialData().practicalPostings;
    modified = true;
  }
  if (!db.eclassMaterials || db.eclassMaterials.length === 0) {
    db.eclassMaterials = getInitialData().eclassMaterials;
    db.eclassAssignments = getInitialData().eclassAssignments;
    db.supportTickets = getInitialData().supportTickets;
    modified = true;
  }
  if (!db.homepageConfig) {
    db.homepageConfig = initialHomepageConfig;
    modified = true;
  }
  if (!db.websitePages || db.websitePages.length === 0) {
    db.websitePages = initialWebsitePages;
    modified = true;
  }
  if (!db.navigationMenus || db.navigationMenus.length === 0) {
    db.navigationMenus = initialNavigationMenus;
    modified = true;
  }
  if (!db.websiteButtons || db.websiteButtons.length === 0) {
    db.websiteButtons = initialWebsiteCTAButtons;
    modified = true;
  }
  if (!db.mediaLibrary || db.mediaLibrary.length === 0) {
    db.mediaLibrary = initialMediaLibrary;
    modified = true;
  }
  if (!db.faqs || db.faqs.length === 0) {
    db.faqs = initialFAQs;
    modified = true;
  }
  if (!db.featureFlags) {
    db.featureFlags = { ...initialFeatureFlags, roleSwitcherBar: false };
    modified = true;
  } else {
    for (const [key, defaultVal] of Object.entries(initialFeatureFlags)) {
      if ((db.featureFlags as any)[key] === undefined) {
        (db.featureFlags as any)[key] = defaultVal;
        modified = true;
      }
    }
    if (db.featureFlags.roleSwitcherBar !== false) {
      db.featureFlags.roleSwitcherBar = false;
      modified = true;
    }
  }
  if (Array.isArray(db.users)) {
    const adminsOnly = db.users.filter((u) => isAdministrativeUserRole(u.role));
    if (adminsOnly.length !== db.users.length) {
      db.users = adminsOnly;
      modified = true;
    }
    for (const u of db.users) {
      const normalizedStatus = getEffectiveAccountStatus(u);
      if (u.accountStatus !== normalizedStatus) {
        u.accountStatus = normalizedStatus;
        modified = true;
      }
      const normalizedActive = normalizedStatus === 'active';
      if (u.isActive !== normalizedActive) {
        u.isActive = normalizedActive;
        modified = true;
      }
    }
  }
  if (db.homepageConfig?.hero?.cta2TargetView === 'portal_login') {
    db.homepageConfig.hero.cta2Label = 'Super Admin CPanel';
    db.homepageConfig.hero.cta2TargetView = 'admin_portal';
    modified = true;
  }
  if (Array.isArray(db.announcements)) {
    db.announcements.forEach(a => {
      if (a.actionUrl === 'student_portal') {
        a.actionUrl = a.category === 'Clinical' ? 'download_center' : 'academic_calendar';
        modified = true;
      }
    });
  }
  const dbAny = db as any;
  if (Array.isArray(dbAny.biometricCredentials) && dbAny.biometricCredentials.some((c: any) => c.userRole !== 'super_admin')) {
    dbAny.biometricCredentials = dbAny.biometricCredentials.filter((c: any) => c.userRole === 'super_admin');
    modified = true;
  }
  if (db.settings) {
    if (!db.settings.directorName) {
      db.settings.directorName = 'Eng. Nuhu Bala';
      db.settings.directorTitle = 'School Director';
      modified = true;
    }
    if (!db.settings.ictOfficerName || db.settings.ictOfficerName === 'Engr. Ibrahim Farouk') {
      db.settings.ictOfficerName = 'Abdullahi Saidu Yakasai';
      db.settings.ictOfficerTitle = 'Chief ICT Officer & Head of Digital Infrastructure';
      modified = true;
    }
    if (!db.settings.aiProviderMode) {
      db.settings.aiProviderMode = 'auto';
      modified = true;
    }
  }
  const seededRoles = buildSeededRoleDefinitions();
  if (!db.rolesAndPermissions || db.rolesAndPermissions.length === 0) {
    db.rolesAndPermissions = seededRoles;
    modified = true;
  } else {
    for (const seeded of seededRoles) {
      const existingIdx = db.rolesAndPermissions.findIndex((r) => r.role === seeded.role);
      if (existingIdx < 0) {
        db.rolesAndPermissions.push(seeded);
        modified = true;
      } else {
        const existingPerms = Array.isArray(db.rolesAndPermissions[existingIdx].permissions)
          ? db.rolesAndPermissions[existingIdx].permissions
          : [];
        const hasModernKeys = existingPerms.some((p: string) => VALID_PERMISSION_KEYS.has(p));
        if (seeded.role === 'student' && existingPerms.length > 0) {
          db.rolesAndPermissions[existingIdx] = {
            ...seeded,
            permissions: []
          };
          modified = true;
        } else if (
          (seeded.role !== 'student' && !hasModernKeys) ||
          seeded.role === 'super_admin'
        ) {
          db.rolesAndPermissions[existingIdx] = {
            ...seeded,
            permissions: [...seeded.permissions]
          };
          modified = true;
        }
      }
    }
  }
  if (!db.feeSchedules || db.feeSchedules.length === 0) {
    db.feeSchedules = initialFeeSchedules;
    modified = true;
  }

  // Non-destructively ensure courses and departments expose active booleans without overwriting
  if (Array.isArray(db.courses)) {
    for (const course of db.courses) {
      if (course.isActive === undefined) {
        course.isActive = true;
        modified = true;
      }
    }
  }
  if (Array.isArray(db.departments)) {
    for (const dept of db.departments) {
      if (dept.isActive === undefined) {
        dept.isActive = dept.status !== 'inactive';
        modified = true;
      }
      if (!dept.status) {
        dept.status = dept.isActive ? 'active' : 'inactive';
        modified = true;
      }
    }
  }

  // Hydrate Academic Levels from 100/200/300 + any existing levels in students or courses
  if (!db.academicLevels || db.academicLevels.length === 0) {
    const discoveredLevels = new Set<number>([100, 200, 300]);
    for (const s of db.students || []) {
      if (typeof s.level === 'number' && s.level > 0) discoveredLevels.add(s.level);
    }
    for (const c of db.courses || []) {
      if (typeof c.level === 'number' && c.level > 0) discoveredLevels.add(c.level);
    }
    const sorted = Array.from(discoveredLevels).sort((a, b) => a - b);
    db.academicLevels = sorted.map((lvl, idx) => ({
      id: `lvl-${lvl}`,
      level: lvl,
      name: `${lvl} Level`,
      description:
        lvl === 100
          ? 'Foundation year across accredited health science diplomas and certificates.'
          : lvl === 200
            ? 'Intermediate clinical postings, diagnostic practicals, and core departmental modules.'
            : lvl === 300
              ? 'Final qualifying professional year, licensing council indexing, and clinical preceptorship.'
              : `Academic year ${lvl} level coursework and clinical requirements.`,
      nextLevel: sorted[idx + 1] ?? null,
      minCreditsForProgression: Math.max(24, Math.floor(lvl / 100) * 24),
      minCgpaForProgression: 1.5,
      requiresApprovalWorkflow: true,
      isActive: true
    }));
    modified = true;
  }

  // Hydrate Academic Sessions from current settings and existing historical records
  if (!db.academicSessions || db.academicSessions.length === 0) {
    const discoveredSessions = new Set<string>();
    const currentSess = db.settings?.currentSession || '2025/2026';
    discoveredSessions.add(currentSess);
    for (const s of db.students || []) {
      const sess = s.session || s.academicSession || s.currentSession;
      if (sess) discoveredSessions.add(sess);
    }
    for (const cr of db.courseRegistrations || []) {
      if (cr.session) discoveredSessions.add(cr.session);
    }
    for (const r of db.results || []) {
      if (r.session) discoveredSessions.add(r.session);
    }
    for (const cal of db.academicCalendar || []) {
      if (cal.session) discoveredSessions.add(cal.session);
    }

    db.academicSessions = Array.from(discoveredSessions)
      .sort()
      .map((sessName) => {
        const isCurrent = sessName === currentSess;
        const startYearMatch = sessName.match(/^(\d{4})/);
        const startYear = startYearMatch ? Number(startYearMatch[1]) : new Date().getFullYear();
        return {
          id: `sess-${sessName.replace(/[^a-zA-Z0-9]/g, '-')}`,
          name: sessName,
          startDate: `${startYear}-10-01`,
          endDate: `${startYear + 1}-08-31`,
          currentSemester: isCurrent ? db.settings?.currentSemester || 1 : 2,
          isCurrent,
          isActive: true,
          admissionOpen: isCurrent ? Boolean(db.settings?.admissionOpen) : false,
          courseRegistrationOpen: isCurrent ? Boolean(db.settings?.courseRegistrationOpen) : false,
          description: isCurrent
            ? 'Current active academic session.'
            : 'Preserved historical academic session record.',
          createdAt: new Date().toISOString()
        };
      });
    modified = true;
  }

  // Hydrate CBT Exam Categories (Test, Examination, Classwork)
  if (!db.cbtExamCategories || db.cbtExamCategories.length === 0) {
    db.cbtExamCategories = [
      {
        id: 'cat-test',
        code: 'TEST',
        name: 'Test',
        description: 'Continuous assessment, mid-semester tests, and diagnostic quizzes.',
        defaultWeightPercent: 30,
        isDefault: true,
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'cat-exam',
        code: 'EXAM',
        name: 'Examination',
        description: 'Formal semester CBT examinations and final qualifying assessments.',
        defaultWeightPercent: 70,
        isDefault: true,
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'cat-classwork',
        code: 'CLASSWORK',
        name: 'Classwork',
        description: 'Supervised in-class exercises, ward drills, and practical checks.',
        defaultWeightPercent: 10,
        isDefault: true,
        isActive: true,
        createdAt: new Date().toISOString()
      }
    ];
    modified = true;
  }

  // Non-destructively enrich existing CBT exams with schedule/settings/assignment defaults
  if (Array.isArray(db.cbtExams)) {
    for (const exam of db.cbtExams) {
      const course = (db.courses || []).find((c) => c.id === exam.courseId);
      if (!exam.departmentId && course?.departmentId) {
        exam.departmentId = course.departmentId;
        modified = true;
      }
      if (!exam.level && course?.level) {
        exam.level = course.level;
        modified = true;
      }
      if (!exam.session) {
        exam.session = db.settings?.currentSession || '2025/2026';
        modified = true;
      }
      if (!exam.examType) {
        exam.examType = /mid-term|quiz|ca\b|test/i.test(exam.title)
          ? 'Test'
          : /classwork|drill/i.test(exam.title)
            ? 'Classwork'
            : 'Examination';
        modified = true;
      }
      if (!exam.status) {
        exam.status = exam.isActive === false ? 'paused' : exam.isPublished ? 'active' : 'draft';
        modified = true;
      }
      if (exam.isActive === undefined) {
        exam.isActive = exam.status !== 'paused' && exam.status !== 'cancelled' && exam.status !== 'archived';
        modified = true;
      }
      if (!exam.totalMarks) {
        const computedMarks = (exam.questions || []).reduce((acc, q) => acc + (Number(q.marks) || 1), 0);
        exam.totalMarks = computedMarks > 0 ? computedMarks : Math.max(1, exam.questions?.length || 10);
        modified = true;
      }
      if (exam.passMark === undefined) {
        const pct = Number(exam.passMarkPercentage ?? exam.passPercentage ?? 50);
        exam.passMark = Math.max(1, Math.round((pct / 100) * (exam.totalMarks || 10)));
        modified = true;
      }
      if (!exam.examDate && exam.startDate) {
        exam.examDate = exam.startDate.slice(0, 10);
        modified = true;
      }
      if (!exam.settings) {
        exam.settings = {
          randomizeQuestions: false,
          randomizeOptions: false,
          navigationRule: 'free',
          attemptLimit: 1,
          autoSubmitOnTimeout: true,
          resultVisibility: 'immediate',
          allowPauseResume: true,
          maxTabSwitchWarnings: 3,
          deliveryMode: 'hybrid'
        };
        modified = true;
      }
      if (!exam.assignmentRules) {
        exam.assignmentRules = {
          courseIds: exam.courseId ? [exam.courseId] : [],
          departmentIds: exam.departmentId ? [exam.departmentId] : [],
          levels: exam.level ? [exam.level] : [],
          sessions: exam.session ? [exam.session] : [],
          approvedGroupIds: [],
          explicitStudentIds: [],
          requireRegistered: false,
          requireFeeClearance: false
        };
        modified = true;
      }
    }
  }

  // Hydrate Question Bank non-destructively from existing CBT exams without duplicating IDs
  if (!db.cbtQuestionBank) {
    db.cbtQuestionBank = [];
    const seenIds = new Set<string>();
    for (const exam of db.cbtExams || []) {
      for (const q of exam.questions || []) {
        if (seenIds.has(q.id)) continue;
        seenIds.add(q.id);
        db.cbtQuestionBank.push({
          ...q,
          marks: q.marks || 1,
          courseId: q.courseId || exam.courseId,
          courseCode: q.courseCode || exam.courseCode,
          departmentId: q.departmentId || exam.departmentId,
          level: q.level || exam.level || 100,
          topic: q.topic || exam.courseTitle || 'Core Curriculum',
          difficulty: q.difficulty || 'medium',
          isActive: q.isActive !== false,
          createdBy: q.createdBy || exam.createdBy,
          createdAt: q.createdAt || exam.createdAt || new Date().toISOString()
        });
      }
    }
    modified = true;
  }

  if (!db.cbtStudentGroups) {
    db.cbtStudentGroups = [];
    modified = true;
  }
  if (!db.cbtSessions) {
    db.cbtSessions = [];
    modified = true;
  }
  if (!db.cbtEvents) {
    db.cbtEvents = [];
    modified = true;
  }
  if (!db.cbtOfflinePackages) {
    db.cbtOfflinePackages = [];
    modified = true;
  }

  // Preserve & normalize existing attempt sync metadata
  if (Array.isArray(db.examAttempts)) {
    for (const att of db.examAttempts) {
      if (!att.syncMode) {
        att.syncMode = 'online';
        modified = true;
      }
      if (!att.syncStatus) {
        att.syncStatus = 'synced';
        modified = true;
      }
    }
  }

  // Batch 5: Ensure gradingPolicy marker exists (unconfigured until Super Admin confirms official college policy)
  if (db.settings && !db.settings.gradingPolicy) {
    db.settings.gradingPolicy = {
      isConfigured: false,
      enableGpaCgpa: false,
      passMark: null,
      failureCondition: '',
      creditUnitRule: '',
      gpaCalculationRule: '',
      cgpaCalculationRule: '',
      carryOverThresholdScore: null,
      maxCreditUnitsPerSemester: null
    };
    modified = true;
  }

  // Enrich existing Result records non-destructively (never modify scores/grades/points/status)
  if (Array.isArray(db.results)) {
    for (const resItem of db.results) {
      if (!resItem.departmentId) {
        const course = (db.courses || []).find((c) => c.id === resItem.courseId);
        const st = (db.students || []).find((s) => s.id === resItem.studentId);
        if (course?.departmentId || st?.departmentId) {
          resItem.departmentId = course?.departmentId || st?.departmentId;
          modified = true;
        }
      }
      if (!resItem.sourceType) {
        resItem.sourceType = 'manual';
        modified = true;
      }
      if (!Array.isArray(resItem.approvalHistory)) {
        resItem.approvalHistory = [];
        modified = true;
      }
      if (!Array.isArray(resItem.correctionHistory)) {
        resItem.correctionHistory = [];
        modified = true;
      }
    }
  }

  // Batch 6: Hydrate official Document Branding & Versioned Templates (without fabricating generated documents)
  if (!db.documentBranding) {
    const settings = db.settings || ({} as SystemSettings);
    db.documentBranding = {
      logoMode: 'official_seal',
      logoUrl: '',
      schoolTitle: 'HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY',
      schoolSubtitle: 'KANO STATE, FEDERAL REPUBLIC OF NIGERIA',
      schoolAddress: settings.address || 'Plot 14-22 Gerawa Health Sciences Complex, Along Zaria Road, Kano State, Nigeria',
      schoolMotto: settings.motto || 'Knowledge For Serving Humanity',
      accreditationLine: 'OFFICE OF THE REGISTRAR • ACADEMIC AFFAIRS DIVISION',
      registrarSignatoryName: settings.registrarName || 'Mal. Abubakar Sadiq Umar, MNIM',
      registrarSignatoryTitle: 'Registrar & Secretary to Academic Board',
      registrarSignatureUrl: '',
      provostSignatoryName: settings.provostName || 'Ismail Abdulrasheed',
      provostSignatoryTitle: settings.provostTitle || 'Provost & Chief Executive Officer',
      provostSignatureUrl: '',
      officialStampUrl: '',
      officialStampLabel: 'OFFICIAL REGISTRY SEAL',
      securityHotline: '+234 803 123 4567',
      numbering: {
        admissionLetterPrefix: 'RIGCHEST/ADM',
        statementOfResultsPrefix: 'RIGCHEST/SOR',
        schoolCertificatePrefix: 'RIGCHEST/CERT',
        studentIdCardPrefix: 'RIG-ID',
        includeYear: true,
        nextSequence: 1001
      },
      updatedBy: 'System Initialization',
      updatedAt: new Date().toISOString()
    };
    modified = true;
  }

  if (!Array.isArray(db.documentTemplates) || db.documentTemplates.length === 0) {
    const now = new Date().toISOString();
    const mkTpl = (
      id: string,
      documentType: DocumentTemplateRecord['documentType'],
      name: string,
      description: string,
      content: Omit<DocumentTemplateRecord['content'], 'version' | 'savedBy' | 'savedAt'>
    ): DocumentTemplateRecord => {
      const v1 = {
        ...content,
        version: 1,
        savedBy: 'System Initialization',
        savedAt: now,
        changeNote: 'Initial RICHEST official template baseline'
      };
      return {
        id,
        documentType,
        name,
        description,
        status: 'published',
        isDefault: true,
        currentVersion: 1,
        publishedVersion: 1,
        content: v1,
        versions: [v1],
        createdBy: 'System Initialization',
        createdAt: now,
        updatedAt: now
      };
    };

    db.documentTemplates = [
      mkTpl(
        'tpl-adm-default',
        'admission_letter',
        'Official RICHEST Admission Offer Letter',
        'Modernized A4 official admission letter preserving the college sample clauses and academic board seal.',
        {
          title: 'OFFICIAL OFFER OF PROVISIONAL ADMISSION',
          headerSubtitle: 'OFFICE OF THE REGISTRAR • CENTRAL ADMISSIONS DIRECTORATE',
          subjectHeading: 'OFFER OF PROVISIONAL ADMISSION',
          introText:
            'I am pleased to inform you that following your satisfactory performance in the College Entrance Screening Exercise, the Academic Board of Hajiya Rakiya Gerawa College of Health Science and Technology, Kano State, Nigeria has approved your provisional admission into the programme specified below:',
          bodyClauses: [
            '1. Satisfactory verification of original O-Level academic credentials (WAEC/NECO/NABTEB with credit passes in English Language, Mathematics, Biology, Chemistry, and Physics in not more than two sittings).',
            '2. Production of a valid Certificate of Medical Fitness from an accredited government health facility.',
            '3. Prompt payment of the prescribed Institutional Acceptance and Registration Fees via the College Portal and reporting to the Admissions Office with original credentials, birth certificate/declaration of age, and state of origin certificate for final clearance.'
          ],
          footerNote: 'Issued strictly on the authority of the Academic Board, RGCHEST Kano.',
          accentColor: '#062E22',
          showQrCode: true,
          showPassportPhoto: false,
          showOfficialStamp: true,
          showSecondarySignature: false
        }
      ),
      mkTpl(
        'tpl-sor-default',
        'statement_of_results',
        'Official Statement of Academic Results',
        'Verifiable A4 Statement of Results powered exclusively by approved institutional result entries.',
        {
          title: 'OFFICIAL STATEMENT OF ACADEMIC RESULTS',
          headerSubtitle: 'EXAMINATIONS & ACADEMIC RECORDS UNIT • OFFICE OF THE REGISTRAR',
          subjectHeading: 'CERTIFIED ACADEMIC PERFORMANCE TRANSCRIPT SLIP',
          introText:
            'This is to certify that the candidate whose particulars and approved examination records appear below is a bonafide student of Hajiya Rakiya Gerawa College of Health Science and Technology, Kano.',
          bodyClauses: [
            'All grades, credit units, and scores reflected herein are drawn strictly from Senate/Academic Board approved records.',
            'Any alteration, erasure, or unverified reproduction renders this statement null and void.'
          ],
          footerNote: 'Authentic only when verified online via the Official Verification Portal with raised seal.',
          accentColor: '#062E22',
          showQrCode: true,
          showPassportPhoto: true,
          showOfficialStamp: true,
          showSecondarySignature: false
        }
      ),
      mkTpl(
        'tpl-cert-default',
        'school_certificate',
        'Official Academic Qualification Certificate',
        'Formal A4 institutional certificate bearing Provost & Registrar dual attestation and serial verification.',
        {
          title: 'COLLEGE CERTIFICATE OF QUALIFICATION',
          headerSubtitle: 'BY AUTHORITY OF THE GOVERNING COUNCIL & ACADEMIC BOARD',
          subjectHeading: 'THIS IS TO CERTIFY THAT',
          introText:
            'Having completed the prescribed course of study and satisfied all institutional, clinical, and examination requirements of Hajiya Rakiya Gerawa College of Health Science and Technology, Kano, is hereby awarded the qualification specified below:',
          bodyClauses: [
            'Conferred with all rights, privileges, and professional responsibilities appertaining to this qualification.'
          ],
          footerNote: 'Verify certificate authenticity using the serial reference or QR code.',
          accentColor: '#062E22',
          showQrCode: true,
          showPassportPhoto: false,
          showOfficialStamp: true,
          showSecondarySignature: true
        }
      ),
      mkTpl(
        'tpl-id-default',
        'student_id_card',
        'Official Student Smart Identity Card (Front & Back)',
        'Standard CR-80 landscape institutional student ID layout with biometric photo, serial number, and QR verification.',
        {
          title: 'STUDENT IDENTITY CARD',
          headerSubtitle: 'HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE & TECHNOLOGY',
          subjectHeading: 'OFFICIAL STUDENT PASS',
          introText: 'This card remains the property of RGCHEST Kano and is non-transferable.',
          bodyClauses: [
            '1. Must be presented upon request during CBT Examinations, Clinical Hospital Rotations, and Campus Access Checks.',
            '2. If found, please return to the Office of the Registrar, Plot 14-22 Gerawa Health Sciences Complex, Kano.'
          ],
          footerNote: 'Knowledge For Serving Humanity',
          accentColor: '#062E22',
          showQrCode: true,
          showPassportPhoto: true,
          showOfficialStamp: false,
          showSecondarySignature: false
        }
      )
    ];
    modified = true;
  }

  if (!Array.isArray(db.generatedDocuments)) {
    db.generatedDocuments = [];
    modified = true;
  }

  // Batch 7: Non-destructively hydrate missing institutional configuration sub-objects
  if (db.settings) {
    if (!db.settings.abbreviation) {
      db.settings.abbreviation = 'RICHEST';
      modified = true;
    }
    if (!db.settings.mission) {
      db.settings.mission =
        'To provide world-class, accessible, and practical healthcare education through cutting-edge simulation technologies, rigorous clinical practicum, and dedicated faculty, preparing certified health champions equipped to transform public health systems.';
      modified = true;
    }
    if (!db.settings.vision) {
      db.settings.vision =
        'To be the foremost center of excellence in healthcare workforce training, clinical research, and community health development in Northern Nigeria.';
      modified = true;
    }
    if (!db.settings.branding) {
      db.settings.branding = {
        primaryColor: '#062E22',
        secondaryColor: '#10B981',
        dashboardTheme: 'forest_green_light',
        watermarkText: 'RGCHEST KANO OFFICIAL RECORD',
        showWatermark: false,
        headerStyle: 'forest_bar',
        footerTagline: 'Knowledge For Serving Humanity — Accredited Health Education Institution',
        portalIdentityName: 'RICHEST Portal & Academic Management System'
      };
      modified = true;
    }
    if (!db.settings.academicSettings) {
      db.settings.academicSettings = {
        registrationStartDate: '',
        registrationEndDate: '',
        examPeriodStartDate: '',
        examPeriodEndDate: '',
        calendarSummaryNote: 'Academic calendar dates follow Governing Council approvals.'
      };
      modified = true;
    }
    if (!db.settings.admissionSettings) {
      db.settings.admissionSettings = {
        applicationStartDate: '',
        applicationEndDate: '',
        generalRequirements:
          'Five (5) O-Level credits in English Language, Mathematics, Biology, Chemistry, and Physics (WAEC/NECO/NABTEB) in not more than two sittings unless programme rules specify otherwise.',
        defaultConditions:
          'Provisional admission is subject to credential verification, medical fitness clearance, and formal registration before closing date.',
        approvalWorkflow: 'admissions_officer_then_registrar',
        admissionAnnouncement: ''
      };
      modified = true;
    }
    if (!db.settings.cbtSettings) {
      db.settings.cbtSettings = {
        defaultDurationMinutes: 60,
        defaultNavigationRule: 'free',
        defaultRandomizeQuestions: true,
        defaultRandomizeOptions: true,
        defaultAutoSubmitOnTimeout: true,
        defaultResultVisibility: 'after_close',
        defaultInstructions:
          'Read every question carefully. Do not refresh the browser or open external tabs during active examination sessions.',
        onlineEnabled: true,
        offlineSyncEnabled: true,
        offlineSyncIntervalMinutes: 5
      };
      modified = true;
    }
    if (!db.settings.resultsSettings) {
      db.settings.resultsSettings = {
        approvalWorkflow: 'lecturer_hod_exam_publish',
        defaultPublishedVisibleToStudents: true,
        resultSheetHeaderNote: 'Official Senate/Academic Board Approved Result Record',
        includeGradeBreakdownOnSheet: true,
        showRankOrStanding: false
      };
      modified = true;
    }
    if (!db.settings.notificationSettings) {
      db.settings.notificationSettings = {
        systemAnnouncementEnabled: true,
        admissionNotificationsEnabled: true,
        examAnnouncementsEnabled: true,
        resultPublicationAlertsEnabled: true,
        adminAlertsEnabled: true,
        maintenanceAnnouncementsEnabled: true,
        bannerAnnouncement: '',
        maintenanceNotice: ''
      };
      modified = true;
    }
  }

  if (!Array.isArray(db.systemSettingsVersions) || db.systemSettingsVersions.length === 0) {
    db.systemSettingsVersions = [
      {
        id: 'cfg-v1-baseline',
        version: 1,
        section: 'Baseline Configuration',
        summary: 'Initial verified RICHEST institutional configuration snapshot',
        changeNote: 'System initialization baseline',
        savedBy: 'System Initialization',
        savedByRole: 'super_admin',
        savedAt: new Date().toISOString(),
        snapshot: {
          settings: JSON.parse(JSON.stringify(db.settings)),
          featureFlags: JSON.parse(JSON.stringify(db.featureFlags || initialFeatureFlags)),
          documentBranding: db.documentBranding ? JSON.parse(JSON.stringify(db.documentBranding)) : undefined,
          homepageConfig: db.homepageConfig ? JSON.parse(JSON.stringify(db.homepageConfig)) : undefined,
          navigationMenus: db.navigationMenus ? JSON.parse(JSON.stringify(db.navigationMenus)) : undefined
        }
      }
    ];
    modified = true;
  }

  if (!Array.isArray(db.databaseBackups)) {
    db.databaseBackups = [];
    modified = true;
  }
  if (!db.backupPolicy) {
    db.backupPolicy = {
      autoBackupEnabled: true,
      scheduleIntervalHours: 24,
      retentionCount: 15,
      retentionDays: 30,
      encryptBackups: true,
      includeStorageMetadata: true,
      notifyOnFailure: true
    };
    modified = true;
  }
  if (!Array.isArray(db.databaseRestoreHistory)) {
    db.databaseRestoreHistory = [];
    modified = true;
  }
  if (!Array.isArray(db.storageBuckets) || db.storageBuckets.length === 0) {
    db.storageBuckets = [
      {
        key: 'student_photographs',
        label: 'Student Photographs',
        description: 'Official student passport portraits used across SIMS, ID cards, and exam verification.',
        accessLevel: 'authenticated_portal',
        allowUpload: true,
        allowDelete: false
      },
      {
        key: 'admission_documents',
        label: 'Admission Documents',
        description: 'Applicant credentials, screening records, and official provisional admission PDFs.',
        accessLevel: 'private_super_admin',
        allowUpload: true,
        allowDelete: false
      },
      {
        key: 'result_documents',
        label: 'Result Documents',
        description: 'Academic Board statements of results, transcripts, and verified examination sheets.',
        accessLevel: 'private_super_admin',
        allowUpload: true,
        allowDelete: false
      },
      {
        key: 'payment_receipts',
        label: 'Payment Receipts',
        description: 'Bursary fee payment receipts and invoice settlement confirmations.',
        accessLevel: 'private_super_admin',
        allowUpload: true,
        allowDelete: false
      },
      {
        key: 'institutional_media',
        label: 'Institutional & Portal Media',
        description: 'Official school seals, branding logos, press photography, and general portal files.',
        accessLevel: 'public_read_only',
        allowUpload: true,
        allowDelete: true
      }
    ];
    modified = true;
  }
  if (!Array.isArray(db.storageFiles)) {
    db.storageFiles = [];
    modified = true;
  }
  if (!Array.isArray(db.cbtSyncHistory)) {
    db.cbtSyncHistory = [];
    modified = true;
  }
  if (!Array.isArray(db.databaseMigrations) || db.databaseMigrations.length === 0) {
    const baseTime = '2025-01-01T08:00:00.000Z';
    db.databaseMigrations = [
      {
        id: 'mig-001',
        version: '001',
        name: 'core_institutional_schema',
        appliedAt: baseTime,
        status: 'Applied',
        summary: 'Initialized core faculties, departments, programmes, users, students, results, and settings.'
      },
      {
        id: 'mig-002',
        version: '002',
        name: 'cpanel_rbac_and_permissions',
        appliedAt: baseTime,
        status: 'Applied',
        summary: 'Added 7 administrative role definitions and 16 granular permission categories.'
      },
      {
        id: 'mig-003',
        version: '003',
        name: 'student_academic_governance',
        appliedAt: baseTime,
        status: 'Applied',
        summary: 'Added academic levels, academic sessions, registration oversight, and duplicate guards.'
      },
      {
        id: 'mig-004',
        version: '004',
        name: 'cbt_question_bank_and_sync',
        appliedAt: baseTime,
        status: 'Applied',
        summary: 'Added CBT exam categories, question bank, monitoring sessions, and offline package sync.'
      },
      {
        id: 'mig-005',
        version: '005',
        name: 'results_grading_and_corrections',
        appliedAt: baseTime,
        status: 'Applied',
        summary: 'Added official grading policy, Board approval workflow, and immutable result correction logs.'
      },
      {
        id: 'mig-006',
        version: '006',
        name: 'document_studio_and_verification',
        appliedAt: baseTime,
        status: 'Applied',
        summary: 'Added A4 templates, institutional document branding, and public verification registry.'
      },
      {
        id: 'mig-007',
        version: '007',
        name: 'system_settings_versioning',
        appliedAt: baseTime,
        status: 'Applied',
        summary: 'Added versioned configuration snapshots, module controls, and safe settings rollback.'
      },
      {
        id: 'mig-008',
        version: '008',
        name: 'database_storage_and_backup_control',
        appliedAt: new Date().toISOString(),
        status: 'Applied',
        summary: 'Added encrypted backup governance, isolated restore sandbox, protected storage buckets, and CBT sync logs.'
      }
    ];
    modified = true;
  }

  if (!db.securityPolicy) {
    db.securityPolicy = {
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
      updatedBy: 'system'
    };
    modified = true;
  }

  if (!Array.isArray(db.securityAlerts)) {
    db.securityAlerts = [];
    modified = true;
  }

  if (
    Array.isArray(db.databaseMigrations) &&
    !db.databaseMigrations.some((m) => m.id === 'mig-009')
  ) {
    db.databaseMigrations.push({
      id: 'mig-009',
      version: '009',
      name: 'security_audit_and_rbac_v2',
      appliedAt: new Date().toISOString(),
      status: 'Applied',
      summary:
        'Expanded RBAC to 9 roles x 9 granular permissions, added persistent security alerts, security policy governance, and lockout telemetry.'
    });
    modified = true;
  }

  if (
    Array.isArray(db.databaseMigrations) &&
    !db.databaseMigrations.some((m) => m.id === 'mig-010') &&
    Array.isArray(db.rolesAndPermissions)
  ) {
    const newBatch9Suffixes = ['.publish', '.export', '.print', '.manage'];
    for (const seeded of seededRoles) {
      if (seeded.role === 'student') continue;
      const existing = db.rolesAndPermissions.find((r) => r.role === seeded.role);
      if (existing && Array.isArray(existing.permissions)) {
        const currentSet = new Set(existing.permissions);
        for (const perm of seeded.permissions) {
          if (newBatch9Suffixes.some((sfx) => perm.endsWith(sfx))) {
            currentSet.add(perm);
          }
        }
        existing.permissions = Array.from(currentSet);
      }
    }
    db.databaseMigrations.push({
      id: 'mig-010',
      version: '010',
      name: 'rbac_9_actions_sync',
      appliedAt: new Date().toISOString(),
      status: 'Applied',
      summary:
        'Synced new Batch 9 granular permission actions (.publish, .export, .print, .manage) into existing administrative role baselines.'
    });
    modified = true;
  }

  if (!Array.isArray(db.systemErrors)) {
    db.systemErrors = [];
    modified = true;
  }
  if (!Array.isArray(db.maintenanceHistory)) {
    db.maintenanceHistory = [];
    modified = true;
  }
  if (!Array.isArray(db.systemNotifications)) {
    db.systemNotifications = [];
    modified = true;
  }
  if (!Array.isArray(db.performanceSnapshots)) {
    db.performanceSnapshots = [];
    modified = true;
  }
  if (!db.integrationToggles || typeof db.integrationToggles !== 'object') {
    db.integrationToggles = {};
    modified = true;
  }

  if (
    Array.isArray(db.databaseMigrations) &&
    !db.databaseMigrations.some((m) => m.id === 'mig-011')
  ) {
    db.databaseMigrations.push({
      id: 'mig-011',
      version: '011',
      name: 'system_health_integrations_qa',
      appliedAt: new Date().toISOString(),
      status: 'Applied',
      summary:
        'Added persistent system error tracking, performance snapshot history, maintenance window audit history, and system notification read tracking.'
    });
    modified = true;
  }

  return modified;
}

export function getDatabase(): DatabaseSchema {
  if (dbInstance) {
    if (hydrateMissingCPanelEntities(dbInstance)) {
      saveDatabase();
    }
    return dbInstance;
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      dbInstance = JSON.parse(raw);
      if (hydrateMissingCPanelEntities(dbInstance!)) {
        saveDatabase();
      }
      return dbInstance!;
    }
  } catch (err) {
    console.error('Error reading database file, initializing seed data:', err);
  }

  // Initialize fresh seed data
  dbInstance = getInitialData();
  saveDatabase();
  return dbInstance;
}

export function saveDatabase(): void {
  if (!dbInstance) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(dbInstance, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving database to file:', err);
  }
}

export function getDatabaseFilePath(): string {
  return DB_FILE;
}

export function replaceDatabaseContents(nextData: DatabaseSchema): DatabaseSchema {
  dbInstance = nextData;
  hydrateMissingCPanelEntities(dbInstance);
  saveDatabase();
  return dbInstance;
}

export function resetDatabaseToDefault(): DatabaseSchema {
  dbInstance = getInitialData();
  saveDatabase();
  return dbInstance;
}

export function addAuditLog(
  userId: string,
  userName: string,
  userRole: string,
  action: string,
  module: string,
  details: string,
  ipAddress: string = '127.0.0.1',
  meta?: {
    result?: 'Success' | 'Failed' | 'Blocked';
    targetRecord?: string;
    deviceInfo?: string;
  }
): void {
  const db = getDatabase();
  const lower = action.toLowerCase();
  const inferredResult: 'Success' | 'Failed' | 'Blocked' =
    meta?.result ||
    (lower.includes('blocked') || lower.includes('denied') || lower.includes('unauthorized') || lower.includes('rejected')
      ? 'Blocked'
      : lower.includes('fail') || lower.includes('locked') || lower.includes('error')
        ? 'Failed'
        : 'Success');

  const newLog: AuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    userName,
    userRole,
    action,
    module,
    details,
    ipAddress,
    timestamp: new Date().toISOString(),
    result: inferredResult,
    ...(meta?.targetRecord ? { targetRecord: meta.targetRecord } : {}),
    ...(meta?.deviceInfo ? { deviceInfo: meta.deviceInfo } : {})
  };
  db.auditLogs.unshift(newLog);
  // Keep last 1000 logs
  if (db.auditLogs.length > 1000) {
    db.auditLogs.pop();
  }
  saveDatabase();
}

export function recordSecurityAlert(params: {
  type: SecurityAlertType;
  severity: SecurityAlertSeverity;
  title: string;
  description: string;
  accountIdentifier?: string;
  targetRecord?: string;
  ipAddress?: string;
}): SecurityAlertRecord {
  const db = getDatabase();
  if (!Array.isArray(db.securityAlerts)) {
    db.securityAlerts = [];
  }
  const alert: SecurityAlertRecord = {
    id: `alt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type: params.type,
    severity: params.severity,
    title: params.title,
    description: params.description,
    timestamp: new Date().toISOString(),
    ...(params.accountIdentifier ? { accountIdentifier: params.accountIdentifier } : {}),
    ...(params.targetRecord ? { targetRecord: params.targetRecord } : {}),
    ...(params.ipAddress ? { ipAddress: params.ipAddress } : {}),
    status: 'active'
  };
  db.securityAlerts.unshift(alert);
  if (db.securityAlerts.length > 200) {
    db.securityAlerts.pop();
  }
  saveDatabase();
  return alert;
}

