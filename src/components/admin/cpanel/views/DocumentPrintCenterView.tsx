import React, { useState } from 'react';
import {
  Printer,
  FileCheck,
  Award,
  CreditCard,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  Users,
  Search
} from 'lucide-react';
import { Student, Applicant } from '../../../../types';

interface DocumentPrintCenterViewProps {
  students: Student[];
  applicants: Applicant[];
  selectedStudent?: Student | null;
  selectedApplicant?: Applicant | null;
  initialDocType?: 'admission_letter' | 'transcript' | 'id_card' | 'exam_slip';
}

export const DocumentPrintCenterView: React.FC<DocumentPrintCenterViewProps> = ({
  students = [],
  applicants = [],
  selectedStudent: propStudent,
  selectedApplicant: propApplicant,
  initialDocType = 'admission_letter'
}) => {
  const [docType, setDocType] = useState<'admission_letter' | 'transcript' | 'id_card' | 'exam_slip'>(initialDocType);
  const [targetStudentId, setTargetStudentId] = useState(propStudent?.id || students[0]?.id || '');
  const [targetApplicantId, setTargetApplicantId] = useState(propApplicant?.id || applicants[0]?.id || '');

  React.useEffect(() => {
    if (!targetStudentId && students.length > 0) {
      setTargetStudentId(students[0].id);
    }
  }, [students, targetStudentId]);

  React.useEffect(() => {
    if (!targetApplicantId && applicants.length > 0) {
      setTargetApplicantId(applicants[0].id);
    }
  }, [applicants, targetApplicantId]);

  const activeStudent = students.find(s => s.id === targetStudentId) || students[0];
  const activeApplicant = applicants.find(a => a.id === targetApplicantId) || applicants[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar (Hidden during print) */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <Printer className="w-4 h-4 text-purple-400" />
            Official Institutional Document Print & Certification
          </h3>
          <p className="text-xs text-slate-400">Generate high-security, printable official documents with verified seal</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Document Type Selector */}
          <select
            value={docType || 'admission_letter'}
            onChange={e => setDocType(e.target.value as any)}
            className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-bold"
          >
            <option value="admission_letter">Provisional Admission Letter</option>
            <option value="transcript">Official Semester Result Slip</option>
            <option value="id_card">Student Institutional ID Card</option>
            <option value="exam_slip">Examination Clearance Card</option>
          </select>

          {/* Student or Applicant Select */}
          {docType === 'admission_letter' ? (
            <select
              value={targetApplicantId || ''}
              onChange={e => setTargetApplicantId(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white max-w-xs"
            >
              {applicants.map(a => (
                <option key={a.id} value={a.id}>
                  {a.applicationNumber} - {a.fullName}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={targetStudentId || ''}
              onChange={e => setTargetStudentId(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white max-w-xs"
            >
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.matricNumber} - {s.fullName}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-1.5 shadow-md shadow-purple-950 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Document</span>
          </button>
        </div>
      </div>

      {/* Printable Stage */}
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-8 sm:p-12 max-w-4xl mx-auto border border-slate-200 print:border-none print:shadow-none print:p-0 print:m-0">
        {/* ======================================================== */}
        {/* 1. ADMISSION OFFER LETTER */}
        {/* ======================================================== */}
        {docType === 'admission_letter' && activeApplicant && (
          <div className="space-y-6 text-slate-900">
            {/* Letterhead */}
            <div className="text-center border-b-2 border-emerald-800 pb-4 space-y-1">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-800 text-white flex items-center justify-center font-black text-xl mb-1 shadow-md">
                RG
              </div>
              <h1 className="text-xl sm:text-2xl font-black uppercase text-emerald-900 tracking-tight">
                HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE & TECHNOLOGY
              </h1>
              <p className="text-xs sm:text-sm font-extrabold text-slate-700 uppercase tracking-wide">
                KANO STATE, FEDERAL REPUBLIC OF NIGERIA
              </p>
              <p className="text-[11px] text-slate-500 font-medium">
                Motto: Knowledge For Serving Humanity • Accredited by NMCN, WAHEB, MLSCN
              </p>
              <div className="text-[10px] text-emerald-800 font-bold uppercase tracking-widest pt-1">
                OFFICE OF THE REGISTRAR • ACADEMIC AFFAIRS DIVISION
              </div>
            </div>

            {/* Letter Meta */}
            <div className="flex justify-between items-start text-xs pt-2">
              <div>
                <div><strong>Ref:</strong> RIGCHEST/ADM/2025/APP-{activeApplicant.applicationNumber}</div>
                <div><strong>Date:</strong> {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              </div>
              <div className="text-right">
                <div className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded border border-emerald-300">
                  OFFICIAL ADMISSION OFFER
                </div>
              </div>
            </div>

            {/* Candidate Addressee */}
            <div className="text-xs space-y-0.5">
              <div className="font-bold text-sm text-slate-950">{activeApplicant.fullName}</div>
              <div>Application No: <span className="font-mono font-bold">{activeApplicant.applicationNumber}</span></div>
              <div>State of Origin: {activeApplicant.stateOfOrigin}, Nigeria</div>
            </div>

            {/* Title */}
            <div className="text-center py-2">
              <h2 className="text-sm font-black uppercase underline tracking-wider text-slate-950">
                OFFER OF PROVISIONAL ADMISSION FOR 2025/2026 ACADEMIC SESSION
              </h2>
            </div>

            {/* Body */}
            <div className="text-xs leading-relaxed space-y-3 text-slate-800 text-justify">
              <p>
                I am pleased to inform you that following your satisfactory performance in the College Entrance Screening Exercise, the Academic Board of <strong>Hajiya Rakiya Gerawa College of Health Science and Technology (RIGCHEST) Kano</strong> has approved your provisional admission into the following programme:
              </p>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div><strong>Programme Offered:</strong> {activeApplicant.firstChoice || activeApplicant.programmeId}</div>
                <div><strong>Credential Awarded:</strong> National Diploma / Professional License</div>
                <div><strong>Standard Duration:</strong> 3 Academic Sessions (6 Semesters)</div>
                <div><strong>Faculty:</strong> College of Health Sciences & Paramedical Technology</div>
              </div>

              <p>
                This offer is subject to the confirmation of your minimum O-Level entry credentials (including credit passes in English Language, Mathematics, Biology, Chemistry, and Physics in not more than two sittings) and prompt payment of the non-refundable Institutional Acceptance and Registration Fees via the College Remita Portal.
              </p>

              <p>
                You are required to report to the Admissions Office with originals of your academic credentials, birth certificate/declaration of age, and state of origin certificate for final clearance and verification.
              </p>
            </div>

            {/* Signature & Seal */}
            <div className="pt-8 flex items-end justify-between border-t border-slate-200">
              <div className="text-xs space-y-1 text-center">
                <div className="font-serif italic font-bold text-slate-700 text-sm">Mal. Abubakar Sadiq Umar</div>
                <div className="border-t border-slate-400 w-48 mx-auto pt-1 font-bold text-slate-900">
                  Registrar & Secretary to Board
                </div>
                <div className="text-[10px] text-slate-500">RIGCHEST Academic Division</div>
              </div>

              <div className="w-24 h-24 border-2 border-dashed border-emerald-700 rounded-full flex flex-col items-center justify-center text-center p-2">
                <span className="text-[9px] font-black uppercase text-emerald-800">COLLEGE SEAL</span>
                <span className="text-[8px] text-slate-600">VERIFIED OFFICIAL</span>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 2. SEMESTER RESULT SLIP */}
        {/* ======================================================== */}
        {docType === 'transcript' && activeStudent && (
          <div className="space-y-6 text-slate-900 text-xs">
            {/* Header */}
            <div className="text-center border-b-2 border-emerald-800 pb-3 space-y-1">
              <h1 className="text-xl font-black uppercase text-emerald-900">
                HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE & TECHNOLOGY
              </h1>
              <p className="font-bold text-slate-700 uppercase">OFFICIAL SEMESTER EXAMINATION RESULT SLIP</p>
              <p className="text-slate-500 text-[11px]">Academic Year: {activeStudent.currentSession} • First Semester</p>
            </div>

            {/* Student Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <div><strong>Student Name:</strong> {activeStudent.fullName}</div>
                <div><strong>Matriculation No:</strong> <span className="font-mono">{activeStudent.matricNumber}</span></div>
                <div><strong>Department:</strong> {activeStudent.department}</div>
              </div>
              <div className="text-right">
                <div><strong>Level:</strong> {activeStudent.level} Level</div>
                <div><strong>Status:</strong> {activeStudent.status}</div>
                <div><strong>Cumulative GPA:</strong> <span className="font-mono font-bold text-emerald-700">{Number(activeStudent.cgpa || 3.5).toFixed(2)}</span></div>
              </div>
            </div>

            {/* Grades Table */}
            <table className="w-full text-left border border-slate-300">
              <thead className="bg-slate-100 uppercase text-[10px] border-b border-slate-300">
                <tr>
                  <th className="p-2 border-r border-slate-300">Code</th>
                  <th className="p-2 border-r border-slate-300">Course Title</th>
                  <th className="p-2 border-r border-slate-300 text-center">Units</th>
                  <th className="p-2 border-r border-slate-300 text-center">Score</th>
                  <th className="p-2 border-r border-slate-300 text-center">Grade</th>
                  <th className="p-2 text-center">Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2 font-mono font-bold border-r border-slate-200">CHEW 111</td>
                  <td className="p-2 border-r border-slate-200">Introduction to Primary Healthcare</td>
                  <td className="p-2 text-center border-r border-slate-200">3</td>
                  <td className="p-2 text-center border-r border-slate-200 font-mono">76</td>
                  <td className="p-2 text-center border-r border-slate-200 font-bold">A</td>
                  <td className="p-2 text-center text-emerald-700 font-bold">Passed</td>
                </tr>
                <tr>
                  <td className="p-2 font-mono font-bold border-r border-slate-200">CHEW 112</td>
                  <td className="p-2 border-r border-slate-200">Anatomy & Physiology I</td>
                  <td className="p-2 text-center border-r border-slate-200">3</td>
                  <td className="p-2 text-center border-r border-slate-200 font-mono">68</td>
                  <td className="p-2 text-center border-r border-slate-200 font-bold">B</td>
                  <td className="p-2 text-center text-emerald-700 font-bold">Passed</td>
                </tr>
                <tr>
                  <td className="p-2 font-mono font-bold border-r border-slate-200">GNS 101</td>
                  <td className="p-2 border-r border-slate-200">Use of English & Communication</td>
                  <td className="p-2 text-center border-r border-slate-200">2</td>
                  <td className="p-2 text-center border-r border-slate-200 font-mono">72</td>
                  <td className="p-2 text-center border-r border-slate-200 font-bold">A</td>
                  <td className="p-2 text-center text-emerald-700 font-bold">Passed</td>
                </tr>
              </tbody>
            </table>

            <div className="pt-6 flex justify-between items-center text-slate-500 text-[10px]">
              <div>Issued by RIGCHEST Academic SIMS Portal</div>
              <div>Official Transcript Valid with Raised College Seal Only</div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 3. STUDENT ID CARD */}
        {/* ======================================================== */}
        {docType === 'id_card' && activeStudent && (
          <div className="max-w-md mx-auto p-5 rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-900 text-white shadow-2xl border-2 border-emerald-500/50 space-y-4">
            <div className="flex items-center gap-3 border-b border-emerald-700/50 pb-3">
              <div className="w-10 h-10 rounded-full bg-white text-emerald-900 font-black flex items-center justify-center text-sm">
                RG
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">RIGCHEST KANO</div>
                <div className="text-xs font-black">STUDENT IDENTITY CARD</div>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-24 h-28 rounded-xl bg-slate-800 border-2 border-emerald-400/40 flex items-center justify-center text-center overflow-hidden">
                <Users className="w-10 h-10 text-slate-500" />
              </div>
              <div className="text-xs space-y-1">
                <div className="text-[11px] text-emerald-300 uppercase font-mono font-bold">{activeStudent.matricNumber}</div>
                <div className="text-sm font-black text-white">{activeStudent.fullName}</div>
                <div className="text-slate-300 text-[11px]">{activeStudent.department}</div>
                <div className="text-[10px] text-slate-400">Level: {activeStudent.level} Level</div>
                <div className="text-[10px] text-emerald-400 font-semibold">VALID: 2025 - 2028</div>
              </div>
            </div>

            <div className="border-t border-emerald-800 pt-2 flex items-center justify-between text-[9px] text-slate-400">
              <span>Knowledge For Serving Humanity</span>
              <span>Authorized Signature</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
