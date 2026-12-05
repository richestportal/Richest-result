import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Clock,
  Tag,
  Search,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Share2,
  BookOpen,
  Calendar,
  User,
  ShieldCheck,
  Image as ImageIcon
} from 'lucide-react';
import { NewsArticle } from '../../../../types';

interface PostsCPanelViewProps {
  news: NewsArticle[];
  onRefresh: () => void;
  onOpenPublicSite?: () => void;
}

const CATEGORIES = ['Academic', 'Admission', 'Campus', 'Clinical', 'Announcement', 'Research', 'Student Affairs'];

const PRESET_IMAGES = [
  { label: 'NMCN Nursing Lab', url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80' },
  { label: 'Simulation Lab', url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&auto=format&fit=crop&q=80' },
  { label: 'Medical Research', url: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=800&auto=format&fit=crop&q=80' },
  { label: 'Clinical Theatre', url: 'https://images.unsplash.com/photo-1584467735815-f778f274e296?w=800&auto=format&fit=crop&q=80' },
  { label: 'Campus Graduation', url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80' }
];

export const PostsCPanelView: React.FC<PostsCPanelViewProps> = ({
  news: initialNews = [],
  onRefresh,
  onOpenPublicSite
}) => {
  const [posts, setPosts] = useState<NewsArticle[]>(initialNews);
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'unpublished' | 'archived' | 'trashed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Editor Modal
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<NewsArticle>>({});
  const [tagsInput, setTagsInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPermanentDelete, setIsPermanentDelete] = useState(false);

  // Preview Modal
  const [previewPost, setPreviewPost] = useState<NewsArticle | null>(null);

  // Notification Toast
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  // Filtered Posts
  const filteredPosts = posts.filter(post => {
    // Status filter
    const currentStatus = post.status || 'published';
    if (statusFilter !== 'all' && currentStatus !== statusFilter) return false;
    // Category filter
    if (categoryFilter !== 'all' && post.category !== categoryFilter) return false;
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (post.title || '').toLowerCase().includes(q);
      const matchSummary = (post.summary || '').toLowerCase().includes(q);
      const matchAuthor = (post.author || '').toLowerCase().includes(q);
      const matchTags = (post.tags || []).some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchSummary && !matchAuthor && !matchTags) return false;
    }
    return true;
  });

  // Calculate Metrics
  const totalCount = posts.length;
  const publishedCount = posts.filter(p => !p.status || p.status === 'published').length;
  const draftCount = posts.filter(p => p.status === 'draft').length;
  const archivedCount = posts.filter(p => p.status === 'archived').length;
  const trashedCount = posts.filter(p => p.status === 'trashed').length;
  const totalViews = posts.reduce((acc, p) => acc + (p.views || 0), 0);

  // Open Create Form
  const handleOpenCreate = () => {
    setEditingPost({
      id: `news-${Date.now()}`,
      title: '',
      slug: '',
      category: 'Academic',
      author: 'Office of Information & Protocol',
      publishDate: new Date().toISOString().split('T')[0],
      imageUrl: PRESET_IMAGES[0].url,
      isFeatured: false,
      status: 'published',
      tags: ['Health', 'RIGCHEST', 'Academics'],
      excerpt: '',
      content: '',
      seoTitle: '',
      seoDescription: '',
      views: 0
    });
    setTagsInput('Health, RIGCHEST, Academics');
    setIsEditorOpen(true);
  };

  // Open Edit Form
  const handleOpenEdit = (post: NewsArticle) => {
    setEditingPost({ ...post });
    setTagsInput((post.tags || []).join(', '));
    setIsEditorOpen(true);
  };

  // Generate Slug from Title
  const handleAutoSlug = (title: string) => {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setEditingPost(prev => ({ ...prev, slug }));
  };

  // Save Post (Create / Edit)
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost.title?.trim()) {
      showNotice('error', 'Post title is required');
      return;
    }

    setIsSaving(true);
    try {
      const parsedTags = tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

      const postPayload: NewsArticle = {
        id: editingPost.id || `news-${Date.now()}`,
        title: editingPost.title.trim(),
        slug: (editingPost.slug?.trim() || editingPost.title.trim())
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, ''),
        summary: editingPost.summary?.trim() || editingPost.excerpt?.trim() || (editingPost.content ? editingPost.content.slice(0, 180) + '...' : ''),
        content: editingPost.content?.trim() || '',
        category: (editingPost.category as any) || 'Academic',
        author: editingPost.author?.trim() || 'Director of Information & Protocol',
        publishDate: editingPost.publishDate || new Date().toISOString().split('T')[0],
        imageUrl: editingPost.imageUrl?.trim() || PRESET_IMAGES[0].url,
        isFeatured: Boolean(editingPost.isFeatured),
        status: editingPost.status || 'published',
        tags: parsedTags,
        excerpt: editingPost.excerpt?.trim() || editingPost.summary?.trim() || '',
        seoTitle: editingPost.seoTitle?.trim() || editingPost.title?.trim() || '',
        seoDescription: editingPost.seoDescription?.trim() || editingPost.summary?.trim() || '',
        lastUpdated: new Date().toISOString(),
        views: editingPost.views || 0,
        readingTimeMinutes: Math.max(1, Math.ceil((editingPost.content || '').split(/\s+/).length / 200))
      };

      const res = await fetch('/api/admin/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post: postPayload })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save post');
      }

      const data = await res.json();
      setPosts(data.news);
      setIsEditorOpen(false);
      showNotice('success', `Post "${postPayload.title}" saved successfully to database!`);
      onRefresh();
    } catch (err: any) {
      showNotice('error', err.message || 'Error occurred while saving');
    } finally {
      setIsSaving(false);
    }
  };

  // Change Publication Status
  const handleQuickStatusChange = async (post: NewsArticle, newStatus: 'published' | 'draft' | 'unpublished' | 'archived') => {
    try {
      const res = await fetch(`/api/admin/news/${post.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) throw new Error('Status update failed');
      const data = await res.json();
      setPosts(data.news);
      showNotice('success', `Post status changed to ${newStatus.toUpperCase()}`);
      onRefresh();
    } catch (err: any) {
      showNotice('error', err.message);
    }
  };

  // Delete Post (Soft or Permanent)
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const url = isPermanentDelete || deleteTarget.status === 'trashed'
        ? `/api/admin/news/${deleteTarget.id}?permanent=true`
        : `/api/admin/news/${deleteTarget.id}`;

      const res = await fetch(url, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      const data = await res.json();
      setPosts(data.news);
      showNotice('success', isPermanentDelete || deleteTarget.status === 'trashed' ? 'Post permanently deleted' : 'Post moved to Trash');
      setDeleteTarget(null);
      setIsPermanentDelete(false);
      onRefresh();
    } catch (err: any) {
      showNotice('error', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  // Restore Post from Trash / Archive
  const handleRestore = async (post: NewsArticle) => {
    try {
      const res = await fetch(`/api/admin/news/${post.id}/restore`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error('Restore failed');
      const data = await res.json();
      setPosts(data.news);
      showNotice('success', `Restored "${post.title}" to draft`);
      onRefresh();
    } catch (err: any) {
      showNotice('error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notice */}
      {notice && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-semibold shadow-xl transition-all ${
            notice.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border border-emerald-800'
              : 'bg-rose-950 text-rose-200 border border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Header & Metrics Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">Posts & News Articles Management</h2>
              <p className="text-xs text-slate-400">
                Author, schedule, edit, archive, and publish verified press releases and news to the public website.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenPublicSite && (
            <button
              onClick={onOpenPublicSite}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all border border-slate-700"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public News</span>
            </button>
          )}
          <button
            id="btn-create-new-post"
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-900/40 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Post</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Posts</span>
          <span className="text-xl font-black text-white">{totalCount}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Published (Live)</span>
          <span className="text-xl font-black text-emerald-400">{publishedCount}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Drafts</span>
          <span className="text-xl font-black text-amber-400">{draftCount}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">Archived</span>
          <span className="text-xl font-black text-purple-400">{archivedCount}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block">In Trash</span>
          <span className="text-xl font-black text-rose-400">{trashedCount}</span>
        </div>
      </div>

      {/* Filter Tabs & Search Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {(['all', 'published', 'draft', 'unpublished', 'archived', 'trashed'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap capitalize ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search & Category Filter */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery ?? ''}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={categoryFilter ?? 'all'}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Posts List */}
      {filteredPosts.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
          <FileText className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Posts Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {searchQuery || statusFilter !== 'all' || categoryFilter !== 'all'
              ? 'No articles match your active filters. Try resetting the search or category filters.'
              : 'There are currently no news articles in this section. Click "Create New Post" to author one.'}
          </p>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Post</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map(post => {
            const currentStatus = post.status || 'published';
            const isLive = currentStatus === 'published';

            return (
              <div
                key={post.id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
              >
                {/* Thumbnail & Title */}
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-slate-700 relative">
                    <img
                      src={post.imageUrl || PRESET_IMAGES[0].url}
                      alt={post.title}
                      className="w-full h-full object-cover"
                      onError={e => {
                        (e.target as HTMLImageElement).src = PRESET_IMAGES[0].url;
                      }}
                    />
                    {post.isFeatured && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-[8px] font-black text-slate-950 uppercase">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Status Badge */}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          currentStatus === 'published'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : currentStatus === 'draft'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : currentStatus === 'archived'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : currentStatus === 'trashed'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-slate-500/20 text-slate-300 border border-slate-500/30'
                        }`}
                      >
                        {currentStatus}
                      </span>

                      {/* Category Badge */}
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                        {post.category}
                      </span>

                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {post.publishDate}
                      </span>

                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {post.author}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-white group-hover:text-indigo-300 transition-colors">
                      {post.title}
                    </h4>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {post.excerpt || post.summary || post.content}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
                      <span>Slug: <code className="text-slate-400 font-mono">/news/{post.slug}</code></span>
                      <span>•</span>
                      <span>{post.views || 0} views</span>
                      {post.tags && post.tags.length > 0 && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            {post.tags.slice(0, 3).join(', ')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  {/* Preview Button */}
                  <button
                    onClick={() => setPreviewPost(post)}
                    title="Preview Post as it appears publicly"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {/* Edit Button */}
                  <button
                    onClick={() => handleOpenEdit(post)}
                    title="Edit Post"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-all"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  {/* Status Toggle Dropdown / Buttons */}
                  {currentStatus !== 'trashed' ? (
                    <>
                      {isLive ? (
                        <button
                          onClick={() => handleQuickStatusChange(post, 'unpublished')}
                          title="Unpublish post from public website"
                          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-amber-600/30 text-slate-300 hover:text-amber-300 text-xs font-semibold transition-all border border-slate-700"
                        >
                          Unpublish
                        </button>
                      ) : (
                        <button
                          onClick={() => handleQuickStatusChange(post, 'published')}
                          title="Publish post to public website"
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white text-xs font-bold transition-all border border-emerald-500/30"
                        >
                          Publish
                        </button>
                      )}

                      {/* Delete to Trash */}
                      <button
                        onClick={() => {
                          setDeleteTarget(post);
                          setIsPermanentDelete(false);
                        }}
                        title="Move to Trash"
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Restore from Trash */}
                      <button
                        onClick={() => handleRestore(post)}
                        title="Restore post to drafts"
                        className="px-2.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white text-xs font-bold flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore</span>
                      </button>

                      {/* Permanent Delete */}
                      <button
                        onClick={() => {
                          setDeleteTarget(post);
                          setIsPermanentDelete(true);
                        }}
                        title="Permanently Delete Post"
                        className="p-2 rounded-xl bg-rose-950 hover:bg-rose-600 text-rose-300 hover:text-white transition-all border border-rose-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Post Editor Modal (Create / Edit) */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-white">
                  {editingPost.id && posts.some(p => p.id === editingPost.id) ? 'Edit Post / Article' : 'Create New Post / Article'}
                </h3>
                <p className="text-slate-400">Fill in the fields below to author a verified press release or news item.</p>
              </div>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePost} className="space-y-4">
              {/* Row 1: Title & Slug */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-slate-300 font-bold mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RGCHST Secures Full Statutory NMCN Accreditation"
                    value={editingPost.title ?? ''}
                    onChange={e => {
                      const val = e.target.value;
                      setEditingPost(prev => ({ ...prev, title: val }));
                      if (!editingPost.slug || editingPost.slug === '') {
                        handleAutoSlug(val);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300 font-bold">URL Slug *</label>
                    <button
                      type="button"
                      onClick={() => handleAutoSlug(editingPost.title || '')}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                    >
                      Generate Slug
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. rgchst-secures-nmcn-accreditation"
                    value={editingPost.slug ?? ''}
                    onChange={e => setEditingPost(prev => ({ ...prev, slug: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono text-[11px] focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Category, Author, Publish Date, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Category</label>
                  <select
                    value={editingPost.category ?? 'Academic'}
                    onChange={e => setEditingPost(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Author / Office</label>
                  <input
                    type="text"
                    value={editingPost.author ?? ''}
                    onChange={e => setEditingPost(prev => ({ ...prev, author: e.target.value }))}
                    placeholder="e.g. Directorate of Information"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Publish Date</label>
                  <input
                    type="date"
                    value={editingPost.publishDate ?? ''}
                    onChange={e => setEditingPost(prev => ({ ...prev, publishDate: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Publication Status</label>
                  <select
                    value={editingPost.status ?? 'published'}
                    onChange={e => setEditingPost(prev => ({ ...prev, status: e.target.value as any }))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="published">Published (Live)</option>
                    <option value="draft">Draft (Private)</option>
                    <option value="unpublished">Unpublished</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Featured Image with Presets */}
              <div className="space-y-2">
                <label className="block text-slate-300 font-bold">Featured Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://..."
                    value={editingPost.imageUrl ?? ''}
                    onChange={e => setEditingPost(prev => ({ ...prev, imageUrl: e.target.value }))}
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Preset image suggestions */}
                <div className="flex items-center gap-2 overflow-x-auto pt-1">
                  <span className="text-[10px] text-slate-500 shrink-0">Preset Photos:</span>
                  {PRESET_IMAGES.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEditingPost(prev => ({ ...prev, imageUrl: img.url }))}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] whitespace-nowrap transition-colors"
                    >
                      {img.label}
                    </button>
                  ))}
                </div>

                {editingPost.imageUrl && (
                  <div className="w-full h-32 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 relative mt-2">
                    <img
                      src={editingPost.imageUrl}
                      alt="Featured Preview"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-white text-[10px]">
                      Current Thumbnail
                    </span>
                  </div>
                )}
              </div>

              {/* Row 4: Summary / Excerpt */}
              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Summary / Excerpt (Displayed in news cards & SEO meta description)
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief 1-2 sentence lead summary..."
                  value={editingPost.summary ?? ''}
                  onChange={e => setEditingPost(prev => ({ ...prev, summary: e.target.value, excerpt: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-indigo-500 focus:outline-none leading-relaxed"
                />
              </div>

              {/* Row 5: Full Article Content */}
              <div>
                <label className="block text-slate-300 font-bold mb-1">Full Article Content *</label>
                <textarea
                  rows={7}
                  required
                  placeholder="Write the full body text of the article or circular..."
                  value={editingPost.content ?? ''}
                  onChange={e => setEditingPost(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-indigo-500 focus:outline-none leading-relaxed font-sans"
                />
              </div>

              {/* Row 6: Featured Toggle & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Accreditation, NMCN, Nursing, 2025"
                    value={tagsInput ?? ''}
                    onChange={e => setTagsInput(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPost.isFeatured)}
                      onChange={e => setEditingPost(prev => ({ ...prev, isFeatured: e.target.checked }))}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-800"
                    />
                    <span className="text-slate-200 font-bold">Featured Article (Pin to homepage carousel)</span>
                  </label>
                </div>
              </div>

              {/* Row 7: SEO Meta fields */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">
                  Search Engine Optimization (SEO) Metadata
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 text-[10px] mb-0.5">SEO Title (Browser Tab Title)</label>
                    <input
                      type="text"
                      placeholder="Leave blank to use Article Title"
                      value={editingPost.seoTitle ?? ''}
                      onChange={e => setEditingPost(prev => ({ ...prev, seoTitle: e.target.value }))}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[10px] mb-0.5">SEO Meta Description</label>
                    <input
                      type="text"
                      placeholder="Leave blank to use Excerpt"
                      value={editingPost.seoDescription ?? ''}
                      onChange={e => setEditingPost(prev => ({ ...prev, seoDescription: e.target.value }))}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-950"
                >
                  {isSaving ? (
                    <span>Saving...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{editingPost.id && posts.some(p => p.id === editingPost.id) ? 'Save Changes' : 'Create Post'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-rose-900/50 rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-3 bg-rose-500/10 rounded-full">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">
                  {isPermanentDelete || deleteTarget.status === 'trashed'
                    ? 'Permanently Delete Post?'
                    : 'Move Post to Trash?'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isPermanentDelete || deleteTarget.status === 'trashed'
                    ? 'This action CANNOT be undone. The post will be removed permanently from the database.'
                    : 'The post will be unpublished and moved to the Trash bin where you can restore it at any time.'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
              <span className="font-bold block text-white">{deleteTarget.title}</span>
              <span className="text-[11px] text-slate-500">Slug: /news/{deleteTarget.slug}</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setIsPermanentDelete(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-rose-950"
              >
                {isDeleting ? 'Deleting...' : isPermanentDelete || deleteTarget.status === 'trashed' ? 'Permanently Delete' : 'Move to Trash'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post Preview Modal (Exact Public View Simulation) */}
      {previewPost && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
            {/* Header / Close */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  Public Preview
                </span>
                <span className="text-xs text-slate-500 font-mono">/news/{previewPost.slug}</span>
              </div>
              <button
                onClick={() => setPreviewPost(null)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Article Simulation */}
            <article className="space-y-5">
              {/* Category & Date */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-black uppercase tracking-wider">
                  {previewPost.category}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  {previewPost.publishDate}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  {previewPost.author}
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  {previewPost.readingTimeMinutes || 3} min read
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-black text-white leading-tight">
                {previewPost.title}
              </h1>

              {/* Lead Summary */}
              {previewPost.summary && (
                <p className="text-base text-slate-300 font-medium leading-relaxed border-l-4 border-indigo-500 pl-4 py-1">
                  {previewPost.summary}
                </p>
              )}

              {/* Hero Image */}
              {previewPost.imageUrl && (
                <div className="w-full h-72 rounded-2xl overflow-hidden bg-slate-800 border border-slate-700">
                  <img
                    src={previewPost.imageUrl}
                    alt={previewPost.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Main Body */}
              <div className="text-sm text-slate-200 leading-loose space-y-4 whitespace-pre-line font-sans">
                {previewPost.content}
              </div>

              {/* Tags */}
              {previewPost.tags && previewPost.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800">
                  <span className="text-xs text-slate-400 font-bold">Related Tags:</span>
                  {previewPost.tags.map((tag, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Institutional Sign-off */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>Officially Verified Public Release — Hajiya Rakiya Gerawa College of Health Sciences & Tech, Kano</span>
                </div>
              </div>
            </article>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewPost(null)}
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
