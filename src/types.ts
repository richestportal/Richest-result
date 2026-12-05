export type UserRole =
  | 'super_admin'
  | 'provost'
  | 'registrar'
  | 'bursar'
  | 'exam_officer'
  | 'admission_officer'
  | 'hod'
  | 'lecturer'
  | 'clinical_supervisor'
  | 'librarian'
  | 'student'
  | 'applicant';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  phoneNumber?: string;
  departmentId?: string;
  passportUrl?: string;
  isActive: boolean;
  lastLogin?: string;
  updatedAt?: string;
  createdAt: string;
}

export interface Faculty {
  id: string;
  code: string;
  name: string;
  description: string;
  deanName: string;
}

export interface Department {
  id: string;
  facultyId: string;
  code: string;
  name: string;
  hodName: string;
  hodEmail?: string;
  description?: string;
  status?: 'active' | 'inactive';
  isActive?: boolean;
  faculty?: string;
}

export interface Programme {
  id: string;
  departmentId: string;
  facultyId: string;
  code: string;
  name: string;
  degreeType: 'Diploma' | 'Higher Diploma' | 'ND' | 'HND' | 'BNSc' | 'Certificate' | string;
  degree?: string;
  durationYears: number;
  duration?: string;
  annualFee: number;
  acceptanceFee: number;
  totalTuition?: number;
  requirements?: string[];
  admissionRequirements: string[];
  isActive: boolean;
  description: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  creditUnits: number;
  credits?: number;
  departmentId: string;
  programmeId: string;
  level: number; // 100, 200, 300, 400
  semester: 1 | 2;
  courseType: 'Core' | 'Elective' | 'General' | 'Clinical' | 'Practical' | string;
  isElective?: boolean;
  lecturerId?: string;
  lecturerName?: string;
  instructorName?: string;
  description?: string;
}

export type PaymentTransaction = {
  id: string;
  studentId: string;
  studentName?: string;
  matricNumber?: string;
  receiptNumber: string;
  item: string;
  amount: number;
  method: string;
  reference: string;
  date: string;
  status: string;
};

export type ClinicalLogbookEntry = {
  id: string;
  studentId: string;
  studentName?: string;
  matricNumber?: string;
  hospital: string;
  ward: string;
  procedureName: string;
  patientAgeCategory: string;
  reflectionNotes: string;
  date: string;
  verifiedBySupervisor: boolean;
  supervisorName?: string;
};

export type CBTResult = {
  examId: string;
  studentId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  date: string;
  totalMarks?: number;
};

export interface Student {
  id: string;
  userId: string;
  matricNumber: string;
  applicationNumber?: string;
  fullName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  dob?: string;
  dateOfBirth?: string;
  stateOfOrigin?: string;
  lga?: string;
  nationality?: string;
  address?: string;
  passportUrl?: string;
  facultyId?: string;
  departmentId?: string;
  programmeId: string;
  programme?: string;
  level: number;
  session?: string;
  currentSemester?: 1 | 2;
  cgpa: number;
  gpa?: number;
  academicStatus?: 'Excellent' | 'Good Standing' | 'Probation' | 'At Risk' | 'Graduating' | 'Graduated' | string;
  isFeeCleared?: boolean;
  isRegistered?: boolean;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  bloodGroup?: string;
  genotype?: string;
  indexingNumber?: string;
  academicStanding?: string;
  academicSession?: string;
  department?: string;
  status?: 'Active' | 'Suspended' | 'Graduated' | 'Withdrawn' | string;
  currentSession?: string;
  totalCreditsEarned?: number;
  admissionYear?: number;
  firstName?: string;
  lastName?: string;
  otherNames?: string;
  phoneNumber?: string;
  isActive?: boolean;
  isSuspended?: boolean;
  nin?: string;
  isGraduated?: boolean;
}

export interface Staff {
  id: string;
  userId: string;
  staffId: string;
  fullName: string;
  email: string;
  phone: string;
  phoneNumber?: string;
  departmentId?: string;
  designation: string;
  qualification: string;
  specialization?: string;
  passportUrl?: string;
  avatarUrl?: string;
  rank?: string;
  employmentDate?: string;
  assignedCourseIds?: string[];
  department?: string;
  role?: string;
  isActive?: boolean;
  assignedCourses?: string[];
  title?: string;
  firstName?: string;
  lastName?: string;
}

export interface OLevelSubject {
  subject: string;
  grade: string;
}

export interface UploadedDoc {
  id?: string;
  type: string;
  name: string;
  url: string;
  uploadedAt: string;
  status: 'pending' | 'verified' | 'rejected';
  size?: string;
  reviewNotes?: string;
}

