import React, { useRef, useState } from 'react';
import {
  Printer,
  Download,
  X,
  Award,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Building,
  Calendar,
  User,
  GraduationCap,
  ExternalLink,
  QrCode,
  Sparkles
} from 'lucide-react';
import { Student } from '../../types';
import { QRCodeDisplay } from '../common/QRCodeDisplay';

interface AcademicTranscriptPdfModalProps {
  student: Student;
  portalData?: any;
  currentGPA: number;
  cumulativeCGPA: number;
  onClose: () => void;
}

export const AcademicTranscriptPdfModal: React.FC<AcademicTranscriptPdfModalProps> = ({
  student,
  portalData,
  currentGPA,
  cumulativeCGPA,
  onClose
}) => {
  const [showWatermark, setShowWatermark] = useState(true);
  const [includeExplanatoryNotes, setIncludeExplanatoryNotes] = useState(true);
  const printRef = useRef<HTMLDivElement>(null);

  const verificationHash = `RGCHEST-TR-${student.matricNumber.replace(/\//g, '-')}-2026-X89`;
  const issueDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  // Historical semester records
  const academicSemesters = [
    {
      session: '2024/2025',
      semesterName: '100 Level — Harmattan Semester',
      semesterGPA: 4.58,
      cumulativeGPA: 4.58,
      courses: [
        { code: 'ANA 101', title: 'Gross & Functional Human Anatomy I', unit: 3, score: 82, grade: 'A', qp: 15 },
        { code: 'PHS 101', title: 'Human Physiology & Cellular Mechanics I', unit: 3, score: 79, grade: 'A', qp: 15 },
        { code: 'BCH 101', title: 'Medical Biochemistry & Enzymology', unit: 3, score: 74, grade: 'A', qp: 15 },
        { code: 'NUR 101', title: 'Foundations of Professional Nursing Practice', unit: 3, score: 86, grade: 'A', qp: 15 },
        { code: 'GNS 101', title: 'Use of English & Communication Skills', unit: 2, score: 71, grade: 'A', qp: 10 },
        { code: 'GST 103', title: 'Nigerian Peoples & Medical Heritage', unit: 2, score: 68, grade: 'B', qp: 8 }
      ]
    },
    {
      session: '2024/2025',
      semesterName: '100 Level — Rain Semester',
      semesterGPA: 4.65,
      cumulativeGPA: 4.62,
      courses: [
        { code: 'ANA 102', title: 'Systemic Human Anatomy & Embryology II', unit: 3, score: 84, grade: 'A', qp: 15 },
        { code: 'PHS 102', title: 'Neurophysiology & Cardiovascular Function', unit: 3, score: 81, grade: 'A', qp: 15 },
        { code: 'MCB 102', title: 'Medical Microbiology & Immunology', unit: 3, score: 78, grade: 'A', qp: 15 },
        { code: 'NUR 102', title: 'Basic Nursing Procedures & Clinical Skills Lab', unit: 3, score: 88, grade: 'A', qp: 15 },
        { code: 'CSC 102', title: 'Introduction to Health Informatics & Computing', unit: 2, score: 75, grade: 'A', qp: 10 },
        { code: 'GNS 102', title: 'Philosophy, Logic & Medical Ethics', unit: 2, score: 70, grade: 'A', qp: 10 }
      ]
    },
    {
      session: '2025/2026',
      semesterName: `200 Level — Semester ${student.currentSemester || 1} (Current Assessment)`,
      semesterGPA: currentGPA || 4.74,
      cumulativeGPA: cumulativeCGPA || 4.68,
      courses: [
        { code: 'NUR 213', title: 'Medical-Surgical Nursing I (Adult Health)', unit: 4, score: 85, grade: 'A', qp: 20 },
        { code: 'PCO 215', title: 'Clinical Pharmacology for Health Sciences', unit: 3, score: 82, grade: 'A', qp: 15 },
        { code: 'MLS 217', title: 'Diagnostic Hematology & Blood Transfusion', unit: 3, score: 88, grade: 'A', qp: 15 },
        { code: 'CHE 219', title: 'Community Epidemiology & Primary Health Care', unit: 3, score: 79, grade: 'A', qp: 15 },
        { code: 'EPI 211', title: 'Biostatistics & Health Research Methods', unit: 3, score: 76, grade: 'A', qp: 15 },
        { code: 'GNS 201', title: 'Peace Studies & Conflict Resolution', unit: 2, score: 80, grade: 'A', qp: 10 },
        { code: 'CLN 201', title: 'Hospital Clinical Rotation Practicum (AKTH)', unit: 1, score: 92, grade: 'A', qp: 5 }
      ]
    }
  ];

  // Calculate totals
  const totalUnits = academicSemesters.reduce((acc, sem) => acc + sem.courses.reduce((s, c) => s + c.unit, 0), 0);
  const totalQualityPoints = academicSemesters.reduce((acc, sem) => acc + sem.courses.reduce((s, c) => s + c.qp, 0), 0);
  const computedCGPA = (totalQualityPoints / totalUnits).toFixed(2);

  const getDegreeClass = (cgpa: number) => {
    if (cgpa >= 4.5) return 'Distinction / First Class Honours Equivalent';
    if (cgpa >= 3.5) return 'Upper Credit / Second Class Upper';
    if (cgpa >= 2.5) return 'Lower Credit / Second Class Lower';
    if (cgpa >= 2.0) return 'Pass';
    return 'Academic Probation';
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadSummary = () => {
    const textData = `
================================================================================
HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY, KANO
OFFICIAL ACADEMIC SUMMARY & TRANSCRIPT RECORD
================================================================================
Student Name:    ${student.fullName}
Matric Number:   ${student.matricNumber}
Programme:       ${student.programme || 'National Diploma in Nursing Sciences'}
Department:      ${student.department || 'Nursing & Clinical Health Sciences'}
Level:           ${student.level || '200 Level'}
Current Session: 2025/2026
Cumulative CGPA: ${computedCGPA} / 5.00
Academic Status: ${getDegreeClass(parseFloat(computedCGPA))}
Total Units:     ${totalUnits} Credit Units
Quality Points:  ${totalQualityPoints}
Verification:    ${verificationHash}
Issued Date:     ${issueDate}
================================================================================
`;
    const blob = new Blob([textData], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Academic_Summary_${student.matricNumber.replace(/\//g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static">
      {/* Container Dialog */}
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh] print:max-h-none print:shadow-none print:border-none print:w-full">
        {/* Top Control Bar (Hidden on Print) */}
        <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <FileText className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-black tracking-wide text-white">
                Official Academic Summary & Transcript Record
              </h3>
              <p className="text-[11px] text-slate-400">
                Print-ready official collegiate document with security seal & verification QR code
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-300 flex items-center gap-1.5 cursor-pointer bg-slate-800 px-2.5 py-1.5 rounded-lg">
              <input
                type="checkbox"
                checked={showWatermark}
                onChange={e => setShowWatermark(e.target.checked)}
                className="rounded text-emerald-500"
              />
              <span>Raised Seal Watermark</span>
            </label>

            <button
              onClick={handleDownloadSummary}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Download text summary"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export Text</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              title="Print official document or save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Area */}
        <div className="overflow-y-auto p-6 sm:p-10 bg-slate-100/60 print:p-0 print:bg-white flex justify-center">
          <div
            ref={printRef}
            className={`bg-white w-full max-w-[800px] p-8 sm:p-10 rounded-xl shadow-xs border border-slate-200 relative print:border-none print:shadow-none print:p-0 text-slate-900 ${
              showWatermark ? 'before:absolute before:inset-0 before:bg-[radial-gradient(#10b981_1px,transparent_1px)] before:[background-size:24px_24px] before:opacity-5 before:pointer-events-none' : ''
            }`}
          >
            {/* Watermark Crest Background */}
            {showWatermark && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.035] overflow-hidden">
                <GraduationCap className="w-[450px] h-[450px] text-slate-950" />
              </div>
            )}

            {/* Document Header & College Crest */}
            <div className="border-b-2 border-slate-900 pb-4 text-center space-y-2">
              <div className="flex items-center justify-center gap-3">
                <div className="w-14 h-14 rounded-full bg-emerald-800 text-white flex items-center justify-center font-black text-xl border-2 border-amber-400 shadow-xs shrink-0">
                  RG
                </div>
                <div>
                  <h1 className="text-base sm:text-lg font-black uppercase tracking-tight text-emerald-900 leading-tight">
                    Hajiya Rakiya Gerawa College of Health Science & Technology
                  </h1>
                  <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest">
                    P.M.B. 1029 Danbatta, Kano State, Federal Republic of Nigeria
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Accredited by National Board for Technical Education (NBTE) & Nursing and Midwifery Council of Nigeria (NMCN)
                  </p>
                </div>
              </div>

              <div className="bg-slate-900 text-white py-1 px-4 rounded font-bold text-xs uppercase tracking-widest inline-block mt-1">
                Directorate of Academic Affairs, Examinations & Student Records
              </div>
              <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-slate-800 pt-1">
                Official Academic Summary & Cumulative Transcript Record
              </h2>
            </div>

            {/* Security Verification & Issue Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] py-3 border-b border-slate-200 bg-slate-50/70 px-3 rounded-lg mt-3">
              <div>
                <span className="text-slate-500 font-bold block">Document Ref:</span>
                <span className="font-mono font-bold text-slate-800">RGCHEST/TRANS/2026/091</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Date of Issue:</span>
                <span className="font-bold text-slate-800">{issueDate}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Transcript Status:</span>
                <span className="font-bold text-emerald-700">Official / Certified Record</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Security Hash:</span>
                <span className="font-mono font-bold text-slate-700 text-[10px] truncate block">{verificationHash}</span>
              </div>
            </div>

            {/* Student Biodata Summary Grid */}
            <div className="mt-4 p-4 rounded-xl border border-slate-200 bg-white grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Candidate Name</span>
                <span className="font-black text-slate-900 text-sm">{student.fullName}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Matriculation Number</span>
                <span className="font-mono font-black text-slate-900 text-sm">{student.matricNumber}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Programme of Study</span>
                <span className="font-bold text-slate-800">{student.programme || 'National Diploma in Nursing Science'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Department / Faculty</span>
                <span className="font-bold text-slate-800">{student.department || 'Nursing & Clinical Health Sciences'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Academic Level</span>
                <span className="font-bold text-slate-800">{student.level || '200 Level'} (Semester {student.currentSemester || 1})</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Admission Session</span>
                <span className="font-bold text-slate-800">2024/2025 Regular Intake</span>
              </div>
            </div>

            {/* Cumulative Metric Badges */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/60">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block">Cumulative CGPA</span>
                <span className="text-xl font-mono font-black text-emerald-900">{computedCGPA}</span>
                <span className="text-[9px] text-emerald-700 block font-semibold">Scale of 5.00</span>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <span className="text-[10px] uppercase font-bold text-slate-600 block">Total Units Registered</span>
                <span className="text-xl font-mono font-black text-slate-800">{totalUnits}</span>
                <span className="text-[9px] text-slate-500 block">Credit Units</span>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <span className="text-[10px] uppercase font-bold text-slate-600 block">Total Quality Points</span>
                <span className="text-xl font-mono font-black text-slate-800">{totalQualityPoints}</span>
                <span className="text-[9px] text-slate-500 block">Earned TQP</span>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                <span className="text-[10px] uppercase font-bold text-slate-600 block">Academic Standing</span>
                <span className="text-xs font-bold text-emerald-800 block mt-1 leading-tight">{getDegreeClass(parseFloat(computedCGPA))}</span>
              </div>
            </div>

            {/* Semester-by-Semester Course Records */}
            <div className="mt-6 space-y-5">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 pb-1 border-b border-slate-200 flex items-center justify-between">
                <span>Semester Coursework & Examination Performance Breakdown</span>
                <span className="text-[10px] text-slate-500 font-normal">Grading Scheme: A(70-100%=5), B(60-69%=4), C(50-59%=3), D(45-49%=2), E(40-44%=1), F(&lt;40%=0)</span>
              </h3>

              {academicSemesters.map((sem, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between bg-slate-100 px-3 py-1.5 rounded text-xs font-bold text-slate-800">
                    <span>{sem.semesterName} ({sem.session})</span>
                    <span className="font-mono text-emerald-800 font-black">
                      Semester GPA: {sem.semesterGPA.toFixed(2)} | Cumulative CGPA: {sem.cumulativeGPA.toFixed(2)}
                    </span>
                  </div>

                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-[10px] text-slate-500 uppercase font-bold bg-slate-50/50">
                        <th className="py-1 px-2 font-mono">Course Code</th>
                        <th className="py-1 px-2">Course Title</th>
                        <th className="py-1 px-2 text-center">Units (CU)</th>
                        <th className="py-1 px-2 text-center">Score</th>
                        <th className="py-1 px-2 text-center">Grade</th>
                        <th className="py-1 px-2 text-center">Points</th>
                        <th className="py-1 px-2 text-right">QP (CU×GP)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sem.courses.map((course, cIdx) => (
                        <tr key={cIdx} className="hover:bg-slate-50/50">
                          <td className="py-1 px-2 font-mono font-bold text-slate-800">{course.code}</td>
                          <td className="py-1 px-2 text-slate-700">{course.title}</td>
                          <td className="py-1 px-2 text-center font-mono">{course.unit}</td>
                          <td className="py-1 px-2 text-center font-mono">{course.score}%</td>
                          <td className="py-1 px-2 text-center font-black">
                            <span className={course.grade === 'A' ? 'text-emerald-700' : 'text-slate-800'}>
                              {course.grade}
                            </span>
                          </td>
                          <td className="py-1 px-2 text-center font-mono">
                            {course.grade === 'A' ? 5 : course.grade === 'B' ? 4 : course.grade === 'C' ? 3 : 2}
                          </td>
                          <td className="py-1 px-2 text-right font-mono font-bold text-slate-800">{course.qp}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            {/* Official Certification, Signatures & QR Code */}
            <div className="mt-8 pt-6 border-t-2 border-slate-900 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-xs">
              {/* Registrar Signature */}
              <div className="text-center space-y-2">
                <div className="h-12 flex items-end justify-center">
                  <div className="font-serif italic text-base text-slate-700 border-b border-slate-400 pb-1 px-4">
                    Abubakar S. Umar
                  </div>
                </div>
                <div className="text-[11px] font-bold text-slate-900">
                  Mal. Abubakar Sadiq Umar, MNIM
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                  Registrar & Secretary to Academic Board
                </div>
              </div>

              {/* Dean of Academics / Exams Officer */}
              <div className="text-center space-y-2">
                <div className="h-12 flex items-end justify-center">
                  <div className="font-serif italic text-base text-slate-700 border-b border-slate-400 pb-1 px-4">
                    Prof. I. B. Danbatta
                  </div>
                </div>
                <div className="text-[11px] font-bold text-slate-900">
                  Prof. Ibrahim Bello Danbatta
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                  Director, Academic Planning & Examinations
                </div>
              </div>

              {/* QR Verification Seal */}
              <div className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 bg-slate-50 text-center">
                <QRCodeDisplay
                  value={`https://rgchst.edu.ng/verify-transcript?matric=${encodeURIComponent(student.matricNumber)}&hash=${verificationHash}`}
                  size={64}
                />
                <span className="text-[9px] font-mono font-bold text-slate-700 mt-1 block">
                  SCAN TO AUTHENTICATE
                </span>
                <span className="text-[8px] text-slate-500 block">
                  Official Central Registry Cloud Seal
                </span>
              </div>
            </div>

            {/* Legal Disclaimer */}
            <div className="mt-6 pt-3 border-t border-slate-200 text-[9px] text-slate-400 text-center leading-relaxed">
              This academic summary and transcript record is issued by Hajiya Rakiya Gerawa College of Health Science and Technology (RGCHEST). Any alteration or erasure renders this document null and void. Verification inquiries may be directed to <span className="text-slate-600 font-mono">registry@rgchst.edu.ng</span> quoting the security hash above.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
