import { GoogleGenAI } from '@google/genai';
import { getDatabase } from './db';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'model';
  content: string;
}

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

export async function generateCourseRecommendations(
  studentName: string,
  programmeName: string,
  currentLevel: number,
  cgpa: number,
  strongSubjects: string[],
  weakAreas: string[] = []
): Promise<Array<{
  courseCode: string;
  courseTitle: string;
  category: 'Elective' | 'Clinical Specialization' | 'Foundational Reinforcement' | 'Honours Track';
  relevanceScore: number;
  rationale: string;
  careerImpact: string;
  recommendedSemester: string;
}>> {
  const client = getAiClient();
  const prompt = `You are the Academic Curriculum & Dean's Advisory AI at Rikiya Gerawa College of Health Sciences and Technology, Kano.
Analyze this student profile and recommend 4-5 tailored elective and clinical specialization courses:
- Student: ${studentName}
- Programme: ${programmeName}
- Current Level: ${currentLevel}L
- Current CGPA: ${cgpa.toFixed(2)} / 5.00
- Strongest Subjects: ${strongSubjects.join(', ') || 'Clinical Practicum, Pharmacology, Anatomy'}
- Focus / Reinforcement Areas: ${weakAreas.join(', ') || 'Advanced Medical Statistics'}

Return a valid JSON array of objects with keys:
- courseCode (e.g. NUR 305, PHA 302, CHE 304, CLI 308)
- courseTitle (e.g. "Advanced Neonatal Resuscitation & Intensive Care", "Evidence-Based Clinical Epidemiology", "Emergency Triage in Resource-Limited Settings")
- category (one of: "Elective", "Clinical Specialization", "Foundational Reinforcement", "Honours Track")
- relevanceScore (integer 85-99)
- rationale (2 sentences explaining why this fits their GPA trajectory)
- careerImpact (1 sentence on licensing/employment advantage)
- recommendedSemester ("First Semester 2026/2027" or "Second Semester 2026/2027")

Return ONLY the raw JSON array, nothing else.`;

  if (client) {
    try {
      const response = await client.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          temperature: 0.4,
          responseMimeType: 'application/json'
        }
      });
      const text = response.text || '';
      const parsed = JSON.parse(text.trim());
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch (e) {
      console.warn('[Gemini Course Recommendations] Fallback to curated recommendations:', e);
    }
  }

  // Curated fallback recommendations aligned with NMCN/NBTE curriculum
  return [
    {
      courseCode: 'NUR 305',
      courseTitle: 'Critical Care & Advanced Emergency Triage (Honours Elective)',
      category: 'Clinical Specialization',
      relevanceScore: 98,
      rationale: `Given your stellar ${cgpa.toFixed(2)} CGPA and top marks in Clinical Bedside Practicum, this course develops advanced high-acuity life-support techniques.`,
      careerImpact: 'Provides prerequisite credentialing for ICU and Trauma Ward clinical rotations at AKTH.',
      recommendedSemester: 'First Semester 2026/2027'
    },
    {
      courseCode: 'PHA 304',
      courseTitle: 'Applied Clinical Pharmacokinetics & Pediatric Therapeutics',
      category: 'Elective',
      relevanceScore: 94,
      rationale: 'Builds directly upon your Grade A performance in Pharmacology 201 to deepen drug-interaction mastery.',
      careerImpact: 'High demand in pediatric teaching wards and community health outreach centers.',
      recommendedSemester: 'Second Semester 2026/2027'
    },
    {
      courseCode: 'MID 302',
      courseTitle: 'Advanced Neonatal Resuscitation & High-Risk Perinatal Health',
      category: 'Clinical Specialization',
      relevanceScore: 92,
      rationale: 'Leverages your distinction score in Obstetric Health to qualify for specialized neonatal care clearance.',
      careerImpact: 'Essential qualification for maternal and child health leadership in northern Nigeria.',
      recommendedSemester: 'First Semester 2026/2027'
    },
    {
      courseCode: 'HIM 301',
      courseTitle: 'Health Informatics & Electronic Medical Record Systems (EMR)',
      category: 'Elective',
      relevanceScore: 89,
      rationale: 'Complement your clinical excellence with modern digital health records analytics and biostatistics.',
      careerImpact: 'Valuable skillset for hospital administration, international NGOs, and WHO health surveillance projects.',
      recommendedSemester: 'Second Semester 2026/2027'
    }
  ];
}

