import {
  HomepageConfig,
  WebsitePage,
  NavigationMenuItem,
  WebsiteCTAButton,
  MediaItem,
  FAQItem,
  FeatureFlags,
  RolePermissionDefinition,
  FeeScheduleItem
} from '../src/types';

export const initialHomepageConfig: HomepageConfig = {
  hero: {
    badgeText: 'NMCN, WAHEB & MLSCN ACCREDITED HEALTH INSTITUTION',
    badgeActive: true,
    titlePrefix: 'Hajiya Rakiya Gerawa College of',
    titleHighlight: 'Health Science & Technology',
    titleSuffix: 'Kano (RIGCHEST)',
    description: 'Knowledge For Serving Humanity. Premier institution in Northern Nigeria cultivating professional excellence in Community Health, Nursing Science, Medical Laboratory, Pharmacy Technician, Environmental Health, and Dental Health Sciences.',
    cta1Label: 'Apply for 2025/2026 Admission',
    cta1TargetView: 'admission_wizard',
    cta1Active: true,
    cta2Label: 'Student & Staff Portal',
    cta2TargetView: 'portal_login',
    cta2Active: true,
    backgroundImageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1920&auto=format&fit=crop&q=80',
    announcementTickerActive: true
  },
  stats: [
    {
      id: 'stat-1',
      label: 'Accredited Health Programmes',
      value: '14',
      suffix: '+',
      iconName: 'Award',
      description: 'Fully certified by professional statutory regulatory boards',
      order: 1
    },
    {
      id: 'stat-2',
      label: 'Practicing Health Alumni',
      value: '4850',
      suffix: '+',
      iconName: 'GraduationCap',
      description: 'Deployed across state general hospitals, primary healthcare centers & private clinics',
      order: 2
    },
    {
      id: 'stat-3',
      label: 'Licensing Board Pass Rate',
      value: '99.2',
      suffix: '%',
      iconName: 'ShieldCheck',
      description: 'First-attempt pass rate in national professional licensing council examinations',
      order: 3
    },
    {
      id: 'stat-4',
      label: 'Partner Teaching & Specialist Hospitals',
      value: '8',
      suffix: '',
      iconName: 'Building2',
      description: 'Clinical practicum at AKTH, Murtala Specialist, Sir Sunusi, & Waziri Shehu',
      order: 4
    },
    {
      id: 'stat-5',
      label: 'Active Student Population',
      value: '1850',
      suffix: '',
      iconName: 'Users',
      description: 'Undergraduate student healthcare cadets across 3 faculties',
      order: 5
    },
    {
      id: 'stat-6',
      label: 'Clinical & Academic Preceptors',
      value: '120',
      suffix: '+',
      iconName: 'Stethoscope',
      description: 'Senior medical doctors, nursing preceptors & laboratory specialists',
      order: 6
    }
  ],
  welcome: {
    sectionTitle: 'Office of the Provost & Chief Executive Officer',
    sectionSubtitle: 'Leadership, Integrity and Compassionate Healthcare Education',
    officerName: 'Ismail Abdulrasheed',
    officerTitle: 'Provost & Chief Executive Officer',
    officerGreeting: 'Welcome to Hajiya Rakiya Gerawa College of Health Science & Technology, Kano',
    officerBio: 'At RIGCHEST Kano, our commitment transcends basic classroom instruction. We equip each student with the clinical skills, medical ethics, and technological agility required to conquer real-world healthcare emergencies across Nigeria and Sub-Saharan Africa.',
    officerImageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&auto=format&fit=crop&q=80',
    quote: 'Healthcare is a sacred trust. When you wear our coat, you carry the healing hands and hope of entire communities.',
    signatureUrl: ''
  },
  sectionVisibility: {
    ticker: true,
    hero: true,
    stats: true,
    welcome: true,
    programmes: true,
    departments: true,
    billboard: true,
    feeds: true,
    quickLinks: true,
    faq: true,
    map: true
  }
};

