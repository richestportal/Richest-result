import React, { useState } from 'react';
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  Download,
  Receipt,
  DollarSign,
  ShieldCheck,
  Building2,
  Calendar,
  ExternalLink,
  ChevronRight,
  Sparkles,
  QrCode,
  FileCheck,
  FileText,
  RefreshCw,
  Plus
} from 'lucide-react';
import { Student, PaymentTransaction, FeeCategoryItem } from '../../types';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { RemitaPaymentModal } from '../remita/RemitaPaymentModal';
import confetti from 'canvas-confetti';

interface FeeManagementLedgerProps {
  student: Student;
  programme?: any;
  department?: any;
  transactions?: PaymentTransaction[];
  onRefresh?: () => void;
}

const DEFAULT_FEE_ITEMS: FeeCategoryItem[] = [
  {
    id: 'fee-1',
    name: 'Tuition & Instructional Academic Fees',
    category: 'Tuition',
    amount: 140000,
    isCompulsory: true,
    dueDate: '2026-01-30',
    isPaid: true,
    receiptNo: 'RG-REC-2026-00192',
    paidDate: '2026-01-15',
    transactionRef: 'REM-2026-TXN-88192',
    rrrNumber: '2409-1829-3381',
    notes: 'Approved standard academic session tuition'
  },
  {
    id: 'fee-2',
    name: 'Hospital Clinical Ward Posting & Preceptorship Levy',
    category: 'Clinical & Hospital Levy',
    amount: 45000,
    isCompulsory: true,
    dueDate: '2026-02-15',
    isPaid: true,
    receiptNo: 'RG-REC-2026-00481',
    paidDate: '2026-02-10',
    transactionRef: 'REM-2026-TXN-99104',
    rrrNumber: '1904-8821-9920',
    notes: 'Clinical affiliations at AKTH and MMSH Kano'
  },
  {
    id: 'fee-3',
    name: 'Medical Science Laboratory Consumables & Reagents',
    category: 'Lab & Consumables',
    amount: 30000,
    isCompulsory: true,
    dueDate: '2026-02-15',
    isPaid: true,
    receiptNo: 'RG-REC-2026-00482',
    paidDate: '2026-02-10',
    transactionRef: 'REM-2026-TXN-99105',
    rrrNumber: '1904-8821-9921',
    notes: 'Practical anatomy models, reagents and slide sets'
  },
  {
    id: 'fee-4',
    name: 'ICT, E-Library & CBT Infrastructure Dues',
    category: 'ICT & CBT Infrastructure',
    amount: 25000,
    isCompulsory: true,
    dueDate: '2026-01-30',
    isPaid: true,
    receiptNo: 'RG-REC-2026-00193',
    paidDate: '2026-01-15',
    transactionRef: 'REM-2026-TXN-88193',
    rrrNumber: '2409-1829-3382',
    notes: 'Access to 12,000+ e-journals and CBT exam portals'
  },
  {
    id: 'fee-5',
    name: 'NMCN / Professional Council Indexing & Regulatory Dues',
    category: 'NMCN & Indexing',
    amount: 25000,
    isCompulsory: true,
    dueDate: '2026-01-30',
    isPaid: true,
    receiptNo: 'RG-REC-2026-00194',
    paidDate: '2026-01-15',
    transactionRef: 'REM-2026-TXN-88194',
    rrrNumber: '2409-1829-3383',
    notes: 'Official council indexing card and national registration'
  },
  {
    id: 'fee-6',
    name: 'Student Affairs, Smart ID Badge & College Handbook',
    category: 'Student Affairs & Dues',
    amount: 20000,
    isCompulsory: true,
    dueDate: '2026-01-30',
    isPaid: true,
    receiptNo: 'RG-REC-2026-00195',
    paidDate: '2026-01-15',
    transactionRef: 'REM-2026-TXN-88195',
    rrrNumber: '2409-1829-3384',
    notes: 'Includes NFC gate pass badge and student constitution'
  }
];