export interface Applicant {
  id: string;
  userId: string;
  applicationNumber: string;
  fullName: string;
  surname?: string;
  firstName?: string;
  middleName?: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female';
  dob: string;
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  stateOfOrigin: string;
  lga: string;
  nationality: string;
  placeOfBirth?: string;
  address: string;
  passportUrl: string;
  departmentId?: string;
  programmeId: string;
  firstChoiceProgrammeId?: string;
  secondChoiceProgrammeId?: string;
  secondChoiceDepartmentId?: string;
  preferredSession: string;
  studyMode: 'Full Time' | 'Part Time' | 'Weekend';
  previousSchool: string;
  secondarySchoolAddress?: string;
  qualification: string;
  examType: 'WAEC' | 'NECO' | 'NABTEB' | 'JAMB';
  examNumber: string;
  examYear: string;
  oLevelSubjects: OLevelSubject[];
  multiExamRecords?: Array<{
    id: string;
    examType: string;
    examNumber: string;
    examYear: string;
    schoolName: string;
    subjects: OLevelSubject[];
  }>;
  nextOfKinName?: string;
  nextOfKinRelationship?: string;
  nextOfKinPhone?: string;
  nextOfKinEmail?: string;
  nextOfKinAddress?: string;
  nextOfKinState?: string;
  nextOfKinLga?: string;
  uploadedDocs: UploadedDoc[];
  status: 'draft' | 'submitted' | 'under_review' | 'document_verified' | 'shortlisted' | 'admitted' | 'rejected' | 'registered';
  admissionStatusDetail?: 'Application Submitted' | 'Under Review' | 'Shortlisted' | 'Admitted' | 'Not Admitted' | 'Admission Offered' | 'Admission Accepted';
  isLocked?: boolean;
  profileCompletion?: number;
  applicationFeePaid: boolean;
  applicationFeeRef?: string;
  acceptanceFeePaid?: boolean;
  acceptanceFeeRef?: string;
  admissionLetterUrl?: string;
  admittedProgrammeId?: string;
  assignedMatricNumber?: string;
  admissionRemark?: string;
  verificationCode?: string;
  reviewNotes?: string;
  firstChoice?: string;
  secondChoice?: string;
  admittedAt?: string;
  createdAt: string;
  submittedAt?: string;
  lastUpdated?: string;
}

export interface CourseRegistration {
  id: string;
  studentId: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  session: string;
  semester: 1 | 2;
  level: number;
  status: 'approved' | 'pending' | 'dropped';
  registeredAt: string;
}

