import React, { useState, useEffect } from 'react';
import { Department, Programme } from '../../types';
import {
  Building2,
  GraduationCap,
  Plus,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  Save,
  X,
  Search,
  BookOpen,
  Filter,
  DollarSign
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DepartmentProgrammeManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'departments' | 'programmes'>('departments');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Department Modal
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Partial<Department> | null>(null);

  // Programme Modal
  const [progModalOpen, setProgModalOpen] = useState(false);
  const [editingProg, setEditingProg] = useState<Partial<Programme> | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/public/data');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setDepartments(data.departments || []);
        setProgrammes(data.programmes || []);
      }
    } catch (e) {
      console.error('Error loading departments/programmes:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept?.name || !editingDept?.code) {
      setMsg({ text: 'Please provide both department name and code.', type: 'error' });
      return;
    }

    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/department/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingDept)
      });

      if (res.ok) {
        setMsg({ text: 'Department successfully saved!', type: 'success' });
        confetti({ particleCount: 50, spread: 50 });
        setDeptModalOpen(false);
        setEditingDept(null);
        fetchData();
      } else {
        const err = await res.json();
        setMsg({ text: err.error || 'Failed to save department', type: 'error' });
      }
    } catch (e) {
      setMsg({ text: 'Network error saving department', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProgramme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProg?.name || !editingProg?.code || !editingProg?.departmentId) {
      setMsg({ text: 'Please provide programme name, code, and select a department.', type: 'error' });
      return;
    }

    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/programme/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProg)
      });

      if (res.ok) {
        setMsg({ text: 'Programme successfully saved!', type: 'success' });
        confetti({ particleCount: 50, spread: 50 });
        setProgModalOpen(false);
        setEditingProg(null);
        fetchData();
      } else {
        const err = await res.json();
        setMsg({ text: err.error || 'Failed to save programme', type: 'error' });
      }
    } catch (e) {
      setMsg({ text: 'Network error saving programme', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-700" />
            <span>Academic Departments & Programmes Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure faculties, academic departments, accredited courses, duration, and admission requirements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'departments' ? (
            <button
              onClick={() => {
                setEditingDept({
                  name: '',
                  code: '',
                  description: '',
                  status: 'active',
                  hodName: ''
                });
                setDeptModalOpen(true);
              }}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Department</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setEditingProg({
                  name: '',
                  code: '',
                  departmentId: departments[0]?.id || '',
                  degreeType: 'ND',
                  durationYears: 2,
                  annualFee: 120000,
                  acceptanceFee: 20000,
                  admissionRequirements: [
                    'At least 5 O-Level credit passes in English, Mathematics, Biology, Chemistry, and Physics',
                    'Aptitude screening test clearance'
                  ],
                  description: ''
                });
                setProgModalOpen(true);
              }}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Programme</span>
            </button>
          )}
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-xl text-xs flex items-center gap-2 ${msg.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-rose-50 border border-rose-200 text-rose-800'}`}>
          {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex gap-2 text-xs font-bold w-fit">
        <button
          onClick={() => setActiveTab('departments')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'departments' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Departments ({departments.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('programmes')}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'programmes' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Programmes & Courses ({programmes.length})</span>
        </button>
      </div>

      {/* DEPARTMENTS TAB */}
      {activeTab === 'departments' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center text-xs">
            <span className="font-bold text-slate-800">Academic Departments List</span>
            <span className="text-slate-500">{departments.length} registered departments</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Code</th>
                  <th className="p-3.5">Department Name</th>
                  <th className="p-3.5">Head of Department (HOD)</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {departments.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="p-3.5 font-mono font-bold text-emerald-800">{d.code}</td>
                    <td className="p-3.5 font-bold text-slate-900">{d.name}</td>
                    <td className="p-3.5 text-slate-600">{d.hodName || 'Dr. Aminu Bello'}</td>
                    <td className="p-3.5 text-slate-500 max-w-xs truncate">{d.description}</td>
                    <td className="p-3.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {d.status || 'Active'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => {
                          setEditingDept(d);
                          setDeptModalOpen(true);
                        }}
                        className="text-emerald-700 hover:text-emerald-900 font-bold text-xs p-1 rounded hover:bg-emerald-50 cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4 inline" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROGRAMMES TAB */}
      {activeTab === 'programmes' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center text-xs">
            <span className="font-bold text-slate-800">Accredited Health Programmes</span>
            <span className="text-slate-500">{programmes.length} programmes active</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Programme Code & Title</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Award / Duration</th>
                  <th className="p-3.5">Annual Fee</th>
                  <th className="p-3.5">Admission Requirements</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {programmes.map((p) => {
                  const dept = departments.find(d => d.id === p.departmentId);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="p-3.5">
                        <span className="font-mono text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 mr-2">
                          {p.code}
                        </span>
                        <strong className="text-slate-900 text-xs">{p.name}</strong>
                      </td>
                      <td className="p-3.5 text-slate-600">{dept?.name || p.departmentId}</td>
                      <td className="p-3.5 font-medium text-slate-800">
                        {p.degreeType} • {p.durationYears} Years
                      </td>
                      <td className="p-3.5 font-mono text-emerald-800 font-bold">
                        ₦{(p.annualFee || 100000).toLocaleString()}
                      </td>
                      <td className="p-3.5 text-slate-500 max-w-xs truncate">
                        {p.admissionRequirements ? p.admissionRequirements.join(' • ') : '5 O-Level Credits'}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => {
                            setEditingProg(p);
                            setProgModalOpen(true);
                          }}
                          className="text-emerald-700 hover:text-emerald-900 font-bold text-xs p-1 rounded hover:bg-emerald-50 cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4 inline" /> Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DEPARTMENT MODAL */}
      {deptModalOpen && editingDept && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">
                {editingDept.id ? 'Edit Department' : 'Create New Academic Department'}
              </h3>
              <button
                type="button"
                onClick={() => setDeptModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDepartment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department Name *</label>
                <input
                  type="text"
                  required
                  value={editingDept.name || ''}
                  onChange={e => setEditingDept({ ...editingDept, name: e.target.value })}
                  placeholder="e.g. Department of Community Health"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Code *</label>
                  <input
                    type="text"
                    required
                    value={editingDept.code || ''}
                    onChange={e => setEditingDept({ ...editingDept, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. DCH"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 uppercase font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">HOD Name</label>
                  <input
                    type="text"
                    value={editingDept.hodName || ''}
                    onChange={e => setEditingDept({ ...editingDept, hodName: e.target.value })}
                    placeholder="e.g. Dr. Aminu Bello"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingDept.description || ''}
                  onChange={e => setEditingDept({ ...editingDept, description: e.target.value })}
                  placeholder="Academic overview of the department..."
                  className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeptModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROGRAMME MODAL */}
      {progModalOpen && editingProg && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 my-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">
                {editingProg.id ? 'Edit Programme' : 'Create New Health Programme'}
              </h3>
              <button
                type="button"
                onClick={() => setProgModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProgramme} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Programme / Course Name *</label>
                <input
                  type="text"
                  required
                  value={editingProg.name || ''}
                  onChange={e => setEditingProg({ ...editingProg, name: e.target.value })}
                  placeholder="e.g. National Diploma in Community Health (CHEW)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Programme Code *</label>
                  <input
                    type="text"
                    required
                    value={editingProg.code || ''}
                    onChange={e => setEditingProg({ ...editingProg, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. CHEW"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono uppercase focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department *</label>
                  <select
                    value={editingProg.departmentId || ''}
                    onChange={e => setEditingProg({ ...editingProg, departmentId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Award / Degree Type</label>
                  <select
                    value={editingProg.degreeType || 'ND'}
                    onChange={e => setEditingProg({ ...editingProg, degreeType: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    <option>ND</option>
                    <option>HND</option>
                    <option>Diploma</option>
                    <option>Certificate</option>
                    <option>Professional</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration (Years)</label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={editingProg.durationYears || 2}
                    onChange={e => setEditingProg({ ...editingProg, durationYears: parseInt(e.target.value) || 2 })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Annual Tuition (₦)</label>
                  <input
                    type="number"
                    value={editingProg.annualFee || 100000}
                    onChange={e => setEditingProg({ ...editingProg, annualFee: parseInt(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Admission Requirements (One per line)
                </label>
                <textarea
                  rows={3}
                  value={Array.isArray(editingProg.admissionRequirements) ? editingProg.admissionRequirements.join('\n') : ''}
                  onChange={e => setEditingProg({ ...editingProg, admissionRequirements: e.target.value.split('\n').filter(Boolean) })}
                  placeholder="5 O-Level Credit passes including English, Maths, Bio, Chem, Phys"
                  className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setProgModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Programme'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