export const initialWebsitePages: WebsitePage[] = [
  {
    id: 'page-about',
    title: 'About Hajiya Rakiya Gerawa College of Health Science & Technology',
    slug: 'about_us',
    category: 'Institutional',
    summary: 'Comprehensive profile, leadership team, accreditation and academic heritage of RIGCHEST Kano.',
    content: `## Institutional Overview

Hajiya Rakiya Gerawa College of Health Science and Technology, Kano (RIGCHEST) was established with a singular, noble vision: to close the critical human resource deficit in Nigeria's healthcare architecture by nurturing technically proficient, compassionate, and ethically grounded health professionals.

### Our Campus & Clinical Environment
Situated in the historic and commercially vibrant city of Kano along Zaria Road, the college features ultra-modern simulation laboratories, advanced digital e-library, computerized CBT test examination centers, clinical anatomy models, and spacious lecture auditoriums.

### Regulatory Recognition & Accreditations
RIGCHEST is officially approved and accredited by:
- Nursing and Midwifery Council of Nigeria (NMCN)
- Community Health Practitioners Registration Board of Nigeria (CHPRBN)
- Medical Laboratory Science Council of Nigeria (MLSCN)
- Pharmacists Council of Nigeria (PCN)
- Environmental Health Officers Registration Council of Nigeria (EHORECON)
- Health Records Officers Registration Board of Nigeria (HRORBN)`,
    featuredImageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&auto=format&fit=crop&q=80',
    isPublished: true,
    isCustom: false,
    metaTitle: 'About Us | Hajiya Rakiya Gerawa College of Health Science & Technology, Kano',
    metaDescription: 'Discover the mission, history, and accreditations of RIGCHEST Kano.',
    lastUpdated: '2026-09-01T10:00:00Z',
    author: 'Registrar & Academic Council'
  },
  {
    id: 'page-history',
    title: 'History & Foundation of the College',
    slug: 'history',
    category: 'Institutional',
    summary: 'The founding story and inspirational philanthropy behind RIGCHEST Kano.',
    content: `## The Founding Inspiration

The college was birthed through the philanthropic dedication and social development vision of Hajiya Rakiya Gerawa, whose lifelong passion for maternal and child healthcare, community health equity, and youth empowerment led to the creation of this landmark health institution.

### Milestones of Growth
- **2021**: Acquisition of 15 hectares along Zaria Road and construction of Phase 1 clinical complex.
- **2022**: Official inspection and resource verification by regulatory professional boards.
- **2023**: Inaugural matriculation of 850 health cadets across Nursing, CHEW, and Medical Lab Sciences.
- **2024**: Accreditation expansion into Pharmacy Technology, Environmental Health, and Dental Health.
- **2025/2026**: Transition to automated SIMS, biometric verification, digital student identity cards, and CBT e-learning platforms.`,
    featuredImageUrl: 'https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?w=1200&auto=format&fit=crop&q=80',
    isPublished: true,
    isCustom: true,
    metaTitle: 'History of RIGCHEST Kano | Legacy of Health Excellence',
    metaDescription: 'The founding vision and historical milestones of Hajiya Rakiya Gerawa College.',
    lastUpdated: '2026-08-15T12:00:00Z',
    author: 'College Historian'
  },
  {
    id: 'page-mission',
    title: 'Mission, Vision and Core Values',
    slug: 'mission_vision',
    category: 'Institutional',
    summary: 'The strategic compass guiding institutional governance, curriculum delivery, and student ethics.',
    content: `## Institutional Vision
To be the foremost center of excellence in healthcare workforce training, clinical research, and community health development in Northern Nigeria, recognized globally for innovation and humanitarian impact.

## Institutional Mission
To provide world-class, accessible, and practical healthcare education through cutting-edge simulation technologies, rigorous clinical practicum, and dedicated faculty, thereby preparing certified health champions equipped to save lives and transform public health systems.

## Core Values (T.E.A.C.H.)
1. **Trust & Integrity**: Transparent governance, merit-based examinations, and uncompromising professional ethics.
2. **Excellence**: High academic standards, continuous faculty development, and 99%+ licensing exam pass rates.
3. **Altruism**: Empathy for patients, maternal health advocacy, and service to underprivileged communities.
4. **Collaboration**: Multidisciplinary health teamwork across nursing, laboratory, and pharmacy cadres.
5. **Humanity**: In reverence of our motto: *"Knowledge For Serving Humanity"*`,
    featuredImageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=1200&auto=format&fit=crop&q=80',
    isPublished: true,
    isCustom: true,
    metaTitle: 'Mission & Vision | RIGCHEST Kano',
    metaDescription: 'Guiding philosophy and core values of Hajiya Rakiya Gerawa College.',
    lastUpdated: '2026-08-10T09:00:00Z',
    author: 'Governing Council'
  },
  {
    id: 'page-admission-guidelines',
    title: '2025/2026 Admission Guidelines & Entry Criteria',
    slug: 'admission_guidelines',
    category: 'Admissions',
    summary: 'Complete requirements, O-Level subjects, JAMB criteria, and application procedure.',
    content: `## General Admission Requirements

Applicants seeking admission into National Diploma (ND), Higher National Diploma (HND), or Professional Diploma programmes must satisfy the following minimum institutional conditions:

### O-Level Subject Requirements
- Candidates must possess a minimum of **five (5) credit passes** in SSCE/WAEC/NECO/NABTEB in not more than two (2) sittings.
- Compulsory subjects:
  1. English Language
  2. Mathematics
  3. Biology or Health Science
  4. Chemistry
  5. Physics

### Programme Specific Notes
- **Nursing & Midwifery**: Requires five credits in WAEC or NECO in not more than two sittings (NABTEB accepted only in one sitting where applicable by NMCN regulations).
- **Community Health (CHEW)**: Credits in English, Maths, Biology, Chemistry, and Physics.
- **Junior CHEW (JCHEW)**: Three credits in English, Maths, and Biology, plus passes in Chemistry and Physics.

### Application Procedure
1. Create an online account on this portal with your email and phone number.
2. Generate Remita RRR invoice of **₦10,500** for the official application processing fee.
3. Complete biographical data, upload passport photo (max 2MB), and enter O-Level scratch card details for automated verification.
4. Download and print your Acknowledgment Slip and Aptitude Test Examination Pass.`,
    featuredImageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&auto=format&fit=crop&q=80',
    isPublished: true,
    isCustom: false,
    metaTitle: 'Admission Guidelines 2025/2026 | RIGCHEST Kano',
    metaDescription: 'Detailed entry requirements and application instructions for prospective healthcare students.',
    lastUpdated: '2026-09-05T14:30:00Z',
    author: 'Admissions Office'
  },
  {
    id: 'page-code-of-conduct',
    title: 'Student Code of Conduct & Clinical Regulations',
    slug: 'code_of_conduct',
    category: 'Policy',
    summary: 'Institutional regulations regarding dress code, clinical postings, examinations, and disciplinary standards.',
    content: `## Student Code of Conduct

As a healthcare cadet of RIGCHEST Kano, you are a representative of noble healing professions. The highest standards of discipline, decorum, and diligence are expected at all times.

### 1. Clinical Uniform & Grooming Policy
- Students must wear the designated departmental scrubs or clinical white uniforms with the official embroidered college crest and student identification badge.
- Footwear: White nursing crocs or closed leather clinical shoes with non-skid soles. No slippers or loud footwear.
- Hijab: Regulation dark green or white institutional hijab tucked neatly into clinical tunics for safety during procedures.

### 2. Examination Integrity & CBT Regulations
- Malpractice of any kind results in immediate expulsion from the college and reporting to national professional regulatory boards.
- Mobile devices, smart watches, and unauthorized notes are strictly banned in all lecture halls and CBT centers.

### 3. Clinical Practicum & Attendance Threshold
- Students must maintain a **minimum of 85% attendance** in both classroom lectures and hospital postings to be eligible for end-of-semester and national board examinations.`,
    featuredImageUrl: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=1200&auto=format&fit=crop&q=80',
    isPublished: true,
    isCustom: true,
    metaTitle: 'Student Code of Conduct | RIGCHEST Kano',
    metaDescription: 'Official rules and regulations governing student conduct and clinical practicum.',
    lastUpdated: '2026-07-20T11:00:00Z',
    author: 'Dean of Student Affairs'
  }
];