export interface Result {
  id: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  session: string;
  semester: 1 | 2;
  level: number;
  caScore: number; // 0 - 30 (or 40)
  practicalScore?: number; // 0 - 10
  examScore: number; // 0 - 60 (or 70)
  totalScore: number; // 0 - 100
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'AB' | 'BC' | 'CD' | string;
  gradePoint: number; // 5, 4, 3, 2, 1, 0
  qualityPoint: number; // creditUnits * gradePoint
  status: 'draft' | 'submitted' | 'hod_approved' | 'exam_approved' | 'published';
  lecturerId: string;
  lecturerName: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface FeeItem {
  name: string;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  session: string;
  semester: 1 | 2;
  title: string;
  items: FeeItem[];
  totalAmount: number;
  amountPaid: number;
  balance: number;
  status: 'unpaid' | 'partial' | 'paid';
  dueDate: string;
  amount?: number;
  createdAt: string;
}

export interface Payment {
  id: string;
  transactionRef: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  invoiceId: string;
  invoiceTitle: string;
  amount: number;
  paymentMethod: 'Paystack' | 'Flutterwave' | 'Remita' | 'Bank Transfer' | 'Direct Debit';
  status: 'successful' | 'pending' | 'failed';
  receiptNumber: string;
  channelReference: string;
  transactionReference?: string;
  purpose?: string;
  paymentDate?: string;
  paidAt: string;
}

export interface CBTQuestion {
  id: string;
  questionText: string;
  questionType: 'multiple_choice' | 'true_false';
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  marks?: number;
}

export interface CBTExam {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  instructions: string;
  durationMinutes: number;
  totalQuestions: number;
  passMarkPercentage: number;
  passPercentage?: number;
  startDate: string;
  endDate: string;
  isPublished: boolean;
  questions: CBTQuestion[];
  createdBy: string;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  startedAt: string;
  submittedAt?: string;
  answers: { questionId: string; selectedOption: number }[];
  score: number;
  percentage: number;
  totalQuestions: number;
  passed: boolean;
  status: 'in_progress' | 'submitted' | 'timed_out';
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  lecturerId: string;
  lecturerName: string;
  date: string;
  type: 'Lecture' | 'Practical' | 'Clinical';
  topic: string;
  attendees: {
    studentId: string;
    studentName: string;
    matricNumber: string;
    status: 'present' | 'absent' | 'late' | 'excused';
    markedAt: string;
  }[];
}

export interface ClinicalFacility {
  id: string;
  name: string;
  type: 'Teaching Hospital' | 'Specialist Hospital' | 'General Hospital' | 'Primary Health Centre';
  location: string;
  state: string;
  wards: string[];
  supervisorName: string;
  contactPhone: string;
  capacity: number;
  description: string;
}

export interface ClinicalPosting {
  id: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  programmeName: string;
  facilityId: string;
  facilityName: string;
  ward: string;
  supervisorName: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'active' | 'completed';
  grade?: string;
  supervisorRemarks?: string;
  completionScore?: number;
}

export interface PracticalPostingItem {
  id: string;
  sn: number;
  studentName: string;
  registrationNo: string;
  address: string;
  facilityType?: string;
  localGovernment: string;
  level: number;
  programme: string;
  academicSession: string;
  institutionName: string;
  supervisorName?: string;
  supervisorPhone?: string;
  startDate?: string;
  endDate?: string;
  status: 'assigned' | 'in_progress' | 'completed';
  notes?: string;
}

export interface ClinicalLog {
  id: string;
  postingId: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  facilityName: string;
  ward: string;
  procedureName: string;
  patientAgeGender: string;
  date: string;
  skillsAcquired: string;
  reflectionNotes: string;
  supervisorSignoff: 'pending' | 'approved' | 'rejected';
  supervisorFeedback?: string;
  signedBy?: string;
  signedAt?: string;
}

export interface CompetencyItem {
  id: string;
  category: string;
  name: string;
  description: string;
  targetCount: number;
}

export interface StudentCompetencyProgress {
  competencyId: string;
  completedCount: number;
  status: 'not_started' | 'learning' | 'competent' | 'verified';
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  courseCode: string;
  courseTitle: string;
  lecturerName: string;
  venue: string;
  level: number;
  programmeId: string;
  programmeName: string;
  type: 'Lecture' | 'Practical' | 'Clinical';
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  locationShelf: string;
  coverUrl?: string;
  digitalUrl?: string;
}

export interface LibraryLoan {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
}

export interface TranscriptRecord {
  id: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  programme: string;
  department: string;
  faculty: string;
  verificationCode: string;
  issuedAt: string;
  cgpa: number;
  academicStanding: string;
  destination: string;
  status: 'processing' | 'approved' | 'issued';
  registrarName: string;
}

export interface Notification {
  id: string;
  userId: string; // or 'all' | 'all_students' | 'all_staff'
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'urgent';
  isRead: boolean;
  createdAt: string;
}

export interface InternalMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  receiverId: string;
  receiverName: string;
  subject: string;
  body: string;
  isRead: boolean;
  sentAt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: 'Academic' | 'Admission' | 'Campus' | 'Clinical' | 'Announcement' | string;
  author: string;
  publishDate: string;
  imageUrl: string;
  isFeatured: boolean;
  status?: 'published' | 'draft' | 'unpublished' | 'archived' | 'trashed';
  tags?: string[];
  excerpt?: string;
  seoTitle?: string;
  seoDescription?: string;
  lastUpdated?: string;
  views?: number;
  readingTimeMinutes?: number;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  category: string;
  isPublic: boolean;
  status?: 'published' | 'draft' | 'archived';
  imageUrl?: string;
  registrationUrl?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  date: string;
  priority: 'normal' | 'high' | 'urgent';
  targetAudience: 'all' | 'students' | 'staff' | 'applicants';
  category?: 'Academic' | 'Admission' | 'Clinical' | 'Examination' | 'Bursary' | 'Emergency' | 'General';
  referenceNo?: string;
  issuedBy?: string;
  actionUrl?: string;
  actionLabel?: string;
  isPinned?: boolean;
  content?: string;
  publishedAt?: string;
  isActive?: boolean;
  audience?: string;
}

export interface AcademicCalendarItem {
  id: string;
  title: string;
  session: string;
  semester: 1 | 2;
  startDate: string;
  endDate: string;
  category: 'Admission' | 'Registration' | 'Lectures' | 'Revision' | 'Examination' | 'Clinical Posting' | 'Break';
  description: string;
}

export interface AuditLog {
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

export interface SystemSettings {
  institutionName: string;
  shortName: string;
  motto: string;
  address: string;
  state: string;
  email: string;
  phone: string;
  website: string;
  currentSession: string;
  currentSemester: 1 | 2;
  admissionOpen: boolean;
  courseRegistrationOpen: boolean;
  isAdmissionOpen?: boolean;
  isCourseRegistrationOpen?: boolean;
  cbtActive: boolean;
  matricFormat: string;
  appNumberFormat: string;
  currency: string;
  provostName: string;
  provostTitle: string;
  registrarName: string;
  bursarName: string;
  gradingScale: {
    grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'AB' | 'BC' | 'CD' | string;
    minScore: number;
    maxScore: number;
    gradePoint: number;
    description: string;
  }[];
}

export interface ExamScheduleItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  department: string;
  level: number;
  semester: 1 | 2;
  session: string;
  examDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  invigilator: string;
  format: 'CBT (Computer Based)' | 'Written / Theory' | 'Clinical OSCE / Practical' | 'Viva Voce';
  capacity: number;
  seatRange: string;
  instructions: string[];
}

