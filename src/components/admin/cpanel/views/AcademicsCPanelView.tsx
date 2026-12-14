import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Layers,
  BookOpen,
  Award,
  Calendar,
  Plus,
  Edit,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Users,
  Search
} from 'lucide-react';
import { Department, Programme, Course, Result } from '../../../../types';

interface AcademicsCPanelViewProps {
  initialTab?: 'departments' | 'programmes' | 'courses' | 'sessions' | 'results';
  departments: Department[];
  programmes: Programme[];
  courses: Course[];
  results: Result[];
  students: any[];
  staff: any[];
  academicSettings?: {
    currentSession: string;
    currentSemester: number;
    courseRegistrationOpen: boolean;
    resultsReleaseStatus: 'Draft' | 'Moderated' | 'Published';
  };
  onRefresh: () => void;
}

export const AcademicsCPanelView: React.FC<AcademicsCPanelViewProps> = ({
  initialTab = 'departments',
  departments: propDepts = [],
  programmes: propProgs = [],
  courses: propCourses = [],
  results: propResults = [],
  students: propStudents = [],
  staff: propStaff = [],
  academicSettings: propSettings = {
    currentSession: '2025/2026',
    currentSemester: 1,
    courseRegistrationOpen: true,
    resultsReleaseStatus: 'Published'
  },
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<'departments' | 'programmes' | 'courses' | 'sessions' | 'results'>(initialTab);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Departments
  const [departments, setDepartments] = useState<Department[]>(propDepts);
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  // Programmes
  const [programmes, setProgrammes] = useState<Programme[]>(propProgs);
  const [editingProg, setEditingProg] = useState<Programme | null>(null);

  // Courses
  const [courses, setCourses] = useState<Course[]>(propCourses);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseFilter, setCourseFilter] = useState('');

  // Academic Settings
  const [settings, setSettings] = useState(propSettings);

  // Results Moderation
  const [selectedCourseId, setSelectedCourseId] = useState(propCourses[0]?.id || 'CHEW111');
  const [resultsList, setResultsList] = useState<Result[]>(propResults);

  useEffect(() => { setActiveTab(initialTab); }, [initialTab]);
  useEffect(() => { setDepartments(propDepts); }, [propDepts]);
  useEffect(() => { setProgrammes(propProgs); }, [propProgs]);
  useEffect(() => {
    setCourses(propCourses);
    if (!selectedCourseId && propCourses[0]?.id) setSelectedCourseId(propCourses[0].id);
  }, [propCourses]);
  useEffect(() => { setResultsList(propResults); }, [propResults]);
  useEffect(() => { if (propSettings) setSettings(propSettings); }, [propSettings]);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  // Save Academic Settings
  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/academics/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings })
      });
      if (res.ok) {
        showNotification('success', 'Academic session parameters updated!');
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Department
  const handleSaveDepartment = async (dept: Department) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/academics/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ department: dept })
      });
      if (res.ok) {
        const d = await res.json();
        setDepartments(d.departments);
        setEditingDept(null);
        showNotification('success', `Department "${dept.name}" saved!`);
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Programme
  const handleSaveProgramme = async (prog: Programme) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/academics/programmes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ programme: prog })
      });
      if (res.ok) {
        const d = await res.json();
        setProgrammes(d.programmes);
        setEditingProg(null);
        showNotification('success', `Programme "${prog.name}" saved!`);
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Course
  const handleSaveCourse = async (course: Course) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/academics/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course })
      });
      if (res.ok) {
        const d = await res.json();
        setCourses(d.courses);
        setEditingCourse(null);
        showNotification('success', `Course "${course.code}" saved!`);
        onRefresh();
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

      {/* Tabs Row */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('departments')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'departments'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Departments ({departments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('programmes')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'programmes'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Accredited Programmes ({programmes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('courses')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'courses'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Course Catalogue ({courses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('sessions')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'sessions'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Session & Calendar</span>
        </button>

        <button
          onClick={() => setActiveTab('results')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'results'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Results & Moderation</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* 1. DEPARTMENTS */}
      {/* ======================================================== */}
      {activeTab === 'departments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Academic Departments</h3>
              <p className="text-xs text-slate-400">Manage academic departments, faculty Dean allocations, and HOD appointments</p>
            </div>
            <button
              onClick={() => {
                setEditingDept({
                  id: `dept-${Date.now()}`,
                  name: '',
                  code: '',
                  facultyId: 'fac-health',
                  faculty: 'College of Health Science',
                  hodName: '',
                  hodEmail: '',
                  description: ''
                });
              }}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Department</span>
            </button>
          </div>

          {editingDept && (
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-blue-500/50 shadow-2xl space-y-3 text-xs">
              <h4 className="text-sm font-black text-white">Edit Academic Department</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Department Name</label>
                  <input
                    type="text"
                    value={editingDept.name ?? ''}
                    onChange={e => setEditingDept({ ...editingDept, name: e.target.value })}
                    placeholder="e.g. Department of Nursing Sciences"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Department Code</label>
                  <input
                    type="text"
                    value={editingDept.code ?? ''}
                    onChange={e => setEditingDept({ ...editingDept, code: e.target.value })}
                    placeholder="e.g. DNS"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Head of Department (HOD)</label>
                  <input
                    type="text"
                    value={editingDept.hodName ?? ''}
                    onChange={e => setEditingDept({ ...editingDept, hodName: e.target.value })}
                    placeholder="e.g. Hajiya Amina Bello, MSc"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">HOD Email Address</label>
                  <input
                    type="email"
                    value={editingDept.hodEmail ?? ''}
                    onChange={e => setEditingDept({ ...editingDept, hodEmail: e.target.value })}
                    placeholder="hod.nursing@rgchst.edu.ng"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingDept(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveDepartment(editingDept)}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Save Department
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map(dept => (
              <div key={dept.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono text-[10px] font-bold uppercase">
                      {dept.code}
                    </span>
                    <h4 className="text-sm font-black text-white mt-1">{dept.name}</h4>
                  </div>
                  <button
                    onClick={() => setEditingDept(dept)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-xs space-y-1 pt-1 border-t border-slate-800">
                  <div className="text-slate-400">Head of Department:</div>
                  <div className="text-white font-semibold">{dept.hodName || 'Not Appointed'}</div>
                  <div className="text-[11px] text-blue-400 font-mono">{dept.hodEmail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. PROGRAMMES */}
      {/* ======================================================== */}
      {activeTab === 'programmes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Accredited Health Programmes</h3>
              <p className="text-xs text-slate-400">Regulate licensing credentials, duration, and admission requirements</p>
            </div>
            <button
              onClick={() => {
                setEditingProg({
                  id: `prog-${Date.now()}`,
                  name: '',
                  code: '',
                  facultyId: 'fac-health',
                  durationYears: 3,
                  duration: '3 Years (6 Semesters)',
                  degreeType: 'Diploma',
                  degree: 'National Diploma / Professional License',
                  departmentId: departments[0]?.id || 'dept-chew',
                  description: '',
                  admissionRequirements: ['5 O-Level Credits in English, Math, Biology, Chemistry & Physics in not more than 2 sittings'],
                  requirements: ['5 O-Level Credits in English, Math, Biology, Chemistry & Physics in not more than 2 sittings'],
                  annualFee: 165000,
                  acceptanceFee: 25000,
                  totalTuition: 165000,
                  isActive: true
                });
              }}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Programme</span>
            </button>
          </div>

          {editingProg && (
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-blue-500/50 shadow-2xl space-y-3 text-xs">
              <h4 className="text-sm font-black text-white">Edit Programme</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Programme Title</label>
                  <input
                    type="text"
                    value={editingProg.name ?? ''}
                    onChange={e => setEditingProg({ ...editingProg, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Code</label>
                  <input
                    type="text"
                    value={editingProg.code ?? ''}
                    onChange={e => setEditingProg({ ...editingProg, code: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Credential / Certification Awarded</label>
                  <input
                    type="text"
                    value={editingProg.degree ?? ''}
                    onChange={e => setEditingProg({ ...editingProg, degree: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Course Duration</label>
                  <input
                    type="text"
                    value={editingProg.duration ?? ''}
                    onChange={e => setEditingProg({ ...editingProg, duration: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingProg(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveProgramme(editingProg)}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Save Programme
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {programmes.map(prog => (
              <div key={prog.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono text-[10px] font-bold uppercase">
                      {prog.code}
                    </span>
                    <h4 className="text-sm font-black text-white mt-1">{prog.name}</h4>
                    <p className="text-xs text-slate-400">{prog.degree} • {prog.duration}</p>
                  </div>
                  <button
                    onClick={() => setEditingProg(prog)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-xs text-slate-300 border-t border-slate-800 pt-2 line-clamp-2">
                  {prog.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. COURSES */}
      {/* ======================================================== */}
      {activeTab === 'courses' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-white">Institutional Course Catalogue</h3>
              <p className="text-xs text-slate-400">Manage course units, credit allocations, and syllabi</p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={courseFilter}
                onChange={e => setCourseFilter(e.target.value)}
                placeholder="Search course code or title..."
                className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white w-52"
              />
              <button
                onClick={() => {
                  setEditingCourse({
                    id: `CRS-${Date.now()}`,
                    code: '',
                    title: '',
                    credits: 3,
                    creditUnits: 3,
                    departmentId: departments[0]?.id || 'dept-chew',
                    programmeId: 'prog-chew',
                    courseType: 'Core',
                    level: 100,
                    semester: 1,
                    description: '',
                    instructorName: 'Academic Lecturer'
                  });
                }}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Course</span>
              </button>
            </div>
          </div>

          {editingCourse && (
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-blue-500/50 shadow-2xl space-y-3 text-xs">
              <h4 className="text-sm font-black text-white">Course Unit Specifications</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Course Code</label>
                  <input
                    type="text"
                    value={editingCourse.code ?? ''}
                    onChange={e => setEditingCourse({ ...editingCourse, code: e.target.value })}
                    placeholder="CHEW 111"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono uppercase font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-300 block mb-1">Course Title</label>
                  <input
                    type="text"
                    value={editingCourse.title ?? ''}
                    onChange={e => setEditingCourse({ ...editingCourse, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Credit Units</label>
                  <input
                    type="number"
                    value={editingCourse.credits ?? 1}
                    onChange={e => setEditingCourse({ ...editingCourse, credits: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Academic Level</label>
                  <select
                    value={editingCourse.level ?? 100}
                    onChange={e => setEditingCourse({ ...editingCourse, level: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value={100}>100 Level</option>
                    <option value={200}>200 Level</option>
                    <option value={300}>300 Level</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Semester</label>
                  <select
                    value={editingCourse.semester ?? 1}
                    onChange={e => setEditingCourse({ ...editingCourse, semester: (parseInt(e.target.value) === 2 ? 2 : 1) })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value={1}>First Semester</option>
                    <option value={2}>Second Semester</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveCourse(editingCourse)}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Save Course
                </button>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Code</th>
                  <th className="p-4">Course Title</th>
                  <th className="p-4">Credits</th>
                  <th className="p-4">Level</th>
                  <th className="p-4">Semester</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {courses
                  .filter(c =>
                    !courseFilter ||
                    c.code.toLowerCase().includes(courseFilter.toLowerCase()) ||
                    c.title.toLowerCase().includes(courseFilter.toLowerCase())
                  )
                  .map(crs => (
                    <tr key={crs.id} className="hover:bg-slate-800/40">
                      <td className="p-4 font-mono font-bold text-blue-400">{crs.code}</td>
                      <td className="p-4 text-white font-semibold">{crs.title}</td>
                      <td className="p-4 font-mono">{crs.credits} Units</td>
                      <td className="p-4">{crs.level} Level</td>
                      <td className="p-4">Semester {crs.semester}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setEditingCourse(crs)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. SESSION & CALENDAR */}
      {/* ======================================================== */}
      {activeTab === 'sessions' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-black text-white">Academic Calendar & Operational Parameters</h3>
            <p className="text-xs text-slate-400">Institutional session switch, semester locking, and course registration window</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-300">Active Academic Session</label>
              <input
                type="text"
                value={settings.currentSession}
                onChange={e => setSettings({ ...settings, currentSession: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-300">Current Semester</label>
              <select
                value={settings.currentSemester}
                onChange={e => setSettings({ ...settings, currentSemester: parseInt(e.target.value) || 1 })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              >
                <option value={1}>First Semester (Alpha)</option>
                <option value={2}>Second Semester (Omega)</option>
              </select>
            </div>

            <div className="space-y-1.5 p-4 rounded-xl bg-slate-950 border border-slate-800">
              <label className="font-bold text-white block mb-1">Student Course Registration Window</label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.courseRegistrationOpen}
                  onChange={e => setSettings({ ...settings, courseRegistrationOpen: e.target.checked })}
                  className="rounded accent-blue-500 w-4 h-4"
                />
                <span>Allow active students to register semester course units online</span>
              </label>
            </div>

            <div className="space-y-1.5 p-4 rounded-xl bg-slate-950 border border-slate-800">
              <label className="font-bold text-white block mb-1">Academic Results Release Status</label>
              <select
                value={settings.resultsReleaseStatus}
                onChange={e => setSettings({ ...settings, resultsReleaseStatus: e.target.value as any })}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white"
              >
                <option value="Draft">Draft (Only HODs & Super Admin)</option>
                <option value="Moderated">Moderated (Senate Review Complete)</option>
                <option value="Published">Published (Live to Student Portals)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-950"
            >
              <Save className="w-4 h-4" />
              <span>Apply Academic Calendar Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. RESULTS MODERATION */}
      {/* ======================================================== */}
      {activeTab === 'results' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-white">Results Moderation & Senate Approval</h3>
              <p className="text-xs text-slate-400">Audit continuous assessment (30%) and examinations (70%)</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedCourseId}
                onChange={e => setSelectedCourseId(e.target.value)}
                className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-bold font-mono"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.title}
                  </option>
                ))}
              </select>

              <button
                onClick={async () => {
                  const targets = resultsList.filter(
                    r => r.courseId === selectedCourseId || r.courseCode === selectedCourseId
                  );
                  if (targets.length === 0) {
                    showNotification('error', 'No result records found for the selected course.');
                    return;
                  }
                  setSaving(true);
                  try {
                    let latestResults = resultsList;
                    for (const item of targets) {
                      const resp = await fetch('/api/admin/results/moderate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ resultId: item.id, status: 'published' })
                      });
                      if (resp.ok) {
                        const data = await resp.json();
                        if (Array.isArray(data.results)) latestResults = data.results;
                      }
                    }
                    setResultsList(latestResults);
                    showNotification('success', `Approved and published ${targets.length} result record(s) for portal release.`);
                    onRefresh();
                  } catch (e: any) {
                    showNotification('error', e.message || 'Failed to publish results.');
                  } finally {
                    setSaving(false);
                  }
                }}
                disabled={saving}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs disabled:opacity-50"
              >
                {saving ? 'Publishing...' : 'Approve & Release'}
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Matric / Student</th>
                  <th className="p-4">CA Score (30%)</th>
                  <th className="p-4">Exam Score (70%)</th>
                  <th className="p-4">Total Score</th>
                  <th className="p-4">Grade</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {resultsList
                  .filter(r => r.courseId === selectedCourseId || r.courseCode === selectedCourseId)
                  .map(res => (
                    <tr key={res.id} className="hover:bg-slate-800/40">
                      <td className="p-4">
                        <div className="font-mono font-bold text-white">{res.studentId}</div>
                      </td>
                      <td className="p-4 font-mono">{res.caScore} / 30</td>
                      <td className="p-4 font-mono">{res.examScore} / 70</td>
                      <td className="p-4 font-mono font-bold text-emerald-400">{res.totalScore} / 100</td>
                      <td className="p-4 font-black text-white">{res.grade}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase">
                          {res.status || 'Approved'}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
