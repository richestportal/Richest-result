import React, { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  UserPlus,
  Video,
  Calendar,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Clock,
  Plus,
  X,
  ExternalLink,
  MessageSquare,
  Shield,
  Layers,
  Search,
  Filter
} from 'lucide-react';
import { Student } from '../../types';

interface Classmate {
  id: string;
  name: string;
  matricNumber: string;
  programme: string;
  level: number;
  avatar: string;
  sharedCourses: string[];
  studyStyle: string;
  availability: string;
  matchScore: number;
  isOnline: boolean;
}

interface StudyGroup {
  id: string;
  title: string;
  courseCode: string;
  topic: string;
  creatorName: string;
  creatorId: string;
  platform: string;
  meetUrl: string;
  scheduledTime: string;
  memberCount: number;
  maxMembers: number;
  tags: string[];
}

interface PeerStudyMatchingWidgetProps {
  student: Student;
  portalData?: any;
}

export const PeerStudyMatchingWidget: React.FC<PeerStudyMatchingWidgetProps> = ({
  student,
  portalData
}) => {
  const [isOptedIn, setIsOptedIn] = useState<boolean>(true);
  const [studyStyle, setStudyStyle] = useState<string>('Clinical Case Studies & Flashcards');
  const [preferredTime, setPreferredTime] = useState<string>('Evening (6:00 PM - 8:30 PM)');
  const [preferredPlatform, setPreferredPlatform] = useState<string>('Virtual Pod (Google Meet)');
  const [isSavingPreferences, setIsSavingPreferences] = useState<boolean>(false);
  const [preferenceFeedback, setPreferenceFeedback] = useState<string | null>(null);

  const [classmates, setClassmates] = useState<Classmate[]>([]);
  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Connect feedback states
  const [connectedIds, setConnectedIds] = useState<Set<string>>(new Set());
  const [joinedGroupIds, setJoinedGroupIds] = useState<Set<string>>(new Set(['grp-1']));

  // Create Group Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [newGroupTitle, setNewGroupTitle] = useState<string>('');
  const [newGroupCourse, setNewGroupCourse] = useState<string>('NUR 301');
  const [newGroupTopic, setNewGroupTopic] = useState<string>('');
  const [newGroupPlatform, setNewGroupPlatform] = useState<string>('Google Meet');
  const [newGroupTime, setNewGroupTime] = useState<string>('Tonight • 7:00 PM');
  const [newGroupMeetUrl, setNewGroupMeetUrl] = useState<string>('https://meet.google.com/rgc-study-pod');
  const [isCreatingGroup, setIsCreatingGroup] = useState<boolean>(false);

  // Fetch peer data
  const fetchPeerData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/student/peer-matching/${student.id || 'std-1'}`);
      if (res.ok) {
        const data = await res.json();
        if (data.classmates) setClassmates(data.classmates);
        if (data.studyGroups) setStudyGroups(data.studyGroups);
        if (data.profile) {
          setIsOptedIn(data.profile.isOptedIn);
          if (data.profile.studyStyle) setStudyStyle(data.profile.studyStyle);
          if (data.profile.preferredTime) setPreferredTime(data.profile.preferredTime);
        }
      }
    } catch (e) {
      console.warn('Failed to load peer matching data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPeerData();
  }, [student.id]);

  // Handle saving opt-in preference
  const handleSavePreferences = async (newOptedIn?: boolean) => {
    setIsSavingPreferences(true);
    const targetOpt = typeof newOptedIn === 'boolean' ? newOptedIn : isOptedIn;
    try {
      await fetch('/api/student/peer-matching/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id || 'std-1',
          isOptedIn: targetOpt,
          studyStyle,
          preferredTime,
          platform: preferredPlatform
        })
      });
      setPreferenceFeedback('Study preferences updated!');
      setTimeout(() => setPreferenceFeedback(null), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSavingPreferences(false);
    }
  };

  const handleConnectClassmate = (classmate: Classmate) => {
    setConnectedIds(prev => new Set(prev).add(classmate.id));
  };

  const handleJoinGroup = async (group: StudyGroup) => {
    try {
      await fetch('/api/student/study-groups/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId: group.id,
          studentName: student.fullName
        })
      });
      setJoinedGroupIds(prev => new Set(prev).add(group.id));
      setStudyGroups(prev =>
        prev.map(g => (g.id === group.id ? { ...g, memberCount: g.memberCount + 1 } : g))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupTitle.trim()) return;

    setIsCreatingGroup(true);
    try {
      const res = await fetch('/api/student/study-groups/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newGroupTitle.trim(),
          courseCode: newGroupCourse,
          topic: newGroupTopic.trim() || 'Collaborative Study & Revision',
          creatorName: student.fullName,
          creatorId: student.id || 'std-1',
          platform: newGroupPlatform,
          meetUrl: newGroupMeetUrl,
          scheduledTime: newGroupTime
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.group) {
          setStudyGroups(prev => [data.group, ...prev]);
          setJoinedGroupIds(prev => new Set(prev).add(data.group.id));
        }
      }
      setIsCreateModalOpen(false);
      setNewGroupTitle('');
      setNewGroupTopic('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsCreatingGroup(false);
    }
  };

  // Filter classmates based on search
  const filteredClassmates = classmates.filter(c => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.sharedCourses.some(sc => sc.toLowerCase().includes(q)) ||
      c.studyStyle.toLowerCase().includes(q)
    );
  });

  return (
    <div
      id="peer-study-matching-widget"
      className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
    >
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-teal-50/40 via-indigo-50/20 to-white">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-100 text-teal-800 shadow-2xs">
            <Users className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">Peer Study Matching & Pods</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">
                Shared Course Matching
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Opt-in to connect with classmates in your courses and launch collaborative virtual study pods
            </p>
          </div>
        </div>

        {/* Opt-In Toggle & Preferences */}
        <div className="flex items-center gap-3">
          {preferenceFeedback && (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
              {preferenceFeedback}
            </span>
          )}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <span className="text-xs font-bold text-slate-700">Peer Discovery:</span>
            <div
              onClick={() => {
                const next = !isOptedIn;
                setIsOptedIn(next);
                handleSavePreferences(next);
              }}
              className={`w-10 h-6 flex items-center rounded-full p-1 duration-200 cursor-pointer ${
                isOptedIn ? 'bg-teal-600' : 'bg-slate-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-200 ${
                  isOptedIn ? 'translate-x-4' : ''
                }`}
              />
            </div>
            <span className="text-xs font-bold text-teal-800 font-mono">
              {isOptedIn ? 'Visible' : 'Hidden'}
            </span>
          </label>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Opt-In Preferences Bar (When opted-in) */}
        {isOptedIn ? (
          <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Your Study Style</label>
                <select
                  value={studyStyle}
                  onChange={e => {
                    setStudyStyle(e.target.value);
                    handleSavePreferences();
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                >
                  <option value="Clinical Case Studies & Flashcards">Clinical Cases & Flashcards</option>
                  <option value="Rapid Quiz Blitz & Past Questions">Rapid Quiz Blitz & Past Questions</option>
                  <option value="Deep Silent Accountability">Deep Silent Accountability</option>
                  <option value="Concept Mapping & Mnemonics">Concept Mapping & Mnemonics</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Preferred Time</label>
                <select
                  value={preferredTime}
                  onChange={e => {
                    setPreferredTime(e.target.value);
                    handleSavePreferences();
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                >
                  <option value="Morning (8:00 AM - 10:00 AM)">Morning (8:00 AM - 10:00 AM)</option>
                  <option value="Evening (6:00 PM - 8:30 PM)">Evening (6:00 PM - 8:30 PM)</option>
                  <option value="Late Night Post-Ward (9:00 PM - 11:00 PM)">Late Night Post-Ward</option>
                  <option value="Weekends (Saturdays 10:00 AM - 1:00 PM)">Weekends Intensive</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Preferred Format</label>
                <select
                  value={preferredPlatform}
                  onChange={e => {
                    setPreferredPlatform(e.target.value);
                    handleSavePreferences();
                  }}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                >
                  <option value="Virtual Pod (Google Meet)">Virtual Pod (Google Meet)</option>
                  <option value="Campus Library Room 4">Campus Library Room 4</option>
                  <option value="WhatsApp Group Voice Pod">WhatsApp Group Voice Pod</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Study Pod</span>
            </button>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center py-6 space-y-2">
            <Shield className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">Peer Discovery is Currently Paused</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Turn on Peer Discovery above to allow enrolled classmates taking NUR 301, PHA 303, and MLS 305 to invite you to collaborative virtual study sessions.
            </p>
            <button
              onClick={() => {
                setIsOptedIn(true);
                handleSavePreferences(true);
              }}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Opt-In Now</span>
            </button>
          </div>
        )}

        {/* Section 1: Active Collaborative Virtual Study Groups */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-indigo-600" />
              <h4 className="text-sm font-bold text-slate-900">Active Collaborative Study Pods</h4>
            </div>
            <span className="text-xs text-slate-500">{studyGroups.length} Active Sessions</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {studyGroups.map(group => {
              const isJoined = joinedGroupIds.has(group.id);
              return (
                <div
                  key={group.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-teal-300 transition-all shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                        {group.courseCode}
                      </span>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Users className="w-3 h-3 text-slate-400" />
                        {group.memberCount}/{group.maxMembers} Members
                      </span>
                    </div>

                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1">{group.title}</h5>
                    <p className="text-[11px] text-slate-600 line-clamp-2">{group.topic}</p>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{group.scheduledTime}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    {isJoined ? (
                      <a
                        href={group.meetUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Join Virtual Room</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleJoinGroup(group)}
                        className="w-full py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-teal-400" />
                        <span>Join Study Pod</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Matched Classmates in Enrolled Courses */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <h4 className="text-sm font-bold text-slate-900">Recommended Classmates in Your Courses</h4>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by course or study style..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:ring-2 focus:ring-teal-500 outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredClassmates.map(classmate => {
              const isConnected = connectedIds.has(classmate.id);
              return (
                <div
                  key={classmate.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative shrink-0">
                      <img
                        src={classmate.avatar}
                        alt={classmate.name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200"
                      />
                      {classmate.isOnline && (
                        <span
                          className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white"
                          title="Online now"
                        />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{classmate.name}</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {classmate.matchScore}% Match
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 text-[10px] text-slate-500">
                        <span>Shared Courses:</span>
                        {classmate.sharedCourses.map(c => (
                          <span
                            key={c}
                            className="font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700"
                          >
                            {c}
                          </span>
                        ))}
                      </div>

                      <p className="text-[11px] text-slate-600">
                        Style: <strong className="text-slate-800 font-medium">{classmate.studyStyle}</strong>
                      </p>
                      <p className="text-[10px] text-slate-400">Available: {classmate.availability}</p>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleConnectClassmate(classmate)}
                      disabled={isConnected}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                        isConnected
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                          : 'bg-teal-700 hover:bg-teal-800 text-white shadow-2xs'
                      }`}
                    >
                      {isConnected ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Connected</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Connect</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Create New Study Pod Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full shadow-2xl p-6 space-y-4 animate-in zoom-in-95"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-teal-100 text-teal-800">
                  <Video className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Create Collaborative Study Pod</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Study Pod Title</label>
                <input
                  type="text"
                  placeholder="e.g. Pharmacology Antidote & Drug Interactions Review"
                  value={newGroupTitle}
                  onChange={e => setNewGroupTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Course Code</label>
                  <select
                    value={newGroupCourse}
                    onChange={e => setNewGroupCourse(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                  >
                    <option value="NUR 301">NUR 301 (Medical-Surgical I)</option>
                    <option value="PHA 303">PHA 303 (Pharmacology)</option>
                    <option value="MLS 305">MLS 305 (Hematology)</option>
                    <option value="CLI 301">CLI 301 (Clinical Bedside)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Meeting Time</label>
                  <input
                    type="text"
                    placeholder="e.g. Tonight • 7:00 PM"
                    value={newGroupTime}
                    onChange={e => setNewGroupTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Specific Topic or Objective</label>
                <input
                  type="text"
                  placeholder="e.g. Reviewing 20 past questions and clinical case study presentations"
                  value={newGroupTopic}
                  onChange={e => setNewGroupTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Virtual Room Link (Google Meet / Teams)</label>
                <input
                  type="url"
                  placeholder="https://meet.google.com/..."
                  value={newGroupMeetUrl}
                  onChange={e => setNewGroupMeetUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-teal-500 outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingGroup}
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isCreatingGroup ? 'Publishing Pod...' : 'Publish Study Pod'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