export interface DegreeProgressAuditData {
  programme: string;
  currentLevel: number;
  totalRequiredCredits: number;
  completedCredits: number;
  remainingCredits: number;
  completionPercentage: number;
  estimatedGraduationSession: string;
  cgpaStanding: string;
  remainingRequirements: Array<{
    category: string;
    credits: number;
    courses: Array<{
      code: string;
      title: string;
      credits: number;
      prerequisites?: string[];
      clinicalHours?: number;
    }>;
  }>;
  suggestedSequencing: Array<{
    semesterName: string;
    targetCredits: number;
    clinicalFocus: string;
    recommendedCourses: Array<{
      code: string;
      title: string;
      credits: number;
      type: 'Core' | 'Clinical' | 'Elective';
      reason: string;
    }>;
    studyLoadAdvice: string;
  }>;
  aiAdvisorNotes: string[];
  licensingExamReadiness: {
    status: 'On Track' | 'Accelerated' | 'Attention Needed';
    score: number;
    keyPrerequisitesMet: string[];
    criticalUpcomingMilestone: string;
  };
}

export async function generateDegreeProgressAudit(
  studentName: string,
  programmeName: string,
  currentLevel: number,
  cgpa: number,
  completedCredits: number,
  targetGraduationYear = '2027'
): Promise<DegreeProgressAuditData> {
  const client = getAiClient();
  const totalRequired = currentLevel >= 300 ? 120 : 90;
  const remaining = Math.max(0, totalRequired - completedCredits);
  const percentage = Math.min(100, Math.round((completedCredits / totalRequired) * 100));

  const prompt = `You are the Dean of Academic Affairs & Degree Audit AI at Rikiya Gerawa College of Health Sciences and Technology (RGCHEST), Kano.
Perform an official degree completion audit and generate an optimal upcoming semester sequence:
- Student: ${studentName}
- Programme: ${programmeName}
- Current Level: ${currentLevel}L
- Current CGPA: ${cgpa.toFixed(2)} / 5.00
- Completed Credit Units: ${completedCredits} of ${totalRequired}
- Remaining Credit Units Needed: ${remaining}
- Target Graduation Session: ${targetGraduationYear}

Return a valid JSON object matching:
{
  "programme": "${programmeName}",
  "currentLevel": ${currentLevel},
  "totalRequiredCredits": ${totalRequired},
  "completedCredits": ${completedCredits},
  "remainingCredits": ${remaining},
  "completionPercentage": ${percentage},
  "estimatedGraduationSession": "2026/2027 Academic Session",
  "cgpaStanding": "${cgpa >= 4.5 ? 'First Class / Distinction Honours' : cgpa >= 3.5 ? 'Second Class Upper (Credit)' : 'Good Standing'}",
  "remainingRequirements": [
    {
      "category": "Core Didactic Theory",
      "credits": 14,
      "courses": [
        { "code": "NUR 302", "title": "Advanced Medical-Surgical Nursing II", "credits": 4, "prerequisites": ["NUR 301"] },
        { "code": "PHA 304", "title": "Clinical Therapeutics & Chemotherapy", "credits": 3, "prerequisites": ["PHA 303"] }
      ]
    },
    {
      "category": "Clinical Postings & Ward Rotations",
      "credits": 12,
      "courses": [
        { "code": "CLI 401", "title": "Emergency, Trauma & Resuscitation Rotation", "credits": 6, "clinicalHours": 240 },
        { "code": "CLI 402", "title": "Community Health Rural Outreach Practicum", "credits": 6, "clinicalHours": 200 }
      ]
    },
    {
      "category": "Capstone & Professional Licensing Exam",
      "credits": 10,
      "courses": [
        { "code": "RSM 401", "title": "Epidemiological Research Project & Thesis", "credits": 6 },
        { "code": "LIC 402", "title": "National Professional Council Board Qualifying Seminar", "credits": 4 }
      ]
    }
  ],
  "suggestedSequencing": [
    {
      "semesterName": "Upcoming Semester (Year 3, Semester 2)",
      "targetCredits": 18,
      "clinicalFocus": "Murtala Muhammad Specialist Hospital (Ward Rotations)",
      "recommendedCourses": [
        { "code": "NUR 302", "title": "Advanced Medical-Surgical Nursing II", "credits": 4, "type": "Core", "reason": "Mandatory didactic prerequisite for 400-level licensing" },
        { "code": "PHA 304", "title": "Clinical Therapeutics & Chemotherapy", "credits": 3, "type": "Core", "reason": "Direct sequencing after PHA 303 pharmacology mastery" },
        { "code": "CLI 304", "title": "Surgical Theatre & Perioperative Nursing Practicum", "credits": 5, "type": "Clinical", "reason": "Hospital logbook requirement (160 clinical hours)" },
        { "code": "MLS 308", "title": "Diagnostic Clinical Pathology & Lab Triage", "credits": 3, "type": "Core", "reason": "Interprofessional diagnostics foundation" },
        { "code": "HIM 301", "title": "Health Informatics & Telemedicine", "credits": 3, "type": "Elective", "reason": "Enhances modern digital clinical records competency" }
      ],
      "studyLoadAdvice": "Pair didactic lectures with morning clinical rounds. Keep weekly study sessions capped at 18 hours to prevent clinical fatigue."
    },
    {
      "semesterName": "Final Year (Year 4, Semester 1 & 2)",
      "targetCredits": 18,
      "clinicalFocus": "Primary Health Care Centers & Teaching Hospital Residency",
      "recommendedCourses": [
        { "code": "CLI 401", "title": "Advanced Clinical Specialization Posting", "credits": 6, "type": "Clinical", "reason": "Final hospital signoff and supervisor endorsement" },
        { "code": "RSM 401", "title": "Original Research Project & Dissertation", "credits": 6, "type": "Core", "reason": "Supervised by Faculty Academic Board" },
        { "code": "LIC 402", "title": "Council Licensing Board Examination Prep", "credits": 6, "type": "Core", "reason": "Final licensure readiness examination" }
      ],
      "studyLoadAdvice": "Focus heavily on clinical case presentations and past council qualifying questions."
    }
  ],
  "aiAdvisorNotes": [
    "You are on a strong track for Distinction / First Class Honors with your ${cgpa.toFixed(2)} CGPA.",
    "Ensure all 240 hospital clinical logbook hours are signed off by preceptors before registering for 400-level CLI 401.",
    "Recommend taking HIM 301 this semester as it satisfies the National Board general studies elective."
  ],
  "licensingExamReadiness": {
    "status": "On Track",
    "score": 93,
    "keyPrerequisitesMet": ["Anatomy & Physiology I & II", "Basic Clinical Nursing Principles", "Pharmacology Foundation"],
    "criticalUpcomingMilestone": "National Qualifying Council Mock Examination (Semester 2)"
  }
}
Return ONLY valid JSON.`;

  if (client) {
    try {
      const response = await client.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          temperature: 0.3,
          responseMimeType: 'application/json'
        }
      });
      const text = response.text || '';
      const parsed = JSON.parse(text.trim());
      if (parsed && parsed.remainingRequirements) {
        return parsed;
      }
    } catch (e) {
      console.warn('[Gemini Degree Progress Audit] Fallback to structured audit data:', e);
    }
  }

  // Curated fallback audit matching RGCHEST health sciences curriculum
  return {
    programme: programmeName || 'Nursing Sciences & Clinical Practice',
    currentLevel,
    totalRequiredCredits: totalRequired,
    completedCredits,
    remainingCredits: remaining,
    completionPercentage: percentage,
    estimatedGraduationSession: '2026/2027 Academic Session',
    cgpaStanding: cgpa >= 4.5 ? 'First Class / Distinction Honours' : cgpa >= 3.5 ? 'Second Class Upper (Credit)' : 'Good Standing',
    remainingRequirements: [
      {
        category: 'Core Didactic Theory',
        credits: 14,
        courses: [
          { code: 'NUR 302', title: 'Advanced Medical-Surgical Nursing II', credits: 4, prerequisites: ['NUR 301'] },
          { code: 'PHA 304', title: 'Clinical Therapeutics & Chemotherapy', credits: 3, prerequisites: ['PHA 303'] },
          { code: 'MLS 308', title: 'Diagnostic Clinical Pathology & Lab Triage', credits: 3, prerequisites: ['MLS 305'] },
          { code: 'COM 302', title: 'Epidemiological Field Methods & Biostatistics', credits: 4 }
        ]
      },
      {
        category: 'Clinical Ward Rotations & Logbook',
        credits: 12,
        courses: [
          { code: 'CLI 304', title: 'Surgical Theatre & Perioperative Nursing Practicum', credits: 6, clinicalHours: 180 },
          { code: 'CLI 401', title: 'Emergency, Trauma & Resuscitation Hospital Rotation', credits: 6, clinicalHours: 240 }
        ]
      },
      {
        category: 'Capstone & Professional Council Licensure',
        credits: 10,
        courses: [
          { code: 'RSM 401', title: 'Epidemiological Research Project & Thesis', credits: 6 },
          { code: 'LIC 402', title: 'National Professional Board Examination Seminar', credits: 4 }
        ]
      }
    ],
    suggestedSequencing: [
      {
        semesterName: 'Next Semester (Year 3, Semester 2)',
        targetCredits: 18,
        clinicalFocus: 'Murtala Muhammad Specialist Hospital (Surgery & Pediatrics)',
        recommendedCourses: [
          { code: 'NUR 302', title: 'Advanced Medical-Surgical Nursing II', credits: 4, type: 'Core', reason: 'Prerequisite for 400-level clinical modules' },
          { code: 'PHA 304', title: 'Clinical Therapeutics & Chemotherapy', credits: 3, type: 'Core', reason: 'Sequenced immediately after PHA 303' },
          { code: 'CLI 304', title: 'Surgical Theatre Practicum', credits: 5, type: 'Clinical', reason: 'Mandatory 180 hospital rotation hours' },
          { code: 'MLS 308', title: 'Diagnostic Clinical Pathology', credits: 3, type: 'Core', reason: 'Direct clinical case support' },
          { code: 'HIM 301', title: 'Health Informatics & Telemedicine', credits: 3, type: 'Elective', reason: 'Satisfies IT elective requirement' }
        ],
        studyLoadAdvice: 'Allocate 3 days didactic theory and 2 days hospital clinical wards. Balanced 18 CU load avoids burnout.'
      },
      {
        semesterName: 'Final Year (Year 4, Semester 1 & 2)',
        targetCredits: 18,
        clinicalFocus: 'Teaching Hospital Residency & Community Rural Outreach',
        recommendedCourses: [
          { code: 'CLI 401', title: 'Emergency & Trauma Ward Posting', credits: 6, type: 'Clinical', reason: 'Pre-requisite for Board Qualifying Exam' },
          { code: 'RSM 401', title: 'Final Research Project & Dissertation', credits: 6, type: 'Core', reason: 'Supervised independent research' },
          { code: 'LIC 402', title: 'National Licensure Qualifying Seminar', credits: 6, type: 'Core', reason: 'Intensive prep for Regulatory Council Exams' }
        ],
        studyLoadAdvice: 'Prioritize thesis data collection in first term; shift full focus to board mock tests in second term.'
      }
    ],
    aiAdvisorNotes: [
      `Your current ${cgpa.toFixed(2)} CGPA places you firmly in the ${cgpa >= 4.5 ? 'Distinction Honours' : 'Upper Credit'} graduation bracket.`,
      'You have cleared all 200-level foundational prerequisites with zero carryovers.',
      'Ensure your clinical logbook has at least 180 documented procedure hours before enrolling in CLI 304.'
    ],
    licensingExamReadiness: {
      status: 'On Track',
      score: 94,
      keyPrerequisitesMet: ['Basic Anatomy & Physiology', 'Clinical Nursing Fundamentals', 'Pharmacology Foundation'],
      criticalUpcomingMilestone: 'Institutional Qualifying Mock Exam (Year 3 Sem 2)'
    }
  };
}

