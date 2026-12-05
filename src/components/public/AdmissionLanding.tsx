import React, { useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowRight,
  FileCheck,
  DollarSign,
  AlertCircle,
  HelpCircle,
  Search,
  Calculator,
  Bot,
  Sparkles
} from 'lucide-react';
import { FeeCalculator } from '../admission/FeeCalculator';
import { InteractiveFAQ } from './InteractiveFAQ';

interface AdmissionLandingProps {
  onNavigate: (view: string) => void;
}

export const AdmissionLanding: React.FC<AdmissionLandingProps> = ({ onNavigate }) => {
  const [appNumber, setAppNumber] = useState('');
  const [statusResult, setStatusResult] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'calculator'>('overview');


  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appNumber.trim()) return;

    setSearching(true);
    setSearchError(null);
    setStatusResult(null);

    try {
      const res = await fetch(`/api/verify/${encodeURIComponent(appNumber.trim())}`);
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setStatusResult(data);
      } else {
        setSearchError('No admission record found matching this application reference.');
      }
    } catch (err) {
      setSearchError('Error contacting verification server. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-8 sm:p-12 text-white shadow-xl">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <GraduationCap className="w-4 h-4" /> 2025/2026 Admissions
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Admissions Portal & Entry Requirements
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Welcome to the official admission information portal for Rikiya Gerawa College of Health Sciences and Technology, Kano. Applications are open for all accredited National Diploma and Professional Certificate programmes.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('admission_wizard')}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-7 py-3.5 rounded-xl shadow-lg text-sm sm:text-base flex items-center gap-2.5 transition-all transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-5 h-5 text-emerald-950" />
                <span>NEW STUDENT APPLICATION</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('admission_status_checker')}
                className="bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-3.5 rounded-xl border border-white/20 text-xs sm:text-sm flex items-center gap-2 transition-colors"
              >
                <Search className="w-4 h-4 text-emerald-400" />
                <span>Check Admission Status (Letter & Slip)</span>
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById('admission-fee-calculator');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3.5 rounded-xl border border-white/20 text-xs sm:text-sm flex items-center gap-2 transition-colors"
              >
                <Calculator className="w-4 h-4 text-emerald-400" />
                <span>Tuition Calculator</span>
              </button>

              <button
                onClick={() => onNavigate('ai_assistant')}
                className="bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 font-bold px-5 py-3.5 rounded-xl border border-emerald-400/40 text-xs sm:text-sm flex items-center gap-2 transition-colors"
              >
                <Bot className="w-4 h-4 text-emerald-400" />
                <span>Ask Admissions AI</span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Fee Calculator Section */}
        <div id="admission-fee-calculator" className="space-y-4 scroll-mt-24">
          <FeeCalculator onNavigate={onNavigate} />
        </div>

        {/* Check Application Status Box */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs">
          <div className="max-w-xl space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-600" />
              <span>Track / Check Your Admission Status</span>
            </h2>
            <p className="text-xs text-slate-600">
              Already submitted your application? Enter your Application Number (e.g., <span className="font-mono text-emerald-700 font-semibold">RGCHST/APP/2026/000101</span>) to check your review status or print your Admission Letter.
            </p>

            <form onSubmit={handleCheckStatus} className="flex gap-2 pt-2">
              <input
                type="text"
                value={appNumber}
                onChange={(e) => setAppNumber(e.target.value)}
                placeholder="Enter Application Number or Matric Number..."
                className="grow text-xs px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={searching}
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2.5 rounded-lg text-xs shrink-0 transition-colors"
              >
                {searching ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            {searchError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{searchError}</span>
              </div>
            )}

            {statusResult && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-slate-900 space-y-2 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 uppercase">
                    {statusResult.documentType}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-700 text-white">
                    {statusResult.admissionStatus || 'PROVISIONAL ADMISSION OFFERED'}
                  </span>
                </div>
                <div className="text-xs space-y-1">
                  <p><span className="font-semibold text-slate-700">Applicant:</span> {statusResult.holderName}</p>
                  <p><span className="font-semibold text-slate-700">Programme:</span> {statusResult.programme}</p>
                  <p><span className="font-semibold text-slate-700">Reference:</span> <span className="font-mono">{statusResult.referenceNumber}</span></p>
                </div>
                <div className="pt-2 border-t border-emerald-200 flex justify-end">
                  <button
                    onClick={() => onNavigate('admission_wizard')}
                    className="text-xs font-bold text-emerald-800 hover:underline"
                  >
                    Proceed to Accept Offer & Complete Student Registration →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* General Admission Requirements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-base">
              <ShieldCheck className="w-5 h-5" />
              <span>O-Level General Requirements</span>
            </div>
            <ul className="text-xs text-slate-700 space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Minimum of <strong>Five (5) O-Level Credits</strong> in WAEC, NECO, or NABTEB in not more than two (2) sittings.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Compulsory subjects: <strong>English Language, General Mathematics, Biology, Chemistry, and Physics</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Combination of WAEC and NECO is acceptable for all health sciences programmes.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>NABTEB result cannot be combined with WAEC or NECO for Nursing Science.</span>
              </li>
            </ul>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-teal-700 font-bold text-base">
              <Clock className="w-5 h-5" />
              <span>Application & Screening Fee</span>
            </div>
            <div className="space-y-3 text-xs text-slate-700">
              <p>
                The College non-refundable online application processing and screening fee is:
              </p>
              <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Application Processing Fee</p>
                  <p className="text-lg font-black text-emerald-400">₦10,000 NGN</p>
                </div>
                <span className="text-[11px] px-2 py-1 rounded bg-emerald-900/80 text-emerald-300 font-medium border border-emerald-700">
                  Instant Online Payment
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Payments can be made directly via Debit Card (Mastercard / Visa / Verve), Remita, Paystack, or Bank Transfer during online submission.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive FAQ Accordion */}
        <InteractiveFAQ onNavigate={onNavigate} />
      </div>
    </div>
  );
};