export interface LibraryResource {
  id: string;
  title: string;
  authors: string[];
  category: 'Nursing Sciences' | 'Midwifery & Obstetrics' | 'Medical Laboratory Science' | 'Community Health' | 'Pharmacy & Pharmacology' | 'WHO Guidelines' | 'Research Theses' | 'Past Exam Papers';
  publicationYear: number;
  journalOrPublisher: string;
  abstract: string;
  doi?: string;
  isbn?: string;
  fileFormat: 'PDF' | 'EPUB' | 'HTML';
  fileSize: string;
  accessLevel: 'Open Access' | 'Student & Staff' | 'Staff Only';
  downloadsCount: number;
  tags: string[];
  featured?: boolean;
}

export interface StaffDirectoryMember {
  id: string;
  staffId: string;
  fullName: string;
  title: string;
  rank: string;
  department: string;
  faculty: string;
  email: string;
  phone: string;
  officeLocation: string;
  specialization: string;
  qualifications: string[];
  bio: string;
  consultationHours: string;
  coursesTaught: string[];
  publicationsCount: number;
  avatarUrl?: string;
  status: 'Active' | 'On Sabbatical' | 'Clinical Rotation';
}

export interface TranscriptApplication {
  id: string;
  trackingNumber: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  programme: string;
  department: string;
  graduationYear: string;
  destinationInstitution: string;
  destinationAddress: string;
  destinationCountry: string;
  recipientEmail: string;
  referenceNumber?: string; // e.g. WES Reference #
  deliveryMode: 'electronic' | 'domestic_courier' | 'international_courier' | 'pickup';
  purpose: 'Postgraduate Admission' | 'WES / Credential Evaluation' | 'Employment' | 'Licensing & Board Certification' | 'Personal Records';
  amount: number;
  rrrNumber: string;
  bursaryStatus: 'unpaid' | 'paid' | 'verified';
  bursaryVerifiedAt?: string;
  status: 'submitted' | 'bursary_verified' | 'registry_audit' | 'certified' | 'dispatched';
  createdAt: string;
  updatedAt: string;
  courierTrackingCode?: string;
  courierProvider?: string;
  digitalVerificationCode?: string;
  estimatedDeliveryDate?: string;
}

export interface CourseModuleProgress {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  syllabusCoveredPercent: number;
  ca1Score: number; // /20
  ca2Score: number; // /20
  practicalSessionsAttended: number;
  practicalSessionsTotal: number;
  clinicalHoursLogged: number;
  clinicalHoursRequired: number;
  attendancePercent: number;
  currentEstimatedGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  lecturerName: string;
}

export interface StudentAssignment {
  id: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  description: string;
  dueDate: string;
  points: number;
  status: 'pending' | 'submitted' | 'graded' | 'overdue';
  gradeScore?: number;
  lecturerRemarks?: string;
  submissionDate?: string;
  attachmentFileName?: string;
}

export interface RemitaInvoiceData {
  rrr: string;
  orderId: string;
  serviceType: string;
  payerName: string;
  payerEmail: string;
  payerPhone: string;
  matricOrAppNumber?: string;
  description: string;
  amount: number;
  fee: number;
  totalAmount: number;
  status: 'PAID' | 'PENDING' | 'FAILED';
  channel?: string;
  paymentDate?: string;
  transactionRef?: string;
  bankName?: string;
  authorizationCode?: string;
}

export interface CalendarEventDetail {
  id: string;
  title: string;
  session: string;
  semester: 1 | 2;
  category: 'Lectures' | 'Registration' | 'Admission' | 'Exams' | 'Clinicals' | 'Holidays' | 'Ceremonies' | 'Senate';
  startDate: string;
  endDate: string;
  time?: string;
  venue?: string;
  description: string;
  targetAudience: string;
  isHoliday?: boolean;
  color: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'announcement' | 'portal_alert' | 'deadline';
  category: 'academic' | 'admission' | 'finance' | 'clinical' | 'exam' | 'facilities' | 'system';
  date: string;
  timeAgo: string;
  isRead: boolean;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  targetRole?: 'all' | 'students' | 'staff' | 'applicants';
  actionLabel?: string;
  actionView?: string;
  dueDate?: string;
}

// ================= ALUMNI CONNECTION HUB =================
export interface AlumniStory {
  id: string;
  name: string;
  graduationYear: number;
  programme: string;
  department: string;
  currentRole: string;
  organization: string;
  location: string;
  photoUrl: string;
  testimonial: string;
  keyAchievements: string[];
  licensingCert: string;
  linkedInUrl?: string;
  mentorshipAvailable: boolean;
}

export interface AlumniCareerMilestone {
  id: string;
  title: string;
  metric: string;
  description: string;
  iconName: string;
  badgeText: string;
}

export interface JobPlacementResource {
  id: string;
  title: string;
  organization: string;
  location: string;
  employmentType: 'Full-Time' | 'Internship' | 'Clinical Residency' | 'Contract';
  programmeTarget: string[];
  salaryRange?: string;
  deadline: string;
  applicationLink: string;
  description: string;
  requirements: string[];
  isFeatured?: boolean;
}

export interface AlumniRegistrationForm {
  fullName: string;
  matricNumber: string;
  email: string;
  phone: string;
  graduationYear: number;
  programme: string;
  currentEmployer: string;
  jobTitle: string;
  cityCountry: string;
  willingToMentor: boolean;
  notes: string;
}

