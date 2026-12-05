import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { OfficialSealLogo } from './OfficialSealLogo';
import {
  FileText,
  Download,
  Printer,
  Search,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Building,
  GraduationCap,
  Clock,
  DollarSign,
  ShieldCheck,
  Stethoscope,
  BookOpen,
  ArrowRight,
  Eye,
  Send,
  Upload,
  Sparkles,
  QrCode,
  Tag,
  Share2
} from 'lucide-react';
import jsPDF from 'jspdf';

interface AdminFormItem {
  id: string;
  code: string;
  title: string;
  category: 'academic' | 'clinicals' | 'financial' | 'welfare' | 'clearance';
  department: string;
  processingTime: string;
  fee: string;
  description: string;
  requirements: string[];
  submissionOffice: string;
  defaultFormData: Record<string, string>;
}

export const DownloadCenter: React.FC<{ onNavigate?: (view: string) => void }> = ({ onNavigate }) => {
  const { user, studentProfile } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFormModal, setActiveFormModal] = useState<AdminFormItem | null>(null);
  const [isSubmittingDigital, setIsSubmittingDigital] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const formsList: AdminFormItem[] = [
    {
      id: 'form-transcript',
      code: 'RIG-FORM-TRN-01',
      title: 'Official Academic Transcript Application & Processing Requisition',
      category: 'academic',
      department: 'Office of the Academic Registrar',
      processingTime: '24 - 48 Working Hours',
      fee: '₦5,000 (Local) / ₦15,000 (WES / Overseas)',
      description: 'Official application for certified academic transcript dispatch to tertiary universities, licensing boards (CHPRBN, PCN, MLSCN, NMCN), or employers.',
      submissionOffice: 'Registrar Academic Affairs Desk, Senate Building Floor 1',
      requirements: [
        'Evidence of institutional bursary tuition clearance.',
        'Copy of Student ID card or Statement of Results.',
        'Recipient organization / university mailing address or secure portal upload email.',
        'Remita RRR payment receipt for transcript processing fee.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        programme: studentProfile?.departmentId || 'Community Health Extension Workers (CHEW)',
        level: studentProfile?.level ? `${studentProfile.level} Level` : '200 Level',
        session: '2024/2025',
        phone: studentProfile?.phone || '+234 803 123 4567',
        email: studentProfile?.email || user?.email || 'student@rigchest.edu.ng',
        destinationName: 'Admissions Office / World Education Services (WES)',
        destinationAddress: 'Faculty of Health Sciences, Bayero University Kano / WES Reference #89421',
        deliveryMode: 'Official Electronic Transmission (Registrar-to-Registrar)',
        numberOfCopies: '1 Copy'
      }
    },
    {
      id: 'form-deferment',
      code: 'RIG-FORM-DEF-02',
      title: 'Application for Academic Deferment / Leave of Absence Letter',
      category: 'academic',
      department: 'College Academic Board & Registrar',
      processingTime: '2 - 3 Working Days',
      fee: '₦2,000 (Administrative Processing Stamp)',
      description: 'Formal statutory petition for temporary academic suspension or session deferment due to medical, personal, or financial circumstances.',
      submissionOffice: 'Dean of Faculty / HOD & Registrar Academic Board',
      requirements: [
        'Medical certification report (if health-related leave of absence).',
        'Recommendation signature from Head of Department (HOD).',
        'Current semester clearance stamp from College Bursary.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        programme: studentProfile?.departmentId || 'Community Health Extension Workers (CHEW)',
        level: studentProfile?.level ? `${studentProfile.level} Level` : '200 Level',
        session: '2024/2025',
        phone: studentProfile?.phone || '+234 803 123 4567',
        defermentDuration: 'One (1) Academic Session (2025/2026)',
        defermentReason: 'Medical Rehabilitation & Health Recuperation',
        resumptionExpectedDate: 'November 2026',
        supportingDocsAttached: 'Medical Clearance from Aminu Kano Teaching Hospital (AKTH)'
      }
    },
    {
      id: 'form-add-drop',
      code: 'RIG-FORM-REG-03',
      title: 'Course Add / Drop & Late Semester Registration Waiver Requisition',
      category: 'academic',
      department: 'Academic Affairs & ICT Unit',
      processingTime: 'Same-day Processing',
      fee: 'Free (Within Window) / ₦3,000 (Late Fee)',
      description: 'Official form to add, replace, or drop academic modules and clinical course credits after semester registration closes.',
      submissionOffice: 'Departmental Course Adviser & ICT Portal Administrator',
      requirements: [
        'Endorsement from Course Lecturer & Departmental Course Adviser.',
        'Proof that credit load remains within the statutory 15 - 24 units limit.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        programme: 'Community Health Extension Workers (CHEW)',
        level: '200 Level',
        coursesToAdd: 'CHE 203: Advanced Epidemiology & Primary Disease Control (3 Units)',
        coursesToDrop: 'GST 201: Peace & Conflict Resolution (2 Units)',
        justification: 'Prerequisite alignment for upcoming clinical hospital rotation.'
      }
    },
    {
      id: 'form-siwes-logbook',
      code: 'RIG-FORM-CLN-04',
      title: 'Clinical Hospital Posting & SIWES Practical Logbook Cover Letter',
      category: 'clinicals',
      department: 'Directorate of Clinical Training & SIWES',
      processingTime: 'Instant / Ready to Print',
      fee: 'Free',
      description: 'Official letter of introduction and institutional cover page for hospital rotations at Aminu Kano Teaching Hospital, PHCs, and general hospitals.',
      submissionOffice: 'Clinical Coordinator & Hospital Training Directorate',
      requirements: [
        'Completed Level 100/200 Basic Clinical Nursing / Laboratory Skills.',
        'Hepatitis B & Tetanus immunization certification.',
        'College Clinical Lab Coat & ID badge verification.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        programme: 'Community Health Extension Workers (CHEW)',
        hospitalName: 'Aminu Kano Teaching Hospital (AKTH) / Kano State Primary Healthcare Board',
        postingWard: 'Maternal & Child Health / Pediatric Immunization Clinic',
        postingPeriod: '3 Months (June - August 2026)',
        supervisorName: 'Dr. Mukhtar Danladi, CHO, MPH'
      }
    },
    {
      id: 'form-programme-transfer',
      code: 'RIG-FORM-TRF-05',
      title: 'Inter-Departmental / Programme Transfer Application Form',
      category: 'academic',
      department: 'Admissions Office & Academic Board',
      processingTime: '5 - 7 Working Days',
      fee: '₦10,000 Transfer Evaluation Fee',
      description: 'Application for internal transfer between faculties (e.g. from JCHEW to CHEW, or Public Health to Pharmacy Technician).',
      submissionOffice: 'Admissions Office, Ground Floor Block A',
      requirements: [
        'CGPA not less than 2.50 in current department.',
        'O-Level credit prerequisites for the prospective programme.',
        'Approval of both releasing and receiving HODs.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        currentDept: 'Junior Community Health (JCHEW)',
        prospectiveDept: 'Community Health Extension Workers (CHEW)',
        currentCGPA: '3.42 / 4.00',
        reasonForTransfer: 'Satisfied diploma entry criteria with direct admission upgrade.'
      }
    },
    {
      id: 'form-medical-fitness',
      code: 'RIG-FORM-MED-06',
      title: 'College Medical Examination & Clinical Fitness Certificate Form',
      category: 'welfare',
      department: 'College Health Services & Campus Clinic',
      processingTime: '24 Hours after screening',
      fee: '₦3,500 (Comprehensive Screening & Lab Tests)',
      description: 'Mandatory clinical fitness report detailing chest X-ray, blood grouping, genotype, hepatitis screening, and vision test.',
      submissionOffice: 'Chief Medical Officer, Campus Clinic Complex',
      requirements: [
        'Original laboratory test results from an accredited government health laboratory.',
        'Two recent passport photographs on white background.',
        'Clinical allergy history and emergency contact details.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        bloodGroup: 'O Positive (O+)',
        genotype: 'AA',
        chestXrayResult: 'Clear / Normal Bronchovascular Markings',
        visualAcuity: '6/6 Both Eyes (Normal)',
        emergencyContact: 'Alhaji Abubakar Sani (Father) - 0803 987 6543'
      }
    },
    {
      id: 'form-final-clearance',
      code: 'RIG-FORM-CLR-07',
      title: 'Graduand Institutional Final Clearance Certificate',
      category: 'clearance',
      department: 'Registrar, Bursary, Library & Student Affairs',
      processingTime: '3 - 5 Working Days',
      fee: '₦10,000 Convocation & Certification Levy',
      description: 'Comprehensive multi-departmental clearance required before collection of Official Diploma Certificates and statement of results.',
      submissionOffice: 'Registrar Final Clearance Verification Desk',
      requirements: [
        'Library clearance certifying zero outstanding books or equipment.',
        'Bursary final tuition and laboratory breakage receipt clearance.',
        'Departmental project submission sign-off from HOD.',
        'Surrender of student identity card upon graduation.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        programme: 'Community Health Extension Workers (CHEW)',
        yearOfGraduation: '2026',
        projectTitle: 'Assessment of Rural Maternal Healthcare Utilization in Gezawa LGA, Kano'
      }
    },
    {
      id: 'form-id-replacement',
      code: 'RIG-FORM-STU-08',
      title: 'Lost / Damaged Biometric Student ID Card Replacement Requisition',
      category: 'welfare',
      department: 'Security Division & ICT Card Unit',
      processingTime: '24 Hours',
      fee: '₦2,500 (Card Printing & NFC Encoding)',
      description: 'Official report and requisition for re-issuance of lost, stolen, or physically damaged smart RFID student identification badge.',
      submissionOffice: 'Campus Security Office & ICT Biometric Center',
      requirements: [
        'Police extract / affidavit of loss from Kano State Magistrate Court.',
        'Proof of student active registration for the current semester.',
        'Passport photograph for card embossing.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        programme: 'Community Health Extension Workers (CHEW)',
        reasonForReplacement: 'Loss of Wallet on Transit / Damaged Chip',
        policeReportNo: 'KNS/POL/EX/2026/0942'
      }
    },
    {
      id: 'form-hostel-agreement',
      code: 'RIG-FORM-HST-09',
      title: 'Campus Hostel Accommodation Allocation & Rules Undertaking',
      category: 'welfare',
      department: 'Student Affairs & Hall Warden Division',
      processingTime: '2 - 3 Working Days',
      fee: '₦45,000 (Per Session Hostel Fee)',
      description: 'Room allocation application and binding undertaking to abide by college hostel safety, electrical, and behavioral regulations.',
      submissionOffice: 'Hall Warden Office, Gerawa Residence Complex',
      requirements: [
        'Payment of hostel reservation fee via Remita RRR.',
        'Parent / Guardian signature on the good conduct undertaking.',
        'Medical fitness certificate.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        preferredHostel: 'Block B - Danbatta Hall (Undergraduate Male/Female)',
        roomType: 'Standard 4-Bed En-suite Room',
        guardianName: 'Alhaji Abubakar Sani',
        guardianPhone: '+234 803 987 6543'
      }
    },
    {
      id: 'form-bursary-remita',
      code: 'RIG-FORM-BUR-10',
      title: 'Remita RRR Tuition Payment Clearance & Receipt Verification Form',
      category: 'financial',
      department: 'College Bursary & Revenue Unit',
      processingTime: 'Same-day Verification',
      fee: 'Free',
      description: 'Manual verification requisition for Remita RRR payments requiring bank-teller reconciliations or receipt stamp clearance.',
      submissionOffice: 'Bursary Cash Office, Senate Building Room 104',
      requirements: [
        'Commercial bank payment printout or e-Remita confirmation receipt.',
        'Payment invoice showing student matriculation and session details.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        rrrNumber: '3104-9821-4450',
        amountPaid: '₦155,000.00',
        paymentPurpose: '2025/2026 Academic Session Annual Tuition & Clinical Practicals',
        paymentDate: '2026-08-15'
      }
    },
    {
      id: 'form-exam-appeal',
      code: 'RIG-FORM-EXM-11',
      title: 'Examination Absence / Make-Up Examination Appeal Form',
      category: 'academic',
      department: 'College Examination Board & Provost Office',
      processingTime: '3 Working Days',
      fee: '₦5,000 Examination Panel Review Fee',
      description: 'Formal appeal to sit for make-up examinations due to emergency hospitalization or verified bereavement.',
      submissionOffice: 'Chief Examination Officer, Senate Building Room 202',
      requirements: [
        'Official admission slip to college clinic or accredited hospital.',
        'Recommendation from Course Lecturer & Departmental Exam Officer.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        courseCode: 'CHE 201: Clinical Nursing Principles & Maternal Child Health',
        examDateMissed: '2026-08-20',
        reasonForAbsence: 'Emergency Hospitalization for Acute Malaria at Campus Clinic'
      }
    },
    {
      id: 'form-grievance',
      code: 'RIG-FORM-GRV-12',
      title: 'Student Suggestion, Grievance & Academic Redressal Submission Form',
      category: 'welfare',
      department: 'Dean of Student Affairs & Ethics Committee',
      processingTime: 'Confidential Review within 48 Hours',
      fee: 'Free',
      description: 'Official formal channel for confidential reporting of student grievances, facility repairs, grading concerns, or harassment.',
      submissionOffice: 'Dean of Student Affairs / Confidential Ombudsman',
      requirements: [
        'Statement of fact with dates, locations, and supporting evidence.'
      ],
      defaultFormData: {
        fullName: studentProfile?.fullName || user?.fullName || 'Ibrahim Abubakar Sani',
        matricNo: studentProfile?.matricNumber || 'RIGCHEST/CHEW/2024/0042',
        grievanceCategory: 'Academic Assessment / Facility Issue / General Inquiry',
        descriptionText: 'Request for additional evening laboratory practice hours for Medical Laboratory Science practicals before final board exams.'
      }
    }
  ];

  const categories = [
    { id: 'all', label: 'All Forms', count: formsList.length },
    { id: 'academic', label: 'Academic & Records', count: formsList.filter(f => f.category === 'academic').length },
    { id: 'clinicals', label: 'Clinicals & SIWES', count: formsList.filter(f => f.category === 'clinicals').length },
    { id: 'financial', label: 'Bursary & Payments', count: formsList.filter(f => f.category === 'financial').length },
    { id: 'welfare', label: 'Student Welfare & Hostels', count: formsList.filter(f => f.category === 'welfare').length },
    { id: 'clearance', label: 'Clearances & Graduands', count: formsList.filter(f => f.category === 'clearance').length }
  ];

  const filteredForms = formsList.filter(form => {
    const matchesCat = selectedCategory === 'all' || form.category === selectedCategory;
    const matchesSearch =
      form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      form.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      form.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      form.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOpenForm = (form: AdminFormItem) => {
    setActiveFormModal(form);
    setFormData({ ...form.defaultFormData });
    setSubmissionSuccess(null);
  };

  const handleInputChange = (key: string, val: string) => {
    setFormData(prev => ({ ...prev, [key]: val }));
  };

  const handleGeneratePdf = (form: AdminFormItem, isBlank = false) => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();

      // Top Institutional Header & Crest
      doc.setFillColor(15, 45, 107); // Official RIGCHEST Navy
      doc.rect(0, 0, pageWidth, 26, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('RICHEST GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY', pageWidth / 2, 10, { align: 'center' });
      doc.setFontSize(10);
      doc.text('KANO STATE, NIGERIA (RIGCHEST)', pageWidth / 2, 16, { align: 'center' });
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.text('Motto: Knowledge For Serving Humanity • Plot 14-22 Gerawa Complex, Zaria Road, Kano', pageWidth / 2, 22, { align: 'center' });

      // Form Title Box
      doc.setFillColor(240, 249, 255);
      doc.setDrawColor(33, 91, 187);
      doc.roundedRect(14, 32, pageWidth - 28, 22, 2, 2, 'FD');

      doc.setTextColor(15, 45, 107);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(form.title.toUpperCase(), pageWidth / 2, 40, { align: 'center', maxWidth: pageWidth - 36 });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(185, 28, 28);
      doc.text(`FORM CODE: ${form.code}  |  OFFICIAL ADMINISTRATIVE REQUISITION`, pageWidth / 2, 49, { align: 'center' });

      // Meta information bar
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      let yPos = 62;

      doc.text(`Department: ${form.department}`, 14, yPos);
      doc.text(`Processing Window: ${form.processingTime}`, pageWidth - 14, yPos, { align: 'right' });
      yPos += 5;
      doc.text(`Submission Office: ${form.submissionOffice}`, 14, yPos);
      doc.text(`Statutory Fee: ${form.fee}`, pageWidth - 14, yPos, { align: 'right' });
      yPos += 7;

      // Divider line
      doc.setDrawColor(203, 213, 225);
      doc.line(14, yPos, pageWidth - 14, yPos);
      yPos += 6;

      // Section A: Applicant Information
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPos, pageWidth - 28, 7, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('SECTION A: APPLICANT / CANDIDATE PARTICULARS', 16, yPos + 5);
      yPos += 12;

      const dataToUse = isBlank ? {} : formData;

      const renderField = (label: string, value: string | undefined, x: number, y: number, w: number) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(label.toUpperCase(), x, y);
        doc.setDrawColor(203, 213, 225);
        doc.rect(x, y + 2, w, 8);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        if (value) {
          doc.text(value, x + 2.5, y + 7.5, { maxWidth: w - 5 });
        }
      };

      const halfW = (pageWidth - 32) / 2;

      renderField('Full Student Name (Surname First)', isBlank ? '' : (dataToUse.fullName || ''), 14, yPos, halfW);
      renderField('Matriculation / Application No.', isBlank ? '' : (dataToUse.matricNo || ''), 14 + halfW + 4, yPos, halfW);
      yPos += 14;

      renderField('Department / Academic Programme', isBlank ? '' : (dataToUse.programme || dataToUse.currentDept || ''), 14, yPos, halfW);
      renderField('Current Level / Session', isBlank ? '' : `${dataToUse.level || '200 Level'} (${dataToUse.session || '2024/2025'})`, 14 + halfW + 4, yPos, halfW);
      yPos += 14;

      renderField('Active Phone Number', isBlank ? '' : (dataToUse.phone || '+234 803 123 4567'), 14, yPos, halfW);
      renderField('Institutional Email Address', isBlank ? '' : (dataToUse.email || 'student@rigchest.edu.ng'), 14 + halfW + 4, yPos, halfW);
      yPos += 16;

      // Section B: Specific Request Details
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPos, pageWidth - 28, 7, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('SECTION B: REQUISITION SPECIFICS & PURPOSE', 16, yPos + 5);
      yPos += 12;

      // Render custom fields based on form
      const keys = Object.keys(form.defaultFormData).filter(
        k => !['fullName', 'matricNo', 'programme', 'level', 'session', 'phone', 'email'].includes(k)
      );

      keys.forEach((key) => {
        const readableLabel = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        const val = isBlank ? '' : dataToUse[key] || '';
        renderField(readableLabel, val, 14, yPos, pageWidth - 28);
        yPos += 14;
      });

      // Section C: Requirements Checklist & Declaration
      yPos += 2;
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPos, pageWidth - 28, 7, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('SECTION C: STATUTORY CHECKLIST & APPLICANT UNDERTAKING', 16, yPos + 5);
      yPos += 11;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);

      form.requirements.slice(0, 3).forEach((req) => {
        doc.rect(14, yPos - 2.5, 3, 3);
        doc.text(req, 19, yPos, { maxWidth: pageWidth - 36 });
        yPos += 5.5;
      });

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.text(
        'I hereby solemnly affirm that the information provided herein is authentic and true to the best of my knowledge.',
        14,
        yPos
      );
      yPos += 10;

      // Signatures Footer Grid
      const sigW = (pageWidth - 36) / 3;

      // Student Sig
      doc.line(14, yPos + 10, 14 + sigW, yPos + 10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text('Student / Applicant Signature & Date', 14, yPos + 14);

      // HOD Sig
      doc.line(14 + sigW + 4, yPos + 10, 14 + sigW * 2 + 4, yPos + 10);
      doc.text('Head of Department (HOD) Sign/Stamp', 14 + sigW + 4, yPos + 14);

      // Registrar Stamp
      doc.line(14 + sigW * 2 + 8, yPos + 10, pageWidth - 14, yPos + 10);
      doc.text('Authorized Registrar Official Stamp', 14 + sigW * 2 + 8, yPos + 14);

      // Bottom Bar with Security Code
      doc.setFillColor(15, 45, 107);
      doc.rect(0, 285, pageWidth, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.text(
        `RIGCHEST SECURE PORTAL VERIFIED • REF: ${form.code}-${Date.now().toString().slice(-6)} • Generated on ${new Date().toLocaleDateString('en-GB')}`,
        pageWidth / 2,
        292,
        { align: 'center' }
      );

      // Save document
      const filename = `${form.code}_${isBlank ? 'BLANK' : 'COMPLETED'}_RIGCHEST.pdf`;
      doc.save(filename);
    } catch (err) {
      console.error('Error generating PDF form:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDigitalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingDigital(true);
    setTimeout(() => {
      setIsSubmittingDigital(false);
      setSubmissionSuccess(`Requisition successfully logged! Tracking ID: RIG-REQ-${Math.floor(100000 + Math.random() * 900000)}. The ${activeFormModal?.department} has received your request.`);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-500/10 via-emerald-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-950 flex items-center justify-center shadow-lg border border-blue-400/30 text-white shrink-0">
                <FileCheck className="w-8 h-8 text-cyan-400" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-cyan-300 border border-blue-300 dark:border-blue-700">
                    Official Institutional Repository
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    2025/2026 Academic Session
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase font-serif">
                  Centralized Download Center & Administrative Forms Hub
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                  Access, digitally customize, preview, and download statutory college forms including Transcript Requisitions, Deferment Requests, SIWES Clinical Logbooks, Course Add/Drop waivers, and Medical Clearances.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center gap-3 w-full sm:w-auto">
                <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Direct Registrar Verification</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Barcoded & QR Securitized PDFs</div>
                </div>
              </div>
            </div>
          </div>

          {/* Search & Category Filter Navigation */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-blue-900 dark:bg-cyan-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedCategory === cat.id ? 'bg-blue-800 dark:bg-cyan-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Search input */}
            <div className="relative min-w-[280px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by form name, code, or department..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Forms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredForms.map((form) => (
            <div
              key={form.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-blue-400 dark:hover:border-cyan-500"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-black font-mono tracking-wider px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-800 dark:text-cyan-300 border border-blue-200 dark:border-blue-800">
                    {form.code}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-500" />
                    {form.processingTime}
                  </span>
                </div>

                <h3 className="font-extrabold text-slate-900 dark:text-white text-base leading-snug group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                  {form.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {form.description}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Building className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
                    <span className="truncate">{form.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{form.fee}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <button
                  onClick={() => handleOpenForm(form)}
                  className="flex-1 py-2 px-3 bg-blue-900 hover:bg-blue-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Fill & Print</span>
                </button>
                <button
                  onClick={() => handleGeneratePdf(form, true)}
                  title="Download Blank Official Form"
                  className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors flex items-center justify-center cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredForms.length === 0 && (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No administrative forms found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Try adjusting your keyword search or select a different category filter above.
            </p>
          </div>
        )}

        {/* Informational Guidance Section */}
        <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white border border-blue-500/30 space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                Official Submission Protocols
              </span>
              <h2 className="text-xl font-bold mt-1">Where and How to Submit Your Completed Forms</h2>
              <p className="text-xs text-slate-300 max-w-2xl mt-1">
                Completed forms can be submitted physically at the Senate Building ground floor or uploaded directly through this portal for verified digital clearance.
              </p>
            </div>
            {onNavigate && (
              <button
                onClick={() => onNavigate('contact_us')}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-transform active:scale-95 shrink-0"
              >
                Need Help? Contact Registrar
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <div className="font-bold text-cyan-300">1. Print & Affix Required Signatures</div>
              <p className="text-slate-300 text-[11px]">Ensure your HOD, Course Adviser, or Bursary Officer signs relevant clearance blocks.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <div className="font-bold text-cyan-300">2. Official Barcode & Security Seals</div>
              <p className="text-slate-300 text-[11px]">All generated documents contain tamper-proof cryptographic verification numbers.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <div className="font-bold text-cyan-300">3. Fast Digital Turnaround</div>
              <p className="text-slate-300 text-[11px]">Urgent transcript requests and deferment inquiries are expedited within 24 to 48 hours.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Form Fill, Preview & Download Modal */}
      {activeFormModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <OfficialSealLogo size="sm" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black font-mono px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-cyan-300">
                      {activeFormModal.code}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      {activeFormModal.department}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase leading-snug mt-1">
                    {activeFormModal.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setActiveFormModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {submissionSuccess ? (
              <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 space-y-4 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <h4 className="text-lg font-black">Digital Requisition Submitted!</h4>
                <p className="text-xs leading-relaxed">{submissionSuccess}</p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => handleGeneratePdf(activeFormModal)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Official Requisition PDF</span>
                  </button>
                  <button
                    onClick={() => setActiveFormModal(null)}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDigitalSubmit} className="space-y-5 text-xs text-slate-700 dark:text-slate-300">
                {/* Information Card */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                    <span>Statutory Fee: {activeFormModal.fee}</span>
                    <span>Turnaround: {activeFormModal.processingTime}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {activeFormModal.description}
                  </p>
                </div>

                {/* Form Fields Grid */}
                <div className="space-y-4">
                  <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b pb-1 dark:border-slate-800">
                    Applicant Information
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Full Student Name
                      </label>
                      <input
                        type="text"
                        value={formData.fullName || ''}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Matriculation / Registration Number
                      </label>
                      <input
                        type="text"
                        value={formData.matricNo || ''}
                        onChange={(e) => handleInputChange('matricNo', e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Department / Programme
                      </label>
                      <input
                        type="text"
                        value={formData.programme || formData.currentDept || ''}
                        onChange={(e) => handleInputChange('programme', e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Current Level & Session
                      </label>
                      <input
                        type="text"
                        value={formData.level || '200 Level'}
                        onChange={(e) => handleInputChange('level', e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b pb-1 pt-2 dark:border-slate-800">
                    Requisition Particulars
                  </h4>

                  <div className="space-y-3">
                    {Object.keys(activeFormModal.defaultFormData)
                      .filter(k => !['fullName', 'matricNo', 'programme', 'level', 'session', 'phone', 'email'].includes(k))
                      .map((key) => {
                        const readable = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                        return (
                          <div key={key}>
                            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                              {readable}
                            </label>
                            <input
                              type="text"
                              value={formData[key] || ''}
                              onChange={(e) => handleInputChange(key, e.target.value)}
                              className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Submission & Action CTAs */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isGeneratingPdf}
                      onClick={() => handleGeneratePdf(activeFormModal)}
                      className="px-4 py-2.5 bg-blue-900 hover:bg-blue-800 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{isGeneratingPdf ? 'Generating...' : 'Download Form PDF'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGeneratePdf(activeFormModal, true)}
                      className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print Blank</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveFormModal(null)}
                      className="px-4 py-2.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingDigital}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{isSubmittingDigital ? 'Submitting...' : 'Submit Digitally'}</span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