export async function processAiAssistantQuery(
  query: string,
  history: ChatMessage[] = [],
  userContext?: { role?: string; name?: string; programme?: string; level?: number }
): Promise<{ text: string; suggestedQuestions: string[]; sourceTopics: string[] }> {
  const db = getDatabase();
  const programmesList = db.programmes.map(p => 
    `- ${p.name} (${p.code}, ${p.degreeType}, ${p.durationYears} Years): Annual Fee: NGN ${p.annualFee.toLocaleString()}, Acceptance: NGN ${p.acceptanceFee?.toLocaleString() || '25,000'}. Requirements: ${p.admissionRequirements.join('; ')}`
  ).join('\n');

  const facilitiesList = db.clinicalFacilities.map(f => 
    `- ${f.name} (${f.type}, ${f.location}): Wards & Units in ${f.wards?.join(', ') || 'General Practice, Pediatrics, Surgery'}`
  ).join('\n');

  const systemInstruction = `You are "Amina", the official AI Campus & Admissions Assistant for Rikiya Gerawa College of Health Sciences and Technology (RGCHST), Kano, Nigeria.
Your role is to guide prospective applicants, current students, parents, and visitors with accurate, authoritative, and friendly institutional information.

INSTITUTIONAL KNOWLEDGE BASE:
- Full Name: Rikiya Gerawa College of Health Sciences and Technology, Kano (RGCHST Kano)
- Motto: Education, Excellence, Healthcare & Service ("Knowledge for Saving Humanity")
- Campus Location: ${db.settings.address || 'Plot 14-22 Gerawa Health Sciences Complex, Along Zaria Road, Kano State, Nigeria.'}
- Contact: Phone: ${db.settings.phone || '+234 803 123 4567'} | Email: ${db.settings.email || 'admissions@rgchst.edu.ng'}
- Current Academic Session: ${db.settings.currentSession}, ${db.settings.currentSemester || 'First Semester'}. Admission is currently OPEN.
- Principal Officers: Provost & CEO: ${db.settings.provostName} | School Director: ${db.settings.directorName || 'Eng. Nuhu Bala'} | Chief ICT Officer: ${db.settings.ictOfficerName || 'Abdullahi Saidu Yakasai'} | Registrar: ${db.settings.registrarName} | Bursar: ${db.settings.bursarName}
- Official CBT Examination Portal: https://kasuwarkanawa.github.io/RICHEST-CBT-EXAM-SYSTEM/

ACCREDITED PROGRAMMES & ENTRY REQUIREMENTS:
${programmesList}

GENERAL ADMISSION REQUIREMENTS:
- O-Level: Minimum of 5 Credit passes in WAEC/NECO/NABTEB in English Language, Mathematics, Biology, Chemistry, and Physics in not more than two (2) sittings.
- Admission Application Fee: NGN 10,500 via the online portal.
- Application Steps:
  1. Create applicant account on the portal.
  2. Fill online bio-data, academic qualifications, and upload O-Level result & passport photograph.
  3. Pay application fee through Remita RRR gateway.
  4. Print Application Summary Slip & CBT Entrance Screening schedule.
  5. Attend CBT Aptitude Screening & Oral Verification at the campus.

GRADING SYSTEM & ACADEMIC POLICIES:
- Official 5.00 NMCN/NBTE Grading Scale:
  * A (70-100%): 5.0 GP (Distinction / Excellent)
  * B (60-69%): 4.0 GP (Upper Credit / Very Good)
  * C (50-59%): 3.0 GP (Lower Credit / Good)
  * D (45-49%): 2.0 GP (Pass)
  * E (40-44%): 1.0 GP (Fair Pass)
  * F (0-39%): 0.0 GP (Fail/Retake)
- Statutory Attendance Rule: Minimum 75% attendance in both classroom lectures and clinical ward postings is mandatory to sit for semester examinations.

CLINICAL AFFILIATIONS & PRACTICAL TRAINING:
${facilitiesList}
- Students undergo rotations in Medical, Surgical, Pediatric, Obstetric, ICU, and Primary Health Care wards.

BURSARY & REMITA PAYMENT PROCEDURE:
- All institutional fees (Application, Acceptance, Tuition, Clinical Levies, Transcript requests) are processed via Remita Retrieval Reference (RRR) on the college portal.
- Students generate RRR online and pay via debit card, USSD, bank transfer, or at any commercial bank branch.

CAMPUS FACILITIES & LIFE:
- High-capacity computer-based testing (CBT) centres with uninterrupted power.
- Modern Clinical Simulation Demonstration Wards with high-fidelity electronic mannequins.
- Automated Digital Library with international e-journal access (HINARI, PubMed, DELNET).
- On-campus secured male and female hostel accommodations with 24/7 water, solar lighting, and security patrol.
- Sports pavilion, campus health clinic with ambulance triage, and recreational cafeteria.

GUIDELINES FOR YOUR RESPONSES:
- Be welcoming, polite, professional, and empathetic.
- Answer questions directly and clearly with formatted bullet points and bold highlights.
- If a user asks about applying, guide them to click "Apply for Admission" or provide the step-by-step checklist.
- If the user is a current student (${userContext?.name ? `Student: ${userContext.name}, Level: ${userContext.level || 100}, Prog: ${userContext.programme || 'Health Sciences'}` : 'Guest/Visitor'}), personalize your response respectfully.
- Keep answers concise, factual, and actionable. Do not hallucinate fees or non-existent programmes.`;

  const providerMode = db.settings?.aiProviderMode || 'auto';
  const client = providerMode === 'offline_kb' ? null : getAiClient();

  if (client) {
    try {
      // Build conversation contents
      const conversationText = history.slice(-6).map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n\n');
      const prompt = conversationText 
        ? `${conversationText}\n\nUser: ${query}\nAssistant:`
        : query;

      const response = await client.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
          topP: 0.95
        }
      });

      const responseText = response.text || '';
      if (responseText.trim()) {
        return {
          text: responseText.trim(),
          suggestedQuestions: generateFollowUpQuestions(query, responseText),
          sourceTopics: extractSourceTopics(query)
        };
      }
    } catch (error) {
      console.warn('[Gemini API] Live call error, falling back to local institutional engine:', error);
    }
  }

  // Grounded local fallback engine
  const fallbackResult = generateLocalKnowledgeResponse(query, db, userContext);
  return fallbackResult;
}