// ================= FACILITY & EQUIPMENT RESERVATION =================
export type FacilityCategory = 'library_study_room' | 'sports_facility' | 'laboratory_equipment';

export interface FacilityItem {
  id: string;
  name: string;
  category: FacilityCategory;
  location: string;
  capacityOrUnits: string;
  availableHours: string;
  equipmentSpecs?: string[];
  rules: string[];
  requiresApproval: boolean;
  imageUrl?: string;
  status: 'available' | 'maintenance' | 'busy';
}

export interface FacilityBooking {
  id: string;
  bookingCode: string;
  facilityId: string;
  facilityName: string;
  category: FacilityCategory;
  bookerName: string;
  bookerRole: 'Student' | 'Faculty / Staff';
  bookerId: string; // Matric or Staff ID
  bookerEmail: string;
  date: string;
  startTime: string;
  endTime: string;
  attendeesCount: number;
  purpose: string;
  status: 'Confirmed' | 'Pending Review' | 'Completed' | 'Cancelled';
  createdAt: string;
}

// ================= ANONYMOUS GRIEVANCE & SUGGESTION BOX =================
export type GrievanceCategory =
  | 'Academic & Lectures'
  | 'Hostel & Living Conditions'
  | 'Clinical Postings & Hospitals'
  | 'Bursary & Payments'
  | 'Campus Security & Clinic'
  | 'General Suggestion';

export interface StudentGrievance {
  id: string;
  ticketCode: string;
  category: GrievanceCategory;
  urgency: 'Routine' | 'Important' | 'Urgent / Safety';
  subject: string;
  details: string;
  suggestedSolution?: string;
  departmentScope?: string;
  status: 'Received' | 'Under Investigation' | 'Action Implemented' | 'Closed with Notice';
  createdAt: string;
  adminResponse?: string;
  adminResolvedAt?: string;
}

// ================= ATTENDANCE DASHBOARD & DISCREPANCY =================
export interface AttendanceSessionLog {
  id: string;
  date: string;
  topic: string;
  lecturerName: string;
  period: string; // e.g., '08:00 AM - 10:00 AM'
  status: 'Present' | 'Late' | 'Absent' | 'Excused (Medical)';
  venue: string;
  hasDiscrepancyFlag?: boolean;
}

export interface CourseAttendanceSummary {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  lecturerName: string;
  lecturesHeld: number;
  lecturesAttended: number;
  attendancePercent: number;
  isEligibleForExam: boolean; // Threshold 75%
  sessions: AttendanceSessionLog[];
}

export interface AttendanceDiscrepancyReport {
  id: string;
  ticketNumber: string;
  studentId: string;
  studentMatric: string;
  studentName: string;
  courseCode: string;
  sessionDate: string;
  claimedStatus: 'Present' | 'Excused';
  recordedStatus: 'Absent' | 'Late';
  reason: string;
  evidenceAttachment?: string;
  status: 'pending' | 'lecturer_verified' | 'rejected';
  lecturerRemark?: string;
  submittedAt: string;
}

// ================= FEE MANAGEMENT & LEDGER =================
export interface FeeCategoryItem {
  id: string;
  name: string;
  category: 'Tuition' | 'Clinical & Hospital Levy' | 'Lab & Consumables' | 'ICT & CBT Infrastructure' | 'Library & Courseware' | 'NMCN & Indexing' | 'Student Affairs & Dues';
  amount: number;
  isCompulsory: boolean;
  dueDate: string;
  isPaid: boolean;
  receiptNo?: string;
  paidDate?: string;
  transactionRef?: string;
  rrrNumber?: string;
  notes?: string;
}

export interface FeeInstallmentPlan {
  id: string;
  installmentName: string;
  percentage: number;
  amount: number;
  dueDate: string;
  status: 'paid' | 'overdue' | 'due_soon' | 'upcoming';
  receiptNo?: string;
  paidDate?: string;
}

export interface FeeLedgerSummary {
  studentId: string;
  studentName: string;
  matricNumber: string;
  academicSession: string;
  level: string;
  programme: string;
  totalBilled: number;
  totalPaid: number;
  outstandingBalance: number;
  overallStatus: 'Fully Cleared' | 'Partially Paid' | 'Outstanding';
  examClearanceIssued: boolean;
  clearanceBarcode: string;
  installments: FeeInstallmentPlan[];
  feeItems: FeeCategoryItem[];
}

// ================= ONLINE COURSE REGISTRATION =================
export interface RegisteredCourseItem {
  id: string;
  code: string;
  title: string;
  creditUnits: number;
  courseType: 'Core' | 'Elective' | 'General' | 'Clinical' | 'Practical';
  semester: 1 | 2;
  level: number;
  lecturerName: string;
  schedule: string;
  venue: string;
  prerequisiteCode?: string;
  prerequisiteMet: boolean;
  description?: string;
}

