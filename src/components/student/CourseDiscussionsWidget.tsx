import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  MessageCircle,
  Plus,
  Filter,
  CheckCircle2,
  Pin,
  Send,
  User,
  Clock,
  Sparkles,
  Search,
  Eye,
  ThumbsUp,
  CornerDownRight,
  ChevronDown,
  ChevronUp,
  X,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import { Student } from '../../types';

export interface DiscussionThread {
  id: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  body: string;
  authorName: string;
  authorRole: 'Lecturer' | 'Course Rep' | 'Student' | 'Preceptor';
  authorAvatar?: string;
  timestamp: string;
  isPinned?: boolean;
  isUnread?: boolean;
  repliesCount: number;
  likesCount: number;
  tags: string[];
  replies?: {
    id: string;
    authorName: string;
    authorRole: string;
    timestamp: string;
    body: string;
  }[];
}

const INITIAL_THREADS: DiscussionThread[] = [
  {
    id: 'thread-1',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    title: 'Clarification on Osmolar Gap vs Anion Gap in DKA Management',
    body: 'During Thursday’s ICU seminar, Dr. Danbatta emphasized verifying potassium deficit before administering regular insulin boluses. Could someone post the standard serum osmolarity equation used on Ward 4?',
    authorName: 'Amina Sani',
    authorRole: 'Student',
    timestamp: '2 hours ago',
    isPinned: true,
    isUnread: true,
    repliesCount: 4,
    likesCount: 8,
    tags: ['Clinical Care', 'DKA', 'Calculations'],
    replies: [
      {
        id: 'rep-101',
        authorName: 'Prof. Ibrahim Bello Danbatta',
        authorRole: 'Lecturer',
        timestamp: '1 hour ago',
        body: 'Calculated Osmolality = 2(Na+) + (Glucose/18) + (BUN/2.8) in mg/dL, or 2(Na+) + Glucose + Urea in mmol/L. Review Chapter 4 of the Clinical Formulary.'
      },
      {
        id: 'rep-102',
        authorName: 'Musa Abdullahi',
        authorRole: 'Course Rep',
        timestamp: '45 mins ago',
        body: 'Thanks Prof! I will print this out for the bedside hand-over sheet tomorrow morning.'
      }
    ]
  },
  {
    id: 'thread-2',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    title: 'Aminoglycoside Peak/Trough Sampling Times for Friday Practical',
    body: 'Please be reminded that Gentamicin peak blood specimens must be drawn precisely 30 minutes post-infusion, while trough levels are drawn 30 minutes prior to the next scheduled dose.',
    authorName: 'Pharm. Aisha Kabir',
    authorRole: 'Lecturer',
    timestamp: '4 hours ago',
    isPinned: true,
    isUnread: true,
    repliesCount: 6,
    likesCount: 15,
    tags: ['Pharmacology', 'Lab Guide', 'TDM'],
    replies: [
      {
        id: 'rep-201',
        authorName: 'Zainab Garba',
        authorRole: 'Student',
        timestamp: '3 hours ago',
        body: 'Are we submitting the spectrophotometer calibration chart together with the pre-lab questions?'
      }
    ]
  },
  {
    id: 'thread-3',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Medical Microbiology',
    title: 'Gram Stain Decolorization Timing with Acetone-Alcohol',
    body: 'When processing thick sputum smears, how many seconds do you recommend for decolorization to prevent false Gram-negative over-decolorization?',
    authorName: 'Ibrahim Aliyu',
    authorRole: 'Student',
    timestamp: 'Yesterday',
    isUnread: false,
    repliesCount: 3,
    likesCount: 5,
    tags: ['Microbiology', 'Lab Protocol'],
    replies: [
      {
        id: 'rep-301',
        authorName: 'Hauwa Mohammed',
        authorRole: 'Preceptor',
        timestamp: 'Yesterday',
        body: 'Briefly rinse for 2 to 5 seconds until the runoff becomes faintly purple. Wash immediately with water.'
      }
    ]
  },
  {
    id: 'thread-4',
    courseCode: 'CHE 219',
    courseTitle: 'Community Health Epidemiology & Fieldwork',
    title: 'Vaccine Cold-Chain Carrier Maintenance Protocols for Primary Health Centre',
    body: 'For the upcoming rural maternal outreach, ensure each vaccine carrier ice-pack is conditioned until liquid water is audible when shaken to prevent freezing of DTP/HepB vaccines.',
    authorName: 'Dr. Kabir Aliyu',
    authorRole: 'Lecturer',
    timestamp: '2 days ago',
    isUnread: true,
    repliesCount: 2,
    likesCount: 9,
    tags: ['Fieldwork', 'Primary Health', 'Cold-Chain'],
    replies: []
  }
];