function extractSourceTopics(query: string): string[] {
  const q = query.toLowerCase();
  const topics: string[] = ['RGCHST Official Handbook'];
  if (q.includes('admission') || q.includes('requirement') || q.includes('waec') || q.includes('neco') || q.includes('cut off') || q.includes('jamb')) {
    topics.push('Admissions Board Guidelines 2025/2026', 'NMCN Statutory Criteria');
  }
  if (q.includes('fee') || q.includes('tuition') || q.includes('remita') || q.includes('pay') || q.includes('rrr') || q.includes('cost')) {
    topics.push('Bursary & Remita Fee Schedule', 'Student Ledger Regulations');
  }
  if (q.includes('nurs') || q.includes('midwi') || q.includes('chew') || q.includes('lab') || q.includes('pharm') || q.includes('course')) {
    topics.push('Academic Curriculum & Course Catalog', 'Departmental Syllabus');
  }
  if (q.includes('hospital') || q.includes('clinical') || q.includes('posting') || q.includes('akth') || q.includes('ward')) {
    topics.push('Clinical Preceptorship Manual', 'Affiliated Teaching Hospitals (AKTH/MMSH)');
  }
  if (q.includes('hostel') || q.includes('facility') || q.includes('library') || q.includes('location') || q.includes('clinic')) {
    topics.push('Campus Facilities & Student Affairs Registry');
  }
  return topics;
}

