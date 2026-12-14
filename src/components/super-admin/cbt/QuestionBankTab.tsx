import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X,
  Image as ImageIcon,
  RefreshCw
} from 'lucide-react';
import {
  CBTOverviewPayload,
  CBTQuestionBankItem,
  CBTQuestionImportRow
} from '../types';

interface QuestionBankTabProps {
  lookups: CBTOverviewPayload['lookups'];
  onDataChanged: () => void;
}

export const QuestionBankTab: React.FC<QuestionBankTabProps> = ({ lookups, onDataChanged }) => {
  const [questions, setQuestions] = useState<CBTQuestionBankItem[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [courseId, setCourseId] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Create / Edit Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CBTQuestionBankItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [qText, setQText] = useState('');
  const [qType, setQType] = useState<'multiple_choice' | 'true_false' | 'theory'>('multiple_choice');
  const [options, setOptions] = useState<string[]>(['', '', '', '']);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [expectedGuide, setExpectedGuide] = useState('');
  const [explanation, setExplanation] = useState('');
  const [marks, setMarks] = useState(1);
  const [qCourseId, setQCourseId] = useState('');
  const [qLevel, setQLevel] = useState(100);
  const [qTopic, setQTopic] = useState('General');
  const [qDifficulty, setQDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [qImageUrl, setQImageUrl] = useState('');

  // Preview Modal
  const [previewItem, setPreviewItem] = useState<CBTQuestionBankItem | null>(null);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<CBTQuestionBankItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Import Modal
  const [importOpen, setImportOpen] = useState(false);
  const [importFileName, setImportFileName] = useState('');
  const [importPreview, setImportPreview] = useState<{
    summary: { totalRows: number; validCount: number; duplicateCount: number; errorCount: number };
    rows: CBTQuestionImportRow[];
  } | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (courseId !== 'all') params.set('courseId', courseId);
      if (levelFilter !== 'all') params.set('level', levelFilter);
      if (topicFilter !== 'all') params.set('topic', topicFilter);
      if (typeFilter !== 'all') params.set('questionType', typeFilter);

      const res = await fetch(`/api/super-admin/cbt/questions?${params.toString()}`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to load question bank.');
      setQuestions(data.questions || []);
      setTopics(data.topics || []);
    } catch (err: any) {
      setError(err?.message || 'Unable to load question bank.');
    } finally {
      setLoading(false);
    }
  }, [search, courseId, levelFilter, topicFilter, typeFilter]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const openCreateModal = () => {
    setEditingItem(null);
    setQText('');
    setQType('multiple_choice');
    setOptions(['', '', '', '']);
    setCorrectIdx(0);
    setExpectedGuide('');
    setExplanation('');
    setMarks(1);
    setQCourseId(lookups.courses[0]?.id || '');
    setQLevel(lookups.courses[0]?.level || 100);
    setQTopic('General');
    setQDifficulty('medium');
    setQImageUrl('');
    setFormError(null);
    setEditorOpen(true);
  };

  const openEditModal = (item: CBTQuestionBankItem) => {
    setEditingItem(item);
    setQText(item.questionText);
    setQType(item.questionType || 'multiple_choice');
    const padded = item.options?.length ? [...item.options] : ['', '', '', ''];
    while (padded.length < 2) padded.push('');
    setOptions(padded);
    setCorrectIdx(Math.max(0, item.correctOptionIndex ?? 0));
    setExpectedGuide(item.expectedAnswerGuide || '');
    setExplanation(item.explanation || '');
    setMarks(item.marks || 1);
    setQCourseId(item.courseId || lookups.courses[0]?.id || '');
    setQLevel(item.level || 100);
    setQTopic(item.topic || 'General');
    setQDifficulty(item.difficulty || 'medium');
    setQImageUrl(item.imageUrl || '');
    setFormError(null);
    setEditorOpen(true);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 600 * 1024) {
      setFormError('Image file must be smaller than 600 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setQImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const course = lookups.courses.find((c) => c.id === qCourseId);
      const payload = {
        questionText: qText,
        questionType: qType,
        options: qType === 'multiple_choice' ? options.map((o) => o.trim()).filter(Boolean) : undefined,
        correctOptionIndex: qType === 'theory' ? -1 : correctIdx,
        expectedAnswerGuide: qType === 'theory' ? expectedGuide : undefined,
        explanation,
        marks,
        courseId: qCourseId || undefined,
        departmentId: course?.departmentId,
        level: qLevel,
        topic: qTopic,
        difficulty: qDifficulty,
        imageUrl: qImageUrl
      };

      const url = editingItem
        ? `/api/super-admin/cbt/questions/${editingItem.id}`
        : '/api/super-admin/cbt/questions';
      const method = editingItem ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Unable to save question.');

      setEditorOpen(false);
      setNotice(editingItem ? 'Question updated in Question Bank.' : 'New question added to Question Bank.');
      loadQuestions();
      onDataChanged();
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save question.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/super-admin/cbt/questions/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ confirmed: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Unable to delete question.');
      setDeleteTarget(null);
      setNotice('Question removed from Question Bank.');
      loadQuestions();
      onDataChanged();
    } catch (err: any) {
      setDeleteError(err?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  };

  const handleImportFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportFileName(file.name);
    setImportPreview(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/super-admin/cbt/questions/import/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            fileName: file.name,
            fileContentBase64: reader.result
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Validation failed.');
        setImportPreview({ summary: data.summary, rows: data.rows });
      } catch (err: any) {
        setImportError(err?.message || 'Unable to parse uploaded question file.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCommitImport = async () => {
    if (!importPreview) return;
    setImporting(true);
    setImportError(null);
    try {
      const res = await fetch('/api/super-admin/cbt/questions/import/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          confirmed: true,
          fileName: importFileName,
          rows: importPreview.rows
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Import commit failed.');
      setImportOpen(false);
      setImportPreview(null);
      setNotice(`Imported ${data.importedCount} question(s) successfully (${data.skippedCount} skipped).`);
      loadQuestions();
      onDataChanged();
    } catch (err: any) {
      setImportError(err?.message || 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="text-emerald-700 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Action & Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Question Bank Control Centre</h3>
            <p className="text-xs text-slate-500">
              Manage Multiple Choice (A–E), True/False, and Theory questions organized by course, topic, and level.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/super-admin/cbt/questions/export?format=csv&courseId=${encodeURIComponent(courseId)}`}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </a>
            <a
              href={`/api/super-admin/cbt/questions/export?format=xlsx&courseId=${encodeURIComponent(courseId)}`}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Export Excel
            </a>
            <button
              type="button"
              onClick={() => {
                setImportPreview(null);
                setImportError(null);
                setImportOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Import Bank
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-3.5 py-1.5 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Question
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question text or topic..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Courses</option>
            {lookups.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Levels</option>
            {lookups.levels.map((l) => (
              <option key={l.level} value={String(l.level)}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="all">All Question Types</option>
            <option value="multiple_choice">Multiple Choice</option>
            <option value="true_false">True / False</option>
            <option value="theory">Theory / Essay</option>
          </select>
        </div>
      </div>

      {/* Questions Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-emerald-700" /> Loading Question Bank...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-xs text-rose-700 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        ) : questions.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">No Questions Match Your Filters</p>
            <p className="text-xs text-slate-500">Add a new question or clear active filters to view stored bank items.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Question</th>
                  <th className="px-4 py-3">Course & Level</th>
                  <th className="px-4 py-3">Topic</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Marks</th>
                  <th className="px-4 py-3 text-right">Exams</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {questions.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 max-w-md">
                      <p className="font-medium text-slate-900 line-clamp-2">{q.questionText}</p>
                      {q.imageUrl && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded mt-1">
                          <ImageIcon className="w-3 h-3" /> Visual Attached
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-mono font-semibold text-slate-900">{q.courseCode || 'GEN'}</span>
                      <span className="text-slate-500 ml-1.5 tabular-nums">{q.level || 100}L</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{q.topic || 'General'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded border border-slate-200 bg-slate-100 text-slate-700 text-[11px] font-medium">
                        {q.questionType === 'true_false'
                          ? 'True/False'
                          : q.questionType === 'theory'
                            ? 'Theory'
                            : 'MCQ'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900">{q.marks}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-600">{q.linkedExamsCount || 0}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(q)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Preview Question"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(q)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                          title="Edit Question"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(q);
                          }}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete Question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Question Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveQuestion}
            className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-bold text-slate-900">
                {editingItem ? 'Edit Question Bank Item' : 'Add Question to Bank'}
              </h4>
              <button type="button" onClick={() => setEditorOpen(false)} className="text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Question Type</label>
                <select
                  value={qType}
                  onChange={(e) => {
                    const nextType = e.target.value as 'multiple_choice' | 'true_false' | 'theory';
                    setQType(nextType);
                    if (nextType === 'true_false') setCorrectIdx(0);
                  }}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="multiple_choice">Multiple Choice (A–E)</option>
                  <option value="true_false">True / False</option>
                  <option value="theory">Theory / Written</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
                <select
                  value={qCourseId}
                  onChange={(e) => {
                    setQCourseId(e.target.value);
                    const c = lookups.courses.find((item) => item.id === e.target.value);
                    if (c) setQLevel(c.level);
                  }}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {lookups.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Level</label>
                  <select
                    value={qLevel}
                    onChange={(e) => setQLevel(Number(e.target.value))}
                    className="w-full px-2 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    {lookups.levels.map((l) => (
                      <option key={l.level} value={l.level}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Marks</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={marks}
                    onChange={(e) => setMarks(Number(e.target.value) || 1)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Topic / Module</label>
                <input
                  type="text"
                  value={qTopic}
                  onChange={(e) => setQTopic(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Question Prompt</label>
              <textarea
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                required
                placeholder="Enter examination question clearly..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            {qType === 'multiple_choice' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Answer Options (Select Correct Option)</label>
                  {options.length < 5 && (
                    <button
                      type="button"
                      onClick={() => setOptions([...options, ''])}
                      className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
                    >
                      + Add Option E
                    </button>
                  )}
                </div>
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOpt"
                      checked={correctIdx === idx}
                      onChange={() => setCorrectIdx(idx)}
                      className="accent-emerald-700"
                    />
                    <span className="w-6 text-xs font-bold text-slate-600">{String.fromCharCode(65 + idx)}.</span>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const copy = [...options];
                        copy[idx] = e.target.value;
                        setOptions(copy);
                      }}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = options.filter((_, i) => i !== idx);
                          setOptions(next);
                          if (correctIdx >= next.length) setCorrectIdx(0);
                        }}
                        className="text-xs text-slate-400 hover:text-rose-600 px-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {qType === 'true_false' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Correct Boolean Answer</label>
                <div className="flex gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="radio"
                      checked={correctIdx === 0}
                      onChange={() => setCorrectIdx(0)}
                      className="accent-emerald-700"
                    />
                    True
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="radio"
                      checked={correctIdx === 1}
                      onChange={() => setCorrectIdx(1)}
                      className="accent-emerald-700"
                    />
                    False
                  </label>
                </div>
              </div>
            )}

            {qType === 'theory' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Answer / Marking Guide</label>
                <textarea
                  rows={3}
                  value={expectedGuide}
                  onChange={(e) => setExpectedGuide(e.target.value)}
                  placeholder="Enter key clinical points or marking guide for theory grading..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rationale / Explanation (Hidden from candidate)</label>
                <input
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Optional post-release feedback note"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Optional Question Diagram (URL or Upload)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={qImageUrl.startsWith('data:') ? '(Uploaded Image Attached)' : qImageUrl}
                    onChange={(e) => setQImageUrl(e.target.value)}
                    placeholder="https://... or upload image"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <label className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                    Upload
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleImageFileChange} />
                  </label>
                  {qImageUrl && (
                    <button type="button" onClick={() => setQImageUrl('')} className="text-xs text-rose-600 cursor-pointer">
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Question'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Question Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[11px] font-mono font-bold text-emerald-800">{previewItem.courseCode || 'GEN'} • {previewItem.topic}</span>
                <h4 className="text-sm font-bold text-slate-900">Candidate & Staff Preview</h4>
              </div>
              <button type="button" onClick={() => setPreviewItem(null)} className="text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewItem.imageUrl && (
              <img src={previewItem.imageUrl} alt="Question aid" className="max-h-44 rounded-lg border border-slate-200 mx-auto object-contain" />
            )}
            <p className="text-sm font-semibold text-slate-900 leading-relaxed">{previewItem.questionText}</p>
            {previewItem.questionType === 'theory' ? (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <strong className="block text-slate-900 mb-1">Marking Guide:</strong>
                {previewItem.expectedAnswerGuide || 'No rubric specified.'}
              </div>
            ) : (
              <div className="space-y-2">
                {(previewItem.options || []).map((opt, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${
                      idx === previewItem.correctOptionIndex
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <span>
                      <strong className="mr-2">{String.fromCharCode(65 + idx)}.</strong>
                      {opt}
                    </span>
                    {idx === previewItem.correctOptionIndex && (
                      <span className="text-[10px] font-bold uppercase text-emerald-800">Answer Key</span>
                    )}
                  </div>
                ))}
              </div>
            )}
            {previewItem.explanation && (
              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <strong>Explanation:</strong> {previewItem.explanation}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl">
            <h4 className="text-base font-bold text-slate-900">Confirm Question Deletion</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete this question from the Question Bank? Questions attached to active or scheduled examinations are protected and cannot be deleted.
            </p>
            {deleteError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteQuestion}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'Checking...' : 'Delete Question'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Validated Import Modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">Import Validated Question Bank (CSV / Excel)</h4>
                <p className="text-xs text-slate-500">Download a template, upload your file, and confirm valid rows before saving.</p>
              </div>
              <button type="button" onClick={() => setImportOpen(false)} className="text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/api/super-admin/cbt/questions/template?format=csv"
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> CSV Template
              </a>
              <a
                href="/api/super-admin/cbt/questions/template?format=xlsx"
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Excel Template
              </a>
              <label className="px-3.5 py-1.5 rounded-lg bg-[#062E22] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Select CSV / XLSX File
                <input type="file" accept=".csv,.xlsx" className="hidden" onChange={handleImportFileUpload} />
              </label>
              {importFileName && <span className="text-xs font-mono text-slate-600">{importFileName}</span>}
            </div>

            {importError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{importError}</div>
            )}

            {importPreview && (
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-[11px] text-slate-500">Total Rows</p>
                    <p className="text-base font-bold tabular-nums text-slate-900">{importPreview.summary.totalRows}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                    <p className="text-[11px] text-emerald-700">Valid</p>
                    <p className="text-base font-bold tabular-nums text-emerald-900">{importPreview.summary.validCount}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                    <p className="text-[11px] text-amber-700">Duplicates</p>
                    <p className="text-base font-bold tabular-nums text-amber-900">{importPreview.summary.duplicateCount}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200">
                    <p className="text-[11px] text-rose-700">Errors</p>
                    <p className="text-base font-bold tabular-nums text-rose-900">{importPreview.summary.errorCount}</p>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg max-h-60 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase">
                      <tr>
                        <th className="px-3 py-2">Row</th>
                        <th className="px-3 py-2">Course</th>
                        <th className="px-3 py-2">Question</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {importPreview.rows.map((r) => (
                        <tr key={r.rowNumber}>
                          <td className="px-3 py-2 tabular-nums">{r.rowNumber}</td>
                          <td className="px-3 py-2 font-mono">{r.courseCode}</td>
                          <td className="px-3 py-2 max-w-xs truncate">{r.questionText}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                r.validationStatus === 'valid'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : r.validationStatus === 'duplicate'
                                    ? 'bg-amber-50 text-amber-800'
                                    : 'bg-rose-50 text-rose-800'
                              }`}
                            >
                              {r.validationStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setImportOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={importing || importPreview.summary.validCount === 0}
                    onClick={handleCommitImport}
                    className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {importing ? 'Importing...' : `Confirm & Import ${importPreview.summary.validCount} Valid Question(s)`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
