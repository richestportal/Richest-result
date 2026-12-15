import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  KeyRound,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Download,
  Filter,
  Eye,
  GraduationCap
} from 'lucide-react';
import { Student } from '../../../../types';

interface StudentsCPanelViewProps {
  students: Student[];
  onRefresh: () => void;
  onOpenDocumentCenter?: (student: Student, docType: string) => void;
  onOpenLevel100Roster?: () => void;
}

export const StudentsCPanelView: React.FC<StudentsCPanelViewProps> = ({
  students: propStudents = [],
  onRefresh,
  onOpenDocumentCenter,
  onOpenLevel100Roster
}) => {
  const [students, setStudents] = useState<Student[]>(propStudents);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch =
      !search ||
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.matricNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());

    const matchesDept = deptFilter === 'ALL' || s.department === deptFilter;
    const matchesLevel = levelFilter === 'ALL' || String(s.level) === levelFilter;
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;

    return matchesSearch && matchesDept && matchesLevel && matchesStatus;
  });

  const handleSaveStudent = async (student: Student) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student })
      });
      if (res.ok) {
        const d = await res.json();
        setStudents(d.students);
        setEditingStudent(null);
        showNotification('success', `Student "${student.fullName}" record saved!`);
        onRefresh();
      } else {
        showNotification('error', 'Failed to save student.');
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (student: Student) => {
    const newPassword = prompt(`Enter new password for ${student.fullName} (${student.matricNumber}):`, 'Rigchest@2025');
    if (!newPassword) return;

    try {
      const res = await fetch('/api/admin/reset-user-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: student.userId || student.id, newPassword })
      });
      if (res.ok) {
        alert(`Password for ${student.fullName} reset successfully!`);
      } else {
        alert('Failed to reset password.');
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-semibold shadow-lg ${
            notice.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border border-emerald-800'
              : 'bg-rose-950 text-rose-200 border border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-400" />}
            <span>{notice.text}</span>
          </div>
          <button onClick={() => setNotice(null)}>✕</button>
        </div>
      )}

      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Student Information Management System (SIMS)
          </h3>
          <p className="text-xs text-slate-400">Total Enrolled Cohort: {students.length} students</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenLevel100Roster && (
            <button
              type="button"
              onClick={onOpenLevel100Roster}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-950 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              <span>100 Level Students List (Matriculation Roster)</span>
            </button>
          )}
          <button
            onClick={() => {
              const nextMatric = `RC/ND/${new Date().getFullYear()}/${String(students.length + 1).padStart(3, '0')}`;
              setEditingStudent({
                id: `stu-${Date.now()}`,
                userId: `usr-${Date.now()}`,
                matricNumber: nextMatric,
                fullName: '',
                email: '',
                phone: '',
                programmeId: 'prog-chew',
                department: 'Community Health',
                level: 100,
                currentSession: '2025/2026',
                cgpa: 3.5,
                totalCreditsEarned: 18,
                status: 'Active',
                gender: 'Female',
                stateOfOrigin: 'Kano State',
                admissionYear: 2025
              });
              setIsNew(true);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-950 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Enroll New Student</span>
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name or matric..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500"
          />
        </div>

        <select
          value={deptFilter}
          onChange={e => setDeptFilter(e.target.value)}
          className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
        >
          <option value="ALL">All Departments</option>
          <option value="Community Health">Community Health</option>
          <option value="Pharmacy Technology">Pharmacy Technology</option>
          <option value="Medical Laboratory Technology">Medical Laboratory</option>
          <option value="Environmental Health">Environmental Health</option>
          <option value="Public Health">Public Health</option>
          <option value="Nursing Sciences">Nursing Sciences</option>
        </select>

        <select
          value={levelFilter}
          onChange={e => setLevelFilter(e.target.value)}
          className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
        >
          <option value="ALL">All Levels</option>
          <option value="100">100 Level</option>
          <option value="200">200 Level</option>
          <option value="300">300 Level</option>
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
          <option value="Graduated">Graduated</option>
          <option value="Withdrawn">Withdrawn</option>
        </select>
      </div>

      {/* Student Edit Modal */}
      {editingStudent && (
        <div className="p-6 rounded-2xl bg-slate-900 border-2 border-indigo-500/50 shadow-2xl space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-sm font-black text-white">
              {isNew ? 'New Matriculated Student Profile' : `Edit Student: ${editingStudent.fullName}`}
            </h4>
            <button onClick={() => setEditingStudent(null)} className="text-slate-400 hover:text-white">✕</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-slate-300 block mb-1">Matriculation Number</label>
              <input
                type="text"
                value={editingStudent.matricNumber ?? ''}
                onChange={e => setEditingStudent({ ...editingStudent, matricNumber: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-slate-300 block mb-1">Full Student Name (Surname First)</label>
              <input
                type="text"
                value={editingStudent.fullName ?? ''}
                onChange={e => setEditingStudent({ ...editingStudent, fullName: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Institutional Email</label>
              <input
                type="email"
                value={editingStudent.email ?? ''}
                onChange={e => setEditingStudent({ ...editingStudent, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Phone Number</label>
              <input
                type="text"
                value={editingStudent.phone ?? ''}
                onChange={e => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Gender</label>
              <select
                value={editingStudent.gender ?? 'Female'}
                onChange={e => setEditingStudent({ ...editingStudent, gender: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Department</label>
              <input
                type="text"
                value={editingStudent.department ?? ''}
                onChange={e => setEditingStudent({ ...editingStudent, department: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Academic Level</label>
              <select
                value={editingStudent.level ?? 100}
                onChange={e => setEditingStudent({ ...editingStudent, level: parseInt(e.target.value) || 100 })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              >
                <option value={100}>100 Level</option>
                <option value={200}>200 Level</option>
                <option value={300}>300 Level</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Academic Status</label>
              <select
                value={editingStudent.status ?? 'Active'}
                onChange={e => setEditingStudent({ ...editingStudent, status: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
              >
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
                <option value="Graduated">Graduated</option>
                <option value="Withdrawn">Withdrawn</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              onClick={() => setEditingStudent(null)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSaveStudent(editingStudent)}
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
            >
              Save Student Record
            </button>
          </div>
        </div>
      )}

      {/* Students Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-4">Matric / Student</th>
              <th className="p-4">Department & Level</th>
              <th className="p-4">Contact</th>
              <th className="p-4">CGPA</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredStudents.map(stu => (
              <tr key={stu.id} className="hover:bg-slate-800/40">
                <td className="p-4">
                  <div className="font-mono font-bold text-indigo-400 text-xs">{stu.matricNumber}</div>
                  <div className="font-bold text-white text-sm">{stu.fullName}</div>
                  <div className="text-[11px] text-slate-500">{stu.gender} • {stu.stateOfOrigin}</div>
                </td>
                <td className="p-4">
                  <div className="text-white font-semibold">{stu.department}</div>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                    {stu.level} Level
                  </span>
                </td>
                <td className="p-4">
                  <div className="text-slate-300">{stu.email}</div>
                  <div className="text-[11px] text-slate-500 font-mono">{stu.phone}</div>
                </td>
                <td className="p-4 font-mono font-bold text-emerald-400 text-sm">
                  {stu.cgpa ? Number(stu.cgpa).toFixed(2) : '3.50'}
                </td>
                <td className="p-4">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      stu.status === 'Active'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {stu.status}
                  </span>
                </td>
                <td className="p-4 text-right space-x-1.5">
                  <button
                    onClick={() => {
                      setEditingStudent(stu);
                      setIsNew(false);
                    }}
                    title="Edit Record"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleResetPassword(stu)}
                    title="Reset Password"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-600 text-slate-300 hover:text-white"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                  </button>

                  {onOpenDocumentCenter && (
                    <button
                      onClick={() => onOpenDocumentCenter(stu, 'transcript')}
                      title="Generate Transcript / Result Slip"
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-purple-600 text-slate-300 hover:text-white"
                    >
                      <FileCheck className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
