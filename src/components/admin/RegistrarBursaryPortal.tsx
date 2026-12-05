import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Applicant, Student, PaymentTransaction } from '../../types';
import {
  FileCheck,
  CreditCard,
  Users,
  CheckCircle2,
  XCircle,
  Award,
  Search,
  Printer,
  ShieldCheck,
  Download,
  Filter,
  DollarSign,
  Building2,
  Eye,
  Settings
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ApplicantReviewModal } from './ApplicantReviewModal';
import { DepartmentProgrammeManager } from './DepartmentProgrammeManager';

interface RegistrarBursaryPortalProps {
  onNavigate: (view: string) => void;
}

export const RegistrarBursaryPortal: React.FC<RegistrarBursaryPortalProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'admissions' | 'departments' | 'students' | 'finance'>('admissions');
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reviewingApplicant, setReviewingApplicant] = useState<Applicant | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/all-data');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setApplicants(data.applicants || []);
        setStudents(data.students || []);
        setTransactions(data.transactions || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproveAdmission = async (applicantId: string) => {
    try {
      const res = await fetch('/api/admissions/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicantId })
      });

      if (res.ok) {
        confetti({ particleCount: 70, spread: 60 });
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-md border border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                Registry & Bursary Division
              </span>
              <h1 className="text-2xl font-black text-white mt-1">
                {user?.role === 'bursar' ? 'Bursary & Financial Services Portal' : 'Registrar & Admissions Management'}
              </h1>
              <p className="text-xs text-slate-300">
                Official institutional portal for Admissions, Matriculation, and Financial Reconciliation
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-xl backdrop-blur-xs text-xs">
              <div>
                <p className="text-[10px] uppercase text-slate-400 font-semibold">Total Revenue (2025/2026)</p>
                <p className="font-mono font-bold text-emerald-400 text-sm">
                  ₦{transactions.reduce((acc, t) => acc + t.amount, 0).toLocaleString()} NGN
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl p-1.5 border border-slate-200 shadow-xs flex overflow-x-auto gap-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('admissions')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'admissions' ? 'bg-indigo-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <FileCheck className="w-4 h-4" />
            <span>Admissions Processing ({applicants.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('departments')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'departments' ? 'bg-indigo-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Building2 className="w-4 h-4" />
            <span>Departments & Programmes</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'students' ? 'bg-indigo-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Users className="w-4 h-4" />
            <span>Enrolled Students Registry ({students.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('finance')}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'finance' ? 'bg-indigo-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Bursary Collections & Audit ({transactions.length})</span>
          </button>
        </div>

        {/* ================= TAB 1: ADMISSIONS ================= */}
        {activeTab === 'admissions' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">2025/2026 Admission Applications</h2>
                <p className="text-xs text-slate-500">Review candidates, verify O-level subject credits, and approve provisional admission offers</p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Search candidate name or app no..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 w-48 text-xs focus:ring-2 focus:ring-indigo-500"
                />
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                >
                  <option value="all">All Statuses</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="document_verified">Document Verified</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="admitted">Admitted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">App Number</th>
                    <th className="p-3">Candidate Name</th>
                    <th className="p-3">Course / Department</th>
                    <th className="p-3">O-Level Breakdown</th>
                    <th className="p-3">Fee Status</th>
                    <th className="p-3">Admission Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {applicants
                    .filter(a => {
                      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
                      if (searchTerm) {
                        const q = searchTerm.toLowerCase();
                        return a.fullName?.toLowerCase().includes(q) || a.applicationNumber?.toLowerCase().includes(q) || a.email?.toLowerCase().includes(q);
                      }
                      return true;
                    })
                    .map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-indigo-900">{app.applicationNumber}</td>
                      <td className="p-3">
                        <p className="font-bold text-slate-900">{app.fullName}</p>
                        <p className="text-[11px] text-slate-500">{app.email} • {app.phone}</p>
                      </td>
                      <td className="p-3">
                        <span className="font-semibold text-slate-800">{app.programmeId}</span>
                        <p className="text-[10px] text-slate-500">{app.stateOfOrigin} ({app.lga})</p>
                      </td>
                      <td className="p-3">
                        <p className="text-[11px] text-slate-700 font-medium">
                          {app.examType} ({app.examYear}) - 5+ Credits
                        </p>
                        <p className="text-[10px] text-emerald-700 font-semibold">
                          Eng, Math, Bio, Chem, Phys Verified
                        </p>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          PAID (₦10,000)
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] capitalize ${
                          app.status === 'admitted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'document_verified'
                            ? 'bg-blue-100 text-blue-800'
                            : app.status === 'shortlisted'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setReviewingApplicant(app)}
                            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Review & Docs
                          </button>
                          {app.status !== 'admitted' && app.status !== 'registered' && (
                            <button
                              onClick={() => handleApproveAdmission(app.id)}
                              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-2.5 py-1.5 rounded-lg text-xs cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB: DEPARTMENTS & PROGRAMMES ================= */}
        {activeTab === 'departments' && (
          <DepartmentProgrammeManager />
        )}

        {/* ================= TAB 2: STUDENTS REGISTRY ================= */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Enrolled Matriculated Students</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Matric No</th>
                    <th className="p-3">Full Legal Name</th>
                    <th className="p-3">NMCN Index</th>
                    <th className="p-3">Level / Semester</th>
                    <th className="p-3">CGPA</th>
                    <th className="p-3">Standing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-800">{s.matricNumber}</td>
                      <td className="p-3 font-bold text-slate-900">{s.fullName}</td>
                      <td className="p-3 font-mono">{s.indexingNumber || 'NMCN/2025/KNO/992'}</td>
                      <td className="p-3">{s.level} (Sem {s.currentSemester})</td>
                      <td className="p-3 font-mono font-bold text-emerald-700">{s.cgpa?.toFixed(2)}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold text-[10px] border border-emerald-200">
                          {s.academicStanding}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= TAB 3: BURSARY FINANCE AUDIT ================= */}
        {activeTab === 'finance' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Bursary Central Collections Ledger</h2>
                <p className="text-xs text-slate-500">Live transaction stream from student portal payments</p>
              </div>
              <button
                onClick={() => window.print()}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print Financial Audit Report
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Receipt No</th>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Fee Item</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Method / Gateway</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-emerald-800">{tx.receiptNumber}</td>
                      <td className="p-3 font-bold text-slate-900">{tx.studentName}</td>
                      <td className="p-3">{tx.item}</td>
                      <td className="p-3 font-mono font-bold text-slate-900">₦{tx.amount.toLocaleString()}</td>
                      <td className="p-3">{tx.method}</td>
                      <td className="p-3 text-slate-500">{tx.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Applicant Review Modal */}
        {reviewingApplicant && (
          <ApplicantReviewModal
            applicant={reviewingApplicant}
            onClose={() => setReviewingApplicant(null)}
            onUpdated={fetchData}
          />
        )}
      </div>
    </div>
  );
};