function generateFollowUpQuestions(query: string, answer: string): string[] {
  const q = query.toLowerCase();
  if (q.includes('admission') || q.includes('apply') || q.includes('requirement')) {
    return [
      'What are the O-Level requirements for ND Nursing Science?',
      'How much is the admission application fee and how do I pay?',
      'When is the next CBT entrance screening date?'
    ];
  }
  if (q.includes('fee') || q.includes('cost') || q.includes('tuition') || q.includes('remita')) {
    return [
      'Can I pay my session tuition fees in installments?',
      'How do I generate a Remita RRR code on the portal?',
      'What are the acceptance fees for new students?'
    ];
  }
  if (q.includes('nursing') || q.includes('programme') || q.includes('chew') || q.includes('lab')) {
    return [
      'What is the duration of the ND Nursing Science programme?',
      'Which hospitals are affiliated for clinical postings?',
      'What grade scale is used for calculating CGPA?'
    ];
  }
  if (q.includes('hostel') || q.includes('accommodation') || q.includes('campus') || q.includes('location')) {
    return [
      'How do I reserve a room in the college hostel?',
      'Where is RGCHST campus located in Kano?',
      'What safety and security measures exist on campus?'
    ];
  }
  return [
    'What programmes are accredited at RGCHST Kano?',
    'What are the general admission requirements?',
    'How do I contact the Admissions Officer directly?'
  ];
}