export interface CourseRegistrationRecord {
  id: string;
  registrationNumber: string;
  studentId: string;
  studentMatric: string;
  studentName: string;
  programmeName: string;
  departmentName: string;
  facultyName: string;
  level: number;
  academicSession: string;
  semester: 1 | 2;
  totalCreditUnits: number;
  maxAllowableUnits: number;
  minRequiredUnits: number;
  selectedCourseIds: string[];
  courses: RegisteredCourseItem[];
  advisorName: string;
  advisorEmail: string;
  advisorStatus: 'draft' | 'pending_advisor_review' | 'approved' | 'changes_requested';
  advisorRemarks?: string;
  advisorApprovedAt?: string;
  hodName: string;
  hodStatus: 'pending' | 'endorsed';
  hodEndorsedAt?: string;
  submittedAt?: string;
  isLateRegistration?: boolean;
}

// ================= PEER TUTORING PORTAL =================
export interface PeerTutorProfile {
  id: string;
  studentId: string;
  fullName: string;
  matricNumber: string;
  level: number;
  programme: string;
  cgpa: number;
  avatarUrl: string;
  bio: string;
  modulesTaught: {
    courseCode: string;
    courseTitle: string;
    gradeAchieved: string;
    verified: boolean;
  }[];
  rating: number;
  reviewsCount: number;
  sessionsCompleted: number;
  availabilitySchedule: string[];
  sessionFormats: ('1-on-1 In Person' | 'Group Study Room' | 'Virtual Meeting (Google Meet)')[];
  preferredVenues: string[];
  contactEmail: string;
  badge: 'Top Rated Tutor' | 'Distinction Scholar' | 'Clinical Ace' | 'Peer Mentor';
}

export interface PeerTutoringSession {
  id: string;
  bookingCode: string;
  tutorId: string;
  tutorName: string;
  tutorMatric: string;
  tutorAvatar?: string;
  studentId: string;
  studentName: string;
  studentMatric: string;
  courseCode: string;
  courseTitle: string;
  topic: string;
  date: string;
  timeSlot: string;
  format: '1-on-1 In Person' | 'Group Study Room' | 'Virtual Meeting (Google Meet)';
  venueOrLink: string;
  notes?: string;
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  ratingGiven?: number;
  feedback?: string;
}

// ================= AI COURSE RECOMMENDATIONS =================
export interface AiCourseRecommendation {
  id: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  category: 'Clinical Specialization' | 'Leadership & Health Mgmt' | 'Health Informatics & AI' | 'Emergency & Critical Care' | 'Maternal-Neonatal Focus';
  suitabilityScore: number; // 0 - 100%
  predictedGrade: 'A' | 'B+';
  projectedGpaBoost: number; // e.g. +0.08 CGPA
  matchReason: string;
  historicalCohortPassRate: number; // e.g. 96%
  prerequisites: string[];
  careerSynergy: string;
  syllabusHighlights: string[];
  suggestedByAi: boolean;
}

// ================= SEMESTER GPA CALCULATOR =================
export interface SemesterGpaSimulationCourse {
  id: string;
  courseCode: string;
  courseTitle: string;
  creditUnits: number;
  expectedGrade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  isCustom?: boolean;
}

// ================= SMART ALERTS =================
export interface SmartAlert {
  id: string;
  title: string;
  description: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  category: 'academic' | 'financial' | 'clinical' | 'registration' | 'documents';
  actionLabel: string;
  actionTab: string;
  dueDate?: string;
  daysRemaining?: number;
  isDismissible: boolean;
  priorityScore: number;
}

// ================= CAMPUS INTERACTIVE MAP =================
export type CampusMapCategory =
  | 'all'
  | 'academic'
  | 'clinical_labs'
  | 'admin'
  | 'hostels'
  | 'library_ict'
  | 'health_sports';

export interface CampusMapLocation {
  id: string;
  name: string;
  category: CampusMapCategory;
  tag: string;
  buildingCode: string;
  coordinates: { x: number; y: number }; // percentage coordinates on campus map SVG
  description: string;
  floorCount: number;
  facilitiesHoused: string[];
  openingHours: string;
  headOrCoordinator: string;
  contactExtension: string;
  photoUrl: string;
  accessibilityNotes: string;
  nearestLandmark: string;
}

// ================= BIOMETRIC AUTHENTICATION & WEBAUTHN =================
export type BiometricAuthType = 'fingerprint' | 'face_id';

export interface BiometricCredential {
  id: string;
  userId: string;
  userRole: 'student' | 'staff' | 'applicant' | 'super_admin' | 'hod' | 'lecturer';
  userName: string;
  userIdentifier: string; // Matric number or Staff ID or email
  userAvatar?: string;
  biometricType: BiometricAuthType;
  deviceName: string;
  devicePlatform: 'iOS' | 'Android' | 'MacOS' | 'Windows' | 'iPadOS';
  registeredAt: string;
  lastUsedAt?: string;
  publicKeySnippet: string;
  securityLevel: 'Hardware_Enclave_FIDO2' | 'Biometric_Sensor_L3' | 'WebAuthn_Passkey';
  isActive: boolean;
  allowForPayments?: boolean;
  allowForResultDecryption?: boolean;
}

