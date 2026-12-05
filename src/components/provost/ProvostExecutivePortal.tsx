import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Award,
  ShieldCheck,
  Building2,
  Users,
  GraduationCap,
  TrendingUp,
  Stethoscope,
  DollarSign,
  FileCheck,
  CheckCircle2,
  Printer,
  ExternalLink,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import provostPortraitImg from '../../assets/images/provost_ceo_portrait_1789390295262.jpg';

interface ProvostExecutivePortalProps {
  onNavigate: (view: string) => void;
}

export const ProvostExecutivePortal: React.FC<ProvostExecutivePortalProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (d?.stats) setStats(d.stats);
      })
      .catch(err => console.error('Failed to load stats:', err));
  }, []);

  return (
    <div className="bg-slate-100 min-h-screen pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-6 sm:p-8 text-white shadow-md border border-slate-800 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              <img
                src={provostPortraitImg}
                alt="Mal. Ismail Abdulrasheed - School Provost & CEO"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover object-top border-2 border-amber-400/80 shadow-lg shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                    Executive Provost Cabinet
                  </span>
                  <span className="text-xs font-semibold text-emerald-400">
                    Mal. Ismail Abdulrasheed
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Provost & CEO Institutional Dashboard
                </h1>
                <p className="text-xs text-slate-300">
                  Strategic KPIs, NMCN & Regulatory Accreditations, Hospital Affiliation Oversight & Fiscal Health
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                onClick={() => onNavigate('provost_office')}
                className="bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-black px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Public Provost Desk</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => window.print()}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Print Board Report</span>
              </button>
            </div>
          </div>
        </div>

        {/* Strategic KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">Total Enrollment</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats?.enrolledStudents || '450'}</p>
            <p className="text-xs text-emerald-700 font-medium">100% Retained & Indexed</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">Active Applications</span>
              <GraduationCap className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats?.activeApplicants || '128'}</p>
            <p className="text-xs text-teal-700 font-medium">Batch 1 & 2 Released</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">Accredited Depts</span>
              <Award className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats?.accreditedProgrammes || '7'}</p>
            <p className="text-xs text-emerald-700 font-medium">NMCN • WAHEB • MLSCN</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase">Clinical Affiliates</span>
              <Building2 className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats?.hospitalPartnerships || '4'}</p>
            <p className="text-xs text-rose-700 font-medium">AKTH & MMSH Preceptors</p>
          </div>
        </div>

        {/* Accreditation Status & Hospital Rotations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Statutory Regulatory Accreditation Status</span>
            </h2>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                <div>
                  <p className="font-bold text-emerald-950">Nursing and Midwifery Council of Nigeria (NMCN)</p>
                  <p className="text-emerald-800 text-[11px]">ND Nursing Science & Basic Midwifery</p>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold text-[10px]">
                  FULL ACCREDITATION
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                <div>
                  <p className="font-bold text-emerald-950">Community Health Practitioners Board (CHPRBN)</p>
                  <p className="text-emerald-800 text-[11px]">Community Health Extension Workers (CHEW)</p>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold text-[10px]">
                  APPROVED & ACTIVE
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                <div>
                  <p className="font-bold text-emerald-950">Medical Laboratory Science Council (MLSCN)</p>
                  <p className="text-emerald-800 text-[11px]">Medical Lab Technician (MLT)</p>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold text-[10px]">
                  ACCREDITED
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-rose-600" />
              <span>Clinical Hospital Postings & Preceptorship</span>
            </h2>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>Aminu Kano Teaching Hospital (AKTH)</span>
                  <span className="text-emerald-700 font-mono">180 Students Placed</span>
                </div>
                <p className="text-slate-500 text-[11px]">
                  Rotations: Intensive Care Unit, Female Surgical, Pediatric Ward, Accident & Emergency
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>Murtala Muhammad Specialist Hospital (MMSH)</span>
                  <span className="text-emerald-700 font-mono">120 Students Placed</span>
                </div>
                <p className="text-slate-500 text-[11px]">
                  Rotations: Maternity Ward, Labor Theatres, Neonatal Care, Community Outreaches
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
