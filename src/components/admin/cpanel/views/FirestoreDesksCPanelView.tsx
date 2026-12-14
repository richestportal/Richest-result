import React, { useState, useEffect, useCallback } from 'react';
import {
  Database,
  Mail,
  Cpu,
  Award,
  Building2,
  RefreshCw,
  Copy,
  CheckCircle2,
  Download,
  Calendar,
  FileText,
  User,
  Search,
  AlertCircle
} from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../../../lib/firebase';

type DeskTab =
  | 'newsletter'
  | 'ict_tickets'
  | 'ict_appointments'
  | 'provost_appointments'
  | 'provost_memos'
  | 'director_consultations'
  | 'director_proposals';

interface FirestoreDesksCPanelViewProps {
  searchQuery?: string;
}

export const FirestoreDesksCPanelView: React.FC<FirestoreDesksCPanelViewProps> = ({
  searchQuery = ''
}) => {
  const [activeTab, setActiveTab] = useState<DeskTab>('newsletter');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [localFilter, setLocalFilter] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);

  const [dataMap, setDataMap] = useState<Record<DeskTab, any[]>>({
    newsletter: [],
    ict_tickets: [],
    ict_appointments: [],
    provost_appointments: [],
    provost_memos: [],
    director_consultations: [],
    director_proposals: []
  });

  const loadAllDesks = useCallback(async () => {
    setLoading(true);
    setError(null);
    const collections: Record<DeskTab, string> = {
      newsletter: 'newsletter_subscribers',
      ict_tickets: 'ict_helpdesk_tickets',
      ict_appointments: 'ict_officer_appointments',
      provost_appointments: 'provost_executive_appointments',
      provost_memos: 'provost_official_memorandums',
      director_consultations: 'director_consultations',
      director_proposals: 'director_proposals'
    };

    try {
      const results = await Promise.all(
        (Object.entries(collections) as [DeskTab, string][]).map(async ([key, colName]) => {
          try {
            const snap = await getDocs(collection(db, colName));
            const items: any[] = [];
            snap.forEach(d => items.push({ id: d.id, ...d.data() }));
            return [key, items] as [DeskTab, any[]];
          } catch (innerErr) {
            console.warn(`Firestore read warning on ${colName}:`, innerErr);
            return [key, [] as any[]] as [DeskTab, any[]];
          }
        })
      );

      const nextMap: Record<DeskTab, any[]> = { ...dataMap };
      results.forEach(([key, items]) => {
        nextMap[key] = items;
      });
      setDataMap(nextMap);
    } catch (err: any) {
      setError(err?.message || 'Unable to synchronize Cloud Firestore desk collections.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllDesks();
  }, [loadAllDesks]);

  const effectiveSearch = (localFilter || searchQuery || '').trim().toLowerCase();
  const activeRecords = dataMap[activeTab].filter(item => {
    if (!effectiveSearch) return true;
    return JSON.stringify(item).toLowerCase().includes(effectiveSearch);
  });

  const handleCopyNewsletterEmails = () => {
    const emails = dataMap.newsletter.map(s => s.email).filter(Boolean).join(', ');
    if (!emails) return;
    navigator.clipboard.writeText(emails);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 3000);
  };

  const handleExportCSV = () => {
    if (activeRecords.length === 0) return;
    const keys = Array.from(
      new Set(activeRecords.flatMap(r => Object.keys(r).filter(k => k !== 'timestamp')))
    );
    const escapeCsv = (val: any) => {
      const str = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };
    const csvRows = [keys.join(','), ...activeRecords.map(r => keys.map(k => escapeCsv(r[k])).join(','))];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rigchest_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: DeskTab; label: string; count: number; icon: React.ReactNode }[] = [
    { id: 'newsletter', label: 'Newsletter', count: dataMap.newsletter.length, icon: <Mail className="w-3.5 h-3.5" /> },
    { id: 'ict_tickets', label: 'ICT Tickets', count: dataMap.ict_tickets.length, icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'ict_appointments', label: 'ICT Bookings', count: dataMap.ict_appointments.length, icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'provost_appointments', label: 'Provost Audiences', count: dataMap.provost_appointments.length, icon: <Award className="w-3.5 h-3.5" /> },
    { id: 'provost_memos', label: 'Provost Memos', count: dataMap.provost_memos.length, icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'director_consultations', label: 'Director Consults', count: dataMap.director_consultations.length, icon: <Building2 className="w-3.5 h-3.5" /> },
    { id: 'director_proposals', label: 'Director Proposals', count: dataMap.director_proposals.length, icon: <Database className="w-3.5 h-3.5" /> }
  ];

  const totalCloudRecords = Object.values(dataMap).reduce((sum, list) => sum + list.length, 0);

  return (
    <div className="space-y-6">
      {/* Summary Header & Controls */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-black text-white">
              Cloud Firestore Executive & ICT Desks Registry
            </h2>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold tabular-nums">
              {totalCloudRecords} Live Cloud Records
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Unified view across Newsletter signups, ICT helpdesk & appointments, Provost Secretariat, and School Director Eng. Nuhu Bala&apos;s Directorate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localFilter}
              onChange={e => setLocalFilter(e.target.value)}
              placeholder="Filter cloud submissions..."
              className="pl-8 pr-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 w-52 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {activeTab === 'newsletter' && (
            <button
              onClick={handleCopyNewsletterEmails}
              disabled={dataMap.newsletter.length === 0}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-700 whitespace-nowrap disabled:opacity-50"
            >
              {copiedNotice ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedNotice ? 'Copied Emails' : 'Copy All Emails'}</span>
            </button>
          )}

          <button
            onClick={handleExportCSV}
            disabled={activeRecords.length === 0}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-700 whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={loadAllDesks}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Firestore</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950 text-rose-200 border border-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Collection Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
            <span className="px-1.5 py-0.5 rounded bg-black/25 text-[10px] tabular-nums">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Records List */}
      {loading ? (
        <div className="p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Querying Cloud Firestore collections...</p>
        </div>
      ) : activeRecords.length === 0 ? (
        <div className="p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-2">
          <Database className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm font-bold text-white">No Records in This Desk</p>
          <p className="text-xs text-slate-400">
            Submissions made on the live public website for this desk will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto shadow-xl">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800 text-[10px]">
              <tr>
                <th className="p-4">Reference / Sender</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Subject / Summary</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Logged Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {activeRecords.map(rec => {
                const primaryName =
                  rec.fullName || rec.senderName || rec.name || rec.email || rec.id;
                const refBadge =
                  rec.ticketId ||
                  rec.memorandumRef ||
                  rec.consultationRef ||
                  rec.proposalRef ||
                  rec.source ||
                  rec.id.slice(0, 10);
                const subject =
                  rec.title ||
                  rec.subject ||
                  rec.topic ||
                  rec.purpose ||
                  rec.agendaSummary ||
                  rec.category ||
                  'Newsletter Subscription';
                const detail =
                  rec.description ||
                  rec.content ||
                  rec.summary ||
                  rec.details ||
                  rec.organizationOrDept ||
                  rec.organizationOrUnit ||
                  rec.preferredDate ||
                  rec.institution ||
                  '';
                const loggedAt =
                  rec.subscribedAt || rec.createdAt || rec.bookedAt || rec.dispatchedAt;

                return (
                  <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors align-top">
                    <td className="p-4 space-y-1">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{primaryName}</span>
                      </div>
                      <div className="font-mono text-[10px] text-emerald-400">{refBadge}</div>
                    </td>
                    <td className="p-4 space-y-0.5 text-slate-300">
                      <div className="font-mono text-[11px]">{rec.email || rec.senderEmail || '—'}</div>
                      {(rec.phone || rec.senderPhone) && (
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {rec.phone || rec.senderPhone}
                        </div>
                      )}
                    </td>
                    <td className="p-4 max-w-md space-y-1">
                      <div className="font-semibold text-white">{subject}</div>
                      {detail && (
                        <div className="text-[11px] text-slate-400 line-clamp-2">{detail}</div>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold uppercase whitespace-nowrap">
                        {rec.status || 'Active'}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                      {loggedAt ? new Date(loggedAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