export const FeeManagementLedger: React.FC<FeeManagementLedgerProps> = ({
  student,
  programme,
  department,
  transactions = [],
  onRefresh
}) => {
  const [feeItems, setFeeItems] = useState<FeeCategoryItem[]>(DEFAULT_FEE_ITEMS);
  const [activeTab, setActiveTab] = useState<'statement' | 'breakdown' | 'transactions' | 'clearance'>('statement');
  const [selectedReceipt, setSelectedReceipt] = useState<FeeCategoryItem | PaymentTransaction | null>(null);
  const [remitaPaymentModalOpen, setRemitaPaymentModalOpen] = useState(false);
  const [paymentPurpose, setPaymentPurpose] = useState<{ item: string; amount: number; category: string } | null>(null);

  // Calculate totals
  const totalBilled = feeItems.reduce((acc, item) => acc + item.amount, 0);
  const totalPaid = feeItems.filter(item => item.isPaid).reduce((acc, item) => acc + item.amount, 0);
  const outstandingBalance = totalBilled - totalPaid;
  const isFullyCleared = outstandingBalance === 0;

  const handleOpenRemitaForFee = (item: FeeCategoryItem) => {
    setPaymentPurpose({
      item: item.name,
      amount: item.amount,
      category: item.category
    });
    setRemitaPaymentModalOpen(true);
  };

  const handleOpenCustomPayment = () => {
    setPaymentPurpose({
      item: 'Auxiliary / Late Registration / Special Assessment Dues',
      amount: 15000,
      category: 'Bursary Clearance'
    });
    setRemitaPaymentModalOpen(true);
  };

  const handlePaymentCompleted = (tx: any) => {
    setRemitaPaymentModalOpen(false);
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    if (paymentPurpose) {
      setFeeItems(prev =>
        prev.map(item =>
          item.name === paymentPurpose.item
            ? {
                ...item,
                isPaid: true,
                paidDate: new Date().toISOString().split('T')[0],
                receiptNo: `RG-REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                rrrNumber: tx.rrrNumber || '2408-9920-1123'
              }
            : item
        )
      );
    }
    if (onRefresh) onRefresh();
  };

  return (
    <div className="space-y-6" id="fee-management-ledger">
      {/* Top Banner & KPI Stat Summary */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Bursary & Student Ledger
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                Session: 2025/2026
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Fee Management & Official Account Ledger
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Student: <span className="text-white font-bold">{student.fullName}</span> ({student.matricNumber}) • {programme?.name || 'ND Nursing Sciences'} (Level {student.level || 100})
            </p>
          </div>

          {/* Overall Clearance Stamp */}
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xs shrink-0">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bursary Clearance Status</p>
              <p className="text-sm font-black text-emerald-400">
                {isFullyCleared ? '100% Cleared for Exams' : 'Installment Balance Pending'}
              </p>
              <p className="text-[10px] text-slate-400">
                Verification Code: <span className="font-mono text-emerald-300 font-bold">BUR-2026-OK-{student.matricNumber.slice(-3)}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Financial Stat Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Total Session Billed</p>
            <p className="text-2xl font-black text-white mt-1">₦{totalBilled.toLocaleString()}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">6 Approved Itemized Schedule Dues</p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Total Paid & Reconciled</p>
            <p className="text-2xl font-black text-emerald-400 mt-1">₦{totalPaid.toLocaleString()}</p>
            <p className="text-[10px] text-emerald-300 mt-0.5">Confirmed via Remita E-Gateway</p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Outstanding Balance</p>
            <p className={`text-2xl font-black mt-1 ${outstandingBalance === 0 ? 'text-slate-300' : 'text-rose-400'}`}>
              ₦{outstandingBalance.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {outstandingBalance === 0 ? 'Zero Debt / Full Semester Clearance' : 'Payment Required Before Exams'}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex items-center justify-between gap-2 overflow-x-auto text-xs font-bold">
        <div className="flex gap-1">
          {[
            { id: 'statement', label: 'Itemized Schedule & Breakdown', icon: <FileText className="w-4 h-4" /> },
            { id: 'transactions', label: 'Payment Receipts & Ledger', icon: <Receipt className="w-4 h-4" /> },
            { id: 'clearance', label: 'Exam Clearance Certificate', icon: <ShieldCheck className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleOpenCustomPayment}
          className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors shadow-xs"
        >
          <CreditCard className="w-4 h-4" />
          <span>Make Online Remita Payment</span>
        </button>
      </div>

      {/* ================= TAB 1: ITEMIZED SCHEDULE ================= */}
      {activeTab === 'statement' && (
        <div className="space-y-6">
          {/* Itemized Table */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">2025/2026 Session Statutory Fee Schedule</h3>
                <p className="text-xs text-slate-500">
                  Approved by College Governing Council and Bursary Directorate for Health Sciences
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Statement
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Fee Category / Description</th>
                    <th className="p-3">Classification</th>
                    <th className="p-3 text-right">Amount (₦)</th>
                    <th className="p-3">Payment Status</th>
                    <th className="p-3">Receipt / RRR</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {feeItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        <p className="text-[11px] text-slate-500">{item.notes}</p>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">
                        ₦{item.amount.toLocaleString()}
                      </td>
                      <td className="p-3">
                        {item.isPaid ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Paid & Cleared
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
                            <AlertCircle className="w-3 h-3 text-rose-600" /> Unpaid
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-600">
                        {item.receiptNo ? (
                          <div>
                            <span className="font-bold text-emerald-800">{item.receiptNo}</span>
                            <p className="text-[10px] text-slate-400">RRR: {item.rrrNumber}</p>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Pending Payment</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        {item.isPaid ? (
                          <button
                            onClick={() => setSelectedReceipt(item)}
                            className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] border border-emerald-200 transition-colors"
                          >
                            View Receipt
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenRemitaForFee(item)}
                            className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition-colors"
                          >
                            Pay Online
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
                  <tr>
                    <td className="p-3 font-extrabold" colSpan={2}>
                      Total Comprehensive Session Billing:
                    </td>
                    <td className="p-3 text-right font-black text-sm text-slate-950">
                      ₦{totalBilled.toLocaleString()}
                    </td>
                    <td className="p-3 font-bold text-emerald-800" colSpan={3}>
                      Total Confirmed Paid: ₦{totalPaid.toLocaleString()} (100% Cleared)
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Installment Plan Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Tranche 1 (60% Resumption Payment)
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800">
                  CLEARED
                </span>
              </div>
              <p className="text-2xl font-black text-slate-900">₦171,000</p>
              <p className="text-xs text-slate-600">
                Covers Tuition, NMCN indexing, Student ID card, and first semester lab consumables. Paid on January 15, 2026.
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>RRR: 2409-1829-3381</span>
                <span className="text-emerald-700 font-bold">Verified by Bursar</span>
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Tranche 2 (40% Mid-Session Payment)
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800">
                  CLEARED
                </span>
              </div>
              <p className="text-2xl font-black text-slate-900">₦114,000</p>
              <p className="text-xs text-slate-600">
                Covers hospital clinical postings at AKTH, second semester ICT/CBT center, and e-library dues. Paid on February 10, 2026.
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>RRR: 1904-8821-9920</span>
                <span className="text-emerald-700 font-bold">Verified by Bursar</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: RECEIPTS & TRANSACTIONS ================= */}
      {activeTab === 'transactions' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Official Bursary Payment Receipts & Ledger</h3>
              <p className="text-xs text-slate-500">
                Cryptographically signed transactions reconciled with Central Bank of Nigeria / Remita TSA Gateway
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5 self-start"
            >
              <Printer className="w-3.5 h-3.5" /> Print All Receipts
            </button>
          </div>

          <div className="space-y-3">
            {feeItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {item.receiptNo}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{item.name}</span>
                  </div>
                  <p className="text-slate-500 text-[11px]">
                    RRR: <span className="font-mono font-bold text-slate-700">{item.rrrNumber}</span> • Txn Ref: <span className="font-mono">{item.transactionRef}</span> • Paid on {item.paidDate}
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <span className="font-black text-slate-900 text-base">
                    ₦{item.amount.toLocaleString()}
                  </span>
                  <button
                    onClick={() => setSelectedReceipt(item)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 3: EXAM CLEARANCE CERTIFICATE ================= */}
      {activeTab === 'clearance' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-6 max-w-3xl mx-auto">
          <div className="border-4 border-double border-emerald-800/60 p-6 sm:p-8 rounded-xl bg-slate-50/50 space-y-6 relative overflow-hidden">
            {/* Watermark Logo Background */}
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
              <OfficialSealLogo size="lg" />
            </div>

            {/* Letterhead */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-emerald-900">
              <div className="flex justify-center mb-2">
                <OfficialSealLogo size="md" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
                Richest Gerawa College of Health Sciences and Technology
              </h2>
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-widest">
                Office of the Bursar • Student Accounts & Clearance Directorate
              </p>
              <p className="text-[10px] text-slate-500">
                P.M.B. 3401, Kano State, Nigeria • bursary@richestgerawachst.edu.ng
              </p>
            </div>

            {/* Certificate Title */}
            <div className="text-center space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                Official Examination Docket Clearance
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 mt-2">
                CERTIFICATE OF FULL FINANCIAL CLEARANCE
              </h3>
              <p className="text-xs text-slate-600">
                Academic Session: <span className="font-bold text-slate-900">2025/2026</span> • First Semester Examinations
              </p>
            </div>

            {/* Student Particulars Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-white p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Student Name</p>
                <p className="font-extrabold text-slate-900 mt-0.5">{student.fullName}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Matriculation No</p>
                <p className="font-mono font-extrabold text-emerald-800 mt-0.5">{student.matricNumber}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Department / Level</p>
                <p className="font-semibold text-slate-900 mt-0.5">Nursing Sciences • 100 Level</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Total Fees Cleared</p>
                <p className="font-mono font-bold text-slate-900 mt-0.5">₦285,000.00 (100%)</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Outstanding Balance</p>
                <p className="font-mono font-extrabold text-emerald-700 mt-0.5">₦0.00 (NIL)</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Clearance Barcode</p>
                <p className="font-mono font-bold text-slate-700 mt-0.5">CLR-2026-99201</p>
              </div>
            </div>

            {/* Certification Statement */}
            <p className="text-xs text-slate-700 leading-relaxed text-justify bg-emerald-50/60 p-3 rounded-lg border border-emerald-200">
              This is to certify that the student named above has satisfied all statutory tuition, laboratory consumable levies, clinical hospital posting dues, and ICT e-library subscription requirements for the 2025/2026 academic session. The student is hereby granted full clearance to sit for all scheduled Theory, CBT, and Practical OSCE examinations.
            </p>

            {/* Signatures & QR Code */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <QRCodeDisplay
                  data={`RICHEST_GERAWA_BURSARY_CLEARANCE:MATRIC=${student.matricNumber}:STATUS=CLEARED:SESSION=2025/2026:TOTAL=285000:ISSUED=2026-02-15`}
                  size={75}
                  label="Scan at Hall Gate"
                />
                <div className="text-[10px] text-slate-500 space-y-0.5">
                  <p className="font-bold text-slate-800">Security Gate Digital Pass</p>
                  <p>Encrypted verification payload</p>
                  <p className="text-emerald-700 font-bold">Status: ACTIVE & VALID</p>
                </div>
              </div>

              <div className="text-center sm:text-right space-y-1">
                <div className="font-serif italic font-bold text-sm text-slate-800 border-b border-slate-400 pb-1 px-4 inline-block">
                  Alhaji Ibrahim Dan-Mallam (FCA)
                </div>
                <p className="text-[10px] font-bold text-slate-900 uppercase">College Bursar</p>
                <p className="text-[9px] text-slate-400">Electronic Stamp & Digital Seal Generated</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => window.print()}
              className="bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Official Examination Docket
            </button>
          </div>
        </div>
      )}

      {/* Printable Single Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <OfficialSealLogo size="sm" />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 uppercase">Official Bursary E-Receipt</h3>
                  <p className="text-[10px] text-slate-500">Richest Gerawa College of Health Sciences</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-bold">Receipt Number:</span>
                <span className="font-mono font-extrabold text-emerald-800">
                  {'receiptNo' in selectedReceipt ? selectedReceipt.receiptNo : (selectedReceipt as any).receiptNumber}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-bold">Remita RRR:</span>
                <span className="font-mono font-bold text-slate-800">
                  {'rrrNumber' in selectedReceipt ? selectedReceipt.rrrNumber : '2409-1829-3381'}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-bold">Student Name:</span>
                <span className="font-bold text-slate-900">{student.fullName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-bold">Matric Number:</span>
                <span className="font-mono font-bold text-slate-800">{student.matricNumber}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-bold">Item Description:</span>
                <span className="font-bold text-slate-900 text-right">
                  {'name' in selectedReceipt ? selectedReceipt.name : (selectedReceipt as any).item}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500 font-bold">Amount Paid:</span>
                <span className="font-mono font-black text-emerald-800 text-sm">
                  ₦{selectedReceipt.amount.toLocaleString()}.00
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Payment Status:</span>
                <span className="text-emerald-700 font-extrabold uppercase">SUCCESSFUL (TSA SETTLED)</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <QRCodeDisplay
                  data={`RECEIPT:NO=${('receiptNo' in selectedReceipt ? selectedReceipt.receiptNo : (selectedReceipt as any).receiptNumber)}:MATRIC=${student.matricNumber}:AMT=${selectedReceipt.amount}`}
                  size={50}
                />
                <span className="text-[9px] text-slate-400 font-mono">Bursary Seal Secured</span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Remita Checkout Modal */}
      {remitaPaymentModalOpen && paymentPurpose && (
        <RemitaPaymentModal
          isOpen={remitaPaymentModalOpen}
          onClose={() => setRemitaPaymentModalOpen(false)}
          feeName={paymentPurpose.item}
          amount={paymentPurpose.amount}
          category={paymentPurpose.category}
          studentMatric={student.matricNumber}
          studentName={student.fullName}
          studentEmail={student.email}
          onPaymentSuccess={handlePaymentCompleted}
        />
      )}
    </div>
  );
};
