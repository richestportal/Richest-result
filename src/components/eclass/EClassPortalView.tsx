import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { EClassMaterial, EClassAssignment, Department, Programme } from '../../types';
import {
  BookOpen,
  FileText,
  Video,
  Download,
  UploadCloud,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Filter,
  Search,
  CheckSquare,
  Sparkles,
  ExternalLink,
  GraduationCap,
  Building2,
  HelpCircle,
  Send,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface EClassPortalViewProps {
  onNavigate?: (view: string) => void;
  overrideDepartmentId?: string;
  overrideProgrammeId?: string;
}

export const EClassPortalView: React.FC<EClassPortalViewProps> = ({
  onNavigate,
  overrideDepartmentId,
  overrideProgrammeId
}) => {
  const { user, studentProfile, applicantProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'materials' | 'assignments' | 'timetable' | 'announcements'>('materials');

  // Filter state
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedProg, setSelectedProg] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Data state
  const [materials, setMaterials] = useState<EClassMaterial[]>([]);
  const [assignments, setAssignments] = useState<EClassAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  // Assignment submission modal
  const [selectedAssignment, setSelectedAssignment] = useState<EClassAssignment | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Assignment filter state: 'all' | 'pending' | 'submitted'
  const [assignmentFilter, setAssignmentFilter] = useState<'all' | 'pending' | 'submitted'>('all');

  const userId = user?.id || studentProfile?.id || applicantProfile?.id || 'usr-student-1';

  // Determine active department and programme for student
  useEffect(() => {
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (!d) return;
        setDepartments(d.departments || []);
        setProgrammes(d.programmes || []);

        const initialProgId = overrideProgrammeId || studentProfile?.programmeId || applicantProfile?.programmeId;
        const initialDeptId = overrideDepartmentId || studentProfile?.departmentId;

        if (initialProgId && initialProgId !== 'all') {
          setSelectedProg(initialProgId);
        }
        if (initialDeptId && initialDeptId !== 'all') {
          setSelectedDept(initialDeptId);
        }
      })
      .catch(err => console.error('Failed to load initial e-class metadata:', err));
  }, [overrideDepartmentId, overrideProgrammeId, studentProfile, applicantProfile]);

  // Fetch e-class data from API
  const fetchEClassData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/eclass/data/${userId}`);
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setMaterials(data.materials || []);
        setAssignments(data.assignments || []);
      }
    } catch (e) {
      console.error('Failed to fetch eclass data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEClassData();
  }, [userId]);

  // Filtered materials
  const filteredMaterials = materials.filter(m => {
    if (selectedDept !== 'all' && m.departmentId && m.departmentId !== selectedDept) return false;
    if (selectedProg !== 'all' && m.programmeId && m.programmeId !== selectedProg) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = m.title.toLowerCase().includes(q);
      const matchCode = m.courseCode.toLowerCase().includes(q);
      const matchLecturer = m.lecturerName.toLowerCase().includes(q);
      if (!matchTitle && !matchCode && !matchLecturer) return false;
    }
    return true;
  });

  // Filtered assignments
  const filteredAssignments = assignments.filter(a => {
    if (selectedDept !== 'all' && a.departmentId && a.departmentId !== selectedDept) return false;
    if (selectedProg !== 'all' && a.programmeId && a.programmeId !== selectedProg) return false;
    if (assignmentFilter === 'submitted' && !a.hasSubmitted) return false;
    if (assignmentFilter === 'pending' && a.hasSubmitted) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = a.title.toLowerCase().includes(q);
      const matchCode = a.courseCode.toLowerCase().includes(q);
      if (!matchTitle && !matchCode) return false;
    }
    return true;
  });

  // Handle assignment submission
  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/eclass/submit-assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          userId,
          studentName: studentProfile?.fullName || applicantProfile?.fullName || user?.fullName || 'Student',
          notes: submissionNotes,
          fileUrl: submissionFile ? `https://documents.rgchst.edu.ng/uploads/${submissionFile.name}` : undefined
        })
      });

      if (res.ok) {
        setSubmitSuccess(true);
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        await fetchEClassData();
        setTimeout(() => {
          setSelectedAssignment(null);
          setSubmitSuccess(false);
          setSubmissionNotes('');
          setSubmissionFile(null);
        }, 1500);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-emerald-500/30">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <GraduationCap className="w-4 h-4" /> Official College Virtual Learning Environment
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              E-Classroom & Clinical Resource Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY. Access official lecture modules, clinical procedure guides, submitted coursework, and interactive academic materials.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1.5 rounded-xl bg-white/10 text-white font-semibold border border-white/20">
              Semester: 1st Semester 2025/2026
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 pb-4">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {[
              { id: 'materials', label: 'Course Materials & Slides', count: filteredMaterials.length, icon: BookOpen },
              { id: 'assignments', label: 'Assignments & Tasks', count: filteredAssignments.length, icon: CheckSquare },
              { id: 'timetable', label: 'Class Timetable', count: undefined, icon: Calendar },
              { id: 'announcements', label: 'E-Class Circulars', count: undefined, icon: Sparkles }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-emerald-700 text-white shadow-xs font-bold'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-emerald-900 text-emerald-200' : 'bg-slate-200 text-slate-700'}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search course title or code..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter By:</span>
          </div>

          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500 text-xs"
          >
            <option value="all">All Academic Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          {/* Programme Filter */}
          <select
            value={selectedProg}
            onChange={e => setSelectedProg(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:ring-2 focus:ring-emerald-500 text-xs"
          >
            <option value="all">All Programmes of Study</option>
            {programmes.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          {/* Assignment Status Filter (when on assignments tab) */}
          {activeTab === 'assignments' && (
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              {(['all', 'pending', 'submitted'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setAssignmentFilter(st)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold capitalize cursor-pointer ${
                    assignmentFilter === st ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {(selectedDept !== 'all' || selectedProg !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedDept('all');
                setSelectedProg('all');
                setSearchQuery('');
              }}
              className="text-[11px] text-emerald-700 hover:underline font-bold"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: COURSE MATERIALS */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          {filteredMaterials.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2 shadow-xs">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Course Materials Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No materials currently match the selected department or search filter. New materials are uploaded weekly by course lecturers.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMaterials.map(mat => (
                <div
                  key={mat.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {mat.courseCode}
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        Week {mat.weekNumber || 1}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug">
                      {mat.title}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {mat.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-700">Lecturer:</span>
                      <span>{mat.lecturerName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-700">Format:</span>
                      <span className="uppercase font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100">
                        {mat.format} • {mat.fileSize || '2.4 MB'}
                      </span>
                    </div>

                    <a
                      href={mat.fileUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full mt-2 bg-slate-900 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Resource</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ASSIGNMENTS & TASKS */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          {filteredAssignments.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-2 shadow-xs">
              <CheckSquare className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Assignments Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No active or pending assignments match your current filters.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAssignments.map(assn => (
                <div
                  key={assn.id}
                  className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-slate-300 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                        {assn.courseCode}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">
                        Max Marks: {assn.maxMarks} Pts
                      </span>
                      {assn.hasSubmitted ? (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Submitted
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Pending Submission
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-slate-900">{assn.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{assn.instructions}</p>

                    <div className="text-[11px] text-slate-500 flex items-center gap-3 pt-1">
                      <span><strong>Deadline:</strong> {assn.dueDate}</span>
                      <span>•</span>
                      <span><strong>Lecturer:</strong> {assn.lecturerName}</span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {assn.hasSubmitted ? (
                      <div className="text-right">
                        <span className="text-xs font-bold text-emerald-700 block">✓ Work Submitted</span>
                        <span className="text-[10px] text-slate-500">Status: Awaiting Faculty Grade</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedAssignment(assn)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <UploadCloud className="w-4 h-4" />
                        <span>Submit Work</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TIMETABLE */}
      {activeTab === 'timetable' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">Weekly Clinical & Academic Timetable</h2>
              <p className="text-xs text-slate-500">Scheduled classroom lectures, clinical lab postings, and demonstration sessions.</p>
            </div>
            <button
              onClick={() => window.print()}
              className="text-xs font-bold text-slate-700 border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Print Schedule
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Day</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Course Code & Title</th>
                  <th className="p-3">Venue / Lab</th>
                  <th className="p-3">Instructor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { day: 'Monday', time: '08:30 AM - 10:30 AM', course: 'CHE 101: Intro to Community Health', venue: 'Lecture Theatre A', instructor: 'Dr. Aminu Bello' },
                  { day: 'Monday', time: '11:00 AM - 01:00 PM', course: 'NUR 101: Foundations of Nursing', venue: 'Demonstration Lab 2', instructor: 'Nurse Maryam Sani' },
                  { day: 'Tuesday', time: '09:00 AM - 12:00 PM', course: 'MLT 101: Clinical Haematology Lab', venue: 'Haematology Lab Complex', instructor: 'MLS Ibrahim Garba' },
                  { day: 'Wednesday', time: '10:00 AM - 12:00 PM', course: 'PHA 101: Basic Pharmacology', venue: 'Pharmacology Hall B', instructor: 'Pharm. Aisha Danbatta' },
                  { day: 'Thursday', time: '08:30 AM - 11:30 AM', course: 'EHT 101: Environmental Health Sanitation', venue: 'Sanitation Workshop', instructor: 'San. Inspector Kabir' },
                  { day: 'Friday', time: '09:00 AM - 11:00 AM', course: 'GST 101: Use of English & Library', venue: 'Main Auditorium', instructor: 'Mal. Haruna Umar' }
                ].map((slot, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{slot.day}</td>
                    <td className="p-3 text-slate-600 font-mono text-[11px]">{slot.time}</td>
                    <td className="p-3 font-semibold text-emerald-950">{slot.course}</td>
                    <td className="p-3 text-slate-600">{slot.venue}</td>
                    <td className="p-3 text-slate-700">{slot.instructor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Virtual Learning Announcements & Exam Circulars</h2>
          <div className="space-y-3">
            {[
              {
                title: 'Mid-Semester Continuous Assessment (CA) Submission Deadline',
                date: 'March 15, 2026',
                category: 'Academic',
                content: 'All Level 100 & 200 students are reminded that all pending assignments in CHE 101, NUR 101, and MLT 101 must be submitted via E-Class before the portal deadline.'
              },
              {
                title: 'Hospital Clinical Practical Rotation Rosters Released',
                date: 'March 10, 2026',
                category: 'Clinical',
                content: 'Clinical rotation schedules for Aminu Kano Teaching Hospital (AKTH) and Murtala Muhammad Specialist Hospital have been posted under course materials.'
              },
              {
                title: 'Digital E-Library Access Credentials & Medical Journals',
                date: 'March 05, 2026',
                category: 'Library',
                content: 'Students can now access over 5,000 peer-reviewed health science textbooks through the RGCHST College e-library database using their student portal matric numbers.'
              }
            ].map((ann, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-emerald-800">{ann.category}</span>
                  <span className="text-slate-400 font-mono text-[11px]">{ann.date}</span>
                </div>
                <h3 className="font-bold text-sm text-slate-900">{ann.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBMISSION MODAL */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  {selectedAssignment.courseCode}
                </span>
                <h3 className="font-bold text-sm text-slate-900 mt-1">
                  Submit: {selectedAssignment.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssignment(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-slate-900">Assignment Submitted Successfully!</h4>
                <p className="text-xs text-slate-500">Your lecturer has been notified of your online submission.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitAssignment} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Upload Solution / Document (PDF, DOCX, or Scan) *
                  </label>
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
                    <UploadCloud className="w-8 h-8 text-emerald-600 mx-auto" />
                    <input
                      type="file"
                      id="assignment-file"
                      onChange={e => setSubmissionFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <label
                      htmlFor="assignment-file"
                      className="inline-block bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer hover:bg-emerald-800"
                    >
                      {submissionFile ? 'Replace File' : 'Choose File to Upload'}
                    </label>
                    <p className="text-[11px] text-slate-500">
                      {submissionFile ? `Selected: ${submissionFile.name} (${Math.round(submissionFile.size / 1024)} KB)` : 'Maximum file size: 15MB'}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Student Submission Notes / Comments (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={submissionNotes}
                    onChange={e => setSubmissionNotes(e.target.value)}
                    placeholder="Enter any notes, group member names, or question references..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedAssignment(null)}
                    className="px-4 py-2 rounded-xl text-slate-600 font-semibold hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Uploading...' : 'Confirm Submission'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
