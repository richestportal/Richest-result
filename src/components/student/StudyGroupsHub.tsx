import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Video,
  CheckCircle2,
  Sparkles,
  BookOpen,
  ArrowRight,
  UserCheck,
  ShieldCheck,
  MessageCircle,
  ExternalLink,
  ChevronDown,
  Layers,
  X,
  AlertCircle,
  Check,
  Share2
} from 'lucide-react';
import { StudyGroup, StudyGroupMember, Student } from '../../types';
import confetti from 'canvas-confetti';

interface StudyGroupsHubProps {
  student: Student;
  enrolledCourseCodes?: string[];
  onNavigateToCourse?: (courseCode: string) => void;
}

const INITIAL_STUDY_GROUPS: StudyGroup[] = [
  {
    id: 'grp-1',
    name: 'NUR 213 OSCE & Clinical Case Study Syndicate',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I (Pathology & Care)',
    description: 'Weekly clinical simulation drills focusing on fluid resuscitation calculations, diabetic ketoacidosis nursing care plans (NANDA-I), and sterile catheterization OSCE station practice.',
    leaderName: 'Amina Bello Danbatta',
    leaderMatric: 'RGCHST/NUR/2024/0088',
    leaderAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    meetingFormat: 'in_person',
    meetingVenue: 'Clinical Skills Lab Room 3 (Health Complex)',
    weeklySchedule: 'Tuesdays & Thursdays, 4:00 PM - 5:30 PM',
    availabilityDays: ['Tue', 'Thu'],
    timeSlot: 'Evening (16:00 - 19:00)',
    targetFocus: 'OSCE Clinical Prep',
    maxMembers: 8,
    currentMemberCount: 6,
    members: [
      { id: 'm-1', studentId: 'std-101', studentName: 'Amina Bello Danbatta', matricNumber: 'RGCHST/NUR/2024/0088', level: 200, role: 'leader', joinedDate: '2026-08-10' },
      { id: 'm-2', studentId: 'std-102', studentName: 'Ibrahim Abubakar Sani', matricNumber: 'RGCHST/CHEW/2024/0042', level: 200, role: 'member', joinedDate: '2026-08-12' },
      { id: 'm-3', studentId: 'std-103', studentName: 'Fatima Kabir Aliyu', matricNumber: 'RGCHST/NUR/2024/0114', level: 200, role: 'member', joinedDate: '2026-08-14' },
      { id: 'm-4', studentId: 'std-104', studentName: 'Zainab Mohammed', matricNumber: 'RGCHST/NUR/2024/0065', level: 200, role: 'member', joinedDate: '2026-08-15' },
      { id: 'm-5', studentId: 'std-105', studentName: 'Mustapha Umar', matricNumber: 'RGCHST/MLS/2024/0031', level: 200, role: 'member', joinedDate: '2026-08-18' },
      { id: 'm-6', studentId: 'std-106', studentName: 'Khadija S. Garba', matricNumber: 'RGCHST/NUR/2024/0099', level: 200, role: 'member', joinedDate: '2026-08-20' }
    ],
    tags: ['OSCE', 'Care Plans', 'Fluid Balance', 'AKTH Cases'],
    status: 'filling',
    nextMeetingDate: 'Tomorrow at 4:00 PM',
    createdDate: '2026-08-10'
  },
  {
    id: 'grp-2',
    name: 'PCO 215 Dosage Calculations & Pharmacokinetics Circle',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    description: 'Mastering pediatric dose adjustments, creatinine clearance formulas, therapeutic drug monitoring, and antibiotic mechanisms through peer problem sets.',
    leaderName: 'Usman Farouk Bichi',
    leaderMatric: 'RGCHST/PCO/2024/0019',
    leaderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    meetingFormat: 'hybrid',
    meetingVenue: 'Main Library Seminar Room B & Google Meet',
    meetingLink: 'https://meet.google.com/rgc-pco-study',
    weeklySchedule: 'Mondays & Wednesdays, 5:00 PM - 6:30 PM',
    availabilityDays: ['Mon', 'Wed'],
    timeSlot: 'Evening (16:00 - 19:00)',
    targetFocus: 'Lab Calculations & Reports',
    maxMembers: 10,
    currentMemberCount: 7,
    members: [
      { id: 'm-21', studentId: 'std-201', studentName: 'Usman Farouk Bichi', matricNumber: 'RGCHST/PCO/2024/0019', level: 200, role: 'leader', joinedDate: '2026-08-05' },
      { id: 'm-22', studentId: 'std-202', studentName: 'Maryam Hassan', matricNumber: 'RGCHST/NUR/2024/0074', level: 200, role: 'member', joinedDate: '2026-08-08' },
      { id: 'm-23', studentId: 'std-203', studentName: 'Abubakar Sadik', matricNumber: 'RGCHST/PCO/2024/0044', level: 200, role: 'member', joinedDate: '2026-08-10' }
    ],
    tags: ['Pharmacology', 'Dosage Math', 'TDM', 'Antibiotics'],
    status: 'open',
    nextMeetingDate: 'Wednesday at 5:00 PM',
    createdDate: '2026-08-05'
  },
  {
    id: 'grp-3',
    name: 'MLS 217 Hematology Slide Review & Differential Counts',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology & Blood Transfusion',
    description: 'High-yield microscope image interpretation sessions, RBC morphology recognition (sickle cells, spherocytes, schistocytes), and ABO/Rh crossmatching protocols.',
    leaderName: 'Dr. Halima Mukhtar (Lead Peer Tutor)',
    leaderMatric: 'RGCHST/MLS/2023/0011',
    leaderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    meetingFormat: 'in_person',
    meetingVenue: 'Hematology Dissection & Microscopy Laboratory 2',
    weeklySchedule: 'Saturdays, 10:00 AM - 1:00 PM',
    availabilityDays: ['Sat'],
    timeSlot: 'Weekend Intensive',
    targetFocus: 'Exam Revision',
    maxMembers: 12,
    currentMemberCount: 11,
    members: [
      { id: 'm-31', studentId: 'std-301', studentName: 'Dr. Halima Mukhtar', matricNumber: 'RGCHST/MLS/2023/0011', level: 300, role: 'leader', joinedDate: '2026-08-01' }
    ],
    tags: ['Hematology', 'Blood Film', 'Microscopy', 'Transfusion'],
    status: 'filling',
    nextMeetingDate: 'Saturday at 10:00 AM',
    createdDate: '2026-08-01'
  },
  {
    id: 'grp-4',
    name: 'NUR 211 Foundations of Nursing Core Concept Review',
    courseCode: 'NUR 211',
    courseTitle: 'Foundations of Nursing Practice II',
    description: 'Collaborative flashcard quizzes on vital signs, infection control SOPs, holistic nursing models (Virginia Henderson & Dorothea Orem), and NMCN regulatory standards.',
    leaderName: 'Suleiman Jamilu',
    leaderMatric: 'RGCHST/NUR/2024/0150',
    leaderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    meetingFormat: 'virtual',
    meetingVenue: 'Online / Zoom & Telegram Health Study Group',
    meetingLink: 'https://zoom.us/j/9812739182',
    weeklySchedule: 'Fridays & Sundays, 7:00 PM - 8:30 PM',
    availabilityDays: ['Fri', 'Sun'],
    timeSlot: 'Evening (16:00 - 19:00)',
    targetFocus: 'Theory & Case Studies',
    maxMembers: 15,
    currentMemberCount: 9,
    members: [
      { id: 'm-41', studentId: 'std-401', studentName: 'Suleiman Jamilu', matricNumber: 'RGCHST/NUR/2024/0150', level: 200, role: 'leader', joinedDate: '2026-08-15' }
    ],
    tags: ['Nursing Theories', 'Infection Control', 'Vital Signs', 'NMCN'],
    status: 'open',
    nextMeetingDate: 'Friday at 7:00 PM',
    createdDate: '2026-08-15'
  },
  {
    id: 'grp-5',
    name: 'CHE 219 Community Health & Epidemiological Fieldwork Guild',
    courseCode: 'CHE 219',
    courseTitle: 'Primary Health Care & Community Epidemiology',
    description: 'Reviewing rural outbreak investigation methodologies, cold chain management for vaccines, and PHC household survey data entry before clinical field postings.',
    leaderName: 'Zainab B. Aliyu',
    leaderMatric: 'RGCHST/CHE/2024/0027',
    leaderAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    meetingFormat: 'hybrid',
    meetingVenue: 'Auditorium Annex C & WhatsApp Audio Hub',
    meetingLink: 'https://chat.whatsapp.com/CHE219-StudySquad',
    weeklySchedule: 'Wednesdays, 3:30 PM - 5:30 PM',
    availabilityDays: ['Wed'],
    timeSlot: 'Afternoon (12:00 - 16:00)',
    targetFocus: 'Comprehensive Review',
    maxMembers: 10,
    currentMemberCount: 10,
    members: [
      { id: 'm-51', studentId: 'std-501', studentName: 'Zainab B. Aliyu', matricNumber: 'RGCHST/CHE/2024/0027', level: 200, role: 'leader', joinedDate: '2026-08-02' }
    ],
    tags: ['Epidemiology', 'Vaccines', 'PHC', 'Fieldwork'],
    status: 'full',
    nextMeetingDate: 'Wednesday at 3:30 PM',
    createdDate: '2026-08-02'
  }
];