export const initialNavigationMenus: NavigationMenuItem[] = [
  {
    id: 'menu-home',
    label: 'Home',
    targetViewOrUrl: 'public_home',
    isExternal: false,
    order: 1,
    isVisible: true,
    menuLocation: 'header',
    iconName: 'Home'
  },
  {
    id: 'menu-about',
    label: 'About Us',
    targetViewOrUrl: 'about_us',
    isExternal: false,
    order: 2,
    isVisible: true,
    menuLocation: 'header',
    iconName: 'Building2',
    subItems: [
      { id: 'sub-about-main', label: 'College Overview', targetViewOrUrl: 'about_us' },
      { id: 'sub-staff-dir', label: 'Faculty & Staff Directory', targetViewOrUrl: 'staff_directory' },
      { id: 'sub-campus-map', label: 'Interactive Campus Map', targetViewOrUrl: 'campus_map' },
      { id: 'sub-alumni', label: 'Alumni Network', targetViewOrUrl: 'alumni_connection' }
    ]
  },
  {
    id: 'menu-academics',
    label: 'Academics & Faculties',
    targetViewOrUrl: 'programmes',
    isExternal: false,
    order: 3,
    isVisible: true,
    menuLocation: 'header',
    iconName: 'BookOpen',
    subItems: [
      { id: 'sub-prog-list', label: 'All Accredited Programmes', targetViewOrUrl: 'programmes' },
      { id: 'sub-acad-calendar', label: '2025/2026 Academic Calendar', targetViewOrUrl: 'academic_calendar' },
      { id: 'sub-eclass', label: 'E-Classroom & Study Modules', targetViewOrUrl: 'eclass_portal' },
      { id: 'sub-library', label: 'Digital Medical Library', targetViewOrUrl: 'digital_library' }
    ]
  },
  {
    id: 'menu-admissions',
    label: 'Admissions',
    targetViewOrUrl: 'admission_portal',
    isExternal: false,
    order: 4,
    isVisible: true,
    menuLocation: 'header',
    iconName: 'GraduationCap',
    subItems: [
      { id: 'sub-adm-portal', label: 'Admissions Overview', targetViewOrUrl: 'admission_portal' },
      { id: 'sub-apply-online', label: 'Start Online Application', targetViewOrUrl: 'admission_wizard' },
      { id: 'sub-check-status', label: 'Check Admission Status', targetViewOrUrl: 'admission_status_checker' },
      { id: 'sub-verify-creds', label: 'Credential Verification', targetViewOrUrl: 'verify_portal' }
    ]
  },
  {
    id: 'menu-news',
    label: 'News & Bulletins',
    targetViewOrUrl: 'news_events',
    isExternal: false,
    order: 5,
    isVisible: true,
    menuLocation: 'header',
    iconName: 'Calendar'
  },
  {
    id: 'menu-downloads',
    label: 'Download Center',
    targetViewOrUrl: 'download_center',
    isExternal: false,
    order: 6,
    isVisible: true,
    menuLocation: 'header',
    iconName: 'Download'
  },
  {
    id: 'menu-contact',
    label: 'Contact',
    targetViewOrUrl: 'contact_us',
    isExternal: false,
    order: 7,
    isVisible: true,
    menuLocation: 'header',
    iconName: 'Mail'
  }
];

