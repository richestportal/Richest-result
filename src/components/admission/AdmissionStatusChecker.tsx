import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Award,
  Printer,
  Download,
  Phone,
  HelpCircle,
  GraduationCap,
  Building2,
  Calendar,
  FileText,
  ArrowRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import confetti from 'canvas-confetti';

interface AdmissionStatusCheckerProps {
  onNavigate: (view: string) => void;
  initialQuery?: string;
}

interface CheckResult {
  found: boolean;
  admitted: boolean;
  applicationNumber?: string;
  fullName?: string;
  actualFullName?: string;
  status?: string;
  admissionStatusDetail?: string;
  programmeName?: string;
  departmentName?: string;
  session?: string;
  admissionLetterAvailable?: boolean;
  assignedMatricNumber?: string | null;
  message?: string;
}

export const AdmissionStatusChecker: React.FC<AdmissionStatusCheckerProps> = ({
  onNavigate,
  initialQuery = ''
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [searchType, setSearchType] = useState<'app_no' | 'phone' | 'exam_no'>('app_no');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showLetterModal, setShowLetterModal] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      setErrorMsg('Please enter an Application Number, Phone Number, or Examination Number.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const res = await fetch(`/api/admissions/check-status/${encodeURIComponent(query)}`);
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setResult(data);
        if (data.found && data.admitted) {
          confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
        }
      } else {
        setResult({
          found: false,
          admitted: false,
          message: 'Admission status is not yet available. Please check again later.'
        });
      }
    } catch (err) {
      setErrorMsg('Unable to connect to the admission portal server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-10 text-white shadow-xl border border-emerald-500/20 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" /> Central Admissions Board
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Check Admission Status
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY, KANO STATE, NIGERIA.
            Verify your provisional admission offer, print your official Admission Letter, and view next registration steps.
          </p>
        </div>

        {/* Search Input Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Search Parameter:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'app_no', label: 'Application Number', placeholder: 'e.g. HRGCHST/2026/000001' },
                { id: 'phone', label: 'Phone Number', placeholder: 'e.g. 08031234567' },
                { id: 'exam_no', label: 'WAEC/NECO Exam No', placeholder: 'e.g. 4201992011' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSearchType(opt.id as any);
                    setErrorMsg(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all text-left flex items-center justify-between cursor-pointer ${
                    searchType === opt.id
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-xs font-bold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                  }`}
                >
                  <span>{opt.label}</span>
                  {searchType === opt.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSearch} className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Enter your {searchType === 'app_no' ? 'Application Number' : searchType === 'phone' ? 'Phone Number' : 'O-Level Examination Number'} *
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative grow">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={
                    searchType === 'app_no'
                      ? 'e.g. HRGCHST/2026/000001 or 000001'
                      : searchType === 'phone'
                      ? 'e.g. 08029998877'
                      : 'e.g. 4201992011'
                  }
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-xs sm:text-sm font-medium"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors shrink-0 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Searching Registry...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Check Status</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Search Results Display */}
        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            {result.found && result.admitted ? (
              /* ADMITTED STATE */
              <div className="bg-white rounded-2xl border-2 border-emerald-500 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-800 to-teal-800 p-6 sm:p-8 text-white space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow-xs">
                    <Award className="w-4 h-4" /> Provisional Admission Offered
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    CONGRATULATIONS! YOU HAVE BEEN OFFERED ADMISSION
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                    The Central Admissions Committee has reviewed your application and approved your provisional admission for the <strong>{result.session || '2026/2027'}</strong> Academic Session.
                  </p>
                </div>

                <div className="p-6 sm:p-8 space-y-6 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <p className="text-slate-500 text-xs font-medium">Candidate Name:</p>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{result.actualFullName || result.fullName}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs font-medium">Application Number:</p>
                      <p className="font-mono font-bold text-emerald-800 text-sm mt-0.5">{result.applicationNumber}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs font-medium">Admitted Programme:</p>
                      <p className="font-bold text-slate-900 mt-0.5">{result.programmeName}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-xs font-medium">Academic Department:</p>
                      <p className="font-bold text-slate-900 mt-0.5">{result.departmentName}</p>
                    </div>
                    {result.assignedMatricNumber && (
                      <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                        <p className="text-slate-500 text-xs font-medium">Assigned Matriculation Number:</p>
                        <p className="font-mono font-black text-emerald-900 text-base mt-0.5">{result.assignedMatricNumber}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      onClick={() => setShowLetterModal(true)}
                      className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>View & Print Official Admission Letter</span>
                    </button>

                    <button
                      onClick={() => onNavigate('level100_students')}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>View 100L Matriculation Roster</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : result.found ? (
              /* UNDER REVIEW / INCOMPLETE STATE */
              <div className="bg-white rounded-2xl border border-amber-300 p-6 sm:p-8 shadow-md space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Application Status: {result.admissionStatusDetail || 'Under Review'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">
                      {result.actualFullName || result.fullName} ({result.applicationNumber})
                    </h3>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 text-amber-950 text-xs sm:text-sm space-y-2 border border-amber-200">
                  <p className="leading-relaxed">
                    {result.message || 'Your admission application has been received and is currently undergoing credential verification by the Admissions Committee.'}
                  </p>
                  <p className="text-xs text-amber-800">
                    Target Programme: <strong>{result.programmeName}</strong> • Session: {result.session}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                  <button
                    onClick={() => onNavigate('admission_portal')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-lg cursor-pointer"
                  >
                    View Admissions Guidelines
                  </button>
                  <button
                    onClick={() => onNavigate('contact_us')}
                    className="text-slate-600 hover:text-slate-900 font-semibold border border-slate-300 px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Contact Admissions Desk
                  </button>
                </div>
              </div>
            ) : (
              /* NOT FOUND STATE */
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div className="max-w-md mx-auto space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    Admission Status Notice
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Admission status is not yet available. Please check again later.
                  </p>
                  <p className="text-xs text-slate-500 pt-2">
                    Ensure that you entered the correct Application Number, Registered Phone Number, or Examination Number.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => onNavigate('admission_wizard')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <span>New Student Application</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('contact_us')}
                    className="text-slate-700 hover:text-slate-900 font-bold border border-slate-300 px-4 py-2.5 rounded-xl text-xs cursor-pointer"
                  >
                    Help & Admissions Inquiries
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Official Admission Letter Modal (Printable) */}
        {showLetterModal && result && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-10 shadow-2xl border border-slate-300 space-y-6 my-8">
              {/* College Header */}
              <div className="text-center pb-6 border-b-2 border-slate-900 space-y-1.5">
                <h2 className="font-black text-lg sm:text-xl text-slate-950 uppercase tracking-tight">
                  HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY
                </h2>
                <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  Kano State, Nigeria • Central Admissions & Registration Directorate
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  Motto: Knowledge For Serving Humanity • Admissions Office: Plot 14-22 Gerawa Health Sciences Complex, Kano
                </p>
              </div>

              {/* Letter Reference Header */}
              <div className="flex justify-between items-start text-xs border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <p><span className="font-bold text-slate-600">Date:</span> {new Date().toLocaleDateString('en-GB')}</p>
                  <p><span className="font-bold text-slate-600">Candidate:</span> <strong className="uppercase text-slate-900">{result.actualFullName || result.fullName}</strong></p>
                  <p><span className="font-bold text-slate-600">Application No:</span> <strong className="font-mono text-emerald-800">{result.applicationNumber}</strong></p>
                  {result.assignedMatricNumber && (
                    <p><span className="font-bold text-slate-600">Matric No:</span> <strong className="font-mono text-slate-900">{result.assignedMatricNumber}</strong></p>
                  )}
                </div>
                <div className="flex flex-col items-center">
                  <QRCodeDisplay text={`HRGCHST-ADMISSION:${result.applicationNumber}`} size={85} />
                  <span className="text-[9px] text-slate-400 font-mono mt-1">Registry Verified</span>
                </div>
              </div>

              {/* Letter Body */}
              <div className="space-y-4 text-xs sm:text-sm text-slate-800 leading-relaxed">
                <h3 className="font-black text-center text-sm uppercase underline decoration-2 underline-offset-4 text-slate-950">
                  OFFER OF PROVISIONAL ADMISSION FOR {result.session || '2026/2027'} ACADEMIC SESSION
                </h3>

                <p>
                  Dear <strong>{result.actualFullName || result.fullName}</strong>,
                </p>

                <p>
                  I am pleased to convey the approval of the Academic Board and Central Admissions Committee offering you provisional admission into <strong>Hajiya Rakiya Gerawa College of Health Science and Technology, Kano State, Nigeria</strong> for the accredited programme specified below:
                </p>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <p><strong className="text-slate-700">Programme of Study:</strong> <span className="font-bold text-emerald-950">{result.programmeName}</span></p>
                  <p><strong className="text-slate-700">Department:</strong> <span className="font-semibold text-slate-900">{result.departmentName}</span></p>
                  <p><strong className="text-slate-700">Mode of Study:</strong> Full-Time Clinical & Academic Residency</p>
                  <p><strong className="text-slate-700">Session of Admission:</strong> {result.session || '2026/2027'}</p>
                </div>

                <p>
                  This offer is provisional and subject to satisfactory verification of your original O-Level credentials, Local Government Indigene Certificate, Primary School Certificate, and Medical Fitness clearance.
                </p>

                <p>
                  You are required to report to the Student Affairs and Admissions Registry with this slip to complete screening and online course registration.
                </p>
              </div>

              {/* Signatures */}
              <div className="pt-6 border-t-2 border-slate-900 flex justify-between items-end text-xs">
                <div>
                  <p className="font-serif italic text-base font-bold text-slate-900">Mal. Abubakar Sadiq Umar</p>
                  <p className="font-bold text-slate-700">Registrar & Secretary to Academic Board</p>
                  <p className="text-[10px] text-slate-500">Hajiya Rakiya Gerawa College, Kano</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] px-3 py-1 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-300 uppercase">
                    Official Institutional Seal
                  </span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-200 flex justify-between items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Official Letter</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLetterModal(false)}
                  className="text-slate-600 hover:text-slate-900 font-semibold px-4 py-2 text-xs cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
