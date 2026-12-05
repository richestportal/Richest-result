import React, { useState } from 'react';
import {
  UserPlus,
  Search,
  CheckCircle2,
  XCircle,
  FileCheck,
  Award,
  Clock,
  Printer,
  Eye,
  AlertCircle
} from 'lucide-react';
import { Applicant } from '../../../../types';

interface AdmissionsCPanelViewProps {
  applicants: Applicant[];
  onRefresh: () => void;
  onOpenLetter?: (applicant: Applicant) => void;
}

export const AdmissionsCPanelView: React.FC<AdmissionsCPanelViewProps> = ({
  applicants: propApplicants = [],
  onRefresh,
  onOpenLetter
}) => {
  const [applicants, setApplicants] = useState<Applicant[]>(propApplicants);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);

  const filtered = applicants.filter(a => {
    const matchesSearch =
      !search ||
      a.fullName.toLowerCase().includes(search.toLowerCase()) ||
      a.applicationNumber.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || a.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (appId: string, newStatus: 'admitted' | 'rejected' | 'under_review') => {
    try {
      const res = await fetch(`/api/admin/admissions/${appId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setApplicants(applicants.map(a => a.id === appId ? { ...a, status: newStatus } : a));
        if (selectedApplicant?.id === appId) {
          setSelectedApplicant({ ...selectedApplicant, status: newStatus });
        }
        alert(`Application status updated to ${newStatus}`);
        onRefresh();
      }
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-indigo-400" />
            Admissions Desk & Applicant Dossiers
          </h3>
          <p className="text-xs text-slate-400">Total Applicants for 2025/2026 Session: {applicants.length}</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="admitted">Admitted</option>
            <option value="under_review">Under Review</option>
            <option value="submitted">Submitted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search applicants by name, app number, or email..."
          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500"
        />
      </div>

      {/* Selected Applicant Modal / Inspector */}
      {selectedApplicant && (
        <div className="p-6 rounded-2xl bg-slate-900 border-2 border-indigo-500/50 shadow-2xl space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="font-mono text-indigo-400 text-xs font-bold">{selectedApplicant.applicationNumber}</div>
              <h4 className="text-sm font-black text-white">{selectedApplicant.fullName}</h4>
            </div>
            <button onClick={() => setSelectedApplicant(null)} className="text-slate-400 hover:text-white">✕</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[10px] uppercase">First Choice Programme</span>
              <span className="text-white font-bold">{selectedApplicant.firstChoice || selectedApplicant.programmeId}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[10px] uppercase">Contact Phone & Email</span>
              <span className="text-white font-medium">{selectedApplicant.phone}</span>
              <div className="text-slate-400 text-[11px]">{selectedApplicant.email}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 block text-[10px] uppercase">State & L.G.A</span>
              <span className="text-white font-bold">{selectedApplicant.stateOfOrigin || 'N/A'}, {selectedApplicant.lga || 'N/A'}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleUpdateStatus(selectedApplicant.id, 'admitted')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Grant Official Admission</span>
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedApplicant.id, 'rejected')}
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                <span>Decline Application</span>
              </button>

              <button
                onClick={() => handleUpdateStatus(selectedApplicant.id, 'under_review')}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
              >
                Set Under Review
              </button>
            </div>

            {selectedApplicant.status?.toLowerCase() === 'admitted' && onOpenLetter && (
              <button
                onClick={() => onOpenLetter(selectedApplicant)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-1.5 shadow-md shadow-purple-950"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Admission Letter</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Applicants Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-4">App No / Applicant</th>
              <th className="p-4">Programme Applied</th>
              <th className="p-4">State & Origin</th>
              <th className="p-4">Submission Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map(app => (
              <tr key={app.id} className="hover:bg-slate-800/40">
                <td className="p-4">
                  <div className="font-mono font-bold text-indigo-400">{app.applicationNumber}</div>
                  <div className="font-bold text-white text-sm">{app.fullName}</div>
                  <div className="text-[11px] text-slate-400">{app.email}</div>
                </td>
                <td className="p-4">
                  <div className="text-white font-semibold">{app.firstChoice || app.programmeId}</div>
                  <div className="text-[10px] text-slate-400">2nd: {app.secondChoice || 'N/A'}</div>
                </td>
                <td className="p-4 text-slate-300">{app.stateOfOrigin}</td>
                <td className="p-4 text-slate-400 font-mono">
                  {app.submittedAt || app.createdAt ? new Date(app.submittedAt || app.createdAt).toLocaleDateString() : 'Pending'}
                </td>
                <td className="p-4">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      app.status?.toLowerCase() === 'admitted'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : app.status?.toLowerCase() === 'rejected'
                        ? 'bg-rose-500/20 text-rose-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {app.status}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => setSelectedApplicant(app)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white font-bold text-xs transition-colors"
                  >
                    Review Dossier
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