export const StudyGroupsHub: React.FC<StudyGroupsHubProps> = ({
  student,
  enrolledCourseCodes = ['NUR 211', 'NUR 213', 'PCO 215', 'MLS 217', 'CHE 219'],
  onNavigateToCourse
}) => {
  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>(INITIAL_STUDY_GROUPS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<'all' | 'my_courses' | string>('my_courses');
  const [selectedFormatFilter, setSelectedFormatFilter] = useState<'all' | 'in_person' | 'virtual' | 'hybrid'>('all');
  const [selectedTimeFilter, setSelectedTimeFilter] = useState<string>('all');
  const [selectedFocusFilter, setSelectedFocusFilter] = useState<string>('all');
  
  // Modal states
  const [selectedGroupModal, setSelectedGroupModal] = useState<StudyGroup | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [joinedSuccessToast, setJoinedSuccessToast] = useState<string | null>(null);

  // New Group Form State
  const [newGroup, setNewGroup] = useState({
    name: '',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    description: '',
    meetingFormat: 'in_person' as 'in_person' | 'virtual' | 'hybrid',
    meetingVenue: 'Main Library Group Study Room 2',
    meetingLink: '',
    weeklySchedule: 'Tuesdays & Thursdays, 4:30 PM - 6:00 PM',
    availabilityDays: ['Tue', 'Thu'] as ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[],
    timeSlot: 'Evening (16:00 - 19:00)' as any,
    targetFocus: 'OSCE Clinical Prep' as any,
    maxMembers: 8
  });

  // Check if current student is enrolled in a group
  const isStudentInGroup = (group: StudyGroup) => {
    return group.members.some(
      m => m.studentId === student.id || m.matricNumber === student.matricNumber
    );
  };

  // Join or Leave group handler
  const handleToggleJoinGroup = (group: StudyGroup) => {
    const isEnrolled = isStudentInGroup(group);

    if (isEnrolled) {
      // Leave group
      setStudyGroups(prev =>
        prev.map(g => {
          if (g.id === group.id) {
            const updatedMembers = g.members.filter(
              m => m.studentId !== student.id && m.matricNumber !== student.matricNumber
            );
            return {
              ...g,
              members: updatedMembers,
              currentMemberCount: updatedMembers.length,
              status: updatedMembers.length >= g.maxMembers ? 'full' : updatedMembers.length >= g.maxMembers - 2 ? 'filling' : 'open'
            };
          }
          return g;
        })
      );
      setJoinedSuccessToast(`You have left "${group.name}".`);
      setTimeout(() => setJoinedSuccessToast(null), 4000);
      if (selectedGroupModal?.id === group.id) {
        setSelectedGroupModal(null);
      }
    } else {
      // Join group
      if (group.currentMemberCount >= group.maxMembers) {
        alert('This study group is currently full.');
        return;
      }

      const newMember: StudyGroupMember = {
        id: `m-${Date.now()}`,
        studentId: student.id,
        studentName: student.fullName,
        matricNumber: student.matricNumber,
        level: student.level || 200,
        avatarUrl: student.passportUrl,
        role: 'member',
        joinedDate: new Date().toISOString().split('T')[0]
      };

      setStudyGroups(prev =>
        prev.map(g => {
          if (g.id === group.id) {
            const updatedMembers = [...g.members, newMember];
            return {
              ...g,
              members: updatedMembers,
              currentMemberCount: updatedMembers.length,
              status: updatedMembers.length >= g.maxMembers ? 'full' : updatedMembers.length >= g.maxMembers - 2 ? 'filling' : 'open'
            };
          }
          return g;
        })
      );

      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      setJoinedSuccessToast(`Successfully joined "${group.name}"! You now have access to study notes & meeting links.`);
      setTimeout(() => setJoinedSuccessToast(null), 5000);
    }
  };

  // Create new group handler
  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroup.name.trim() || !newGroup.description.trim()) {
      alert('Please fill out the group name and objective description.');
      return;
    }

    const createdGroup: StudyGroup = {
      id: `grp-${Date.now()}`,
      name: newGroup.name,
      courseCode: newGroup.courseCode,
      courseTitle: newGroup.courseTitle,
      description: newGroup.description,
      leaderName: student.fullName,
      leaderMatric: student.matricNumber,
      leaderAvatar: student.passportUrl,
      meetingFormat: newGroup.meetingFormat,
      meetingVenue: newGroup.meetingVenue,
      meetingLink: newGroup.meetingLink || (newGroup.meetingFormat !== 'in_person' ? 'https://meet.google.com/rgc-study-hub' : undefined),
      weeklySchedule: newGroup.weeklySchedule,
      availabilityDays: newGroup.availabilityDays,
      timeSlot: newGroup.timeSlot,
      targetFocus: newGroup.targetFocus,
      maxMembers: Number(newGroup.maxMembers),
      currentMemberCount: 1,
      members: [
        {
          id: `m-owner-${Date.now()}`,
          studentId: student.id,
          studentName: student.fullName,
          matricNumber: student.matricNumber,
          level: student.level || 200,
          avatarUrl: student.passportUrl,
          role: 'leader',
          joinedDate: new Date().toISOString().split('T')[0]
        }
      ],
      tags: [newGroup.courseCode, newGroup.targetFocus, 'Peer Syndicate'],
      status: 'open',
      nextMeetingDate: 'Upcoming This Week',
      createdDate: new Date().toISOString().split('T')[0]
    };

    setStudyGroups([createdGroup, ...studyGroups]);
    setShowCreateModal(false);
    confetti({ particleCount: 90, spread: 80 });
    setJoinedSuccessToast(`Study group "${createdGroup.name}" created successfully! Peers can now discover and join.`);
    setTimeout(() => setJoinedSuccessToast(null), 5000);
  };

  // Filtered Study Groups
  const filteredGroups = useMemo(() => {
    return studyGroups.filter(g => {
      // Search
      const matchSearch =
        searchQuery === '' ||
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.leaderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      // Course Filter
      let matchCourse = true;
      if (selectedCourseFilter === 'my_courses') {
        matchCourse = enrolledCourseCodes.includes(g.courseCode);
      } else if (selectedCourseFilter !== 'all') {
        matchCourse = g.courseCode === selectedCourseFilter;
      }

      // Format Filter
      const matchFormat =
        selectedFormatFilter === 'all' || g.meetingFormat === selectedFormatFilter;

      // Time Slot Filter
      const matchTime =
        selectedTimeFilter === 'all' || g.timeSlot === selectedTimeFilter;

      // Target Focus Filter
      const matchFocus =
        selectedFocusFilter === 'all' || g.targetFocus === selectedFocusFilter;

      return matchSearch && matchCourse && matchFormat && matchTime && matchFocus;
    });
  }, [studyGroups, searchQuery, selectedCourseFilter, selectedFormatFilter, selectedTimeFilter, selectedFocusFilter, enrolledCourseCodes]);

  const myJoinedGroups = studyGroups.filter(g => isStudentInGroup(g));

  return (
    <div id="study-groups-hub" className="space-y-6">
      {/* Toast Alert */}
      {joinedSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-emerald-500/50 flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="text-xs font-semibold">{joinedSuccessToast}</p>
        </div>
      )}

      {/* Hero Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <Users className="w-3.5 h-3.5" /> Collaborative Academic Peer Learning
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Active Module Study Groups & Syndicates
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              Form small, high-efficiency study circles based on your enrolled semester modules, shared weekly availability, and clinical OSCE targets.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 self-start md:self-center shrink-0">
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg hover:shadow-emerald-500/25 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Study Group</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 text-xs">
          <div>
            <span className="text-[10px] text-emerald-300/80 uppercase font-semibold block">Active Groups</span>
            <span className="text-lg font-black text-white">{studyGroups.length} Syndicates</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-300/80 uppercase font-semibold block">My Enrolled Groups</span>
            <span className="text-lg font-black text-emerald-400">{myJoinedGroups.length} Active</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-300/80 uppercase font-semibold block">Matched Modules</span>
            <span className="text-lg font-black text-white">{enrolledCourseCodes.length} Modules</span>
          </div>
          <div>
            <span className="text-[10px] text-emerald-300/80 uppercase font-semibold block">Study Venues</span>
            <span className="text-lg font-black text-white">Labs • E-Library • Meet</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by course code, topic (e.g. OSCE, care plans, dosage), or leader..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Module Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 text-xs">
            <button
              onClick={() => setSelectedCourseFilter('my_courses')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCourseFilter === 'my_courses'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              My Enrolled Modules ({enrolledCourseCodes.length})
            </button>
            <button
              onClick={() => setSelectedCourseFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCourseFilter === 'all'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              All Modules
            </button>
            {enrolledCourseCodes.map(code => (
              <button
                key={code}
                onClick={() => setSelectedCourseFilter(code)}
                className={`px-2.5 py-1.5 rounded-xl font-mono font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCourseFilter === code
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Detailed Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Format */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">Format:</span>
            <select
              value={selectedFormatFilter}
              onChange={e => setSelectedFormatFilter(e.target.value as any)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs"
            >
              <option value="all">All Formats</option>
              <option value="in_person">In-Person (Campus Lab/Library)</option>
              <option value="virtual">Virtual (Meet / WhatsApp)</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>

          {/* Time Slot */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">Time Slot:</span>
            <select
              value={selectedTimeFilter}
              onChange={e => setSelectedTimeFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs"
            >
              <option value="all">Any Time</option>
              <option value="Morning (08:00 - 12:00)">Morning (08:00 - 12:00)</option>
              <option value="Afternoon (12:00 - 16:00)">Afternoon (12:00 - 16:00)</option>
              <option value="Evening (16:00 - 19:00)">Evening (16:00 - 19:00)</option>
              <option value="Weekend Intensive">Weekend Intensive</option>
            </select>
          </div>

          {/* Focus */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">Goal:</span>
            <select
              value={selectedFocusFilter}
              onChange={e => setSelectedFocusFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs"
            >
              <option value="all">All Goals</option>
              <option value="OSCE Clinical Prep">OSCE Clinical Prep</option>
              <option value="Exam Revision">Exam Revision</option>
              <option value="Lab Calculations & Reports">Lab Calculations & Reports</option>
              <option value="Theory & Case Studies">Theory & Case Studies</option>
              <option value="Comprehensive Review">Comprehensive Review</option>
            </select>
          </div>

          {(selectedFormatFilter !== 'all' || selectedTimeFilter !== 'all' || selectedFocusFilter !== 'all' || searchQuery !== '') && (
            <button
              onClick={() => {
                setSelectedFormatFilter('all');
                setSelectedTimeFilter('all');
                setSelectedFocusFilter('all');
                setSearchQuery('');
              }}
              className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Study Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGroups.map(group => {
          const isJoined = isStudentInGroup(group);
          const isFull = group.currentMemberCount >= group.maxMembers;
          const slotsLeft = group.maxMembers - group.currentMemberCount;

          return (
            <div
              key={group.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all flex flex-col justify-between p-5 space-y-4 shadow-xs hover:shadow-md ${
                isJoined
                  ? 'border-emerald-500 dark:border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700'
              }`}
            >
              <div className="space-y-3">
                {/* Header Tags */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {group.courseCode}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      group.targetFocus === 'OSCE Clinical Prep' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' :
                      group.targetFocus === 'Exam Revision' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                      group.targetFocus === 'Lab Calculations & Reports' ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300' :
                      'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {group.targetFocus}
                    </span>
                  </div>

                  {isJoined && (
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Enrolled
                    </span>
                  )}
                </div>

                {/* Group Title & Summary */}
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base leading-snug">
                    {group.name}
                  </h3>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium line-clamp-1 mt-0.5">
                    {group.courseTitle}
                  </p>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {group.description}
                </p>

                {/* Logistics & Availability Details */}
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-semibold">{group.weeklySchedule}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    {group.meetingFormat === 'in_person' ? (
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    ) : group.meetingFormat === 'virtual' ? (
                      <Video className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                    ) : (
                      <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    )}
                    <span className="truncate">{group.meetingVenue}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Next Meet: <strong className="text-slate-800 dark:text-slate-200">{group.nextMeetingDate || 'TBD'}</strong></span>
                  </div>
                </div>

                {/* Capacity & Member Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-400" />
                      <span>Capacity ({group.currentMemberCount}/{group.maxMembers})</span>
                    </span>
                    <span className={slotsLeft === 0 ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold'}>
                      {slotsLeft === 0 ? 'Full (Waitlist)' : `${slotsLeft} slot${slotsLeft > 1 ? 's' : ''} left`}
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all ${
                        isFull ? 'bg-rose-500' : group.currentMemberCount >= group.maxMembers - 2 ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${(group.currentMemberCount / group.maxMembers) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Leader & Member Avatars */}
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <div className="flex items-center gap-2">
                    <img
                      src={group.leaderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                      alt={group.leaderName}
                      className="w-6 h-6 rounded-full object-cover border border-emerald-400"
                      referrerPolicy="no-referrer"
                    />
                    <div className="leading-tight">
                      <p className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[120px]">{group.leaderName}</p>
                      <p className="text-[10px] text-slate-400">Lead Peer Organizer</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedGroupModal(group)}
                    className="text-emerald-700 dark:text-emerald-400 hover:underline font-bold text-xs cursor-pointer"
                  >
                    View Roster →
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <button
                  onClick={() => setSelectedGroupModal(group)}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer text-center"
                >
                  Details & Links
                </button>

                <button
                  onClick={() => handleToggleJoinGroup(group)}
                  disabled={!isJoined && isFull}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isJoined
                      ? 'bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300'
                      : isFull
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs'
                  }`}
                >
                  {isJoined ? (
                    <>
                      <X className="w-3.5 h-3.5" />
                      <span>Leave Group</span>
                    </>
                  ) : isFull ? (
                    <span>Group Full</span>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Join Group</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredGroups.length === 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 text-center space-y-4 border border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 mx-auto flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">No study groups matched your current filters</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Be the pioneer! Create the first collaborative study group for this module to connect with peers and coordinate mutual study times.
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" /> Create Study Group Now
          </button>
        </div>
      )}

      {/* ================= MODAL 1: VIEW GROUP DETAILS & ROSTER ================= */}
      {selectedGroupModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl my-8">
            <div className="flex justify-between items-start pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    {selectedGroupModal.courseCode}
                  </span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {selectedGroupModal.targetFocus}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">{selectedGroupModal.name}</h3>
              </div>
              <button
                onClick={() => setSelectedGroupModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                {selectedGroupModal.description}
              </p>

              {/* Schedule and Venue Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Weekly Schedule</span>
                  <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{selectedGroupModal.weeklySchedule}</span>
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Meeting Venue / Link</span>
                  <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                    <span className="truncate">{selectedGroupModal.meetingVenue}</span>
                  </p>
                </div>
              </div>

              {/* Virtual Access Link if Enrolled */}
              {isStudentInGroup(selectedGroupModal) && selectedGroupModal.meetingLink && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="font-black text-emerald-900 dark:text-emerald-300 text-xs flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-emerald-600" /> Virtual Study Room / WhatsApp Invite
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400">Available exclusively to enrolled group members</p>
                  </div>
                  <a
                    href={selectedGroupModal.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 shadow-xs shrink-0"
                  >
                    <span>Launch Meet</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Members Roster */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center">
                  <h4 className="font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-600" />
                    <span>Enrolled Members ({selectedGroupModal.members.length}/{selectedGroupModal.maxMembers})</span>
                  </h4>
                  <span className="text-[11px] font-bold text-slate-400">
                    Lead: {selectedGroupModal.leaderName}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-2">
                  {selectedGroupModal.members.map(member => (
                    <div key={member.id} className="py-2 px-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 font-black text-xs flex items-center justify-center">
                          {member.studentName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-xs leading-tight">{member.studentName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{member.matricNumber} • {member.level}L</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        member.role === 'leader'
                          ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 font-black'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}>
                        {member.role === 'leader' ? '👑 Group Leader' : 'Member'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Bottom CTAs */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedGroupModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleToggleJoinGroup(selectedGroupModal)}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ${
                  isStudentInGroup(selectedGroupModal)
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : selectedGroupModal.currentMemberCount >= selectedGroupModal.maxMembers
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                }`}
              >
                {isStudentInGroup(selectedGroupModal) ? 'Leave Study Group' : 'Join This Study Group'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: CREATE NEW STUDY GROUP ================= */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl my-8">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-0.5">
                <h3 className="text-base font-black text-slate-900 dark:text-white">Create New Module Study Group</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Establish a focused peer syndicate for mutual learning</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="space-y-4 text-xs">
              {/* Course Selection */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Course Module *</label>
                <select
                  value={newGroup.courseCode}
                  onChange={e => {
                    const code = e.target.value;
                    const titles: Record<string, string> = {
                      'NUR 211': 'Foundations of Nursing Practice II',
                      'NUR 213': 'Medical-Surgical Nursing I (Pathology & Care)',
                      'PCO 215': 'Clinical Pharmacology for Health Sciences',
                      'MLS 217': 'Diagnostic Hematology & Blood Transfusion',
                      'CHE 219': 'Primary Health Care & Community Epidemiology',
                      'ANA 101': 'Gross Anatomy & Histology I'
                    };
                    setNewGroup({
                      ...newGroup,
                      courseCode: code,
                      courseTitle: titles[code] || 'Health Science Module'
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold"
                >
                  {enrolledCourseCodes.map(code => (
                    <option key={code} value={code}>{code}</option>
                  ))}
                  <option value="ANA 101">ANA 101 - Gross Anatomy</option>
                  <option value="PHS 101">PHS 101 - Medical Physiology</option>
                </select>
              </div>

              {/* Group Name */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Study Group Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NUR 213 Fluid Resuscitation & OSCE Practice Circle"
                  value={newGroup.name}
                  onChange={e => setNewGroup({ ...newGroup, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Study Goals & Weekly Focus *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe what your group will work on (e.g. solving past clinical OSCE stations, reviewing lecture notes, memorizing drug interactions)..."
                  value={newGroup.description}
                  onChange={e => setNewGroup({ ...newGroup, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {/* Format & Capacity Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Meeting Format</label>
                  <select
                    value={newGroup.meetingFormat}
                    onChange={e => setNewGroup({ ...newGroup, meetingFormat: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="in_person">In-Person (Campus Lab/Library)</option>
                    <option value="virtual">Virtual (Meet / WhatsApp)</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Max Capacity (Members)</label>
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={newGroup.maxMembers}
                    onChange={e => setNewGroup({ ...newGroup, maxMembers: parseInt(e.target.value) || 8 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Schedule and Venue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Weekly Meeting Days & Time</label>
                  <input
                    type="text"
                    value={newGroup.weeklySchedule}
                    onChange={e => setNewGroup({ ...newGroup, weeklySchedule: e.target.value })}
                    placeholder="e.g. Tuesdays & Thursdays, 4:00 PM - 5:30 PM"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Meeting Venue / Room</label>
                  <input
                    type="text"
                    value={newGroup.meetingVenue}
                    onChange={e => setNewGroup({ ...newGroup, meetingVenue: e.target.value })}
                    placeholder="e.g. Library Discussion Room B"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Focus Goal */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Core Target Focus</label>
                <select
                  value={newGroup.targetFocus}
                  onChange={e => setNewGroup({ ...newGroup, targetFocus: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="OSCE Clinical Prep">OSCE Clinical Prep</option>
                  <option value="Exam Revision">Exam Revision</option>
                  <option value="Lab Calculations & Reports">Lab Calculations & Reports</option>
                  <option value="Theory & Case Studies">Theory & Case Studies</option>
                  <option value="Comprehensive Review">Comprehensive Review</option>
                </select>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl text-xs shadow-xs cursor-pointer"
                >
                  Publish Study Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
