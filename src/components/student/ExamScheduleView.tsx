import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  FileCheck,
  Printer,
  Download,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Filter,
  Search,
  User,
  ShieldCheck,
  Sparkles,
  QrCode
} from 'lucide-react';
import { ExamScheduleItem } from '../../types';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { WeeklySchedulePrintModal } from './WeeklySchedulePrintModal';

interface ExamScheduleViewProps {
  studentName?: string;
  matricNumber?: string;
  programmeName?: string;
  level?: number;
  student?: any;
  programme?: any;
}

const SAMPLE_EXAM_SCHEDULE: ExamScheduleItem[] = [
  {
    id: 'exam-1',
    courseCode: 'NUR 101',
    courseTitle: 'Foundations of Professional Nursing Practice',
    department: 'Nursing Sciences',
    level: 100,
    semester: 1,
    session: '2025/2026',
    examDate: '2026-03-23',
    startTime: '09:00 AM',
    endTime: '11:00 AM',
    venue: 'CBT Hall A (E-Testing Complex)',
    invigilator: 'Dr. Halima Bello Danbatta',
    format: 'CBT (Computer Based)',
    capacity: 250,
    seatRange: 'Desk #NUR-001 to #NUR-120',
    instructions: [
      'Arrive at the CBT centre 30 minutes prior to paper commencement for biometric verification.',
      'Bring your valid laminated Student Smart ID Card and printed Exam Hall Clearance Pass.',
      'Mobile phones, programmable calculators, and unauthorized electronic devices are strictly prohibited.'
    ]
  },
  {
    id: 'exam-2',
    courseCode: 'ANA 101',
    courseTitle: 'Human Gross Anatomy & Histology I',
    department: 'Basic Medical Sciences',
    level: 100,
    semester: 1,
    session: '2025/2026',
    examDate: '2026-03-25',
    startTime: '09:00 AM',
    endTime: '12:00 PM',
    venue: 'Anatomy Lecture Theatre & Practical Lab 2',
    invigilator: 'Dr. Usman Farouk',
    format: 'Written / Theory',
    capacity: 180,
    seatRange: 'Desk #ANA-001 to #ANA-090',
    instructions: [
      'Theory answer booklets will be distributed strictly at 08:50 AM.',
      'Scientific biological diagrams must be drawn neatly in HB pencil only.',
      'No candidate will be allowed in after 30 minutes into the examination.'
    ]
  },
  {
    id: 'exam-3',
    courseCode: 'PHS 101',
    courseTitle: 'Human Physiology & Biophysics I',
    department: 'Basic Medical Sciences',
    level: 100,
    semester: 1,
    session: '2025/2026',
    examDate: '2026-03-27',
    startTime: '01:30 PM',
    endTime: '03:30 PM',
    venue: 'CBT Hall B (ICT Wing)',
    invigilator: 'Mal. Abdullahi Mukhtar',
    format: 'CBT (Computer Based)',
    capacity: 200,
    seatRange: 'Desk #PHS-001 to #PHS-100',
    instructions: [
      'Log into the CBT terminal using your Matric Number as Username and Portal Password.',
      'Ensure you click "Final Submit" before the timer auto-submits.'
    ]
  },
  {
    id: 'exam-4',
    courseCode: 'BCH 101',
    courseTitle: 'Medical Biochemistry & Nutrition',
    department: 'Basic Medical Sciences',
    level: 100,
    semester: 1,
    session: '2025/2026',
    examDate: '2026-03-30',
    startTime: '09:00 AM',
    endTime: '11:00 AM',
    venue: 'Multipurpose Examination Hall 1',
    invigilator: 'Dr. Zainab Aliyu',
    format: 'Written / Theory',
    capacity: 300,
    seatRange: 'Desk #BCH-021 to #BCH-140',
    instructions: [
      'Write your Matriculation Number clearly on all answer sheets.',
      'Do not write your name on the examination answer booklet.'
    ]
  },
  {
    id: 'exam-5',
    courseCode: 'NUR 105',
    courseTitle: 'Fundamental Clinical OSCE Practical Examination',
    department: 'Nursing Sciences',
    level: 100,
    semester: 1,
    session: '2025/2026',
    examDate: '2026-04-02',
    startTime: '08:30 AM',
    endTime: '02:00 PM',
    venue: 'Clinical Skills Simulation Theatres (AKTH Postings Lab)',
    invigilator: 'Chief Matron Aisha Sani & External Assessor',
    format: 'Clinical OSCE / Practical',
    capacity: 100,
    seatRange: 'OSCE Stations 1 to 10',
    instructions: [
      'Wear complete certified clean clinical uniform, nurse fob watch, and carry your clinical logbook.',
      'Each OSCE station is timed at 5 minutes with bell signals.'
    ]
  },
  {
    id: 'exam-6',
    courseCode: 'GNS 101',
    courseTitle: 'Use of English & Communication Skills',
    department: 'General Studies',
    level: 100,
    semester: 1,
    session: '2025/2026',
    examDate: '2026-04-04',
    startTime: '10:00 AM',
    endTime: '11:30 AM',
    venue: 'Central CBT Complex (Halls A & B)',
    invigilator: 'Mrs. Fatima Garba',
    format: 'CBT (Computer Based)',
    capacity: 400,
    seatRange: 'All Registered Candidates',
    instructions: [
      'General Studies CBT exam with 70 multiple choice questions.',
      'Auto-marked upon completion.'
    ]
  },
  // Semester 2 courses for switcher testing
  {
    id: 'exam-s2-1',
    courseCode: 'NUR 102',
    courseTitle: 'Foundations of Clinical Nursing II & Asepsis',
    department: 'Nursing Sciences',
    level: 100,
    semester: 2,
    session: '2025/2026',
    examDate: '2026-08-10',
    startTime: '09:00 AM',
    endTime: '11:30 AM',
    venue: 'CBT Hall A',
    invigilator: 'Dr. Halima Bello Danbatta',
    format: 'CBT (Computer Based)',
    capacity: 250,
    seatRange: 'Desk #NUR2-001 to #NUR2-120',
    instructions: ['Second semester final examination.']
  },
  {
    id: 'exam-s2-2',
    courseCode: 'ANA 102',
    courseTitle: 'Neuroanatomy & Special Sense Organs',
    department: 'Basic Medical Sciences',
    level: 100,
    semester: 2,
    session: '2025/2026',
    examDate: '2026-08-13',
    startTime: '09:00 AM',
    endTime: '12:00 PM',
    venue: 'Anatomy Lecture Theatre',
    invigilator: 'Dr. Usman Farouk',
    format: 'Written / Theory',
    capacity: 180,
    seatRange: 'Desk #ANA2-001 to #ANA2-090',
    instructions: ['Written examination with clinical correlation section.']
  }
];

