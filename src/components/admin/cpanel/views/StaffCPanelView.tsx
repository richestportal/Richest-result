import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  Plus,
  Edit,
  Trash2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  Award
} from 'lucide-react';
import { Staff } from '../../../../types';

interface StaffCPanelViewProps {
  staff: Staff[];
  onRefresh: () => void;
}

export const StaffCPanelView: React.FC<StaffCPanelViewProps> = ({
  staff: propStaff = [],
  onRefresh
}) => {
  const [staffList, setStaffList] = useState<Staff[]>(propStaff);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const filteredStaff = staffList.filter(s => {
    const matchesSearch =
      !search ||
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.staffId.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.department && s.department.toLowerCase().includes(search.toLowerCase()));

    const matchesRole = roleFilter === 'ALL' || s.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const handleSaveStaff = async (staffMember: Staff) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff: staffMember })
      });
      if (res.ok) {
        const d = await res.json();
        setStaffList(d.staff);
        setEditingStaff(null);
        showNotification('success', `Staff "${staffMember.fullName}" saved!`);
        onRefresh();
      } else {
        showNotification('error', 'Failed to save staff record.');
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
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

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-400" />
            Institutional Staff Directory & Academic Preceptors
          </h3>
          <p className="text-xs text-slate-400">Total Academic & Non-Academic Staff: {staffList.length}</p>
        </div>

        <button
          onClick={() => {
            const nextStaffId = `RC/STF/${String(staffList.length + 1).padStart(3, '0')}`;
            setEditingStaff({
              id: `stf-${Date.now()}`,
              userId: `usr-${Date.now()}`,
              staffId: nextStaffId,
              fullName: '',
              email: '',
              phone: '',
              department: 'Nursing Sciences',
              designation: 'Lecturer II',
              qualification: 'M.Sc Nursing, RN, RM',
              role: 'lecturer',
              isActive: true,
              assignedCourses: []
            });
            setIsNew(true);
          }}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-950"
        >
          <Plus className="w-4 h-4" />
          <span>Appoint New Staff Member</span>
        </button>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search staff name, ID, or department..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white w-full sm:w-56"
        >
          <option value="ALL">All Designations</option>
          <option value="lecturer">Lecturers</option>
          <option value="hod">Heads of Department (HOD)</option>
          <option value="clinical_supervisor">Clinical Preceptors</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      {/* Staff Modal */}
      {editingStaff && (
        <div className="p-6 rounded-2xl bg-slate-900 border-2 border-blue-500/50 shadow-2xl space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-sm font-black text-white">
              {isNew ? 'New Staff Appointment Record' : `Edit Staff: ${editingStaff.fullName}`}
            </h4>
            <button onClick={() => setEditingStaff(null)} className="text-slate-400 hover:text-white">✕</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-slate-300 block mb-1">Staff ID</label>
              <input
                type="text"
                value={editingStaff.staffId ?? ''}
                onChange={e => setEditingStaff({ ...editingStaff, staffId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-slate-300 block mb-1">Full Name & Honorifics</label>
              <input
                type="text"
                value={editingStaff.fullName ?? ''}
                onChange={e => setEditingStaff({ ...editingStaff, fullName: e.target.value })}
                placeholder="e.g. Dr. Mansur Aliyu Gerawa, PhD"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Institutional Email</label>
              <input
                type="email"
                value={editingStaff.email ?? ''}
                onChange={e => setEditingStaff({ ...editingStaff, email: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Phone Number</label>
              <input
                type="text"
                value={editingStaff.phone ?? ''}
                onChange={e => setEditingStaff({ ...editingStaff, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Role / Function</label>
              <select
                value={editingStaff.role ?? 'lecturer'}
                onChange={e => setEditingStaff({ ...editingStaff, role: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              >
                <option value="lecturer">Lecturer / Instructor</option>
                <option value="hod">Head of Department (HOD)</option>
                <option value="clinical_supervisor">Clinical Preceptor / Liaison</option>
                <option value="registrar">Academic Registrar</option>
                <option value="bursar">Bursar / Finance Head</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Department</label>
              <input
                type="text"
                value={editingStaff.department ?? ''}
                onChange={e => setEditingStaff({ ...editingStaff, department: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Designation / Rank</label>
              <input
                type="text"
                value={editingStaff.designation ?? ''}
                onChange={e => setEditingStaff({ ...editingStaff, designation: e.target.value })}
                placeholder="Senior Lecturer"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1">Qualifications & Board Licenses</label>
              <input
                type="text"
                value={editingStaff.qualification ?? ''}
                onChange={e => setEditingStaff({ ...editingStaff, qualification: e.target.value })}
                placeholder="B.MLS, AIMLS, MSc"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              onClick={() => setEditingStaff(null)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSaveStaff(editingStaff)}
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
            >
              Save Staff Record
            </button>
          </div>
        </div>
      )}

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStaff.map(stf => (
          <div key={stf.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono text-[10px] font-bold uppercase">
                  {stf.staffId}
                </span>
                <h4 className="text-sm font-black text-white mt-1">{stf.fullName}</h4>
                <p className="text-xs text-slate-400">{stf.designation} • {stf.department}</p>
              </div>
              <button
                onClick={() => {
                  setEditingStaff(stf);
                  setIsNew(false);
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white"
              >
                <Edit className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-xs space-y-1 pt-2 border-t border-slate-800">
              <div className="text-slate-400 flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-500" />
                <span>{stf.email}</span>
              </div>
              <div className="text-slate-400 flex items-center gap-1 font-mono">
                <Phone className="w-3 h-3 text-slate-500" />
                <span>{stf.phone || 'N/A'}</span>
              </div>
              <div className="text-emerald-400 text-[11px] font-medium pt-1">
                {stf.qualification}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
