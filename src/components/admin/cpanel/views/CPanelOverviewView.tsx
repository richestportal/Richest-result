import React from 'react';
import {
  Users,
  UserCheck,
  GraduationCap,
  Award,
  DollarSign,
  TrendingUp,
  FileCheck,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  AlertCircle,
  Megaphone,
  Globe,
  Sliders,
  Download
} from 'lucide-react';
import { CPanelSection } from '../CPanelSidebar';

interface CPanelOverviewViewProps {
  stats: any;
  onNavigateSection: (section: CPanelSection) => void;
  auditLogs: any[];
  applicants: any[];
  payments: any[];
}

export const CPanelOverviewView: React.FC<CPanelOverviewViewProps> = ({
  stats,
  onNavigateSection,
  auditLogs = [],
  applicants = [],
  payments = []
}) => {
  const studentsCount = stats?.studentsCount || 0;
  const staffCount = stats?.staffCount || 0;
  const coursesCount = stats?.coursesCount || 0;
  const programmesCount = stats?.programmesCount || 0;
  const totalRevenue = stats?.totalRevenue || 0;
  const totalInvoiced = stats?.totalInvoiced || 0;
  const totalOutstanding = stats?.totalOutstanding || 0;

  const maleCount = stats?.genderStats?.male || 0;
  const femaleCount = stats?.genderStats?.female || 0;
  const totalGender = maleCount + femaleCount || 1;
  const femalePercent = Math.round((femaleCount / totalGender) * 100);
  const malePercent = 100 - femalePercent;

  return (
    <div className="space-y-6">
      {/* Top Banner Alert / Status */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border border-emerald-800/40 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase text-emerald-400 tracking-wider">Enterprise Status: Nominal</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <h3 className="text-base font-black text-white">Institutional SIMS, Web CMS & Examination Engine</h3>
            <p className="text-xs text-slate-300">All institutional modules, database schemas, and student records are operating under super admin authority.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigateSection('cms_homepage')}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-950 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Edit Website CMS</span>
          </button>
          <button
            onClick={() => onNavigateSection('announcements')}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Megaphone className="w-3.5 h-3.5 text-amber-400" />
            <span>Broadcast Circular</span>
          </button>
        </div>
      </div>

      {/* Primary Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div
          onClick={() => onNavigateSection('students')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Enrolled Students</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mb-1">{studentsCount.toLocaleString()}</div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{maleCount} Male / {femaleCount} Female</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Academic Staff */}
        <div
          onClick={() => onNavigateSection('staff')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Staff & Lecturers</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mb-1">{staffCount.toLocaleString()}</div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Academic & Preceptors</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Accredited Programmes & Courses */}
        <div
          onClick={() => onNavigateSection('academics')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-teal-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Programmes / Courses</span>
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mb-1">{programmesCount} / {coursesCount}</div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>NMCN, WAHEB & MLSCN</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-teal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Bursary Total Collections */}
        <div
          onClick={() => onNavigateSection('finance')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group shadow-md"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bursary Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 mb-1">₦{totalRevenue.toLocaleString()}</div>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Invoiced: ₦{totalInvoiced.toLocaleString()}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>
      </div>

      {/* Middle Grid: Programme Distribution & Quick Command Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Programme Enrollment Breakdown & Gender Demographics */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-black text-white">Programme Cadre Distribution</h3>
              <p className="text-xs text-slate-400">Active student enrollment density across accredited healthcare disciplines</p>
            </div>
            <button
              onClick={() => onNavigateSection('academics')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Manage Catalog →
            </button>
          </div>

          <div className="space-y-3 pt-1">
            {(stats?.programmeStats || []).map((prog: any) => {
              const pct = Math.min(100, Math.round((prog.studentCount / (studentsCount || 1)) * 100));
              return (
                <div key={prog.programmeId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{prog.name} ({prog.code})</span>
                    <span className="text-slate-400 font-mono font-medium">{prog.studentCount} students ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-all duration-500"
                      style={{ width: `${pct || 15}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Gender Ratio Bar */}
          <div className="mt-5 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-bold text-slate-300">Institutional Gender Demographics</span>
              <span className="text-slate-400 font-medium">{femalePercent}% Female • {malePercent}% Male</span>
            </div>
            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden flex border border-slate-800">
              <div
                className="bg-purple-500 h-full transition-all"
                style={{ width: `${femalePercent}%` }}
                title={`Female: ${femaleCount} (${femalePercent}%)`}
              />
              <div
                className="bg-indigo-500 h-full transition-all"
                style={{ width: `${malePercent}%` }}
                title={`Male: ${maleCount} (${malePercent}%)`}
              />
            </div>
          </div>
        </div>

        {/* Right 5 cols: Quick Operational Command Console */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-black text-white">Instant Institutional Commands</h3>
            <p className="text-xs text-slate-400">Direct administrative shortcuts for common institutional updates</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={() => onNavigateSection('students')}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-all group"
            >
              <Users className="w-4 h-4 text-indigo-400 mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">Enroll Student</div>
              <div className="text-[10px] text-slate-400">Add or edit student matric file</div>
            </button>

            <button
              onClick={() => onNavigateSection('staff')}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-all group"
            >
              <UserCheck className="w-4 h-4 text-blue-400 mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">Appoint Staff</div>
              <div className="text-[10px] text-slate-400">Create staff or HOD record</div>
            </button>

            <button
              onClick={() => onNavigateSection('cms_pages')}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-all group"
            >
              <Globe className="w-4 h-4 text-teal-400 mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">Publish Web Page</div>
              <div className="text-[10px] text-slate-400">Add policy, history or guide</div>
            </button>

            <button
              onClick={() => onNavigateSection('finance')}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-all group"
            >
              <DollarSign className="w-4 h-4 text-emerald-400 mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">Configure Fees</div>
              <div className="text-[10px] text-slate-400">Tuition, acceptance & levies</div>
            </button>

            <button
              onClick={() => onNavigateSection('system_settings')}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-all group"
            >
              <Sliders className="w-4 h-4 text-rose-400 mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">Feature Flags</div>
              <div className="text-[10px] text-slate-400">Admissions, CBT, Exam toggles</div>
            </button>

            <button
              onClick={() => onNavigateSection('document_center')}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left transition-all group"
            >
              <FileCheck className="w-4 h-4 text-purple-400 mb-1.5 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white">Document Issuance</div>
              <div className="text-[10px] text-slate-400">Print letters, slips & slips</div>
            </button>
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigateSection('database_tools')}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 border border-slate-700 transition-colors"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Generate Full Institutional Backup Snapshot</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Audit Logs & Recent Bursary Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Audit Trail (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-black text-white">Live Institutional Security Audit Trail</h3>
            </div>
            <button
              onClick={() => onNavigateSection('audit_logs')}
              className="text-xs text-rose-400 hover:text-rose-300 font-semibold"
            >
              View All ({auditLogs.length}) →
            </button>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {auditLogs.slice(0, 7).map((log: any) => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{log.action}</span>
                    <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                      {log.module}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">{log.details}</p>
                  <div className="text-[10px] text-slate-500 font-mono">
                    By {log.userName} ({log.userRole}) • IP: {log.ipAddress}
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 shrink-0 font-mono">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Financial Transactions (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-black text-white">Recent Remita Bursary Receipts</h3>
            </div>
            <button
              onClick={() => onNavigateSection('finance')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              Ledger →
            </button>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {payments.slice(0, 6).map((pmt: any) => (
              <div
                key={pmt.id}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 overflow-hidden">
                  <div className="font-bold text-white truncate">{pmt.studentName || pmt.studentId}</div>
                  <div className="text-[10px] text-slate-400 truncate">{pmt.purpose || 'Tuition Payment'}</div>
                  <div className="text-[10px] text-emerald-500 font-mono truncate">RRR: {pmt.transactionReference || pmt.id}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-black text-emerald-400 font-mono">₦{(pmt.amount || 0).toLocaleString()}</div>
                  <span className="inline-block px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase">
                    {pmt.status || 'Verified'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