export const initialWebsiteCTAButtons: WebsiteCTAButton[] = [
  {
    id: 'btn-hero-apply',
    buttonKey: 'hero_apply',
    label: 'Apply for 2025/2026 Admission',
    targetViewOrUrl: 'admission_wizard',
    isExternal: false,
    isActive: true,
    styleVariant: 'primary',
    iconName: 'GraduationCap',
    locationDescription: 'Homepage Hero primary CTA button'
  },
  {
    id: 'btn-hero-portal',
    buttonKey: 'hero_portal',
    label: 'Student & Staff Portal',
    targetViewOrUrl: 'portal_login',
    isExternal: false,
    isActive: true,
    styleVariant: 'secondary',
    iconName: 'Users',
    locationDescription: 'Homepage Hero secondary CTA button'
  },
  {
    id: 'btn-header-apply',
    buttonKey: 'header_apply',
    label: 'NEW STUDENT APPLICATION',
    targetViewOrUrl: 'admission_wizard',
    isExternal: false,
    isActive: true,
    styleVariant: 'accent',
    iconName: 'Sparkles',
    locationDescription: 'Header top right action button'
  },
  {
    id: 'btn-download-prospectus',
    buttonKey: 'download_prospectus',
    label: 'Download 2025/2026 Prospectus',
    targetViewOrUrl: 'download_center',
    isExternal: false,
    isActive: true,
    styleVariant: 'outline',
    iconName: 'Download',
    locationDescription: 'Academics & Programmes section download button'
  },
  {
    id: 'btn-check-admission',
    buttonKey: 'check_admission_status',
    label: 'Check Admission Status',
    targetViewOrUrl: 'admission_status_checker',
    isExternal: false,
    isActive: true,
    styleVariant: 'primary',
    iconName: 'FileCheck',
    locationDescription: 'Admissions landing page checker button'
  }
];