export const ExamScheduleView: React.FC<ExamScheduleViewProps> = ({
  studentName = 'Zubaida Haruna Abdullahi',
  matricNumber = 'RGCHST/ND/2025/0042',
  programmeName = 'ND Nursing Sciences',
  level = 100
}) => {
  const [selectedSemester, setSelectedSemester] = useState<1 | 2>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | 'CBT' | 'Theory' | 'OSCE'>('all');
  const [showHallPassModal, setShowHallPassModal] = useState(false);
  const [showWeeklyScheduleModal, setShowWeeklyScheduleModal] = useState(false);

  const filteredExams = useMemo(() => {
    return SAMPLE_EXAM_SCHEDULE.filter((exam) => {
      const matchSemester = exam.semester === selectedSemester;
      const matchSearch =
        exam.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.venue.toLowerCase().includes(searchQuery.toLowerCase());
      
      let matchFormat = true;
      if (formatFilter === 'CBT') matchFormat = exam.format.includes('CBT');
      if (formatFilter === 'Theory') matchFormat = exam.format.includes('Written');
      if (formatFilter === 'OSCE') matchFormat = exam.format.includes('OSCE');

      return matchSemester && matchSearch && matchFormat;
    });
  }, [selectedSemester, searchQuery, formatFilter]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <Calendar className="w-3.5 h-3.5" /> Examination Board Schedule
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Official Examination Timetable & Seating
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              View your synchronized examination dates, hall venues, invigilators, and seating allocations for the 2025/2026 Academic Session.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowWeeklyScheduleModal(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Print Weekly Schedule (PDF)</span>
            </button>
            <button
              onClick={() => setShowHallPassModal(true)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer"
            >
              <FileCheck className="w-4 h-4" />
              <span>Print Exam Hall Pass</span>
            </button>
            <button
              onClick={handlePrint}
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-3.5 py-2.5 rounded-xl border border-white/20 text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Schedule</span>
            </button>
          </div>
        </div>

        {/* Student Meta Summary */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Candidate Name</span>
            <span className="font-bold text-white">{studentName}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Matric Number</span>
            <span className="font-bold font-mono text-emerald-300">{matricNumber}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Programme / Level</span>
            <span className="font-bold text-white">{programmeName} ({level}L)</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold">Clearance Status</span>
            <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Full Bursary Cleared
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Semester Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Semester Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Semester:</span>
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setSelectedSemester(1)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedSemester === 1
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              1st Semester Exams (Active)
            </button>
            <button
              onClick={() => setSelectedSemester(2)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedSemester === 2
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              2nd Semester (Draft)
            </button>
          </div>
        </div>

        {/* Search & Format Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search course code or venue..."
              className="pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 w-52"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => setFormatFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-semibold ${
                formatFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              All Formats
            </button>
            <button
              onClick={() => setFormatFilter('CBT')}
              className={`px-2.5 py-1 rounded-lg font-semibold ${
                formatFilter === 'CBT' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              CBT
            </button>
            <button
              onClick={() => setFormatFilter('Theory')}
              className={`px-2.5 py-1 rounded-lg font-semibold ${
                formatFilter === 'Theory' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Written
            </button>
            <button
              onClick={() => setFormatFilter('OSCE')}
              className={`px-2.5 py-1 rounded-lg font-semibold ${
                formatFilter === 'OSCE' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              OSCE Practical
            </button>
          </div>
        </div>
      </div>

      {/* Exam Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredExams.map((exam, idx) => {
          return (
            <div
              key={exam.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      {exam.courseCode}
                    </span>
                    <span className="ml-2 text-[10px] font-semibold text-slate-500 uppercase">
                      {exam.department}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    exam.format.includes('CBT') ? 'bg-indigo-100 text-indigo-800' :
                    exam.format.includes('OSCE') ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-800'
                  }`}>
                    {exam.format}
                  </span>
                </div>

                <h3 className="font-extrabold text-slate-900 text-sm leading-snug">
                  {exam.courseTitle}
                </h3>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">DATE</p>
                      <p className="font-bold text-slate-900">{exam.examDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">TIME</p>
                      <p className="font-bold text-slate-900">{exam.startTime} – {exam.endTime}</p>
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center gap-1.5 pt-1 border-t border-slate-200/60">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">VENUE & SEATING</p>
                      <p className="font-bold text-slate-900">{exam.venue}</p>
                      <p className="text-[11px] text-emerald-700 font-mono font-semibold">{exam.seatRange}</p>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 space-y-1">
                  <p className="font-semibold text-slate-700 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" /> Chief Invigilator: <span className="text-slate-900">{exam.invigilator}</span>
                  </p>
                  <p className="line-clamp-1 italic text-slate-500">
                    {exam.instructions[0]}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400">
                  Paper #{idx + 1} of {filteredExams.length}
                </span>
                <button
                  onClick={() => setShowHallPassModal(true)}
                  className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
                >
                  <FileCheck className="w-3.5 h-3.5" /> View Seating Pass
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Examination Code of Conduct Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-amber-900 text-xs space-y-2">
        <div className="flex items-center gap-2 font-bold text-sm text-amber-950">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>College Examination Board Statutory Rules</span>
        </div>
        <ul className="list-disc list-inside space-y-1 text-amber-800 leading-relaxed text-[11px]">
          <li>Students must be seated in their designated hall 20 minutes before the scheduled commencement.</li>
          <li>All candidates must present a signed Exam Hall Pass and physical Student Identity Card.</li>
          <li>Any form of examination malpractice or possession of unauthorized materials attracts immediate expulsion and statutory reporting to NMCN/MLSCN regulatory bodies.</li>
        </ul>
      </div>

      {/* Printable Exam Hall Pass Modal */}
      {showHallPassModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between border-b pb-4 border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-900 flex items-center justify-center text-white font-bold">
                  RG
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm uppercase">
                    Rikiya Gerawa College of Health Sciences & Tech, Kano
                  </h3>
                  <p className="text-xs text-emerald-800 font-bold">
                    Official Examination Clearance Pass & Admission Slip
                  </p>
                  <p className="text-[10px] text-slate-500">
                    2025/2026 Academic Session • {selectedSemester === 1 ? 'First' : 'Second'} Semester
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowHallPassModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Pass Bio Grid */}
            <div className="grid grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase">Candidate Name</p>
                <p className="font-bold text-slate-900">{studentName}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase">Matriculation No</p>
                <p className="font-mono font-bold text-emerald-800">{matricNumber}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase">Programme & Level</p>
                <p className="font-bold text-slate-900">{programmeName} - {level}L</p>
              </div>
            </div>

            {/* Courses Scheduled */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-900 uppercase">Registered Papers & Venues</p>
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 text-[11px] text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">Code</th>
                      <th className="p-2.5">Course Title</th>
                      <th className="p-2.5">Date & Time</th>
                      <th className="p-2.5">Venue</th>
                      <th className="p-2.5">Invigilator Sign</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredExams.map((ex) => (
                      <tr key={ex.id}>
                        <td className="p-2 font-mono font-bold text-emerald-800">{ex.courseCode}</td>
                        <td className="p-2 text-slate-800 font-medium">{ex.courseTitle}</td>
                        <td className="p-2 text-slate-600">{ex.examDate} ({ex.startTime})</td>
                        <td className="p-2 text-slate-600">{ex.venue}</td>
                        <td className="p-2 border-l border-slate-100 text-slate-300">__________</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Verification Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs">
              <div className="flex items-center gap-3">
                <QRCodeDisplay text={`RGCHST-EXAM-PASS:${matricNumber}:${selectedSemester}-2025/2026`} size={60} />
                <div className="text-[10px] text-slate-500 space-y-0.5">
                  <p className="font-bold text-slate-800">Security Clearance QR Code</p>
                  <p>Scanned at Hall Check-in</p>
                  <p className="text-emerald-700 font-semibold">VERIFIED & BURSARY CLEARED</p>
                </div>
              </div>

              <div className="text-right text-[10px] text-slate-500 space-y-1">
                <p>_____________________________</p>
                <p className="font-bold text-slate-800">College Examination Officer</p>
                <p>RGCHST Kano Academic Board</p>
              </div>
            </div>

            {/* Print Action */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowHallPassModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700"
              >
                Close
              </button>
              <button
                onClick={handlePrint}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-5 py-2 rounded-lg flex items-center gap-2 shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Schedule Printable PDF Modal */}
      <WeeklySchedulePrintModal
        isOpen={showWeeklyScheduleModal}
        onClose={() => setShowWeeklyScheduleModal(false)}
        student={{ fullName: studentName, matricNumber, level } as any}
        programmeName={programmeName}
      />
    </div>
  );
};
