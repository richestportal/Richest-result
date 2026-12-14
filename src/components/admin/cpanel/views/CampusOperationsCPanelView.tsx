import React, { useState, useEffect } from 'react';
import {
  Calendar,
  BookOpen,
  Laptop,
  MonitorCheck,
  LifeBuoy,
  Building2,
  Plus,
  Edit,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Send
} from 'lucide-react';
import {
  EventItem,
  AcademicCalendarItem,
  LibraryBook,
  EClassMaterial,
  CBTExam,
  SupportTicket
} from '../../../../types';
import { PracticalPostingView } from '../../../student/PracticalPostingView';

type OpsTab =
  | 'practicals'
  | 'events'
  | 'calendar'
  | 'eclass'
  | 'library'
  | 'cbt'
  | 'support';

interface CampusOperationsCPanelViewProps {
  initialTab?: OpsTab;
  events: EventItem[];
  academicCalendar: AcademicCalendarItem[];
  libraryBooks: LibraryBook[];
  eclassMaterials: EClassMaterial[];
  cbtExams: CBTExam[];
  supportTickets: SupportTicket[];
  searchQuery?: string;
  onRefresh: () => void;
}

export const CampusOperationsCPanelView: React.FC<CampusOperationsCPanelViewProps> = ({
  initialTab = 'practicals',
  events: propEvents = [],
  academicCalendar: propCalendar = [],
  libraryBooks: propBooks = [],
  eclassMaterials: propMaterials = [],
  cbtExams: propCbt = [],
  supportTickets: propTickets = [],
  searchQuery = '',
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<OpsTab>(initialTab);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [events, setEvents] = useState<EventItem[]>(propEvents);
  const [calendar, setCalendar] = useState<AcademicCalendarItem[]>(propCalendar);
  const [books, setBooks] = useState<LibraryBook[]>(propBooks);
  const [materials, setMaterials] = useState<EClassMaterial[]>(propMaterials);
  const [exams, setExams] = useState<CBTExam[]>(propCbt);
  const [tickets, setTickets] = useState<SupportTicket[]>(propTickets);

  useEffect(() => { setEvents(propEvents); }, [propEvents]);
  useEffect(() => { setCalendar(propCalendar); }, [propCalendar]);
  useEffect(() => { setBooks(propBooks); }, [propBooks]);
  useEffect(() => { setMaterials(propMaterials); }, [propMaterials]);
  useEffect(() => { setExams(propCbt); }, [propCbt]);
  useEffect(() => { setTickets(propTickets); }, [propTickets]);

  // Editors
  const [editingEvent, setEditingEvent] = useState<Partial<EventItem> | null>(null);
  const [editingCal, setEditingCal] = useState<Partial<AcademicCalendarItem> | null>(null);
  const [editingBook, setEditingBook] = useState<Partial<LibraryBook> | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<Partial<EClassMaterial> | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const q = searchQuery.trim().toLowerCase();

  // Events CRUD
  const handleSaveEvent = async () => {
    if (!editingEvent?.title || !editingEvent?.date) {
      showNotice('error', 'Event title and date are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: editingEvent })
      });
      if (!res.ok) throw new Error('Failed to save event');
      const d = await res.json();
      setEvents(d.events || []);
      setEditingEvent(null);
      showNotice('success', 'Campus event saved!');
      onRefresh();
    } catch (e: any) {
      showNotice('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    const res = await fetch(`/api/admin/events/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const d = await res.json();
      setEvents(d.events || []);
      showNotice('success', 'Event removed.');
      onRefresh();
    }
  };

  // Academic Calendar CRUD
  const handleSaveCalendar = async () => {
    if (!editingCal?.title || !editingCal?.startDate) {
      showNotice('error', 'Milestone title and start date are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/calendar/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: editingCal })
      });
      if (!res.ok) throw new Error('Failed to save calendar milestone');
      const d = await res.json();
      setCalendar(d.academicCalendar || []);
      setEditingCal(null);
      showNotice('success', 'Academic calendar updated!');
      onRefresh();
    } catch (e: any) {
      showNotice('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCalendar = async (id: string) => {
    const res = await fetch(`/api/admin/calendar/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const d = await res.json();
      setCalendar(d.academicCalendar || []);
      showNotice('success', 'Calendar item removed.');
      onRefresh();
    }
  };

  // Library CRUD
  const handleSaveBook = async () => {
    if (!editingBook?.title || !editingBook?.author) {
      showNotice('error', 'Book title and author are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/library/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ book: editingBook })
      });
      if (!res.ok) throw new Error('Failed to save library item');
      const d = await res.json();
      setBooks(d.libraryBooks || []);
      setEditingBook(null);
      showNotice('success', 'E-Library resource saved!');
      onRefresh();
    } catch (e: any) {
      showNotice('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBook = async (id: string) => {
    const res = await fetch(`/api/admin/library/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const d = await res.json();
      setBooks(d.libraryBooks || []);
      showNotice('success', 'Library resource deleted.');
      onRefresh();
    }
  };

  // E-Class Material CRUD
  const handleSaveMaterial = async () => {
    if (!editingMaterial?.title || !editingMaterial?.courseCode) {
      showNotice('error', 'Material title and course code are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/eclass/material/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ material: editingMaterial })
      });
      if (!res.ok) throw new Error('Failed to save E-Class material');
      const d = await res.json();
      setMaterials(d.eclassMaterials || []);
      setEditingMaterial(null);
      showNotice('success', 'E-Classroom resource published!');
      onRefresh();
    } catch (e: any) {
      showNotice('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    const res = await fetch(`/api/admin/eclass/material/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const d = await res.json();
      setMaterials(d.eclassMaterials || []);
      showNotice('success', 'E-Class material deleted.');
      onRefresh();
    }
  };

  // CBT Exam Status Toggle
  const handleToggleCBT = async (exam: CBTExam) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cbt/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exam: { ...exam, isActive: !exam.isActive } })
      });
      if (!res.ok) throw new Error('Failed to toggle CBT exam');
      const d = await res.json();
      setExams(d.cbtExams || []);
      showNotice('success', `CBT exam "${exam.courseCode}" ${!exam.isActive ? 'activated' : 'paused'}.`);
      onRefresh();
    } catch (e: any) {
      showNotice('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Support Ticket Reply
  const handleUpdateTicket = async (ticketId: string, status: 'open' | 'in_progress' | 'resolved') => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/support-tickets/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          status,
          replyText: replyDrafts[ticketId] || ''
        })
      });
      if (!res.ok) throw new Error('Failed to update ticket');
      const d = await res.json();
      setTickets(d.supportTickets || []);
      setReplyDrafts(prev => ({ ...prev, [ticketId]: '' }));
      showNotice('success', `Support ticket ${ticketId} updated.`);
      onRefresh();
    } catch (e: any) {
      showNotice('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs: { id: OpsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'practicals', label: 'Practical Postings', icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'events', label: `Events (${events.length})`, icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'calendar', label: `Calendar (${calendar.length})`, icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'eclass', label: `E-Class (${materials.length})`, icon: <Laptop className="w-3.5 h-3.5" /> },
    { id: 'library', label: `E-Library (${books.length})`, icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'cbt', label: `CBT Exams (${exams.length})`, icon: <MonitorCheck className="w-3.5 h-3.5" /> },
    { id: 'support', label: `SIMS Tickets (${tickets.length})`, icon: <LifeBuoy className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-semibold ${
            notice.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border border-emerald-800'
              : 'bg-rose-950 text-rose-200 border border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>{notice.text}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* 1. PRACTICAL POSTINGS */}
      {activeTab === 'practicals' && (
        <div className="rounded-2xl bg-white text-slate-900 p-4 border border-slate-800 shadow-xl">
          <PracticalPostingView isAdmin={true} />
        </div>
      )}

      {/* 2. EVENTS MANAGER */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Campus Events & Symposiums</h3>
              <p className="text-xs text-slate-400">Schedule matriculations, workshops, and clinical orientations</p>
            </div>
            <button
              onClick={() =>
                setEditingEvent({
                  id: `evt-${Date.now()}`,
                  title: '',
                  description: '',
                  date: new Date().toISOString().split('T')[0],
                  time: '09:00 AM',
                  venue: 'College Main Auditorium',
                  category: 'Academic',
                  isPublic: true,
                  status: 'published'
                })
              }
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Campus Event</span>
            </button>
          </div>

          {editingEvent && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Event Title"
                  value={editingEvent.title || ''}
                  onChange={e => setEditingEvent({ ...editingEvent, title: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
                <input
                  type="date"
                  value={editingEvent.date || ''}
                  onChange={e => setEditingEvent({ ...editingEvent, date: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="Time (e.g. 10:00 AM)"
                  value={editingEvent.time || ''}
                  onChange={e => setEditingEvent({ ...editingEvent, time: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="Venue"
                  value={editingEvent.venue || ''}
                  onChange={e => setEditingEvent({ ...editingEvent, venue: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <select
                  value={editingEvent.status || 'published'}
                  onChange={e => setEditingEvent({ ...editingEvent, status: e.target.value as any })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
                <textarea
                  rows={2}
                  placeholder="Description"
                  value={editingEvent.description || ''}
                  onChange={e => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  className="md:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditingEvent(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">
                  Cancel
                </button>
                <button onClick={handleSaveEvent} disabled={saving} className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold flex items-center gap-1.5">
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Event</span>
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events
              .filter(e => !q || e.title.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q))
              .map(ev => (
                <div key={ev.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold uppercase">
                        {ev.status || 'published'}
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">{ev.date} • {ev.time}</span>
                    </div>
                    <h4 className="text-sm font-black text-white">{ev.title}</h4>
                    <p className="text-slate-400">{ev.venue}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button onClick={() => setEditingEvent(ev)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-700 text-slate-300 hover:text-white">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDeleteEvent(ev.id)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 3. ACADEMIC CALENDAR */}
      {activeTab === 'calendar' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Institutional Academic Calendar</h3>
              <p className="text-xs text-slate-400">Control statutory resumption, examination, and clinical rotation dates</p>
            </div>
            <button
              onClick={() =>
                setEditingCal({
                  id: `cal-${Date.now()}`,
                  title: '',
                  session: '2025/2026',
                  semester: 1,
                  startDate: new Date().toISOString().split('T')[0],
                  endDate: new Date().toISOString().split('T')[0],
                  category: 'Lectures',
                  description: ''
                })
              }
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Milestone</span>
            </button>
          </div>

          {editingCal && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Milestone Title"
                  value={editingCal.title || ''}
                  onChange={e => setEditingCal({ ...editingCal, title: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
                <select
                  value={editingCal.category || 'Lectures'}
                  onChange={e => setEditingCal({ ...editingCal, category: e.target.value as any })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value="Admission">Admission</option>
                  <option value="Registration">Registration</option>
                  <option value="Lectures">Lectures</option>
                  <option value="Revision">Revision</option>
                  <option value="Examination">Examination</option>
                  <option value="Clinical Posting">Clinical Posting</option>
                  <option value="Break">Break</option>
                </select>
                <input
                  type="date"
                  value={editingCal.startDate || ''}
                  onChange={e => setEditingCal({ ...editingCal, startDate: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="date"
                  value={editingCal.endDate || ''}
                  onChange={e => setEditingCal({ ...editingCal, endDate: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <select
                  value={editingCal.semester || 1}
                  onChange={e => setEditingCal({ ...editingCal, semester: Number(e.target.value) === 2 ? 2 : 1 })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                >
                  <option value={1}>First Semester</option>
                  <option value={2}>Second Semester</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditingCal(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">
                  Cancel
                </button>
                <button onClick={handleSaveCalendar} disabled={saving} className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">
                  Save Milestone
                </button>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-4">Milestone</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Dates</th>
                  <th className="p-4">Semester</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {calendar
                  .filter(c => !q || c.title.toLowerCase().includes(q))
                  .map(c => (
                    <tr key={c.id} className="hover:bg-slate-800/40">
                      <td className="p-4 font-bold text-white">{c.title}</td>
                      <td className="p-4 text-emerald-300">{c.category}</td>
                      <td className="p-4 font-mono text-slate-300 tabular-nums">{c.startDate} → {c.endDate}</td>
                      <td className="p-4 text-slate-400">Sem {c.semester} ({c.session})</td>
                      <td className="p-4 text-right space-x-1.5">
                        <button onClick={() => setEditingCal(c)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-700 text-slate-300 hover:text-white">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteCalendar(c.id)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. E-CLASSROOM MATERIALS */}
      {activeTab === 'eclass' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">E-Classroom Lecture Materials</h3>
              <p className="text-xs text-slate-400">Upload and moderate course notes, clinical manuals, and LMS modules</p>
            </div>
            <button
              onClick={() =>
                setEditingMaterial({
                  id: `mat-${Date.now()}`,
                  courseCode: 'NUR 101',
                  courseTitle: 'Foundations of Professional Nursing',
                  title: '',
                  type: 'pdf',
                  weekNumber: 1,
                  lecturerName: 'Hajiya Amina Bello, MSc',
                  url: 'https://rigchest.edu.ng/resources/lecture-notes.pdf'
                })
              }
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add E-Class Material</span>
            </button>
          </div>

          {editingMaterial && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Course Code (e.g. NUR 101)"
                  value={editingMaterial.courseCode || ''}
                  onChange={e => setEditingMaterial({ ...editingMaterial, courseCode: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono uppercase"
                />
                <input
                  type="text"
                  placeholder="Material Title"
                  value={editingMaterial.title || ''}
                  onChange={e => setEditingMaterial({ ...editingMaterial, title: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
                <input
                  type="text"
                  placeholder="Lecturer Name"
                  value={editingMaterial.lecturerName || ''}
                  onChange={e => setEditingMaterial({ ...editingMaterial, lecturerName: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="url"
                  placeholder="Resource URL"
                  value={editingMaterial.url || ''}
                  onChange={e => setEditingMaterial({ ...editingMaterial, url: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-teal-400 font-mono"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditingMaterial(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button onClick={handleSaveMaterial} disabled={saving} className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">Publish Material</button>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-4">Course</th>
                  <th className="p-4">Material Title</th>
                  <th className="p-4">Lecturer</th>
                  <th className="p-4">Week</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {materials
                  .filter(m => !q || m.title.toLowerCase().includes(q) || m.courseCode.toLowerCase().includes(q))
                  .map(m => (
                    <tr key={m.id} className="hover:bg-slate-800/40">
                      <td className="p-4 font-mono font-bold text-indigo-300">{m.courseCode}</td>
                      <td className="p-4 font-bold text-white">{m.title}</td>
                      <td className="p-4 text-slate-300">{m.lecturerName}</td>
                      <td className="p-4 text-slate-400 tabular-nums">Week {m.weekNumber}</td>
                      <td className="p-4 text-right space-x-1.5">
                        <button onClick={() => setEditingMaterial(m)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-700 text-slate-300 hover:text-white">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteMaterial(m.id)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. DIGITAL E-LIBRARY */}
      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Digital E-Library & Health Repository</h3>
              <p className="text-xs text-slate-400">Manage textbooks, clinical reference manuals, and shelf inventory</p>
            </div>
            <button
              onClick={() =>
                setEditingBook({
                  id: `book-${Date.now()}`,
                  title: '',
                  author: '',
                  isbn: '',
                  category: 'Nursing Sciences',
                  totalCopies: 10,
                  availableCopies: 10,
                  locationShelf: 'Shelf B-04'
                })
              }
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Book / Journal</span>
            </button>
          </div>

          {editingBook && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/40 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Book / Journal Title"
                  value={editingBook.title || ''}
                  onChange={e => setEditingBook({ ...editingBook, title: e.target.value })}
                  className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                />
                <input
                  type="text"
                  placeholder="Author(s)"
                  value={editingBook.author || ''}
                  onChange={e => setEditingBook({ ...editingBook, author: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="ISBN"
                  value={editingBook.isbn || ''}
                  onChange={e => setEditingBook({ ...editingBook, isbn: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={editingBook.category || ''}
                  onChange={e => setEditingBook({ ...editingBook, category: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
                <input
                  type="text"
                  placeholder="Shelf Location"
                  value={editingBook.locationShelf || ''}
                  onChange={e => setEditingBook({ ...editingBook, locationShelf: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditingBook(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold">Cancel</button>
                <button onClick={handleSaveBook} disabled={saving} className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold">Save Resource</button>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-4">Title & Author</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">ISBN / Shelf</th>
                  <th className="p-4">Copies</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {books
                  .filter(b => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
                  .map(b => (
                    <tr key={b.id} className="hover:bg-slate-800/40">
                      <td className="p-4">
                        <div className="font-bold text-white">{b.title}</div>
                        <div className="text-[11px] text-slate-400">{b.author}</div>
                      </td>
                      <td className="p-4 text-cyan-300">{b.category}</td>
                      <td className="p-4 font-mono text-slate-400">{b.isbn} • {b.locationShelf}</td>
                      <td className="p-4 font-mono tabular-nums text-emerald-400">{b.availableCopies}/{b.totalCopies}</td>
                      <td className="p-4 text-right space-x-1.5">
                        <button onClick={() => setEditingBook(b)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-700 text-slate-300 hover:text-white">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteBook(b.id)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. CBT EXAMINATIONS */}
      {activeTab === 'cbt' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-black text-white">CBT Examination Schedules & Activation</h3>
            <p className="text-xs text-slate-400">Enable or pause individual computer-based tests across student portals</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams
              .filter(e => !q || e.title.toLowerCase().includes(q) || e.courseCode.toLowerCase().includes(q))
              .map(exam => (
                <div key={exam.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-teal-400">{exam.courseCode}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${exam.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                        {exam.isActive ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-white">{exam.title}</h4>
                    <p className="text-slate-400 tabular-nums">
                      {exam.durationMinutes} mins • {exam.questions?.length || 0} questions • Pass Mark: {exam.passMark}/{exam.totalMarks}
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleCBT(exam)}
                    disabled={saving}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                      exam.isActive
                        ? 'bg-rose-900/60 hover:bg-rose-700 text-rose-200 border border-rose-700/50'
                        : 'bg-emerald-700 hover:bg-emerald-600 text-white'
                    }`}
                  >
                    {exam.isActive ? 'Pause Exam' : 'Activate Exam'}
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* 7. SIMS SUPPORT TICKETS */}
      {activeTab === 'support' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-black text-white">SIMS Portal Support Tickets</h3>
            <p className="text-xs text-slate-400">Respond to applicant and student support escalations</p>
          </div>
          {tickets.length === 0 ? (
            <div className="p-10 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-400">
              No SIMS support tickets logged yet.
            </div>
          ) : (
            <div className="space-y-3">
              {tickets
                .filter(t => !q || t.subject.toLowerCase().includes(q) || t.name.toLowerCase().includes(q))
                .map(t => (
                  <div key={t.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-emerald-400 font-bold">{t.id}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase text-[10px] font-bold">
                            {t.status}
                          </span>
                          <span className="text-slate-400">{t.category}</span>
                        </div>
                        <h4 className="text-sm font-black text-white mt-1">{t.subject}</h4>
                        <p className="text-slate-400">{t.name} ({t.email})</p>
                      </div>
                      <select
                        value={t.status}
                        onChange={e => handleUpdateTicket(t.id, e.target.value as any)}
                        className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <p className="text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">{t.message}</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write official administrative response..."
                        value={replyDrafts[t.id] || ''}
                        onChange={e => setReplyDrafts(prev => ({ ...prev, [t.id]: e.target.value }))}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                      />
                      <button
                        onClick={() => handleUpdateTicket(t.id, 'resolved')}
                        disabled={saving}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send & Resolve</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