export const initialMediaLibrary: MediaItem[] = [
  {
    id: 'med-1',
    title: 'RIGCHEST Official Crest & Seal Logo',
    fileName: 'rigchest_crest_seal.png',
    category: 'Logo',
    url: 'https://images.unsplash.com/photo-1594824813581-987771746977?w=400&auto=format&fit=crop&q=80',
    fileSize: '480 KB',
    mimeType: 'image/png',
    uploadedAt: '2026-08-01T08:00:00Z',
    uploadedBy: 'ICT Directorate',
    description: 'High resolution institutional seal for official memos and letterheads.'
  },
  {
    id: 'med-2',
    title: 'Clinical Anatomy & Skills Laboratory',
    fileName: 'clinical_lab_overview.jpg',
    category: 'Image',
    url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200&auto=format&fit=crop&q=80',
    fileSize: '1.8 MB',
    mimeType: 'image/jpeg',
    uploadedAt: '2026-08-05T10:30:00Z',
    uploadedBy: 'Public Relations Officer',
    description: 'Anatomy laboratory with high-fidelity human patient simulators.'
  },
  {
    id: 'med-3',
    title: 'Computer Based Test (CBT) Center - 250 Seater',
    fileName: 'cbt_center_auditorium.jpg',
    category: 'Image',
    url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&auto=format&fit=crop&q=80',
    fileSize: '2.4 MB',
    mimeType: 'image/jpeg',
    uploadedAt: '2026-08-10T12:00:00Z',
    uploadedBy: 'ICT Directorate',
    description: 'Air-conditioned computerized testing facility for entrance & semester exams.'
  },
  {
    id: 'med-4',
    title: 'Official 2025/2026 College Prospectus & Curriculum',
    fileName: 'RIGCHEST_Prospectus_2025_2026.pdf',
    category: 'Prospectus',
    url: '/downloads/RIGCHEST_Prospectus_2025_2026.pdf',
    fileSize: '4.2 MB',
    mimeType: 'application/pdf',
    uploadedAt: '2026-09-01T09:00:00Z',
    uploadedBy: 'Academic Planning Unit',
    description: 'Official academic brochure with course catalogues and regulatory syllabus.'
  },
  {
    id: 'med-5',
    title: 'Student Code of Conduct & Regulations Handbook',
    fileName: 'RIGCHEST_Student_Handbook_2025.pdf',
    category: 'PDF',
    url: '/downloads/RIGCHEST_Student_Handbook_2025.pdf',
    fileSize: '2.1 MB',
    mimeType: 'application/pdf',
    uploadedAt: '2026-08-20T14:00:00Z',
    uploadedBy: 'Dean of Student Affairs',
    description: 'Compulsory orientation booklet detailing disciplinary codes and dress policies.'
  }
];