export interface BiometricAuthLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  biometricType: BiometricAuthType;
  deviceName: string;
  ipAddress: string;
  status: 'granted' | 'rejected' | 'timeout';
  confidenceScore: number; // 0 - 100%
  timestamp: string;
  actionTarget: string; // 'Portal Sign-in' | 'Result Access' | 'Fee Verification' | 'Logbook Signing'
  livenessVerified: boolean;
}

// ================= STUDY GROUPS & COLLABORATIVE LEARNING =================
export interface StudyGroupMember {
  id: string;
  studentId: string;
  studentName: string;
  matricNumber: string;
  level: number;
  avatarUrl?: string;
  role: 'leader' | 'member';
  joinedDate: string;
}

export interface StudyGroup {
  id: string;
  name: string;
  courseCode: string;
  courseTitle: string;
  description: string;
  leaderName: string;
  leaderMatric: string;
  leaderAvatar?: string;
  meetingFormat: 'in_person' | 'virtual' | 'hybrid';
  meetingVenue: string; // e.g. "Library Discussion Room B" or "Google Meet / WhatsApp"
  meetingLink?: string;
  weeklySchedule: string; // e.g. "Tuesdays & Thursdays, 4:00 PM - 5:30 PM"
  availabilityDays: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[];
  timeSlot: 'Morning (08:00 - 12:00)' | 'Afternoon (12:00 - 16:00)' | 'Evening (16:00 - 19:00)' | 'Weekend Intensive';
  targetFocus: 'OSCE Clinical Prep' | 'Exam Revision' | 'Lab Calculations & Reports' | 'Theory & Case Studies' | 'Comprehensive Review';
  maxMembers: number;
  currentMemberCount: number;
  members: StudyGroupMember[];
  tags: string[];
  status: 'open' | 'filling' | 'full';
  nextMeetingDate?: string;
  createdDate: string;
}

// ================= ANONYMOUS MODULE FEEDBACK SURVEY =================
export interface ModuleFeedbackCriteria {
  courseContentClarity: number; // 1-5
  syllabusCoverageRelevance: number; // 1-5
  lecturerPedagogyResponsiveness: number; // 1-5
  practicalClinicalGuidance: number; // 1-5
  assessmentFairnessFeedback: number; // 1-5
  readingListResourcesQuality: number; // 1-5
}

export interface ModuleFeedbackSubmission {
  id: string;
  courseCode: string;
  courseTitle: string;
  lecturerName: string;
  semester: string;
  academicSession: string;
  ratings: ModuleFeedbackCriteria;
  overallRating: number;
  strongPoints: string;
  improvementSuggestions: string;
  recommendToOthers: 'definitely' | 'likely' | 'neutral' | 'unlikely';
  isAnonymous: boolean;
  anonymousToken: string;
  submittedAt: string;
}

// ================= MODULE READING LIST =================
export interface ModuleReadingItem {
  id: string;
  courseCode: string;
  title: string;
  authors: string[];
  type: 'required_textbook' | 'clinical_handbook' | 'research_paper' | 'statutory_manual' | 'lecture_notes';
  editionAndYear: string;
  publisherOrJournal: string;
  isbnOrDoi?: string;
  pagesOrChapters?: string;
  description: string;
  libraryResourceId?: string; // Links directly to Digital Library resource
  downloadUrl?: string;
  isMandatory: boolean;
  coverImage?: string;
}

// ================= AUTOMATED GRADE NOTIFICATIONS =================
export interface GradePostNotification {
  id: string;
  studentId: string;
  courseCode: string;
  courseTitle: string;
  lecturerName: string;
  assessmentType: 'CA1 Assessment' | 'CA2 Mid-Semester Test' | 'Clinical OSCE Exam' | 'Laboratory Practical Exam' | 'Final Semester Examination';
  score: number;
  maxScore: number;
  gradeLetter: 'A' | 'B' | 'C' | 'D' | 'F';
  percentage: number;
  lecturerRemarks?: string;
  publishedAt: string;
  isRead: boolean;
  channel: 'toast' | 'email' | 'in_app';
  emailSentStatus?: 'dispatched' | 'pending' | 'failed';
  studentEmail?: string;
}

// ================= E-CLASS & STUDENT ONLINE LEARNING =================
export interface EClassMaterial {
  id: string;
  courseCode: string;
  courseTitle: string;
  departmentId: string;
  programmeId: string;
  title: string;
  description: string;
  type: 'pdf' | 'video' | 'notes' | 'manual' | 'assignment';
  url: string;
  fileUrl?: string;
  format?: string;
  fileSize?: string;
  uploadedDate: string;
  lecturerName: string;
  weekNumber: number;
}

export interface EClassAssignment {
  id: string;
  courseCode: string;
  courseTitle: string;
  departmentId?: string;
  programmeId: string;
  title: string;
  instructions: string;
  dueDate: string;
  totalMarks: number;
  maxMarks?: number;
  submitted: boolean;
  hasSubmitted?: boolean;
  submissionDate?: string;
  submittedFile?: string;
  score?: number;
  feedback?: string;
  lecturerName?: string;
}

