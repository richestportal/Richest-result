import React, { useState } from 'react';
import {
  Megaphone,
  Plus,
  Edit,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Radio,
  FileText,
  Calendar,
  Sparkles
} from 'lucide-react';
import { AnnouncementItem, NewsArticle } from '../../../../types';
import { PostsCPanelView } from './PostsCPanelView';

interface AnnouncementsCPanelViewProps {
  announcements: AnnouncementItem[];
  news: NewsArticle[];
  onRefresh: () => void;
  onOpenPublicSite?: () => void;
}

export const AnnouncementsCPanelView: React.FC<AnnouncementsCPanelViewProps> = ({
  announcements: propAnnouncements = [],
  news: propNews = [],
  onRefresh,
  onOpenPublicSite
}) => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(propAnnouncements);
  const [news, setNews] = useState<NewsArticle[]>(propNews);
  const [activeTab, setActiveTab] = useState<'ticker' | 'news'>('ticker');

  // Sync state if props change
  React.useEffect(() => {
    setAnnouncements(propAnnouncements);
  }, [propAnnouncements]);

  React.useEffect(() => {
    setNews(propNews);
  }, [propNews]);

  const [editingAnnounce, setEditingAnnounce] = useState<AnnouncementItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const handleSaveAnnouncement = async (item: AnnouncementItem) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ announcement: item })
      });
      if (res.ok) {
        const d = await res.json();
        setAnnouncements(d.announcements);
        setEditingAnnounce(null);
        showNotification('success', 'Announcement circular published!');
        window.dispatchEvent(new CustomEvent('rigchest:cpanel-updated'));
        onRefresh();
      } else {
        const err = await res.json();
        throw new Error(err.error || 'Failed to publish');
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, { method: 'DELETE' });
      if (res.ok) {
        const d = await res.json();
        setAnnouncements(d.announcements);
        setConfirmDeleteId(null);
        showNotification('success', 'Circular deleted successfully');
        window.dispatchEvent(new CustomEvent('rigchest:cpanel-updated'));
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setDeletingId(null);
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

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('ticker')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'ticker'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Live Ticker Circulars ({announcements.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('news')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'news'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>News & Press Releases ({news.length})</span>
          </button>
        </div>

        {activeTab === 'ticker' && (
          <button
            onClick={() => {
              setEditingAnnounce({
                id: `ann-${Date.now()}`,
                title: '',
                message: '',
                content: '',
                priority: 'high',
                targetAudience: 'all',
                audience: 'All',
                date: new Date().toISOString(),
                publishedAt: new Date().toISOString(),
                isActive: true
              });
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Broadcast Circular</span>
          </button>
        )}
      </div>

      {/* Sub-view switcher */}
      {activeTab === 'news' ? (
        <PostsCPanelView
          news={news}
          onRefresh={onRefresh}
          onOpenPublicSite={onOpenPublicSite}
        />
      ) : (
        <>
          {/* Editor Modal */}
          {editingAnnounce && (
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-amber-500/50 shadow-2xl space-y-3 text-xs">
              <h4 className="text-sm font-black text-white">Broadcast Administrative Circular</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-slate-300 block mb-1">Headline / Circular Title</label>
                  <input
                    type="text"
                    value={editingAnnounce.title ?? ''}
                    onChange={e => setEditingAnnounce({ ...editingAnnounce, title: e.target.value })}
                    placeholder="e.g. COMMENCEMENT OF 2025/2026 SEMESTER EXAMINATIONS"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Priority Alert Level</label>
                  <select
                    value={editingAnnounce.priority ?? 'normal'}
                    onChange={e => setEditingAnnounce({ ...editingAnnounce, priority: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                  >
                    <option value="normal">Normal Notification</option>
                    <option value="high">High Urgency</option>
                    <option value="urgent">Urgent / Emergency Broadcast</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="text-slate-300 block mb-1">Circular Content / Bulletin Body</label>
                  <textarea
                    rows={4}
                    value={editingAnnounce.message || editingAnnounce.content || ''}
                    onChange={e => setEditingAnnounce({ ...editingAnnounce, message: e.target.value, content: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingAnnounce(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveAnnouncement(editingAnnounce)}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold"
                >
                  {saving ? 'Broadcasting...' : 'Broadcast Live'}
                </button>
              </div>
            </div>
          )}

          {/* Announcements List */}
          <div className="space-y-3">
            {announcements.map(item => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        item.priority === 'urgent'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse'
                          : item.priority === 'high'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-blue-500/20 text-blue-400'
                      }`}
                    >
                      {item.priority}
                    </span>
                    <span className="text-slate-500 text-xs font-mono">
                      {new Date(item.publishedAt || item.date || Date.now()).toLocaleString()}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-white">{item.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.message || item.content}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setEditingAnnounce(item)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-600 text-slate-300 hover:text-white"
                    title="Edit Circular"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  {confirmDeleteId === item.id ? (
                    <span className="inline-flex items-center gap-1">
                      <button
                        onClick={() => handleDeleteAnnouncement(item.id)}
                        disabled={deletingId === item.id}
                        className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold"
                      >
                        {deletingId === item.id ? 'Deleting...' : 'Confirm'}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[10px] font-bold"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(item.id)}
                      disabled={deletingId === item.id}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white"
                      title="Delete Circular"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
