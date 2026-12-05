import React, { useState } from 'react';
import {
  DollarSign,
  Search,
  Plus,
  Edit,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  FileSpreadsheet,
  Receipt,
  Download
} from 'lucide-react';
import { FeeScheduleItem, Invoice, Payment } from '../../../../types';

interface FinanceCPanelViewProps {
  feeSchedules: FeeScheduleItem[];
  invoices: Invoice[];
  payments: Payment[];
  onRefresh: () => void;
}

export const FinanceCPanelView: React.FC<FinanceCPanelViewProps> = ({
  feeSchedules: propSchedules = [],
  invoices: propInvoices = [],
  payments: propPayments = [],
  onRefresh
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'schedules' | 'payments' | 'invoices'>('schedules');
  const [feeSchedules, setFeeSchedules] = useState<FeeScheduleItem[]>(propSchedules);
  const [editingFee, setEditingFee] = useState<FeeScheduleItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const totalCollected = propPayments
    .filter(p => p.status === 'successful' || (p.status as string) === 'success' || (p.status as string) === 'Verified')
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const totalInvoiced = propInvoices.reduce((acc, i) => acc + (i.totalAmount || i.amount || 0), 0);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const handleSaveFee = async (fee: FeeScheduleItem) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/finance/fee-schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feeSchedule: fee })
      });
      if (res.ok) {
        const d = await res.json();
        setFeeSchedules(d.feeSchedules);
        setEditingFee(null);
        showNotification('success', `Fee schedule "${fee.title || fee.programmeName || fee.category}" updated!`);
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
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

      {/* Finance Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Remita Collections</span>
          <div className="text-3xl font-black text-emerald-400 mt-2 font-mono">
            ₦{totalCollected.toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 mt-1">Verified via college bursary ledger</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Invoiced Demand</span>
          <div className="text-3xl font-black text-white mt-2 font-mono">
            ₦{totalInvoiced.toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 mt-1">Tuition, acceptance & exam levies</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Fee Schedules</span>
          <div className="text-3xl font-black text-teal-400 mt-2 font-mono">
            {feeSchedules.length} Items
          </div>
          <p className="text-xs text-slate-500 mt-1">Compulsory & optional institutional levies</p>
        </div>
      </div>

      {/* Subtabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('schedules')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'schedules'
                ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Institutional Fee Schedules</span>
          </button>

          <button
            onClick={() => setActiveSubTab('payments')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'payments'
                ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Remita Transactions ({propPayments.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('invoices')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'invoices'
                ? 'bg-emerald-700 text-white shadow-md shadow-emerald-950'
                : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Student Invoices ({propInvoices.length})</span>
          </button>
        </div>

        {activeSubTab === 'schedules' && (
          <button
            onClick={() => {
              setEditingFee({
                id: `fee-${Date.now()}`,
                title: '',
                category: 'Tuition',
                amount: 150000,
                academicSession: '2025/2026',
                semester: 1,
                level: 100,
                isCompulsory: true,
                description: '',
                applicableProgrammeIds: ['all']
              });
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Fee Schedule</span>
          </button>
        )}
      </div>

      {/* Fee Editor Modal */}
      {editingFee && (
        <div className="p-5 rounded-2xl bg-slate-900 border-2 border-emerald-500/50 shadow-2xl space-y-3 text-xs">
          <h4 className="text-sm font-black text-white">Configure Institutional Fee</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-slate-300 block mb-1">Fee Title</label>
              <input
                type="text"
                value={editingFee.title ?? ''}
                onChange={e => setEditingFee({ ...editingFee, title: e.target.value })}
                placeholder="e.g. Clinical Practicum & Posting Fee"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
              />
            </div>
            <div>
              <label className="text-slate-300 block mb-1">Amount (₦ NGN)</label>
              <input
                type="number"
                value={editingFee.amount ?? 0}
                onChange={e => setEditingFee({ ...editingFee, amount: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-slate-300 block mb-1">Category</label>
              <select
                value={editingFee.category ?? 'Tuition'}
                onChange={e => setEditingFee({ ...editingFee, category: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              >
                <option value="Tuition">Tuition Fee</option>
                <option value="Acceptance">Acceptance Fee</option>
                <option value="Clinical">Clinical Posting / Logbook</option>
                <option value="Hostel">Hostel Accommodation</option>
                <option value="Examination">Examination Fee</option>
                <option value="ICT">ICT & Portal Levy</option>
                <option value="Other">Other Institutional Dues</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingFee(null)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSaveFee(editingFee)}
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
            >
              Save Schedule
            </button>
          </div>
        </div>
      )}

      {/* Schedules Table */}
      {activeSubTab === 'schedules' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">Fee Schedule Item</th>
                <th className="p-4">Category</th>
                <th className="p-4">Level</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Compulsory</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {feeSchedules.map(fee => (
                <tr key={fee.id} className="hover:bg-slate-800/40">
                  <td className="p-4">
                    <div className="font-bold text-white text-sm">{fee.title}</div>
                    <div className="text-[11px] text-slate-400">{fee.description}</div>
                  </td>
                  <td className="p-4 font-mono text-teal-400">{fee.category}</td>
                  <td className="p-4">{fee.level} Level</td>
                  <td className="p-4 font-mono font-black text-emerald-400 text-sm">
                    ₦{fee.amount.toLocaleString()}
                  </td>
                  <td className="p-4">
                    {fee.isCompulsory ? (
                      <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold text-[10px]">
                        COMPULSORY
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-bold text-[10px]">
                        OPTIONAL
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setEditingFee(fee)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Payments Table */}
      {activeSubTab === 'payments' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">Remita RRR / Ref</th>
                <th className="p-4">Student / Payer</th>
                <th className="p-4">Purpose</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {propPayments.map(pmt => (
                <tr key={pmt.id} className="hover:bg-slate-800/40">
                  <td className="p-4 font-mono font-bold text-teal-400">
                    {pmt.transactionRef || pmt.transactionReference || pmt.id}
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-white">{pmt.studentName || pmt.studentId}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{pmt.studentId}</div>
                  </td>
                  <td className="p-4 text-slate-300">{pmt.purpose || pmt.invoiceTitle || 'Tuition & Levies'}</td>
                  <td className="p-4 font-mono font-bold text-emerald-400 text-sm">
                    ₦{(pmt.amount || 0).toLocaleString()}
                  </td>
                  <td className="p-4 text-slate-400 font-mono">
                    {new Date(pmt.paymentDate || pmt.paidAt || Date.now()).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] uppercase">
                      {pmt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