export interface SupportTicket {
  id: string;
  applicantOrStudentId: string;
  name: string;
  email: string;
  subject: string;
  category: 'Admissions' | 'Documentation' | 'Payments/Receipts' | 'Portal Access' | 'Academics/E-Class' | 'General Inquiry';
  priority: 'low' | 'normal' | 'urgent';
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
  replies?: Array<{ sender: string; text: string; date: string; role: 'user' | 'support' }>;
}

// ========================================================
// SUPER ADMIN CPANEL & CMS ENTERPRISE MANAGEMENT TYPES
// ========================================================

export interface HomepageHeroConfig {
  badgeText: string;
  badgeActive: boolean;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  cta1Label: string;
  cta1TargetView: string;
  cta1Active: boolean;
  cta2Label: string;
  cta2TargetView: string;
  cta2Active: boolean;
  backgroundImageUrl?: string;
  announcementTickerActive: boolean;
}

export interface HomepageStatItem {
  id: string;
  label: string;
  value: string;
  suffix?: string;
  prefix?: string;
  iconName: string;
  description?: string;
  order: number;
}

export interface HomepageWelcomeConfig {
  sectionTitle: string;
  sectionSubtitle: string;
  officerName: string;
  officerTitle: string;
  officerGreeting: string;
  officerBio: string;
  officerImageUrl: string;
  quote: string;
  signatureUrl?: string;
}

export interface HomepageSectionVisibility {
  ticker: boolean;
  hero: boolean;
  stats: boolean;
  welcome: boolean;
  programmes: boolean;
  departments: boolean;
  billboard: boolean;
  feeds: boolean;
  quickLinks: boolean;
  faq: boolean;
  map: boolean;
}

export interface HomepageConfig {
  hero: HomepageHeroConfig;
  stats: HomepageStatItem[];
  welcome: HomepageWelcomeConfig;
  sectionVisibility: HomepageSectionVisibility;
}

export interface WebsitePage {
  id: string;
  title: string;
  slug: string;
  category: 'Institutional' | 'Academics' | 'Admissions' | 'Policy' | 'Campus' | 'Custom';
  summary: string;
  content: string; // Rich markdown or HTML content
  featuredImageUrl?: string;
  isPublished: boolean;
  isCustom: boolean;
  sections?: Array<{ id: string; title: string; body: string }>;
  metaTitle?: string;
  metaDescription?: string;
  lastUpdated: string;
  author: string;
}

export interface NavigationMenuItem {
  id: string;
  label: string;
  targetViewOrUrl: string;
  isExternal: boolean;
  order: number;
  isVisible: boolean;
  menuLocation: 'header' | 'footer_quick' | 'footer_academics' | 'footer_portals';
  iconName?: string;
  subItems?: Array<{ id: string; label: string; targetViewOrUrl: string; isExternal?: boolean }>;
}

export interface WebsiteCTAButton {
  id: string;
  buttonKey: string;
  label: string;
  targetViewOrUrl: string;
  isExternal: boolean;
  isActive: boolean;
  styleVariant: 'primary' | 'secondary' | 'outline' | 'accent';
  iconName?: string;
  locationDescription: string;
}

export interface MediaItem {
  id: string;
  title: string;
  fileName: string;
  category: 'Image' | 'Document' | 'PDF' | 'Logo' | 'Prospectus' | 'Video';
  url: string;
  fileSize: string;
  mimeType: string;
  uploadedAt: string;
  uploadedBy: string;
  description?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Admissions' | 'Academics' | 'Portal' | 'Payments' | 'Hostel' | 'General';
  order: number;
  isPublished: boolean;
}

export interface FeatureFlags {
  admissionsPortal: boolean;
  studentRegistration: boolean;
  courseRegistration: boolean;
  resultsChecking: boolean;
  cbtExaminations: boolean;
  onlinePayments: boolean;
  digitalLibrary: boolean;
  eclassrooms: boolean;
  alumniPortal: boolean;
  maintenanceMode: boolean;
  maintenanceNotice: string;
  maintenanceUntil: string;
  enableOnlineAdmissions?: boolean;
  enableApplicantStatusCheck?: boolean;
  enableCBTExams?: boolean;
  enableFeePayments?: boolean;
  enableCourseRegistration?: boolean;
  enableResultsChecking?: boolean;
  maintenanceMessage?: string;
}

export interface RolePermissionDefinition {
  role: UserRole;
  displayName: string;
  description: string;
  permissions: string[] | any;
  roleTitle?: string;
}

export interface FeeScheduleItem {
  id: string;
  programmeId?: string;
  programmeName?: string;
  title?: string;
  description?: string;
  academicSession?: string;
  semester?: number;
  applicableProgrammeIds?: string[];
  level: number;
  category: 'Tuition' | 'Acceptance' | 'Registration' | 'Clinical Posting' | 'CBT Exam' | 'Hostel' | 'Portal Levy' | string;
  amount: number;
  session?: string;
  isCompulsory: boolean;
  dueDate?: string;
}


