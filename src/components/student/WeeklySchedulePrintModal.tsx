import React, { useState } from 'react';
import {
  Printer,
  Download,
  Calendar,
  Clock,
  MapPin,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  GraduationCap,
  ShieldCheck,
  QrCode,
  Share2,
  Building2
} from 'lucide-react';
import jsPDF from 'jspdf';
import { Student } from '../../types';

interface ScheduleClass {
  day: string;
  dayShort: string;
  time: string;
  courseCode: string;
  courseTitle: string;
  lecturer: string;
  venue: string;
  type: 'Lecture' | 'Practical Lab' | 'Hospital Rotation' | 'CBT Quiz';
  creditUnits: number;
}

interface WeeklySchedulePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  programmeName?: string;
}

const DEFAULT_SCHEDULE_CLASSES: ScheduleClass[] = [
  {
    day: 'Monday',
    dayShort: 'MON',
    time: '08:00 AM - 10:00 AM',
    courseCode: 'NUR 211',
    courseTitle: 'Foundations of Nursing Practice II',
    lecturer: 'Dr. Halima S. Aliyu',
    venue: 'Gerawa Lecture Theatre A (Main Complex)',
    type: 'Lecture',
    creditUnits: 3
  },
  {
    day: 'Monday',
    dayShort: 'MON',
    time: '11:00 AM - 01:00 PM',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    lecturer: 'Pharm. Aisha Kabir Danbatta',
    venue: 'Health Tech Complex Room 4',
    type: 'Lecture',
    creditUnits: 3
  },
  {
    day: 'Tuesday',
    dayShort: 'TUE',
    time: '09:00 AM - 12:00 PM',
    courseCode: 'ANA 201',
    courseTitle: 'Gross Anatomy & Histology Demonstration',
    lecturer: 'Dr. Usman Farouk',
    venue: 'Anatomy Dissection & Specimen Lab',
    type: 'Practical Lab',
    creditUnits: 3
  },
  {
    day: 'Tuesday',
    dayShort: 'TUE',
    time: '02:00 PM - 04:00 PM',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I (Theory)',
    lecturer: 'Prof. Ibrahim Bello Danbatta',
    venue: 'Gerawa Lecture Theatre B',
    type: 'Lecture',
    creditUnits: 4
  },
  {
    day: 'Wednesday',
    dayShort: 'WED',
    time: '07:30 AM - 02:30 PM',
    courseCode: 'CLN 201',
    courseTitle: 'Hospital Bedside Clinical Preceptorship',
    lecturer: 'Preceptor Matron Fatima Garba & Ward Preceptors',
    venue: 'Aminu Kano Teaching Hospital (AKTH) - Medical Wards',
    type: 'Hospital Rotation',
    creditUnits: 4
  },
  {
    day: 'Thursday',
    dayShort: 'THU',
    time: '08:30 AM - 11:30 AM',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology & Blood Transfusion Lab',
    lecturer: 'Mal. Abdullahi Mukhtar',
    venue: 'Microbiology & Pathology Lab 2',
    type: 'Practical Lab',
    creditUnits: 3
  },
  {
    day: 'Thursday',
    dayShort: 'THU',
    time: '01:00 PM - 03:00 PM',
    courseCode: 'CHE 219',
    courseTitle: 'Primary Health Care & Community Epidemiology',
    lecturer: 'Dr. Zainab B. Aliyu',
    venue: 'Public Health Lecture Hall 1',
    type: 'Lecture',
    creditUnits: 2
  },
  {
    day: 'Friday',
    dayShort: 'FRI',
    time: '08:00 AM - 11:00 AM',
    courseCode: 'NUR 213',
    courseTitle: 'Clinical Nursing Skills Simulation & OSCE Drill',
    lecturer: 'Clinical Skills Demonstrator Team',
    venue: 'Advanced Clinical Simulation Suite',
    type: 'Practical Lab',
    creditUnits: 4
  }
];