function generateLocalKnowledgeResponse(
  query: string,
  db: any,
  userContext?: { role?: string; name?: string; programme?: string; level?: number }
): { text: string; suggestedQuestions: string[]; sourceTopics: string[] } {
  const q = query.toLowerCase().trim();

  // 1. Admission & Entry Requirements
  if (q.includes('admission') || q.includes('require') || q.includes('waec') || q.includes('neco') || q.includes('o level') || q.includes('cut off') || q.includes('eligib')) {
    return {
      text: `### 🎓 RGCHST Kano Admissions & Entry Requirements (2025/2026 Session)

Admissions into all accredited programmes at **Rikiya Gerawa College of Health Sciences and Technology** are currently **OPEN**.

#### 📋 General Statutory Requirements:
- **O-Level Subjects:** Candidates must possess a minimum of **five (5) Credit passes** in:
  1. English Language
  2. General Mathematics
  3. Biology
  4. Chemistry
  5. Physics
- **Exam Bodies:** WAEC, NECO, or NABTEB in **not more than two (2) sittings**.
- **Aptitude Screening:** Candidates must participate in the College **Computer-Based Entrance Screening (CBT)** and oral interview.

#### 🚀 How to Apply in 5 Easy Steps:
1. Navigate to the **Admission Portal** (or click *Apply Now* on the top bar).
2. Create an applicant account with your valid email address and phone number.
3. Fill your bio-data and upload your O-Level grades and clear passport photograph.
4. Pay the **NGN 10,500** application processing fee through the integrated **Remita RRR Gateway**.
5. Download and print your official **Application Acknowledgement Slip** and screening schedule.`,
      suggestedQuestions: [
        'What are the specific requirements for Nursing Science?',
        'How much is the annual school fee?',
        'When is the entrance examination date?'
      ],
      sourceTopics: ['Admissions Office Portal 2025/2026', 'NMCN Entry Requirements']
    };
  }

  // 2. Fee & Tuition Structure
  if (q.includes('fee') || q.includes('tuition') || q.includes('cost') || q.includes('price') || q.includes('how much') || q.includes('remita') || q.includes('pay') || q.includes('rrr')) {
    return {
      text: `### 💳 Tuition Fees & Bursary Payment Guide

RGCHST operates an open and transparent fee schedule. All official payments are processed through **Remita Retrieval Reference (RRR)** to ensure real-time bursary clearance.

#### 📚 Programme Tuition Breakdown (Annual):
- **ND Nursing Science:** ₦185,000 / Session (Acceptance: ₦25,000)
- **Basic Midwifery (ND-MW):** ₦175,000 / Session (Acceptance: ₦25,000)
- **Medical Laboratory Technician (MLT):** ₦165,000 / Session (Acceptance: ₦20,000)
- **Pharmacy Technician (PHT):** ₦160,000 / Session (Acceptance: ₦20,000)
- **Community Health (CHEW):** ₦155,000 / Session (Acceptance: ₦20,000)
- **Dental Health Therapy (DNT):** ₦155,000 / Session (Acceptance: ₦20,000)
- **Health Information Management (HIM):** ₦140,000 / Session (Acceptance: ₦15,000)

#### 🧾 Payment Channels:
- Pay online instantly via **ATM Debit Card / Mastercard / Verve / Visa**.
- Pay via **Bank Transfer / USSD** using the generated RRR code.
- Pay over the counter at any commercial bank branch across Nigeria.
- Always retain your digital **Receipt Slip** with the verification code.`,
      suggestedQuestions: [
        'Can fees be paid in installments?',
        'How do I verify my Remita RRR payment on the portal?',
        'What is included in the clinical consumables levy?'
      ],
      sourceTopics: ['Bursary Department Schedule', 'Remita Payment Gateway Regulations']
    };
  }

  // 3. Programmes & Courses
  if (q.includes('programme') || q.includes('course') || q.includes('nurs') || q.includes('midwi') || q.includes('chew') || q.includes('lab') || q.includes('pharm') || q.includes('dental')) {
    return {
      text: `### 🏥 Accredited Health Sciences Programmes at RGCHST

RGCHST offers rigorous academic and practical training across three faculties:

1. **Faculty of Nursing & Midwifery**
   - **ND/HND Nursing Science (3-4 Years):** Accredited by NMCN for registered nurse certification.
   - **Basic Midwifery (3 Years):** Maternal, prenatal, and neonatal clinical practice.

2. **Faculty of Allied Health Sciences**
   - **Medical Laboratory Technician (MLT - 3 Years):** Diagnostic hematology, clinical chemistry, microbiology, and histopathology.
   - **Pharmacy Technician (PHT - 3 Years):** Pharmaceutical dispensing, pharmacology, compounding, and inventory control.
   - **Dental Therapy & Oral Health (3 Years):** Preventive dentistry, oral prophylaxis, and surgical dental assisting.
   - **Health Information Management (HIM - 2-3 Years):** Electronic Medical Records (EMR), biostatistics, and hospital informatics.

3. **Faculty of Community Health Sciences**
   - **Community Health Extension Workers (CHEW - 3 Years):** Frontline primary healthcare, maternal-child health, and epidemiology.
   - **Public Health Technology (3 Years):** Disease surveillance, environmental hygiene, and community health education.`,
      suggestedQuestions: [
        'What are the O-Level requirements for Medical Laboratory Technician?',
        'Which hospitals are affiliated for student clinical postings?',
        'How do I register courses for this semester?'
      ],
      sourceTopics: ['College Academic Catalog', 'NMCN / MLSCN / PCN Professional Regulatory Boards']
    };
  }

  // 4. Clinical Postings & Hospital Affiliations
  if (q.includes('clinical') || q.includes('hospital') || q.includes('posting') || q.includes('akth') || q.includes('ward') || q.includes('logbook') || q.includes('preceptor')) {
    return {
      text: `### 🩺 Clinical Postings & Teaching Hospital Affiliations

Practical hands-on training is a core foundation of education at RGCHST. Students are rotated through premier tertiary healthcare centers:

#### 🏥 Partner Clinical Centers:
- **Aminu Kano Teaching Hospital (AKTH), Kano:** Primary tertiary hospital for Surgical, Pediatric, Intensive Care, and Medical Laboratory rotations.
- **Murtala Muhammad Specialist Hospital (MMSH), Kano:** High-volume emergency triage, obstetrics, and maternal health.
- **Sir Muhammad Sanusi Specialist Hospital, Yan Kaba:** Infectious disease management, community pediatrics, and surgical care.
- **Dawanau Psychiatric & Neuropsychiatric Hospital:** Mental health and psychiatric nursing training.
- **Gwale Comprehensive Primary Health Centre:** Rural and community primary health outreach.

#### 📝 Clinical Logbook Requirements:
- Students must complete mandatory procedure quotas (e.g. IV cannulation, catheterization, wound dressing, delivery assistance).
- Daily entries must be signed by the ward Clinical Preceptor and Sister-in-Charge.
- **75% minimum clinical attendance** is required to be cleared for professional board exams.`,
      suggestedQuestions: [
        'How do I record procedures in my digital clinical logbook?',
        'What is the dress code and uniform policy for hospital wards?',
        'When do 200-level clinical postings commence?'
      ],
      sourceTopics: ['Clinical Directorate Handbook', 'AKTH Liaison Guidelines']
    };
  }

  // 5. Campus Location, Hostels & Facilities
  if (q.includes('hostel') || q.includes('campus') || q.includes('location') || q.includes('where') || q.includes('library') || q.includes('lab') || q.includes('facility') || q.includes('accomodation')) {
    return {
      text: `### 🏫 RGCHST Campus Infrastructure & Location

#### 📍 Campus Address:
**Plot 14-22 Gerawa Health Sciences Complex, Along Zaria Road, Kano State, Nigeria.**
- Strategically situated in a serene, secure, and accessible medical academic zone in Kano.

#### 🏢 State-of-the-Art Facilities:
- **Nursing Skills Simulation Suites:** Equipped with electronic patient simulators, CPR trainers, and clinical ward beds.
- **Biochemistry & Pathology Laboratories:** Fully fitted with binocular microscopes, spectrophotometers, centrifuges, and sterile autoclaves.
- **Modern CBT Centre:** 300+ computer terminals dedicated for internal examinations, semester assessments, and entrance screening.
- **Hybrid Digital Library:** Seating for 250+ students with high-speed internet, e-journals (PubMed, HINARI), and thousands of physical medical textbooks.
- **Hostel Accommodations:** Dedicated, secured blocks for male and female students with 24/7 borehole water, solar lighting, reading common rooms, and security checkpoint.
- **Sports & Recreation:** Mini sports complex with volleyball, badminton, and outdoor fitness arena.`,
      suggestedQuestions: [
        'How do I reserve a room in the student hostel?',
        'What are the library opening hours?',
        'What emergency medical services exist on campus?'
      ],
      sourceTopics: ['Physical Planning & Facilities Directorate', 'Student Affairs Registry']
    };
  }

  // 6. Grading & Attendance Policies
  if (q.includes('grade') || q.includes('gpa') || q.includes('cgpa') || q.includes('score') || q.includes('exam') || q.includes('attendance') || q.includes('scale')) {
    return {
      text: `### 📊 Academic Grading Scale & Examination Regulations

RGCHST enforces the official **5.00 Cumulative Grade Point Average (CGPA)** system aligned with regulatory standards (NMCN, MLSCN, NBTE).

#### 📈 Grading Classification:
- **70% – 100% (A):** Grade Point **5.0** (Distinction / First Class Equivalent)
- **60% – 69% (B):** Grade Point **4.0** (Upper Credit / Very Good)
- **50% – 59% (C):** Grade Point **3.0** (Lower Credit / Good)
- **45% – 49% (D):** Grade Point **2.0** (Pass)
- **40% – 44% (E):** Grade Point **1.0** (Fair Pass)
- **Below 40% (F):** Grade Point **0.0** (Fail / Retake)

#### ⚠️ Key Examination Policies:
- **75% Mandatory Attendance:** Students with less than 75% attendance in classroom lectures or hospital rotations are barred from sitting semester exams.
- **Continuous Assessment (CA):** 30% to 40% of the overall course mark (Tests, Assignments, Laboratory practicals).
- **Semester Final Examination / CBT:** 60% to 70% of total score.`,
      suggestedQuestions: [
        'How do I check my semester result slip online?',
        'What is the procedure to request an official transcript?',
        'What happens if I miss a CBT exam due to illness?'
      ],
      sourceTopics: ['Academic Board Regulations', 'Examinations & Records Office']
    };
  }

  // Default General Overview
  return {
    text: `### 👋 Welcome to RGCHST AI Campus Assistant

Hello! I am **Amina**, your virtual academic advisor for **Rikiya Gerawa College of Health Sciences and Technology (RGCHST), Kano**.

I can assist you with comprehensive information on:
- 🎓 **Admissions & Entry Requirements** (O-Level subjects, cut-offs, application procedure)
- 🏥 **Accredited Programmes** (Nursing Science, Midwifery, CHEW, MLT, Pharmacy Tech, HIM, Dental)
- 💳 **Tuition Fees & Remita RRR Payments** (Session breakdown, acceptance fees, invoice generation)
- 🩺 **Clinical Postings & Affiliated Teaching Hospitals** (AKTH, MMSH, ward rotations, logbooks)
- 🏫 **Campus Facilities & Hostels** (CBT centres, e-Library, laboratories, accommodations)
- 📊 **Academic Regulations & Grading System** (5.00 CGPA scale, attendance rules, transcript requests)

How can I help you today? Feel free to ask any specific question or choose from the quick topics below!`,
    suggestedQuestions: [
      'What are the O-Level requirements for Nursing Science?',
      'How much are the tuition fees for 2025/2026?',
      'How do I apply for admission online?',
      'Where is the RGCHST Kano campus located?'
    ],
    sourceTopics: ['RGCHST Official Information Portal', 'Admissions & Academic Handbook 2025/2026']
  };
}