export const initialFAQs: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'Are all health programmes at RIGCHEST Kano fully accredited?',
    answer: 'Yes. All programmes offered by RIGCHEST Kano are fully recognized and accredited by their respective statutory professional regulatory bodies in Nigeria, including NMCN (Nursing & Midwifery), CHPRBN (Community Health - CHEW/JCHEW), MLSCN (Medical Laboratory), and PCN (Pharmacy Technician).',
    category: 'Academics',
    order: 1,
    isPublished: true
  },
  {
    id: 'faq-2',
    question: 'Is JAMB score required for admission into RIGCHEST Kano?',
    answer: 'For National Diploma (ND) programmes, a minimum score in the current Unified Tertiary Matriculation Examination (UTME) is required. However, for direct Professional Diploma programmes (such as JCHEW, Pharmacy Technician, and EVH), candidates can apply directly through our online portal using their O-Level credits.',
    category: 'Admissions',
    order: 2,
    isPublished: true
  },
  {
    id: 'faq-3',
    question: 'Where do students perform their compulsory clinical postings?',
    answer: 'RIGCHEST maintains official clinical affiliation memoranda with premier tertiary and specialist hospitals across Kano State, including Aminu Kano Teaching Hospital (AKTH), Murtala Muhammad Specialist Hospital, Sir Muhammad Sunusi Specialist Hospital, and State Primary Healthcare Development Centers.',
    category: 'Academics',
    order: 3,
    isPublished: true
  },
  {
    id: 'faq-4',
    question: 'Can school fees be paid in flexible installments?',
    answer: 'Yes. The Bursary Department provides an approved structured installment plan allowing 60% payment at the commencement of the first semester registration, and the remaining 40% balance prior to the start of second semester examinations.',
    category: 'Payments',
    order: 4,
    isPublished: true
  },
  {
    id: 'faq-5',
    question: 'Is campus hostel accommodation available for students?',
    answer: 'Yes. The college provides secure, fenced, and furnished hostel accommodation on-campus for female and male students, equipped with solar borehole water supply, 24/7 security surveillance, and dedicated study rooms.',
    category: 'Hostel',
    order: 5,
    isPublished: true
  },
  {
    id: 'faq-6',
    question: 'How do I check my admission status after completing screening?',
    answer: 'Log in to the online portal with your Application Number (e.g. RIGCHEST/APP/2025/0014) or registered email. You can instantly print your official Provisional Admission Letter and Remita acceptance fee receipt from your dashboard.',
    category: 'Portal',
    order: 6,
    isPublished: true
  }
];

export const initialFeatureFlags: FeatureFlags = {
  admissionsPortal: true,
  studentRegistration: true,
  courseRegistration: true,
  resultsChecking: true,
  cbtExaminations: true,
  onlinePayments: true,
  digitalLibrary: true,
  eclassrooms: true,
  alumniPortal: true,
  maintenanceMode: false,
  maintenanceNotice: 'RIGCHEST Kano Portal is currently undergoing scheduled institutional server optimization.',
  maintenanceUntil: '2026-09-15T06:00:00Z'
};