export const WeeklySchedulePrintModal: React.FC<WeeklySchedulePrintModalProps> = ({
  isOpen,
  onClose,
  student,
  programmeName = 'ND Nursing Sciences / CHEW'
}) => {
  const [classes] = useState<ScheduleClass[]>(DEFAULT_SCHEDULE_CLASSES);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  if (!isOpen) return null;

  // Browser standard print
  const handleBrowserPrint = () => {
    window.print();
  };

  // High-Res PDF Generator via jsPDF
  const handleGeneratePdf = () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Background accent header bar
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 28, 'F');

      doc.setFillColor(5, 150, 105); // emerald-600 top stripe
      doc.rect(0, 0, pageWidth, 4, 'F');

      // Title & Institution
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('RICHEST GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY', pageWidth / 2, 12, { align: 'center' });

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(167, 243, 208); // emerald-200
      doc.text('KM 18, KANO-HADEJIA ROAD, GERAWA TOWN, KANO STATE, NIGERIA • DIRECTORATE OF ACADEMIC AFFAIRS', pageWidth / 2, 17, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text('OFFICIAL WEEKLY ACADEMIC & CLINICAL TIMETABLE — 2025/2026 SESSION (SEMESTER 2)', pageWidth / 2, 23, { align: 'center' });

      // Student Profile Metadata Card
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.roundedRect(12, 33, pageWidth - 24, 25, 2, 2, 'FD');

      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);

      // Col 1
      doc.setFont('helvetica', 'bold');
      doc.text('STUDENT NAME:', 16, 39);
      doc.setFont('helvetica', 'normal');
      doc.text(student.fullName.toUpperCase(), 43, 39);

      doc.setFont('helvetica', 'bold');
      doc.text('MATRIC NO:', 16, 45);
      doc.setFont('helvetica', 'normal');
      doc.text(student.matricNumber, 43, 45);

      doc.setFont('helvetica', 'bold');
      doc.text('PROGRAMME:', 16, 51);
      doc.setFont('helvetica', 'normal');
      doc.text(programmeName, 43, 51);

      // Col 2
      doc.setFont('helvetica', 'bold');
      doc.text('LEVEL:', 115, 39);
      doc.setFont('helvetica', 'normal');
      doc.text(`${student.level || 200} Level`, 130, 39);

      doc.setFont('helvetica', 'bold');
      doc.text('SESSION / SEM:', 115, 45);
      doc.setFont('helvetica', 'normal');
      doc.text('2025/2026 • 2nd Semester', 145, 45);

      doc.setFont('helvetica', 'bold');
      doc.text('GENERATED ON:', 115, 51);
      doc.setFont('helvetica', 'normal');
      doc.text(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), 145, 51);

      // Table Header
      let y = 64;
      doc.setFillColor(6, 78, 59); // emerald-900
      doc.rect(12, y, pageWidth - 24, 7, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);

      doc.text('DAY & TIME', 15, y + 4.8);
      doc.text('CODE', 56, y + 4.8);
      doc.text('COURSE TITLE & LECTURER', 76, y + 4.8);
      doc.text('VENUE / LAB', 142, y + 4.8);
      doc.text('TYPE', 182, y + 4.8);

      y += 7;

      // Table Rows
      classes.forEach((cls, idx) => {
        const rowHeight = 12;

        // Alternating background
        if (idx % 2 === 0) {
          doc.setFillColor(255, 255, 255);
        } else {
          doc.setFillColor(241, 245, 249); // slate-100
        }
        doc.rect(12, y, pageWidth - 24, rowHeight, 'F');
        doc.setDrawColor(226, 232, 240);
        doc.line(12, y + rowHeight, pageWidth - 12, y + rowHeight);

        // Day & Time
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(15, 23, 42);
        doc.text(cls.day.toUpperCase(), 15, y + 4.5);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(cls.time, 15, y + 8.5);

        // Code
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(4, 120, 87); // emerald-700
        doc.text(cls.courseCode, 56, y + 5);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`(${cls.creditUnits} Units)`, 56, y + 9);

        // Title & Lecturer
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(15, 23, 42);
        const truncatedTitle = cls.courseTitle.length > 38 ? cls.courseTitle.substring(0, 36) + '...' : cls.courseTitle;
        doc.text(truncatedTitle, 76, y + 4.5);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(6.5);
        doc.setTextColor(71, 85, 105);
        doc.text(`Lec: ${cls.lecturer}`, 76, y + 8.5);

        // Venue
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(30, 41, 59);
        const truncatedVenue = cls.venue.length > 25 ? cls.venue.substring(0, 23) + '...' : cls.venue;
        doc.text(truncatedVenue, 142, y + 6.5);

        // Type Badge text
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        if (cls.type === 'Hospital Rotation') {
          doc.setTextColor(190, 18, 60); // rose-700
        } else if (cls.type === 'Practical Lab') {
          doc.setTextColor(3, 105, 161); // sky-700
        } else {
          doc.setTextColor(15, 23, 42);
        }
        doc.text(cls.type, 182, y + 6.5);

        y += rowHeight;
      });

      // Statutory Academic & Clinical Regulations Box
      y += 6;
      doc.setFillColor(254, 243, 199); // amber-100
      doc.setDrawColor(245, 158, 11); // amber-500
      doc.roundedRect(12, y, pageWidth - 24, 26, 1.5, 1.5, 'FD');

      doc.setTextColor(146, 64, 14); // amber-900
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text('STATUTORY ATTENDANCE & CLINICAL PROTOCOL INSTRUCTIONS:', 16, y + 5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(120, 53, 15);
      doc.text('1. 75% minimum lecture attendance is strictly mandatory for semester examination eligibility as accredited by NMCN/NBTE.', 16, y + 9.5);
      doc.text('2. Hospital clinical postings at AKTH require standard College Scrub Uniform, clinical nametag, and verified physical logbook.', 16, y + 13.5);
      doc.text('3. Practical laboratories require white lab coat, closed safety footwear, and safety goggles for microbiology/anatomy sessions.', 16, y + 17.5);
      doc.text('4. Official College biometric scanners record lecture commencement at the entrance of lecture theatres 15 minutes before time.', 16, y + 21.5);

      // Institutional Stamp & Verification Footer
      y += 32;
      doc.setDrawColor(203, 213, 225);
      doc.line(12, y, pageWidth - 12, y);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('DEAN OF ACADEMIC AFFAIRS', 16, y + 5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text('Richest Gerawa College of Health Tech Kano', 16, y + 9);
      doc.text('Official Seal: REG/TIMETABLE/2026/VALID', 16, y + 13);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('ACADEMIC INTEGRITY CODE', pageWidth - 70, y + 5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Doc ID: SCHED-${student.matricNumber.replace(/[^a-zA-Z0-9]/g, '')}`, pageWidth - 70, y + 9);
      doc.text('Valid for 2025/2026 Academic Session', pageWidth - 70, y + 13);

      // Bottom green stripe
      doc.setFillColor(5, 150, 105);
      doc.rect(0, pageHeight - 3, pageWidth, 3, 'F');

      doc.save(`RIGCHEST_Weekly_Schedule_${student.matricNumber.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    } catch (err) {
      console.error('Failed to generate schedule PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 border border-slate-200 dark:border-slate-800 shadow-2xl my-6 print:shadow-none print:border-none print:p-0">
        {/* Modal Top Bar (hidden in print) */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800 print:hidden">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                Printer-Ready Document
              </span>
              <span className="text-xs font-semibold text-slate-500">2025/2026 2nd Semester</span>
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Weekly Academic & Clinical Timetable
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGeneratePdf}
              disabled={isGeneratingPdf}
              className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>

            <button
              onClick={handleBrowserPrint}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================= PRINTABLE CONTENT AREA ================= */}
        <div className="space-y-6 text-slate-900 dark:text-white print:text-black">
          {/* Institutional Header Banner */}
          <div className="text-center space-y-1.5 border-b-2 border-emerald-700 pb-4">
            <div className="inline-flex items-center justify-center gap-2">
              <div className="w-9 h-9 rounded-full bg-emerald-800 text-white font-black text-xs flex items-center justify-center">
                RGC
              </div>
              <h2 className="font-black text-base sm:text-lg tracking-tight uppercase">
                Richest Gerawa College of Health Science & Technology
              </h2>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 print:text-slate-600 font-medium">
              KM 18, Kano-Hadejia Road, Gerawa Town, Kano State • Directorate of Academic Affairs & Clinical Preceptorship
            </p>
            <p className="text-xs font-black text-emerald-800 dark:text-emerald-400 print:text-emerald-800 uppercase tracking-wide">
              Official Weekly Lecture, Practical Laboratory & Clinical Posting Schedule
            </p>
          </div>

          {/* Student Profile Identity Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 print:bg-slate-50 border border-slate-200 dark:border-slate-700 print:border-slate-300 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Student Name</span>
              <span className="font-bold text-slate-900 dark:text-white print:text-black">{student.fullName}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Matriculation Number</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400 print:text-emerald-800">{student.matricNumber}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Programme & Level</span>
              <span className="font-bold text-slate-900 dark:text-white print:text-black">{programmeName} ({student.level || 200}L)</span>
            </div>
          </div>

          {/* Schedule Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 print:border-slate-300">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-emerald-900 text-white font-bold text-[11px]">
                  <th className="py-2.5 px-3">Day & Time</th>
                  <th className="py-2.5 px-2">Code</th>
                  <th className="py-2.5 px-3">Course Title & Lecturer</th>
                  <th className="py-2.5 px-3">Venue / Facility</th>
                  <th className="py-2.5 px-3 text-center">Session Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-200">
                {classes.map((cls, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white dark:bg-slate-900 print:bg-white' : 'bg-slate-50 dark:bg-slate-800/40 print:bg-slate-50'}>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <p className="font-black text-slate-900 dark:text-white print:text-black">{cls.day}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 print:text-slate-600">{cls.time}</p>
                    </td>
                    <td className="py-2.5 px-2 font-mono font-black text-emerald-700 dark:text-emerald-400 print:text-emerald-800 whitespace-nowrap">
                      {cls.courseCode}
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-bold text-slate-900 dark:text-white print:text-black">{cls.courseTitle}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-600 italic">Lecturer: {cls.lecturer}</p>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 print:text-slate-700">
                      {cls.venue}
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        cls.type === 'Hospital Rotation' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                        cls.type === 'Practical Lab' ? 'bg-sky-100 text-sky-800 border border-sky-200' :
                        'bg-slate-100 text-slate-800 border border-slate-200'
                      }`}>
                        {cls.type}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Academic & Clinical Directives */}
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 print:bg-amber-50 border border-amber-200 dark:border-amber-800 print:border-amber-300 text-xs text-amber-950 dark:text-amber-200 print:text-amber-950 space-y-1">
            <h4 className="font-black text-[11px] uppercase flex items-center gap-1.5 text-amber-900 dark:text-amber-300">
              <AlertCircle className="w-3.5 h-3.5" /> Statutory College Regulations
            </h4>
            <p className="text-[11px] leading-relaxed">
              • A minimum of 75% attendance in lectures and 100% completion of hospital rotation hours at AKTH are required for semester exam clearance.
            </p>
            <p className="text-[11px] leading-relaxed">
              • Laboratory coats and clinical nametags are compulsory at all practical laboratory sessions.
            </p>
          </div>

          {/* Institutional Stamp & Signature Section */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 print:border-slate-300 flex justify-between items-center text-xs text-slate-500">
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-200 print:text-black">Directorate of Academic Affairs</p>
              <p className="text-[10px]">Richest Gerawa College of Health Science & Technology</p>
            </div>

            <div className="text-right">
              <p className="font-mono font-bold text-emerald-700 dark:text-emerald-400 print:text-emerald-800">
                VERIFIED SCHEDULE
              </p>
              <p className="text-[10px]">Issued: {new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