interface CourseDiscussionsWidgetProps {
  student: Student;
  onNavigateTab?: (tab: string) => void;
}

export const CourseDiscussionsWidget: React.FC<CourseDiscussionsWidgetProps> = ({
  student,
  onNavigateTab
}) => {
  const [threads, setThreads] = useState<DiscussionThread[]>(() => {
    try {
      const saved = localStorage.getItem(`course_discussion_threads_${student.id || 'default'}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_THREADS;
  });

  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [unreadOnly, setUnreadOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedThreadId, setExpandedThreadId] = useState<string | null>(null);
  const [quickReplyText, setQuickReplyText] = useState<{ [threadId: string]: string }>({});
  const [isNewThreadModalOpen, setIsNewThreadModalOpen] = useState(false);

  // New Thread Form State
  const [newThreadCourse, setNewThreadCourse] = useState('NUR 213');
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadBody, setNewThreadBody] = useState('');
  const [newThreadTag, setNewThreadTag] = useState('Academic Inquiry');

  useEffect(() => {
    try {
      localStorage.setItem(`course_discussion_threads_${student.id || 'default'}`, JSON.stringify(threads));
    } catch (e) {
      console.error(e);
    }
  }, [threads, student.id]);

  // Unique enrolled courses in threads
  const courseOptions = Array.from(new Set(threads.map(t => t.courseCode)));
  const unreadCount = threads.filter(t => t.isUnread).length;

  const filteredThreads = threads.filter(thread => {
    if (selectedCourseFilter !== 'all' && thread.courseCode !== selectedCourseFilter) {
      return false;
    }
    if (unreadOnly && !thread.isUnread) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = thread.title.toLowerCase().includes(q);
      const matchBody = thread.body.toLowerCase().includes(q);
      const matchAuthor = thread.authorName.toLowerCase().includes(q);
      const matchCourse = thread.courseCode.toLowerCase().includes(q);
      if (!matchTitle && !matchBody && !matchAuthor && !matchCourse) {
        return false;
      }
    }
    return true;
  });

  const handleMarkThreadRead = (threadId: string) => {
    setThreads(prev =>
      prev.map(t => (t.id === threadId ? { ...t, isUnread: false } : t))
    );
  };

  const handleMarkAllRead = () => {
    setThreads(prev => prev.map(t => ({ ...t, isUnread: false })));
  };

  const handleToggleExpand = (threadId: string) => {
    if (expandedThreadId === threadId) {
      setExpandedThreadId(null);
    } else {
      setExpandedThreadId(threadId);
      handleMarkThreadRead(threadId);
    }
  };

  const handleLikeThread = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setThreads(prev =>
      prev.map(t => (t.id === threadId ? { ...t, likesCount: t.likesCount + 1 } : t))
    );
  };

  const handlePostQuickReply = (threadId: string) => {
    const replyMsg = quickReplyText[threadId]?.trim();
    if (!replyMsg) return;

    const newReply = {
      id: `rep-${Date.now()}`,
      authorName: student.fullName || 'You (Student)',
      authorRole: 'Student',
      timestamp: 'Just now',
      body: replyMsg
    };

    setThreads(prev =>
      prev.map(t => {
        if (t.id === threadId) {
          const currentReplies = t.replies || [];
          return {
            ...t,
            repliesCount: t.repliesCount + 1,
            replies: [...currentReplies, newReply]
          };
        }
        return t;
      })
    );

    setQuickReplyText(prev => ({ ...prev, [threadId]: '' }));
  };

  const handleCreateNewThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadTitle.trim() || !newThreadBody.trim()) return;

    const courseMap: { [code: string]: string } = {
      'NUR 213': 'Medical-Surgical Nursing I',
      'PCO 215': 'Clinical Pharmacology for Health Sciences',
      'MLS 217': 'Diagnostic Medical Microbiology',
      'CHE 219': 'Community Health Epidemiology & Fieldwork',
      'GNS 201': 'Nigerian Peoples and Culture'
    };

    const newThread: DiscussionThread = {
      id: `thread-${Date.now()}`,
      courseCode: newThreadCourse,
      courseTitle: courseMap[newThreadCourse] || 'Departmental Module',
      title: newThreadTitle.trim(),
      body: newThreadBody.trim(),
      authorName: student.fullName || 'You (Student)',
      authorRole: 'Student',
      timestamp: 'Just now',
      isUnread: false,
      repliesCount: 0,
      likesCount: 1,
      tags: [newThreadTag],
      replies: []
    };

    setThreads([newThread, ...threads]);
    setNewThreadTitle('');
    setNewThreadBody('');
    setIsNewThreadModalOpen(false);
    setExpandedThreadId(newThread.id);
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              Course Discussion Forums
            </h3>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-indigo-100 text-indigo-800 border border-indigo-200">
                {unreadCount} Unread Threads
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Active queries, lecturer answers, and peer collaboration across your enrolled clinical and didactic courses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Mark all as read
            </button>
          )}

          <button
            onClick={() => setIsNewThreadModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ask a Question</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {/* Course filter pills */}
          <button
            onClick={() => setSelectedCourseFilter('all')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCourseFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Courses ({threads.length})
          </button>
          {courseOptions.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCourseFilter(c)}
              className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                selectedCourseFilter === c
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Unread toggle */}
          <label className="flex items-center gap-1.5 text-xs text-slate-700 font-semibold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={e => setUnreadOnly(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
            />
            <span>Unread Only</span>
          </label>

          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search discussions..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-indigo-500 w-40 sm:w-48"
            />
          </div>
        </div>
      </div>

      {/* Threads List */}
      {filteredThreads.length === 0 ? (
        <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
          <MessageCircle className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No discussions match your filter</p>
          <p className="text-xs text-slate-500">
            Have a question regarding patient diagnosis, drug dosage or lab procedures? Start a thread!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredThreads.map(thread => {
            const isExpanded = expandedThreadId === thread.id;
            const replies = thread.replies || [];

            return (
              <div
                key={thread.id}
                className={`rounded-xl border transition-all ${
                  thread.isUnread
                    ? 'bg-indigo-50/30 border-indigo-200/80 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* Main Thread Card Header */}
                <div
                  onClick={() => handleToggleExpand(thread.id)}
                  className="p-4 cursor-pointer flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center border border-indigo-200">
                        {thread.courseCode.split(' ')[0]}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {thread.isUnread && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                        )}
                        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                          {thread.courseCode}
                        </span>
                        {thread.isPinned && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1 border border-amber-200">
                            <Pin className="w-3 h-3 fill-amber-700" /> Pinned
                          </span>
                        )}
                        {thread.tags.map(tag => (
                          <span
                            key={tag}
                            className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 hover:text-indigo-700 transition-colors leading-snug">
                        {thread.title}
                      </h4>

                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {thread.body}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                        <span className="flex items-center gap-1 font-semibold text-slate-700">
                          <User className="w-3 h-3 text-slate-400" />
                          {thread.authorName} ({thread.authorRole})
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {thread.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right side stats & toggle */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={e => handleLikeThread(thread.id, e)}
                        className="flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200 transition-colors"
                        title="Upvote thread"
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>{thread.likesCount}</span>
                      </button>

                      <span className="flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        <MessageCircle className="w-3.5 h-3.5 text-slate-500" />
                        {thread.repliesCount}
                      </span>
                    </div>

                    <span className="text-xs text-indigo-600 font-bold flex items-center gap-0.5">
                      {isExpanded ? (
                        <>
                          Hide Replies <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          View Discussion ({thread.repliesCount}) <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Expanded Discussion View & Reply Box */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-4 bg-slate-50/50 space-y-4 rounded-b-xl animate-in fade-in">
                    {/* Full thread details */}
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-800 leading-relaxed font-medium">
                      {thread.body}
                    </div>

                    {/* Replies Thread */}
                    {replies.length > 0 ? (
                      <div className="space-y-2.5 pl-3 border-l-2 border-indigo-200">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                          Thread Responses ({replies.length})
                        </span>
                        {replies.map(rep => (
                          <div key={rep.id} className="bg-white p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                                {rep.authorName}
                                <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                                  rep.authorRole === 'Lecturer'
                                    ? 'bg-amber-100 text-amber-800'
                                    : rep.authorRole === 'Preceptor'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-100 text-slate-700'
                                }`}>
                                  {rep.authorRole}
                                </span>
                              </span>
                              <span className="text-[10px] text-slate-400">{rep.timestamp}</span>
                            </div>
                            <p className="text-slate-700 leading-relaxed">{rep.body}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">No replies yet. Be the first to answer!</p>
                    )}

                    {/* Inline Quick Reply Input */}
                    <div className="flex items-start gap-2 pt-1">
                      <CornerDownRight className="w-4 h-4 text-slate-400 mt-2 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <textarea
                          rows={2}
                          value={quickReplyText[thread.id] || ''}
                          onChange={e =>
                            setQuickReplyText({
                              ...quickReplyText,
                              [thread.id]: e.target.value
                            })
                          }
                          placeholder={`Reply to ${thread.authorName} on ${thread.courseCode}...`}
                          className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-indigo-500 shadow-xs"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handlePostQuickReply(thread.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                          >
                            <Send className="w-3 h-3" />
                            <span>Post Reply</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal to Create New Discussion Thread */}
      {isNewThreadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Ask a Question / Start Course Thread
                </h3>
                <p className="text-xs text-slate-500">
                  Visible to registered classmates, course preceptors, and lecturers.
                </p>
              </div>
              <button
                onClick={() => setIsNewThreadModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewThread} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Select Course
                  </label>
                  <select
                    value={newThreadCourse}
                    onChange={e => setNewThreadCourse(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono font-semibold"
                  >
                    <option value="NUR 213">NUR 213 - Medical-Surgical Nursing I</option>
                    <option value="PCO 215">PCO 215 - Clinical Pharmacology</option>
                    <option value="MLS 217">MLS 217 - Diagnostic Microbiology</option>
                    <option value="CHE 219">CHE 219 - Community Health</option>
                    <option value="GNS 201">GNS 201 - Nigerian Peoples and Culture</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Topic Category
                  </label>
                  <select
                    value={newThreadTag}
                    onChange={e => setNewThreadTag(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  >
                    <option value="Clinical Inquiry">Clinical Inquiry</option>
                    <option value="Lecture Question">Lecture Question</option>
                    <option value="Lab Protocol">Lab Protocol</option>
                    <option value="Exam Preparation">Exam Preparation</option>
                    <option value="Assignment Clues">Assignment Clues</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Thread Title / Question Summary
                </label>
                <input
                  type="text"
                  required
                  value={newThreadTitle}
                  onChange={e => setNewThreadTitle(e.target.value)}
                  placeholder="e.g., Difference between Type 1 vs Type 2 Hypersensitivity reactions"
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Detailed Explanation / Specific Scenario
                </label>
                <textarea
                  rows={4}
                  required
                  value={newThreadBody}
                  onChange={e => setNewThreadBody(e.target.value)}
                  placeholder="Describe your reasoning, reference textbook page, or patient case study background..."
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewThreadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Thread</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