export const initialRolesAndPermissions: RolePermissionDefinition[] = [
  {
    role: 'super_admin',
    displayName: 'Super Administrator (Root Authority)',
    description: 'Root authority with unrestricted CRUD power over all website content, CMS pages, student records, staff accounts, academic results, finance, and system settings.',
    permissions: [
      'website.homepage.edit',
      'website.pages.create',
      'website.pages.edit',
      'website.pages.delete',
      'website.pages.publish',
      'website.menus.manage',
      'website.buttons.manage',
      'website.media.manage',
      'academics.faculties.manage',
      'academics.departments.manage',
      'academics.programmes.manage',
      'academics.courses.manage',
      'academics.sessions.manage',
      'results.view',
      'results.edit',
      'results.approve',
      'results.publish',
      'results.lock',
      'students.view',
      'students.create',
      'students.edit',
      'students.delete',
      'students.suspend',
      'students.export',
      'staff.view',
      'staff.create',
      'staff.edit',
      'staff.delete',
      'finance.view',
      'finance.manage',
      'finance.reports',
      'announcements.broadcast',
      'notifications.send',
      'settings.general.edit',
      'settings.branding.edit',
      'settings.features.toggle',
      'settings.backup.export',
      'settings.backup.restore',
      'audit.view'
    ]
  },
  {
    role: 'provost',
    displayName: 'Provost & Chief Executive Officer',
    description: 'Institutional chief executive with executive approval over admission lists, academic calendar, staff appointments, and high-level institutional governance.',
    permissions: [
      'website.homepage.edit',
      'website.pages.edit',
      'academics.faculties.manage',
      'academics.departments.manage',
      'results.view',
      'results.approve',
      'students.view',
      'staff.view',
      'finance.view',
      'finance.reports',
      'announcements.broadcast',
      'audit.view'
    ]
  },
  {
    role: 'registrar',
    displayName: 'Registrar (Academic Records & Admissions)',
    description: 'Custodian of student files, matriculation, admission verification, transcripts, and official statutory regulatory communications.',
    permissions: [
      'admissions.screen',
      'admissions.approve',
      'students.view',
      'students.create',
      'students.edit',
      'students.export',
      'academics.courses.manage',
      'results.view',
      'results.publish',
      'announcements.broadcast'
    ]
  },
  {
    role: 'bursar',
    displayName: 'Bursar & Head of Finance',
    description: 'Management of school fee collections, Remita transactions, invoices, bursary clearances, and financial ledgers.',
    permissions: [
      'finance.view',
      'finance.manage',
      'finance.reports',
      'students.view'
    ]
  },
  {
    role: 'hod',
    displayName: 'Head of Department',
    description: 'Departmental curriculum oversight, lecturer course allocations, clinical posting signoffs, and result entry moderation.',
    permissions: [
      'academics.courses.manage',
      'results.view',
      'results.edit',
      'students.view',
      'staff.view'
    ]
  },
  {
    role: 'lecturer',
    displayName: 'Course Lecturer / Faculty',
    description: 'Course delivery, lecture notes, CBT question banks, and student continuous assessment score uploads.',
    permissions: [
      'results.view',
      'results.edit',
      'students.view'
    ]
  },
  {
    role: 'student',
    displayName: 'Undergraduate Healthcare Student',
    description: 'Course registration, lecture materials access, results checking, school fee payment, and clinical logbook tracking.',
    permissions: [
      'student.portal.access',
      'student.results.view',
      'student.payments.make'
    ]
  }
];

export const initialFeeSchedules: FeeScheduleItem[] = [
  {
    id: 'fee-1',
    programmeName: 'Diploma in Community Health (CHEW)',
    level: 100,
    category: 'Tuition',
    amount: 145000,
    session: '2025/2026',
    isCompulsory: true
  },
  {
    id: 'fee-2',
    programmeName: 'Diploma in Community Health (CHEW)',
    level: 100,
    category: 'Acceptance',
    amount: 25000,
    session: '2025/2026',
    isCompulsory: true
  },
  {
    id: 'fee-3',
    programmeName: 'Diploma in Community Health (CHEW)',
    level: 100,
    category: 'Clinical Posting',
    amount: 35000,
    session: '2025/2026',
    isCompulsory: true
  },
  {
    id: 'fee-4',
    programmeName: 'Diploma in Nursing Science',
    level: 100,
    category: 'Tuition',
    amount: 185000,
    session: '2025/2026',
    isCompulsory: true
  },
  {
    id: 'fee-5',
    programmeName: 'Pharmacy Technician (PT)',
    level: 100,
    category: 'Tuition',
    amount: 160000,
    session: '2025/2026',
    isCompulsory: true
  },
  {
    id: 'fee-6',
    programmeName: 'Medical Laboratory Technician (MLT)',
    level: 100,
    category: 'Tuition',
    amount: 165000,
    session: '2025/2026',
    isCompulsory: true
  },
  {
    id: 'fee-7',
    programmeName: 'Environmental Health Technology',
    level: 100,
    category: 'Tuition',
    amount: 130000,
    session: '2025/2026',
    isCompulsory: true
  }
];
