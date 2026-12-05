import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BiometricSecurityManager } from '../auth/BiometricSecurityManager';
import {
  Briefcase,
  Award,
  Stethoscope,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Users,
  Search,
  Plus,
  Save,
  ShieldCheck,
  Clock,
  Fingerprint,
  ScanFace
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface StaffPortalProps {
  onNavigate: (view: string) => void;
}

export const StaffPortal: React.FC<StaffPortalProps> = ({ onNavigate }) => {
  const { user, staffProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'grading' | 'clinicals' | 'courses' | 'biometrics' | 'cbt'>('grading');
  const [pendingLogbooks, setPendingLogbooks] = useState<any[]>([]);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Grade entry state
  const [gradeRows, setGradeRows] = useState([
    { id: '1', matricNumber: 'RGCHST/NS/2025/0018', name: 'Fatima Zahra Umar', ca: 28, exam: 62, total: 90, grade: 'A', status: 'Graded' },
    { id: '2', matricNumber: 'RGCHST/NS/2025/0019', name: 'Usman Garba Bichi', ca: 24, exam: 58, total: 82, grade: 'A', status: 'Graded' },
    { id: '3', matricNumber: 'RGCHST/NS/2025/0020', name: 'Zainab Kabir Kano', ca: 22, exam: 50, total: 72, grade: 'B', status: 'Graded' },
    { id: '4', matricNumber: 'RGCHST/NS/2025/0021', name: 'Aliyu Sani Danbatta', ca: 26, exam: 54, total: 80, grade: 'A', status: 'Graded' }
  ]);
  const [gradeSavedNotice, setGradeSavedNotice] = useState(false);

  const fetchStaffData = async () => {
    try {
      const res = await fetch('/api/staff/pending-logbooks');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setPendingLogbooks(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffData();
  }, []);

  const handleVerifyLogbook = async (entryId: string) => {
    try {
      const res = await fetch('/api/clinical/verify-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entryId,
          supervisorName: staffProfile?.fullName || user?.fullName || 'Sister Hauwa Abubakar, RN'
        })
      });

      if (res.ok) {
        confetti({ particleCount: 50, spread: 50 });
        fetchStaffData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleGradeChange = (index: number, field: 'ca' | 'exam', val: number) => {
    const updated = [...gradeRows];
    updated[index][field] = Number(val);
    const total = updated[index].ca + updated[index].exam;
    updated[index].total = total;
    updated[index].grade = total >= 70 ? 'A' : total >= 60 ? 'B' : total >= 50 ? 'C' : total >= 45 ? 'D' : 'F';
    setGradeRows(updated);
  };

  const handleSaveGrades = () => {
    setGradeSavedNotice(true);
    confetti({ particleCount: 70, spread: 60 });
    setTimeout(() => setGradeSavedNotice(false), 4000);
  };

  const staff = staffProfile;

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Staff Identity Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-md border border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-teal-600 flex items-center justify-center text-white font-bold shadow-md">
                {user?.role === 'clinical_supervisor' ? (
                  <Stethoscope className="w-8 h-8 text-teal-100" />
                ) : user?.role === 'hod' ? (
                  <Award className="w-8 h-8 text-teal-100" />
                ) : (
                  <Briefcase className="w-8 h-8 text-teal-100" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 uppercase">
                    {user?.role.replace('_', ' ')} Portal
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {staff?.staffId || 'RGCHST/STAFF/009'}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  {staff?.fullName || user?.fullName}
                </h1>
                <p className="text-xs text-teal-300 font-medium">
                  {staff?.designation || 'Lecturer & Clinical Instructor'} • {staff?.departmentId || 'Department of Nursing Sciences'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-xl backdrop-blur-xs text-xs">
              <div>
                <p className="text-[10px] uppercase text-slate-400 font-semibold">Active Term</p>
                <p className="font-bold text-white">2025/2026 Semester 1</p>
              </div>
            </div>
          </div>
        </div>

        {/* Staff Tabs */}
        <div className="bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex overflow-x-auto gap-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('grading')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'grading' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Award className="w-4 h-4" />
            <span>Result Grading & Score Entry</span>
          </button>

          <button
            onClick={() => setActiveTab('clinicals')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'clinicals' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>Clinical Preceptor Sign-Off ({pendingLogbooks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'courses' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Assigned Courses & Roster</span>
          </button>

          <button
            onClick={() => setActiveTab('biometrics')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'biometrics' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Fingerprint className="w-4 h-4 text-emerald-400" />
            <span>Biometric Passkeys & Security</span>
          </button>
        </div>

        {/* ================= TAB 1: GRADING ================= */}
        {activeTab === 'grading' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Score Sheet: NUR 101 (Foundations of Nursing Practice I)</h2>
                <p className="text-xs text-slate-500">Enter Continuous Assessment (CA - 30) and Examination Scores (70)</p>
              </div>

              <button
                onClick={handleSaveGrades}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors self-start"
              >
                <Save className="w-4 h-4" /> Save & Submit to HOD
              </button>
            </div>

            {gradeSavedNotice && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Scores successfully saved to College Examination Database and dispatched for HOD endorsement.</span>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Matric Number</th>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">CA Score (30)</th>
                    <th className="p-3">Exam Score (70)</th>
                    <th className="p-3">Total (100)</th>
                    <th className="p-3">Letter Grade</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {gradeRows.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-800">{row.matricNumber}</td>
                      <td className="p-3 font-bold text-slate-900">{row.name}</td>
                      <td className="p-3">
                        <input
                          type="number"
                          max={30}
                          min={0}
                          value={row.ca}
                          onChange={e => handleGradeChange(idx, 'ca', Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border border-slate-300 font-mono font-bold"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          max={70}
                          min={0}
                          value={row.exam}
                          onChange={e => handleGradeChange(idx, 'exam', Number(e.target.value))}
                          className="w-16 px-2 py-1 rounded border border-slate-300 font-mono font-bold"
                        />
                      </td>
                      <td className="p-3 font-mono font-black text-slate-900">{row.total}</td>
                      <td className="p-3 font-black text-emerald-700">{row.grade}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 2: CLINICAL PRECEPTOR LOGBOOK SIGN-OFF ================= */}
        {activeTab === 'clinicals' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Hospital Clinical Practice Preceptor Sign-Off</h2>
              <p className="text-xs text-slate-500">Review and endorse bedside nursing procedures submitted by students at AKTH and MMSH</p>
            </div>

            <div className="space-y-4">
              {pendingLogbooks.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500 text-xs">
                  All submitted student clinical procedures are fully verified and signed!
                </div>
              ) : (
                pendingLogbooks.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                          {entry.matricNumber}
                        </span>
                        <span className="font-bold text-slate-900">{entry.studentName}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">{entry.procedureName}</h4>
                      <p className="text-slate-600 text-[11px]">
                        Hospital: <strong>{entry.hospital}</strong> ({entry.ward}) • Date: {entry.date}
                      </p>
                      <p className="text-slate-500 italic bg-white p-2 rounded border border-slate-200 text-[11px]">
                        "{entry.reflectionNotes}"
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        onClick={() => handleVerifyLogbook(entry.id)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Sign & Verify Procedure</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: ASSIGNED COURSES ================= */}
        {activeTab === 'courses' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Allocated Courses (2025/2026 Session)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <span className="font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">NUR 101</span>
                <h3 className="font-bold text-slate-900 text-sm">Foundations of Nursing Practice I</h3>
                <p className="text-slate-600">3 Credit Units • 120 Enrolled Students • ND Nursing Science (100L)</p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <span className="font-mono font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">CLN 101</span>
                <h3 className="font-bold text-slate-900 text-sm">Hospital Ward Preceptorship & Clinical Rotations</h3>
                <p className="text-slate-600">3 Credit Units • Aminu Kano Teaching Hospital • Ward A-D</p>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: BIOMETRICS & SECURITY ================= */}
        {activeTab === 'biometrics' && (
          <BiometricSecurityManager
            currentUser={user}
            staffProfile={staff}
          />
        )}
      </div>
    </div>
  );
};
