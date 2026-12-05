import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  FileCheck,
  AlertCircle,
  Search,
  Filter,
  Send,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  BookOpen,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Building2
} from 'lucide-react';
import { CourseAttendanceSummary, AttendanceSessionLog, AttendanceDiscrepancyReport } from '../../types';

interface AttendanceDashboardViewProps {
  onNavigate?: (view: string) => void;
}

export const AttendanceDashboardView: React.FC<AttendanceDashboardViewProps> = ({ onNavigate }) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>('crs-chew-201');
  const [flagModalSession, setFlagModalSession] = useState<{ courseCode: string; session: AttendanceSessionLog } | null>(null);
  const [discrepancySubmitted, setDiscrepancySubmitted] = useState(false);
  const [discrepancyReason, setDiscrepancyReason] = useState('');
  const [claimedStatus, setClaimedStatus] = useState<'Present' | 'Excused'>('Present');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Present' | 'Absent' | 'Late'>('All');

  // Active Student Course Attendance Mock Data
  const [attendanceCourses, setAttendanceCourses] = useState<CourseAttendanceSummary[]>([
    {
      courseId: 'crs-chew-201',
      courseCode: 'CHEW 201',
      courseTitle: 'Primary Health Care Principles & Community Diagnosis',
      creditUnits: 3,
      lecturerName: 'Dr. Abubakar Garba',
      lecturesHeld: 24,
      lecturesAttended: 22,
      attendancePercent: 91.7,
      isEligibleForExam: true,
      sessions: [
        { id: 'ses-1', date: '2026-08-25', topic: 'Epidemiological Surveillance in Rural Settings', lecturerName: 'Dr. Abubakar Garba', period: '08:00 AM - 10:00 AM', status: 'Present', venue: 'Lecture Theatre 1' },
        { id: 'ses-2', date: '2026-08-22', topic: 'Maternal-Child Health Triage Indicators', lecturerName: 'Dr. Abubakar Garba', period: '08:00 AM - 10:00 AM', status: 'Present', venue: 'Lecture Theatre 1' },
        { id: 'ses-3', date: '2026-08-18', topic: 'Cold-Chain Vaccine Management & Storage', lecturerName: 'Dr. Abubakar Garba', period: '08:00 AM - 10:00 AM', status: 'Late', venue: 'Lecture Theatre 1' },
        { id: 'ses-4', date: '2026-08-15', topic: 'Community Water Chlorination Demonstration', lecturerName: 'Dr. Abubakar Garba', period: '08:00 AM - 10:00 AM', status: 'Absent', venue: 'Field Clinic Site', hasDiscrepancyFlag: true },
        { id: 'ses-5', date: '2026-08-11', topic: 'Family Planning Protocols & Counseling', lecturerName: 'Dr. Abubakar Garba', period: '08:00 AM - 10:00 AM', status: 'Present', venue: 'Lecture Theatre 1' }
      ]
    },
    {
      courseId: 'crs-mlt-203',
      courseCode: 'MLT 203',
      courseTitle: 'Clinical Hematology & Blood Transfusion Practice',
      creditUnits: 4,
      lecturerName: 'Mrs. Zainab Umar, MLT',
      lecturesHeld: 20,
      lecturesAttended: 16,
      attendancePercent: 80.0,
      isEligibleForExam: true,
      sessions: [
        { id: 'ses-mlt-1', date: '2026-08-24', topic: 'Automated vs Manual Blood Grouping Assays', lecturerName: 'Mrs. Zainab Umar', period: '10:00 AM - 01:00 PM', status: 'Present', venue: 'Hematology Lab Bench A' },
        { id: 'ses-mlt-2', date: '2026-08-20', topic: 'Hemoglobin Electrophoresis Genotype Screening', lecturerName: 'Mrs. Zainab Umar', period: '10:00 AM - 01:00 PM', status: 'Present', venue: 'Hematology Lab Bench A' },
        { id: 'ses-mlt-3', date: '2026-08-17', topic: 'Peripheral Blood Smear Malaria Microscopy', lecturerName: 'Mrs. Zainab Umar', period: '10:00 AM - 01:00 PM', status: 'Absent', venue: 'Microscopy Suite' },
        { id: 'ses-mlt-4', date: '2026-08-13', topic: 'Cross-Matching & Blood Bank Storage Quality Control', lecturerName: 'Mrs. Zainab Umar', period: '10:00 AM - 01:00 PM', status: 'Present', venue: 'Hematology Lab Bench A' }
      ]
    },
    {
      courseId: 'crs-pht-205',
      courseCode: 'PHT 205',
      courseTitle: 'Pharmacology & Drug Compounding Calculations',
      creditUnits: 3,
      lecturerName: 'Pharm. Mansur Aliyu',
      lecturesHeld: 18,
      lecturesAttended: 12,
      attendancePercent: 66.7,
      isEligibleForExam: false, // Under 75% warning
      sessions: [
        { id: 'ses-pht-1', date: '2026-08-23', topic: 'Pediatric Dosage Metric Calculations', lecturerName: 'Pharm. Mansur Aliyu', period: '02:00 PM - 04:00 PM', status: 'Absent', venue: 'Pharmacy Lab 2' },
        { id: 'ses-pht-2', date: '2026-08-19', topic: 'Antibiotic Susceptibility & Spectrum Analysis', lecturerName: 'Pharm. Mansur Aliyu', period: '02:00 PM - 04:00 PM', status: 'Present', venue: 'Pharmacy Lab 2' },
        { id: 'ses-pht-3', date: '2026-08-16', topic: 'Aseptic Compounding Techniques', lecturerName: 'Pharm. Mansur Aliyu', period: '02:00 PM - 04:00 PM', status: 'Absent', venue: 'Pharmacy Lab 2' },
        { id: 'ses-pht-4', date: '2026-08-12', topic: 'Controlled Substance Register Bookkeeping', lecturerName: 'Pharm. Mansur Aliyu', period: '02:00 PM - 04:00 PM', status: 'Present', venue: 'Pharmacy Lab 2' }
      ]
    },
    {
      courseId: 'crs-evh-202',
      courseCode: 'EVH 202',
      courseTitle: 'Environmental Sanitation & Vector Control',
      creditUnits: 2,
      lecturerName: 'Mal. Bello Lawan',
      lecturesHeld: 16,
      lecturesAttended: 15,
      attendancePercent: 93.8,
      isEligibleForExam: true,
      sessions: [
        { id: 'ses-evh-1', date: '2026-08-21', topic: 'Vector Breeding Site Larviciding', lecturerName: 'Mal. Bello Lawan', period: '11:00 AM - 01:00 PM', status: 'Present', venue: 'Eco Health Pavilion' },
        { id: 'ses-evh-2', date: '2026-08-14', topic: 'Solid Waste Segregation & Incineration', lecturerName: 'Mal. Bello Lawan', period: '11:00 AM - 01:00 PM', status: 'Present', venue: 'Eco Health Pavilion' }
      ]
    }
  ]);

  // Overall attendance calculations
  const totalHeld = attendanceCourses.reduce((acc, c) => acc + c.lecturesHeld, 0);
  const totalAttended = attendanceCourses.reduce((acc, c) => acc + c.lecturesAttended, 0);
  const overallPercent = totalHeld > 0 ? (totalAttended / totalHeld) * 100 : 0;
  const coursesAtRisk = attendanceCourses.filter(c => c.attendancePercent < 75);

  const selectedCourse = attendanceCourses.find(c => c.courseId === selectedCourseId) || attendanceCourses[0];

  const handleDiscrepancySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagModalSession) return;

    // Update session flag
    setAttendanceCourses(prev => prev.map(c => {
      if (c.courseCode === flagModalSession.courseCode) {
        return {
          ...c,
          sessions: c.sessions.map(s => s.id === flagModalSession.session.id ? { ...s, hasDiscrepancyFlag: true } : s)
        };
      }
      return c;
    }));

    setDiscrepancySubmitted(true);
    setTimeout(() => {
      setFlagModalSession(null);
      setDiscrepancySubmitted(false);
      setDiscrepancyReason('');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Cumulative Attendance</span>
          </span>
          <div className="text-3xl font-black text-slate-900 tracking-tight">
            {overallPercent.toFixed(1)}%
          </div>
          <p className="text-[11px] text-slate-500">
            {totalAttended} of {totalHeld} total scheduled periods attended
          </p>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                overallPercent >= 75 ? 'bg-emerald-600' : overallPercent >= 65 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>NMCN Exam Eligibility</span>
          </span>
          <div className="text-xl font-black flex items-center gap-2">
            {coursesAtRisk.length === 0 ? (
              <span className="text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-5 h-5" /> Full Clearance
              </span>
            ) : (
              <span className="text-amber-700 flex items-center gap-1.5">
                <AlertTriangle className="w-5 h-5" /> {coursesAtRisk.length} Course Warning
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500">
            Minimum statutory threshold is 75% per course module
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <span>Registered Courses</span>
          </span>
          <div className="text-3xl font-black text-slate-900">
            {attendanceCourses.length} Modules
          </div>
          <p className="text-[11px] text-slate-500">
            12 Total Credit Units registered for 2nd Semester
          </p>
        </div>

        <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white p-5 rounded-3xl shadow-sm space-y-2 border border-emerald-500/30">
          <span className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Biometric Sync Status</span>
          </span>
          <div className="text-sm font-black text-white">
            Active Real-Time
          </div>
          <p className="text-[10px] text-slate-300">
            Last classroom sign-in logged: Today at 08:12 AM in Lecture Theatre 1
          </p>
        </div>
      </div>

      {/* Warning Box if any course is < 75% */}
      {coursesAtRisk.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-extrabold text-amber-950">
              Attendance Alert: Examination Hall Ticket Restriction Risk
            </p>
            <p>
              Your attendance in <strong>{coursesAtRisk.map(c => c.courseCode).join(', ')}</strong> is below the statutory 75% required by Academic Regulations and the Licensing Board. If you missed lectures due to medical admission, hospital postings, or biometric error, submit a discrepancy flag below immediately.
            </p>
          </div>
        </div>
      )}

      {/* Main Course Selector & Attendance Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Courses List */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-black text-slate-900 text-sm flex items-center justify-between border-b border-slate-100 pb-3">
            <span>Course Attendance Meter</span>
            <span className="text-[11px] text-slate-400 font-medium">Select to view logs</span>
          </h3>

          <div className="space-y-2.5">
            {attendanceCourses.map(course => {
              const isSelected = course.courseId === selectedCourseId;
              const isPassing = course.attendancePercent >= 75;
              return (
                <div
                  key={course.courseId}
                  onClick={() => setSelectedCourseId(course.courseId)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-900">
                      {course.courseCode}
                    </span>
                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded-full ${
                        isPassing ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {course.attendancePercent.toFixed(1)}%
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-semibold truncate">
                    {course.courseTitle}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Attended: {course.lecturesAttended}/{course.lecturesHeld}</span>
                    <span className="font-bold text-slate-600">{isPassing ? '✓ Eligible' : '⚠️ At Risk'}</span>
                  </div>

                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        isPassing ? 'bg-emerald-600' : 'bg-red-500'
                      }`}
                      style={{ width: `${course.attendancePercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed Session Logs & Discrepancy Flagging */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-slate-900 text-base">
                  {selectedCourse.courseCode}: {selectedCourse.courseTitle}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Instructor: {selectedCourse.lecturerName} • Credit Units: {selectedCourse.creditUnits}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">Filter:</span>
              {(['All', 'Present', 'Absent', 'Late'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilterStatus(f)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    filterStatus === f
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Sessions List */}
          <div className="space-y-3">
            {selectedCourse.sessions
              .filter(s => filterStatus === 'All' || s.status.toLowerCase().includes(filterStatus.toLowerCase()))
              .map(session => (
                <div
                  key={session.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">
                        📅 {session.date}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        ({session.period})
                      </span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          session.status === 'Present'
                            ? 'bg-emerald-100 text-emerald-800'
                            : session.status === 'Late'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        ● {session.status}
                      </span>
                    </div>

                    <p className="text-xs font-extrabold text-slate-800">
                      {session.topic}
                    </p>

                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      <span>{session.venue}</span> • <span>Instructor: {session.lecturerName}</span>
                    </p>
                  </div>

                  {/* Discrepancy Flag Action */}
                  <div className="flex items-center gap-2 shrink-0">
                    {session.hasDiscrepancyFlag ? (
                      <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Dispute In Review</span>
                      </span>
                    ) : session.status !== 'Present' ? (
                      <button
                        onClick={() => setFlagModalSession({ courseCode: selectedCourse.courseCode, session })}
                        className="text-xs font-bold text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Flag Discrepancy</span>
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified Present</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* MODAL: FLAG DISCREPANCY DISPUTE */}
      {flagModalSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-black text-slate-900 text-base flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <span>Dispute Attendance Record</span>
              </h4>
              <button
                onClick={() => setFlagModalSession(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            {discrepancySubmitted ? (
              <div className="text-center py-6 space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h5 className="font-black text-slate-900 text-sm">Discrepancy Ticket Submitted!</h5>
                <p className="text-xs text-slate-500">
                  Notification routed to Course Lecturer & Departmental Exam Officer for review and manual register cross-check.
                </p>
              </div>
            ) : (
              <form onSubmit={handleDiscrepancySubmit} className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <p className="font-bold text-slate-900">
                    Course: {flagModalSession.courseCode}
                  </p>
                  <p className="text-slate-600">
                    Session Date: {flagModalSession.session.date} ({flagModalSession.session.period})
                  </p>
                  <p className="text-slate-500">
                    Recorded Status: <strong className="text-red-600">{flagModalSession.session.status}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Claimed Status
                  </label>
                  <select
                    value={claimedStatus}
                    onChange={e => setClaimedStatus(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  >
                    <option value="Present">I Was Present (Manual Paper Register Signed)</option>
                    <option value="Excused">Excused (Medical Clinic / Hospital Duty / Official Posting)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Justification & Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={discrepancyReason}
                    onChange={e => setDiscrepancyReason(e.target.value)}
                    placeholder="State details (e.g. Biometric fingerprint scanner malfunctioned, signed paper attendance sheet, or attached clinical duty note)..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>

                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-900">
                  💡 Note: False claims are subject to the College Student Code of Conduct. The lecturer will verify against physical attendance roster records.
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow"
                >
                  Submit Discrepancy Dispute
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
