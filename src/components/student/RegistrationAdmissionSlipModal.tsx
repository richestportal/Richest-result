import React, { useState } from 'react';
import {
  Printer,
  Download,
  X,
  CheckCircle2,
  Award,
  FileText,
  Building2,
  ShieldCheck,
  GraduationCap,
  Calendar,
  User,
  Clock,
  FileCheck,
  Eye,
  BookOpen,
  Layers,
  Settings,
  AlertCircle,
  Check,
  Sparkles,
  QrCode
} from 'lucide-react';
import jsPDF from 'jspdf';
import { Student } from '../../types';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { OfficialSealLogo } from '../common/OfficialSealLogo';

export interface RegistrationAdmissionSlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  portalData?: any;
  initialSlipType?: 'registration' | 'admission';
}

export const RegistrationAdmissionSlipModal: React.FC<RegistrationAdmissionSlipModalProps> = ({
  isOpen,
  onClose,
  student,
  portalData,
  initialSlipType = 'registration'
}) => {
  const [slipType, setSlipType] = useState<'registration' | 'admission'>(initialSlipType);
  const [includeWatermark, setIncludeWatermark] = useState(true);
  const [includeSignatures, setIncludeSignatures] = useState(true);
  const [includeQrCode, setIncludeQrCode] = useState(true);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  if (!isOpen) return null;

  // Registered courses fallback
  const registeredCourses = portalData?.courses && portalData.courses.length > 0
    ? portalData.courses
    : [
        { code: 'NUR 211', title: 'Foundations of Nursing Practice II', creditUnits: 3, status: 'Core', lecturer: 'Dr. Halima S. Aliyu', venue: 'Gerawa Theatre A' },
        { code: 'NUR 213', title: 'Medical-Surgical Nursing I (Pathology & Care)', creditUnits: 4, status: 'Core', lecturer: 'Prof. Ibrahim Bello Danbatta', venue: 'Gerawa Theatre B' },
        { code: 'PCO 215', title: 'Clinical Pharmacology for Health Sciences', creditUnits: 3, status: 'Core', lecturer: 'Pharm. Aisha Kabir', venue: 'Health Tech Room 4' },
        { code: 'ANA 201', title: 'Gross Anatomy & Histology Demonstration', creditUnits: 3, status: 'Core', lecturer: 'Dr. Usman Farouk', venue: 'Anatomy Lab' },
        { code: 'MLS 217', title: 'Diagnostic Hematology & Blood Transfusion', creditUnits: 3, status: 'Core', lecturer: 'Dr. Usman Farouk', venue: 'Hematology Lab' },
        { code: 'CLN 201', title: 'Hospital Bedside Clinical Preceptorship', creditUnits: 3, status: 'Compulsory', lecturer: 'Matron Fatima Garba', venue: 'AKTH Hospital' }
      ];

  const totalCreditUnits = registeredCourses.reduce((sum: number, c: any) => sum + (c.creditUnits || 0), 0);
  const printTimestamp = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const verificationToken = `RIGCHEST-${slipType === 'registration' ? 'CRF' : 'ADM'}-2025-26-${student.matricNumber.replace(/[^a-zA-Z0-9]/g, '')}`;
  const qrVerificationUrl = `https://rigchest.edu.ng/verify?type=${slipType}&token=${verificationToken}`;

  const handleBrowserPrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Top green header band
      doc.setFillColor(6, 78, 59);
      doc.rect(0, 0, pageWidth, 24, 'F');

      // Header Text
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('RICHEST GERAWA COLLEGE OF HEALTH SCIENCE & TECHNOLOGY', pageWidth / 2, 9, { align: 'center' });
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.text('KM 18, Kano-Hadejia Road, Gerawa Town, Kano State • Motto: Knowledge For Serving Humanity', pageWidth / 2, 14, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(slipType === 'registration' ? 'DIRECTORATE OF ACADEMIC PLANNING, EXAMINATIONS & RECORDS' : 'CENTRAL ADMISSIONS COMMITTEE & REGISTRY DIRECTORATE', pageWidth / 2, 19, { align: 'center' });

      // Document Title
      let y = 32;
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(12, y, pageWidth - 24, 11, 1.5, 1.5, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const title = slipType === 'registration'
        ? 'OFFICIAL COURSE REGISTRATION & SEMESTER BIO-DATA SLIP (CRF)'
        : 'OFFICIAL PROVISIONAL ADMISSION STATUS SLIP & VERIFICATION RECORD';
      doc.text(title, pageWidth / 2, y + 5, { align: 'center' });

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('2025/2026 ACADEMIC SESSION • FIRST SEMESTER', pageWidth / 2, y + 9, { align: 'center' });

      // Student Bio-Data Box
      y += 15;
      doc.setDrawColor(226, 232, 240);
      doc.setFillColor(248, 250, 252);
      doc.rect(12, y, pageWidth - 24, 38, 'FD');

      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);

      const col1X = 16;
      const col2X = 75;
      const col3X = 135;

      // Row 1
      doc.setFont('helvetica', 'bold');
      doc.text('FULL NAME:', col1X, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.text(student.fullName.toUpperCase(), col1X + 22, y + 6);

      doc.setFont('helvetica', 'bold');
      doc.text('MATRIC NO:', col2X, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.text(student.matricNumber, col2X + 22, y + 6);

      doc.setFont('helvetica', 'bold');
      doc.text('APP REF:', col3X, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.text(student.applicationNumber || 'RGCHST/2024/0042', col3X + 18, y + 6);

      // Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('FACULTY:', col1X, y + 13);
      doc.setFont('helvetica', 'normal');
      doc.text(student.department || 'Nursing & Allied Sciences', col1X + 22, y + 13);

      doc.setFont('helvetica', 'bold');
      doc.text('DEPARTMENT:', col2X, y + 13);
      doc.setFont('helvetica', 'normal');
      doc.text(student.department || 'Nursing Sciences', col2X + 22, y + 13);

      doc.setFont('helvetica', 'bold');
      doc.text('LEVEL:', col3X, y + 13);
      doc.setFont('helvetica', 'normal');
      doc.text(`${student.level || 200} Level`, col3X + 18, y + 13);

      // Row 3
      doc.setFont('helvetica', 'bold');
      doc.text('PROGRAMME:', col1X, y + 20);
      doc.setFont('helvetica', 'normal');
      doc.text(portalData?.programme?.name || 'ND Nursing Sciences', col1X + 22, y + 20);

      doc.setFont('helvetica', 'bold');
      doc.text('GENDER / STATE:', col2X, y + 20);
      doc.setFont('helvetica', 'normal');
      doc.text(`${student.gender || 'Female'} / ${student.stateOfOrigin || 'Kano State'}`, col2X + 22, y + 20);

      doc.setFont('helvetica', 'bold');
      doc.text('BURSARY:', col3X, y + 20);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(6, 95, 70);
      doc.text('CLEARED (PAID)', col3X + 18, y + 20);

      // Row 4
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.text('NMCN INDEX NO:', col1X, y + 27);
      doc.setFont('helvetica', 'normal');
      doc.text(student.indexingNumber || 'NMCN/2025/KNO/992', col1X + 25, y + 27);

      doc.setFont('helvetica', 'bold');
      doc.text('CGPA / STANDING:', col2X, y + 27);
      doc.setFont('helvetica', 'normal');
      doc.text(`${student.cgpa || 4.85} (Distinction)`, col2X + 25, y + 27);

      doc.setFont('helvetica', 'bold');
      doc.text('STATUS:', col3X, y + 27);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(6, 95, 70);
      doc.text('VERIFIED & ACTIVE', col3X + 18, y + 27);

      // Main Table Section
      y += 44;
      if (slipType === 'registration') {
        // Table Header
        doc.setFillColor(15, 23, 42);
        doc.rect(12, y, pageWidth - 24, 7, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text('S/N', 15, y + 5);
        doc.text('Course Code', 26, y + 5);
        doc.text('Course Title & Preceptor', 52, y + 5);
        doc.text('Units', pageWidth - 45, y + 5);
        doc.text('Status', pageWidth - 28, y + 5);

        y += 7;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        registeredCourses.forEach((c: any, index: number) => {
          const rowBg = index % 2 === 0 ? 255 : 248;
          doc.setFillColor(rowBg, rowBg, rowBg);
          doc.rect(12, y, pageWidth - 24, 7, 'F');

          doc.text((index + 1).toString(), 16, y + 5);
          doc.setFont('helvetica', 'bold');
          doc.text(c.code, 26, y + 5);
          doc.setFont('helvetica', 'normal');
          doc.text(c.title.length > 45 ? c.title.substring(0, 42) + '...' : c.title, 52, y + 5);
          doc.text(c.creditUnits.toString(), pageWidth - 42, y + 5);
          doc.text(c.status || 'Core', pageWidth - 28, y + 5);

          y += 7;
        });

        // Summary row
        doc.setFillColor(241, 245, 249);
        doc.rect(12, y, pageWidth - 24, 8, 'F');
        doc.setFont('helvetica', 'bold');
        doc.text(`TOTAL REGISTERED UNITS: ${totalCreditUnits} Credit Units (Max: 24 CU)`, 16, y + 5.5);
        doc.text('STATUS: FULLY ENDORSED', pageWidth - 65, y + 5.5);
        y += 14;
      } else {
        // Admission Clearance Checklist
        doc.setFillColor(15, 23, 42);
        doc.rect(12, y, pageWidth - 24, 7, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text('INSTITUTIONAL SCREENING & REGISTRATION CLEARANCE AUDIT', 16, y + 5);
        y += 7;

        const clearances = [
          { item: "1. O'Level Academic Credentials (WAEC/NECO 5 Credits in Bio, Chem, Phys, Eng, Math)", status: 'VERIFIED & CLEARED', auth: 'Admissions Board' },
          { item: '2. College Entrance Examination & Biometric Aptitude Assessment', status: 'CLEARED (78% MERIT)', auth: 'CBT Center' },
          { item: '3. Physical Fitness & Medical Screening Certificate', status: 'CERTIFIED FIT', auth: 'College Medical Clinic' },
          { item: '4. Non-Refundable Acceptance Fee & Semester Tuition Remita Clearance', status: 'PAID IN FULL', auth: 'Bursary Department' },
          { item: '5. Regulatory Board Indexing & Student Identity Card Issuance', status: 'INDEXED & CLEARED', auth: 'Student Affairs' }
        ];

        clearances.forEach((cl, index) => {
          const rowBg = index % 2 === 0 ? 255 : 248;
          doc.setFillColor(rowBg, rowBg, rowBg);
          doc.rect(12, y, pageWidth - 24, 8, 'F');
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'normal');
          doc.text(cl.item, 15, y + 5);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(6, 95, 70);
          doc.text(cl.status, pageWidth - 65, y + 5);
          y += 8;
        });

        y += 6;
      }

      // Undertaking
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'italic');
      doc.text(
        slipType === 'registration'
          ? 'DECLARATION: I solemnly certify that the courses registered above are in strict compliance with the College Curriculum and have been approved by my Departmental Level Coordinator. Any unauthorized alteration invalidates this form.'
          : 'STATUTORY CONDITIONS: This offer of provisional admission is subject to your acceptance of the College Code of Conduct, minimum 75% lecture and clinical attendance, and continuous good academic standing.',
        12,
        y,
        { maxWidth: pageWidth - 24 }
      );

      // Signature blocks
      y += 12;
      doc.setDrawColor(203, 213, 225);
      doc.line(12, y, pageWidth - 12, y);
      y += 4;

      doc.setFontSize(7);
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      const sigCol1 = 16;
      const sigCol2 = 68;
      const sigCol3 = 120;
      const sigCol4 = 170;

      doc.text('STUDENT SIGNATURE', sigCol1, y + 4);
      doc.text('ACADEMIC ADVISOR', sigCol2, y + 4);
      doc.text('HEAD OF DEPARTMENT', sigCol3, y + 4);
      doc.text('REGISTRAR SEAL', sigCol4, y + 4);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Date: ________________', sigCol1, y + 8);
      doc.text('Date: ________________', sigCol2, y + 8);
      doc.text('Date: ________________', sigCol3, y + 8);
      doc.text('Date: ________________', sigCol4, y + 8);

      // Security footer line
      doc.setFillColor(6, 78, 59);
      doc.rect(0, pageHeight - 3, pageWidth, 3, 'F');

      doc.save(`RIGCHEST_${slipType === 'registration' ? 'Course_Registration_Slip' : 'Admission_Status_Slip'}_${student.matricNumber.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:static print:p-0 print:m-0 print:bg-white print:overflow-visible">
      <div className="bg-white rounded-3xl max-w-4xl w-full p-4 sm:p-7 space-y-6 border border-slate-200 shadow-2xl my-6 print:shadow-none print:border-none print:p-0 print:m-0 print:max-w-none">
        
        {/* ========================================================================= */}
        {/* MODAL CONTROL HEADER (STRICTLY HIDDEN ON BROWSER PRINT) */}
        {/* ========================================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 print:hidden">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase tracking-wider flex items-center gap-1">
                <Printer className="w-3 h-3 text-emerald-700" />
                Browser Print Ready
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Official College Registry Document
              </span>
            </div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">
              Student Registration & Admission Status Slip
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Toggle Slip Type */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 text-xs font-bold">
              <button
                onClick={() => setSlipType('registration')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                  slipType === 'registration'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Course Registration (CRF)</span>
              </button>

              <button
                onClick={() => setSlipType('admission')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                  slipType === 'admission'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Admission Status Slip</span>
              </button>
            </div>

            {/* Print Buttons */}
            <button
              onClick={handleBrowserPrint}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              title="Print via Browser Print Dialog (Ctrl+P)"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Print Slip</span>
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              title="Save as PDF directly"
            >
              <Download className="w-4 h-4" />
              <span>{isGeneratingPdf ? 'Generating...' : 'PDF'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Options Bar (Hidden in Print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 print:hidden">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeWatermark}
                onChange={e => setIncludeWatermark(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
              />
              <span>Include Official Watermark Seal</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSignatures}
                onChange={e => setIncludeSignatures(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
              />
              <span>Include Registry Signatures</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeQrCode}
                onChange={e => setIncludeQrCode(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
              />
              <span>Include QR Verification</span>
            </label>
          </div>

          <span className="text-[11px] text-slate-400 font-mono">
            Standard A4 Page Format
          </span>
        </div>

        {/* ========================================================================= */}
        {/* PRINTABLE SLIP CONTENT AREA */}
        {/* ========================================================================= */}
        <div 
          id="printable-slip-area" 
          className="relative bg-white text-slate-900 border border-slate-300 rounded-2xl p-6 sm:p-8 space-y-6 print:border-none print:p-0 print:m-0 print:space-y-4 print:text-black"
        >
          {/* Subtle Watermark Seal in Background */}
          {includeWatermark && (
            <div className="absolute inset-0 flex items-center justify-center opacity-4 pointer-events-none select-none print:opacity-5">
              <OfficialSealLogo size="xl" className="w-96 h-96 scale-150" />
            </div>
          )}

          {/* Institutional Top Header */}
          <div className="relative z-10 text-center pb-4 border-b-2 border-emerald-800 space-y-1">
            <div className="flex items-center justify-center gap-3">
              <OfficialSealLogo size="sm" className="w-12 h-12" />
              <div>
                <h1 className="font-black text-lg sm:text-xl text-slate-950 uppercase tracking-tight print:text-black">
                  Richest Gerawa College of Health Science and Technology
                </h1>
                <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider print:text-emerald-900">
                  {slipType === 'registration'
                    ? 'Directorate of Academic Planning, Examination & Student Records'
                    : 'Central Admissions Board & Academic Registry Directorate'}
                </p>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 font-medium print:text-slate-600">
              KM 18, Kano-Hadejia Road, Gerawa Town, Kano State, Nigeria • Motto: <em>Knowledge For Serving Humanity</em>
            </p>
          </div>

          {/* Document Title Banner */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-100 print:bg-slate-100 border border-slate-300 print:border-slate-400">
            <div className="text-center sm:text-left">
              <h2 className="font-black text-sm uppercase text-slate-950 print:text-black">
                {slipType === 'registration'
                  ? 'Official Course Registration Form & Bio-Data Slip (CRF)'
                  : 'Official Provisional Admission Status & Clearance Slip'}
              </h2>
              <p className="text-[10px] text-slate-600 font-medium">
                Academic Session: <strong>2025/2026</strong> • Semester: <strong>First Semester (Harmattan)</strong>
              </p>
            </div>

            <div className="text-center sm:text-right">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-black px-2.5 py-0.5 rounded bg-emerald-800 text-white print:bg-slate-900 print:text-white uppercase">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {slipType === 'registration' ? 'Registration Cleared' : 'Admission Confirmed'}
              </span>
              <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                Ref: {verificationToken}
              </p>
            </div>
          </div>

          {/* Student Bio-Data & Passport Identity Box */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-xl bg-slate-50/80 print:bg-slate-50 border border-slate-200 print:border-slate-300 text-xs">
            {/* Student Passport Photo */}
            <div className="md:col-span-3 flex flex-col items-center justify-center p-2 text-center border-b md:border-b-0 md:border-r border-slate-200">
              <div className="relative w-24 h-28 rounded-lg overflow-hidden border-2 border-slate-300 bg-white shadow-xs">
                <img
                  src={student?.passportUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80'}
                  alt={student.fullName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-[9px] font-mono font-bold text-slate-500 mt-1 uppercase">
                Verified SIS Photo
              </span>
            </div>

            {/* Biodata Columns */}
            <div className="md:col-span-9 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Student Full Name</span>
                <span className="font-bold text-slate-900 print:text-black uppercase">{student.fullName}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Matriculation Number</span>
                <span className="font-black font-mono text-emerald-800 print:text-black">{student.matricNumber}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Application Number</span>
                <span className="font-mono text-slate-800 font-bold">{student.applicationNumber || 'RGCHST/2024/0042'}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Department / Faculty</span>
                <span className="font-semibold text-slate-800">{student.department || 'Nursing Sciences'}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Programme & Level</span>
                <span className="font-semibold text-slate-800">{portalData?.programme?.name || 'ND Nursing Sciences'} ({student.level || 200}L)</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Gender / Nationality</span>
                <span className="font-semibold text-slate-800">{student.gender || 'Female'} • {student.nationality || 'Nigerian'}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">State of Origin & LGA</span>
                <span className="font-semibold text-slate-800">{student.stateOfOrigin || 'Kano'} ({student.lga || 'Danbatta'})</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">NMCN Indexing Number</span>
                <span className="font-mono text-slate-800 font-semibold">{student.indexingNumber || 'NMCN/2025/KNO/992'}</span>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Bursary Clearance</span>
                <span className="font-bold text-emerald-800 print:text-emerald-900">CLEARED (REC-2025-00812)</span>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SLIP BODY: OPTION A - COURSE REGISTRATION FORM (CRF) */}
          {/* ========================================================================= */}
          {slipType === 'registration' && (
            <div className="relative z-10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h4 className="font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-800" />
                  List of Approved & Registered Semester Courses
                </h4>
                <span className="font-bold text-slate-600">
                  {registeredCourses.length} Courses Registered
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-300 print:border-slate-400">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold text-[10px] print:bg-slate-900 print:text-white">
                      <th className="py-2 px-2.5 text-center w-8">S/N</th>
                      <th className="py-2 px-3 w-24">Course Code</th>
                      <th className="py-2 px-3">Course Title & Assigned Preceptor</th>
                      <th className="py-2 px-3 text-center w-16">Credit Units</th>
                      <th className="py-2 px-3 text-center w-20">Course Status</th>
                      <th className="py-2 px-3 w-36">Designated Venue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {registeredCourses.map((c: any, index: number) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                        <td className="py-2 px-2.5 text-center font-mono text-slate-500">{index + 1}</td>
                        <td className="py-2 px-3 font-mono font-bold text-emerald-900 print:text-black">{c.code}</td>
                        <td className="py-2 px-3">
                          <span className="font-bold text-slate-900 print:text-black">{c.title}</span>
                          <span className="block text-[10px] text-slate-500">Lecturer: {c.lecturer || 'Course Lecturer'}</span>
                        </td>
                        <td className="py-2 px-3 text-center font-bold font-mono text-slate-800">{c.creditUnits} CU</td>
                        <td className="py-2 px-3 text-center">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            {c.status || 'Core'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[10px] text-slate-600 font-medium">{c.venue || 'Lecture Theatre'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-100 print:bg-slate-100 font-bold border-t-2 border-slate-300 text-slate-900">
                      <td colSpan={3} className="py-2.5 px-3 text-right text-[11px] uppercase">
                        Total Registered Load for Current Semester:
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-black text-emerald-900 print:text-black text-sm">
                        {totalCreditUnits} CU
                      </td>
                      <td colSpan={2} className="py-2.5 px-3 text-right text-[10px] text-slate-600">
                        Max Allowable: 24 Credit Units
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Student Undertaking */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[10px] text-slate-600 leading-relaxed italic">
                <strong>ACADEMIC UNDERTAKING:</strong> I solemnly affirm that I have read and understood the curriculum regulations of Richest Gerawa College of Health Science & Technology. I certify that the courses registered above have been examined and endorsed by my Level Coordinator. Any duplicate or unverified registration shall be deemed null and void.
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SLIP BODY: OPTION B - ADMISSION STATUS & SCREENING CLEARANCE SLIP */}
          {/* ========================================================================= */}
          {slipType === 'admission' && (
            <div className="relative z-10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h4 className="font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-800" />
                  Institutional Screening & Admission Clearance Verification
                </h4>
                <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Fully Verified
                </span>
              </div>

              {/* Clearance Items Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-300 print:border-slate-400">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold text-[10px]">
                      <th className="py-2 px-3 w-10">S/N</th>
                      <th className="py-2 px-3">Statutory Clearance Item</th>
                      <th className="py-2 px-3 w-40">Verifying Authority</th>
                      <th className="py-2 px-3 text-center w-36">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {[
                      {
                        title: "O'Level Senior Secondary School Certificate (SSCE / NECO / NABTEB)",
                        desc: '5 Credits in English Language, Mathematics, Biology, Chemistry, and Physics.',
                        auth: 'Admissions & Credentials Desk',
                        status: 'CLEARED & VERIFIED'
                      },
                      {
                        title: 'College Entrance Examination & Computer-Based Assessment (CBT)',
                        desc: 'Candidate scored 78% in competitive entrance test. Ranked on Merit List.',
                        auth: 'ICT & Examinations Directorate',
                        status: 'CLEARED (78% MERIT)'
                      },
                      {
                        title: 'Comprehensive Physical & Medical Fitness Examination',
                        desc: 'Certified medically fit for clinical ward posting and laboratory routines.',
                        auth: 'College Medical Center',
                        status: 'MEDICALLY FIT'
                      },
                      {
                        title: 'Provisional Acceptance Fee & First Semester Tuition Remita Clearance',
                        desc: 'RRR: 2804-9821-3419 • Receipt: REC-2025-00812 confirmed on treasury portal.',
                        auth: 'Bursary & Accounts Directorate',
                        status: 'PAID IN FULL'
                      },
                      {
                        title: 'Statutory Registration & Professional Board Indexing Clearance',
                        desc: 'Candidate bio-data indexed for NMCN / MLSCN / CHPRBN professional licensing.',
                        auth: 'Dean of Health Sciences',
                        status: 'INDEXED & ENDORSED'
                      }
                    ].map((cl, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                        <td className="py-2.5 px-3 text-center font-mono text-slate-500">{i + 1}</td>
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-slate-900 print:text-black">{cl.title}</span>
                          <span className="block text-[10px] text-slate-500">{cl.desc}</span>
                        </td>
                        <td className="py-2.5 px-3 text-[10px] font-semibold text-slate-700">{cl.auth}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 print:bg-slate-100 print:text-black">
                            <Check className="w-3 h-3 text-emerald-700" />
                            {cl.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Admission Terms */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[10px] text-slate-600 leading-relaxed">
                <strong>CONDITIONS OF PROVISIONAL ADMISSION:</strong> This admission offer is governed by the statutory regulations of the College Academic Board. The candidate is required to maintain a minimum of 75% lecture and clinical hospital attendance at Aminu Kano Teaching Hospital (AKTH) and observe the professional ethics of nursing and allied health professions.
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* OFFICIAL SIGNATURES & ENDORSEMENT STAMPS */}
          {/* ========================================================================= */}
          {includeSignatures && (
            <div className="relative z-10 pt-4 border-t-2 border-slate-300 print:border-slate-400">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs">
                {/* 1. Student */}
                <div className="space-y-2 p-2 rounded-lg border border-dashed border-slate-300">
                  <div className="h-10 flex items-end justify-center">
                    <span className="font-serif italic text-sm text-slate-800">{student.fullName.split(' ')[0]} Hamza</span>
                  </div>
                  <div className="border-t border-slate-400 pt-1">
                    <p className="font-bold text-[10px] text-slate-900 uppercase">Student's Signature</p>
                    <p className="text-[9px] text-slate-500">Date: {new Date().toLocaleDateString('en-GB')}</p>
                  </div>
                </div>

                {/* 2. Academic Advisor */}
                <div className="space-y-2 p-2 rounded-lg border border-dashed border-slate-300">
                  <div className="h-10 flex items-end justify-center">
                    <span className="font-serif italic text-sm text-emerald-900">Dr. H.S. Aliyu</span>
                  </div>
                  <div className="border-t border-slate-400 pt-1">
                    <p className="font-bold text-[10px] text-slate-900 uppercase">Academic Advisor</p>
                    <p className="text-[9px] text-slate-500">Level Coordinator</p>
                  </div>
                </div>

                {/* 3. Head of Department */}
                <div className="space-y-2 p-2 rounded-lg border border-dashed border-slate-300">
                  <div className="h-10 flex items-end justify-center">
                    <span className="font-serif italic text-sm text-slate-900">Prof. I.B. Danbatta</span>
                  </div>
                  <div className="border-t border-slate-400 pt-1">
                    <p className="font-bold text-[10px] text-slate-900 uppercase">Head of Department</p>
                    <p className="text-[9px] text-slate-500">Nursing & Allied Health</p>
                  </div>
                </div>

                {/* 4. Academic Registrar */}
                <div className="space-y-2 p-2 rounded-lg border border-dashed border-slate-300 relative bg-emerald-50/20">
                  <div className="h-10 flex items-center justify-center">
                    <div className="w-12 h-10 border border-emerald-700 text-emerald-800 text-[8px] font-mono font-bold flex flex-col items-center justify-center leading-tight rotate-3">
                      <span>RIGCHEST</span>
                      <span>REGISTRY</span>
                      <span className="text-[7px]">VERIFIED</span>
                    </div>
                  </div>
                  <div className="border-t border-slate-400 pt-1">
                    <p className="font-bold text-[10px] text-slate-900 uppercase">Academic Registrar</p>
                    <p className="text-[9px] text-slate-500">Official Stamp & Date</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* SECURITY & VALIDATION FOOTER */}
          {/* ========================================================================= */}
          <div className="relative z-10 pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-slate-500">
            <div className="flex items-center gap-3">
              {includeQrCode && (
                <div className="shrink-0 p-1 bg-white border border-slate-200 rounded">
                  <QRCodeDisplay text={qrVerificationUrl} size={54} />
                </div>
              )}
              <div className="space-y-0.5 text-center sm:text-left">
                <p className="font-bold text-slate-700 uppercase">
                  Digital Verification Token: <span className="font-mono text-emerald-800">{verificationToken}</span>
                </p>
                <p>Printed from RIGCHEST Student Information Management System (SIMS)</p>
                <p className="font-medium text-slate-400">Timestamp: {printTimestamp}</p>
              </div>
            </div>

            <div className="text-center sm:text-right space-y-0.5">
              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 font-mono font-bold text-slate-700">
                SECURITY LEVEL: CLASS-A
              </span>
              <p className="text-[9px] text-slate-400 max-w-xs">
                Any tampering or erasure renders this slip immediately void. Official verification available online.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Bottom Close Action (Hidden on Print) */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Close Window
          </button>
          <button
            onClick={handleBrowserPrint}
            className="px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Current Slip Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
