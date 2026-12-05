import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Programme, Department } from '../../types';
import {
  GraduationCap,
  Award,
  CheckCircle2,
  AlertCircle,
  Printer,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  FileText,
  Building2,
  Calendar,
  Sparkles,
  User,
  Clock,
  BookOpen,
  UploadCloud,
  Bell,
  HelpCircle,
  Download,
  Send,
  Eye,
  CheckSquare,
  Lock,
  MessageSquare
} from 'lucide-react';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { EClassPortalView } from '../eclass/EClassPortalView';
import confetti from 'canvas-confetti';

interface ApplicantPortalProps {
  onNavigate: (view: string) => void;
}

export const ApplicantPortal: React.FC<ApplicantPortalProps> = ({ onNavigate }) => {
  const { user, applicantProfile, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<
    'status' | 'slip' | 'letter' | 'eclass' | 'documents' | 'profile' | 'messages' | 'support'
  >('status');

  const [programme, setProgramme] = useState<Programme | null>(null);
  const [department, setDepartment] = useState<Department | null>(null);
  const [acceptingOffer, setAcceptingOffer] = useState(false);
  const [saveProfileSuccess, setSaveProfileSuccess] = useState(false);

  // Editable Profile State
  const [profileForm, setProfileForm] = useState({
    fullName: applicantProfile?.fullName || user?.fullName || 'Zubaida Haruna Abdullahi',
    email: applicantProfile?.email || user?.email || 'applicant@gmail.com',
    phone: applicantProfile?.phone || '+234 802 999 8877',
    gender: applicantProfile?.gender || 'Female',
    dob: applicantProfile?.dob || '2005-08-12',
    stateOfOrigin: applicantProfile?.stateOfOrigin || 'Kano State',
    lga: applicantProfile?.lga || 'Dala LGA',
    address: applicantProfile?.address || 'No 18 Kurna Babban Layi, Dala, Kano',
    nextOfKin: 'Mal. Haruna Abdullahi (Father) - +234 803 555 1234'
  });

  // Support ticket form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  // Document upload state
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);
  const [docUploadedNotice, setDocUploadedNotice] = useState<string | null>(null);

  const app = applicantProfile;

  useEffect(() => {
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (!d) return;
        if (app?.programmeId) {
          const prog = d.programmes?.find((p: any) => p.id === app.programmeId);
          setProgramme(prog || null);
          if (prog?.departmentId) {
            const dept = d.departments?.find((dep: any) => dep.id === prog.departmentId);
            setDepartment(dept || null);
          }
        }
      })
      .catch(err => console.error('Failed to load portal public data:', err));
  }, [app]);

  const handleAcceptOffer = async () => {
    if (!app) return;
    setAcceptingOffer(true);
    try {
      const res = await fetch('/api/admissions/accept-offer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicantId: app.id })
      });
      if (res.ok) {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        await refreshProfile();
        onNavigate('student_portal');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAcceptingOffer(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveProfileSuccess(true);
    setTimeout(() => setSaveProfileSuccess(false), 3000);
  };

  const handleCreateSupportTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) return;
    setTicketSent(true);
    setTicketSubject('');
    setTicketMessage('');
    setTimeout(() => setTicketSent(false), 4000);
  };

  const handleSimulateUpload = (docName: string) => {
    setUploadingDocType(docName);
    setTimeout(() => {
      setUploadingDocType(null);
      setDocUploadedNotice(`Successfully uploaded ${docName}. Admissions committee will review.`);
      setTimeout(() => setDocUploadedNotice(null), 4000);
    }, 1200);
  };

  // Status progression mapping
  const statusLevels = [
    { key: 'submitted', label: 'Application Submitted', desc: 'Application fee paid & acknowledgement generated' },
    { key: 'under_review', label: 'Under Review', desc: 'Admissions committee evaluating academic credentials' },
    { key: 'document_verified', label: 'Document Verified', desc: 'WAEC/NECO results & indigene certificates authenticated' },
    { key: 'shortlisted', label: 'Shortlisted', desc: 'Candidate qualified for admission consideration' },
    { key: 'admitted', label: 'Admitted', desc: 'Official provisional admission offer granted' }
  ];

  const currentStatusIndex = (() => {
    const s = app?.status || 'submitted';
    if (s === 'registered' || s === 'admitted') return 4;
    if (s === 'shortlisted') return 3;
    if (s === 'document_verified') return 2;
    if (s === 'under_review') return 1;
    return 0;
  })();

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Institutional Header */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-emerald-500/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  Candidate Admission & SIMS Dashboard
                </span>
                <span className="text-[10px] font-mono text-slate-300">
                  2025/2026 Academic Session
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Welcome, {app?.fullName || user?.fullName || 'Prospective Student'}
              </h1>
              <p className="text-xs text-slate-300">
                HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY, KANO STATE, NIGERIA
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-1 text-xs">
              <span className="text-slate-400">Application Reference Number:</span>
              <span className="font-mono font-black text-emerald-300 text-sm bg-black/30 px-3 py-1 rounded-lg border border-emerald-500/30">
                {app?.applicationNumber || 'HRGCHST/2026/000101'}
              </span>
              <span className="text-[11px] text-emerald-200">
                Programme: {programme?.name || 'ND Community Health'}
              </span>
            </div>
          </div>
        </div>

        {/* Multi-Tab Navigation Bar */}
        <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-xs flex overflow-x-auto gap-1 text-xs font-bold scrollbar-none">
          {[
            { id: 'status', label: 'Application Status', icon: ShieldCheck },
            { id: 'slip', label: 'Application Slip', icon: Printer },
            { id: 'letter', label: 'Admission Letter', icon: Award, highlight: app?.status === 'admitted' },
            { id: 'eclass', label: 'E-Class (Virtual Learning)', icon: BookOpen },
            { id: 'documents', label: 'Uploaded Documents', icon: FileText },
            { id: 'profile', label: 'Profile Information', icon: User },
            { id: 'messages', label: 'Messages & Alerts', icon: Bell },
            { id: 'support', label: 'Support & Help Desk', icon: HelpCircle }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-emerald-700 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                } ${tab.highlight ? 'ring-2 ring-emerald-400 text-emerald-950 font-black' : ''}`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.highlight && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: APPLICATION STATUS ================= */}
        {activeTab === 'status' && (
          <div className="space-y-6">
            {/* Status Progress Tracker */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h2 className="text-lg font-black text-slate-900">Application Progression Status</h2>
                  <p className="text-xs text-slate-500">Live credential audit and Admissions Committee stage monitoring</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
                  app?.status === 'admitted' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                }`}>
                  Current Stage: {(app?.status || 'submitted').replace('_', ' ')}
                </span>
              </div>

              {/* Step Progress Bar */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
                {statusLevels.map((lvl, idx) => {
                  const isCompleted = idx <= currentStatusIndex;
                  const isCurrent = idx === currentStatusIndex;
                  return (
                    <div
                      key={lvl.key}
                      className={`p-4 rounded-xl border transition-all ${
                        isCompleted
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      } ${isCurrent ? 'ring-2 ring-emerald-600 shadow-xs' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isCompleted ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-500'
                        }`}>
                          {idx + 1}
                        </span>
                        {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <h3 className="font-bold text-xs leading-snug">{lvl.label}</h3>
                      <p className="text-[11px] mt-1 text-slate-500 leading-tight">{lvl.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Review Remarks Banner */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-slate-800">Admissions Committee Directive & Remarks:</p>
                  <p className="text-slate-600 leading-relaxed">
                    {app?.reviewNotes || 'Your secondary school O-Level results (WAEC/NECO) and LGA certificate have been received. Registry verification is in active progress.'}
                  </p>
                </div>
              </div>

              {/* Action Quick Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div
                  onClick={() => setActiveTab('slip')}
                  className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-xs transition-all cursor-pointer bg-white group space-y-1.5"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Printer className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-900">Official Application Slip</h4>
                  <p className="text-[11px] text-slate-500">View and print your submission pass with barcode/QR code.</p>
                </div>

                <div
                  onClick={() => setActiveTab('letter')}
                  className={`p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                    app?.status === 'admitted'
                      ? 'border-emerald-500 bg-emerald-50 hover:bg-emerald-100 shadow-xs'
                      : 'border-slate-200 bg-slate-50 opacity-75'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-900">Admission Offer Letter</h4>
                  <p className="text-[11px] text-slate-500">
                    {app?.status === 'admitted' ? '✓ Ready to view & print official letter' : 'Locked until admission offer is granted'}
                  </p>
                </div>

                <div
                  onClick={() => setActiveTab('eclass')}
                  className="p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:shadow-xs transition-all cursor-pointer bg-white group space-y-1.5"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-900">E-Class Portal</h4>
                  <p className="text-[11px] text-slate-500">Course materials, slides, lecture schedules, and assignments.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: APPLICATION SLIP ================= */}
        {activeTab === 'slip' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-600">
                Official Acknowledgement & Examination Pass for <strong>{app?.fullName || user?.fullName}</strong>
              </p>
              <button
                onClick={() => window.print()}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Application Slip</span>
              </button>
            </div>

            {/* Printable Application Slip Card */}
            <div id="print-app-slip" className="bg-white p-6 sm:p-10 rounded-2xl border-2 border-slate-800 shadow-lg space-y-6">
              {/* Slip Header */}
              <div className="text-center pb-4 border-b-2 border-slate-800 space-y-1">
                <h2 className="font-black text-slate-950 text-base sm:text-lg uppercase tracking-tight">
                  HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY
                </h2>
                <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  Kano State, Nigeria • Office of the Registrar (Admissions Division)
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  OFFICIAL ONLINE APPLICATION ACKNOWLEDGEMENT SLIP & SCREENING PASS (2025/2026)
                </p>
              </div>

              {/* Bio Details + Passport */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 text-xs">
                <div className="space-y-1.5 grow">
                  <p><span className="font-bold text-slate-600">Candidate Full Name:</span> <strong className="text-slate-900 text-sm uppercase">{app?.fullName || user?.fullName}</strong></p>
                  <p><span className="font-bold text-slate-600">Application Number:</span> <strong className="font-mono text-emerald-800 text-sm">{app?.applicationNumber || 'HRGCHST/2026/000101'}</strong></p>
                  <p><span className="font-bold text-slate-600">Selected Programme:</span> <strong className="text-slate-900">{programme?.name || 'ND Community Health Extension Workers (CHEW)'}</strong></p>
                  <p><span className="font-bold text-slate-600">Academic Department:</span> {department?.name || 'Department of Community Health'}</p>
                  <p><span className="font-bold text-slate-600">State / LGA:</span> {app?.stateOfOrigin || 'Kano State'} ({app?.lga || 'Dala LGA'})</p>
                  <p><span className="font-bold text-slate-600">Phone Number:</span> {app?.phone || '+234 802 999 8877'}</p>
                  <p><span className="font-bold text-slate-600">Application Fee:</span> <strong className="text-emerald-700">PAID (₦10,000.00 - Ref: {app?.applicationFeeRef || 'PAY-904128'})</strong></p>
                </div>

                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div className="w-28 h-32 rounded-lg border-2 border-slate-300 overflow-hidden bg-slate-100 flex items-center justify-center">
                    <img
                      src={app?.passportUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80'}
                      alt="Candidate Passport"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <QRCodeDisplay text={`HRGCHST-APP:${app?.applicationNumber || 'HRGCHST/2026/000101'}`} size={75} />
                  <span className="text-[9px] font-mono text-slate-400">Scan to Verify</span>
                </div>
              </div>

              {/* O-Level Subject Results */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-900 uppercase">
                  O-Level Academic Credentials ({app?.examType || 'WAEC'} - {app?.examYear || '2024'} - Reg: {app?.examNumber || '4201992011'})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {(app?.oLevelSubjects || [
                    { subject: 'English Language', grade: 'B3' },
                    { subject: 'General Mathematics', grade: 'A1' },
                    { subject: 'Biology', grade: 'A1' },
                    { subject: 'Chemistry', grade: 'B2' },
                    { subject: 'Physics', grade: 'B3' },
                    { subject: 'Civic Education', grade: 'A1' }
                  ]).map((sub, idx) => (
                    <div key={idx} className="p-2 rounded bg-slate-50 border border-slate-200 flex justify-between">
                      <span className="text-slate-700">{sub.subject}</span>
                      <strong className="font-mono text-emerald-800">{sub.grade}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1 text-slate-600">
                <p className="font-bold text-slate-800">Important Instructions to Candidate:</p>
                <p>1. Present this slip alongside original academic credentials and certificates during verification.</p>
                <p>2. Keep your Application Reference Number secure for checking your admission status online.</p>
              </div>

              <div className="pt-4 border-t border-slate-300 flex justify-between items-center text-xs text-slate-500">
                <span>Central Admissions Board • Hajiya Rakiya Gerawa College</span>
                <span className="font-mono">Generated: {new Date().toLocaleDateString('en-GB')}</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: ADMISSION LETTER ================= */}
        {activeTab === 'letter' && (
          <div className="space-y-6">
            {app?.status === 'admitted' ? (
              <div className="space-y-6">
                {/* Accept offer banner */}
                <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-6 rounded-2xl shadow-md border border-emerald-500/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-xs font-black uppercase">
                      <Award className="w-3.5 h-3.5" /> Provisional Admission Approved
                    </div>
                    <h2 className="text-xl font-black">Congratulations! Your Admission Letter is Ready</h2>
                    <p className="text-xs text-emerald-100">
                      Accept your offer to activate full course registration in the SIMS Student Portal.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer border border-white/20"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print Official Letter</span>
                    </button>
                    <button
                      onClick={handleAcceptOffer}
                      disabled={acceptingOffer}
                      className="bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{acceptingOffer ? 'Activating Portal...' : 'Accept Offer & Go to SIMS Portal'}</span>
                    </button>
                  </div>
                </div>

                {/* Printable Official Admission Letter */}
                <div id="print-admission-letter" className="bg-white p-8 sm:p-12 rounded-2xl border-2 border-slate-900 shadow-xl space-y-6">
                  <div className="text-center pb-6 border-b-2 border-slate-900 space-y-1.5">
                    <h2 className="font-black text-lg sm:text-xl text-slate-950 uppercase tracking-tight">
                      HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY
                    </h2>
                    <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                      Kano State, Nigeria • Office of the Registrar & Student Affairs
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Plot 14-22 Gerawa Health Sciences Complex, Kano • Motto: Knowledge For Serving Humanity
                    </p>
                  </div>

                  <div className="flex justify-between items-start text-xs border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <p><span className="font-bold text-slate-600">Date of Offer:</span> {new Date().toLocaleDateString('en-GB')}</p>
                      <p><span className="font-bold text-slate-600">Candidate Name:</span> <strong className="uppercase text-slate-900 text-sm">{app?.fullName || user?.fullName}</strong></p>
                      <p><span className="font-bold text-slate-600">Application Number:</span> <strong className="font-mono text-emerald-800">{app?.applicationNumber || 'HRGCHST/2026/000101'}</strong></p>
                      <p><span className="font-bold text-slate-600">State of Origin / LGA:</span> {app?.stateOfOrigin || 'Kano State'} ({app?.lga || 'Dala LGA'})</p>
                    </div>
                    <div className="flex flex-col items-center">
                      <QRCodeDisplay text={`HRGCHST-OFFER:${app?.applicationNumber || 'HRGCHST/2026/000101'}`} size={85} />
                      <span className="text-[9px] text-slate-400 font-mono mt-1">Registry Authenticated</span>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm text-slate-800 leading-relaxed">
                    <h3 className="font-black text-center text-sm uppercase underline decoration-2 underline-offset-4 text-slate-950">
                      PROVISIONAL OFFER OF ADMISSION FOR 2025/2026 ACADEMIC SESSION
                    </h3>

                    <p>
                      Dear <strong>{app?.fullName || user?.fullName}</strong>,
                    </p>

                    <p>
                      I am pleased to convey the approval of the Academic Board and Central Admissions Directorate offering you provisional admission into <strong>Hajiya Rakiya Gerawa College of Health Science and Technology, Kano State, Nigeria</strong> for the accredited programme specified below:
                    </p>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                      <p><strong className="text-slate-700">Programme:</strong> <span className="font-bold text-emerald-950">{programme?.name || 'ND Community Health (CHEW)'}</span></p>
                      <p><strong className="text-slate-700">Department:</strong> <span className="font-semibold text-slate-900">{department?.name || 'Department of Community Health'}</span></p>
                      <p><strong className="text-slate-700">Course Duration:</strong> {programme?.durationYears || 2} Academic Years (Full Time)</p>
                      <p><strong className="text-slate-700">Annual Tuition Fee:</strong> ₦{(programme?.annualFee || 120000).toLocaleString()} NGN</p>
                    </div>

                    <p>
                      This offer of admission is provisional and subject to:
                      <br />1. Satisfactory verification of original academic certificates (WAEC/NECO/NABTEB).
                      <br />2. Production of a valid Certificate of Medical Fitness from an accredited government health facility.
                      <br />3. Payment of the prescribed acceptance fee and commencement of online semester course registration within two weeks of this offer.
                    </p>
                  </div>

                  <div className="pt-8 border-t-2 border-slate-900 flex justify-between items-end text-xs">
                    <div>
                      <p className="font-serif italic text-base font-bold text-slate-900">Mal. Abubakar Sadiq Umar</p>
                      <p className="font-bold text-slate-700">Registrar & Secretary to Academic Board</p>
                      <p className="text-[10px] text-slate-500">Hajiya Rakiya Gerawa College, Kano State</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] px-3 py-1 rounded bg-emerald-100 text-emerald-900 font-bold border border-emerald-300 uppercase">
                        Official Registry Seal
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base text-slate-900">Admission Letter Not Yet Available</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your application is currently undergoing review and document authentication. Your official Admission Letter will become available for printing once approved by the Admissions Board.
                </p>
                <button
                  onClick={() => setActiveTab('status')}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  Check Application Review Status
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: E-CLASS ================= */}
        {activeTab === 'eclass' && (
          <div className="space-y-4">
            <EClassPortalView
              overrideDepartmentId={department?.id}
              overrideProgrammeId={programme?.id}
            />
          </div>
        )}

        {/* ================= TAB 5: UPLOADED DOCUMENTS & STATUS ================= */}
        {activeTab === 'documents' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-black text-slate-900">Uploaded Credentials & Document Status</h2>
              <p className="text-xs text-slate-500">Track Registry verification status and upload replacement copies if required.</p>
            </div>

            {docUploadedNotice && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{docUploadedNotice}</span>
              </div>
            )}

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {[
                { title: 'Passport Photograph', format: 'JPEG (White Background)', status: 'Verified', statusColor: 'bg-emerald-100 text-emerald-800', date: 'Uploaded' },
                { title: 'O-Level Examination Slip (WAEC/NECO)', format: 'Official PDF/Scan', status: 'Verified', statusColor: 'bg-emerald-100 text-emerald-800', date: 'Uploaded' },
                { title: 'Primary School Leaving Certificate', format: 'PDF/Scan', status: 'Verified', statusColor: 'bg-emerald-100 text-emerald-800', date: 'Uploaded' },
                { title: 'Local Government Indigene Certificate', format: 'PDF/Scan', status: 'Verified', statusColor: 'bg-emerald-100 text-emerald-800', date: 'Uploaded' },
                { title: 'Birth Certificate / NPC Age Declaration', format: 'PDF/Scan', status: 'Under Review', statusColor: 'bg-amber-100 text-amber-900', date: 'Pending Registry Stamp' },
                { title: 'Medical Fitness Certificate', format: 'Government Hospital', status: 'Pending Upload', statusColor: 'bg-slate-100 text-slate-600', date: 'Required at registration' }
              ].map((doc, idx) => (
                <div key={idx} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs hover:bg-slate-50">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{doc.title}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${doc.statusColor}`}>
                        {doc.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{doc.format} • {doc.date}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSimulateUpload(doc.title)}
                      disabled={uploadingDocType === doc.title}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{uploadingDocType === doc.title ? 'Uploading...' : 'Replace File'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 6: PROFILE INFORMATION ================= */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">Student & Applicant Profile Information</h2>
                <p className="text-xs text-slate-500">Ensure your contact and legal identity information is updated for official academic records.</p>
              </div>
            </div>

            {saveProfileSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Profile information updated successfully in college registry!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    disabled
                    value={profileForm.fullName}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-semibold"
                  />
                  <span className="text-[10px] text-slate-400">Locked to prevent mismatch with birth certificate.</span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Registered Phone Number *</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    disabled
                    value={profileForm.dob}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State of Origin</label>
                  <input
                    type="text"
                    disabled
                    value={profileForm.stateOfOrigin}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Local Government Area (LGA)</label>
                  <input
                    type="text"
                    disabled
                    value={profileForm.lga}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-semibold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Residential Street Address *</label>
                  <input
                    type="text"
                    value={profileForm.address}
                    onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Next of Kin Contact Details *</label>
                  <input
                    type="text"
                    value={profileForm.nextOfKin}
                    onChange={e => setProfileForm({ ...profileForm, nextOfKin: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Save Profile Updates</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= TAB 7: MESSAGES & NOTIFICATIONS ================= */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-lg font-black text-slate-900">Institutional Announcements & Candidate Notifications</h2>
            <div className="space-y-3">
              {[
                {
                  sender: 'Office of the Registrar',
                  title: 'Credential Verification Notice for 2025/2026 Admissions',
                  date: 'Today, 10:30 AM',
                  content: 'All candidates who have submitted their applications are urged to verify that their secondary school examination numbers (WAEC/NECO) and LGA documents match their registered profile names.'
                },
                {
                  sender: 'Admissions Committee',
                  title: 'CBT Screening & Physical Interview Schedule',
                  date: 'Yesterday, 04:15 PM',
                  content: 'Applicants shortlisted for Community Health, Medical Laboratory, and Nursing Sciences will receive examination hall seat allocations directly in their application dashboard.'
                },
                {
                  sender: 'Bursary Department',
                  title: 'Official Confirmation of Application Fee Payment',
                  date: '3 days ago',
                  content: `Your payment of ₦10,000.00 for the 2025/2026 Online Screening Form has been authenticated (Reference: ${app?.applicationFeeRef || 'PAY-904128'}).`
                }
              ].map((msg, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-800">{msg.sender}</span>
                    <span className="text-slate-400 font-mono text-[11px]">{msg.date}</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">{msg.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{msg.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 8: SUPPORT & HELP DESK ================= */}
        {activeTab === 'support' && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-black text-slate-900">Admissions Support & Help Desk</h2>
              <p className="text-xs text-slate-500">Submit an inquiry directly to the Admissions Registry or ICT Helpdesk.</p>
            </div>

            {ticketSent && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Your ticket has been submitted. An Admissions officer will respond within 24 hours.</span>
              </div>
            )}

            <form onSubmit={handleCreateSupportTicket} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Inquiry Subject / Topic *</label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={e => setTicketSubject(e.target.value)}
                  placeholder="e.g. Issue uploading original LGA Indigene Certificate"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Detailed Inquiry Message *</label>
                <textarea
                  rows={4}
                  required
                  value={ticketMessage}
                  onChange={e => setTicketMessage(e.target.value)}
                  placeholder="Provide any details, error codes, or specific questions..."
                  className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Ticket</span>
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">Direct Contact Information:</p>
              <p>Email: <strong className="text-slate-900">admissions@rgchst.edu.ng</strong></p>
              <p>Helpline: <strong className="text-slate-900">+234 803 123 4567 / +234 802 999 8877</strong></p>
              <p>Office Hours: Monday - Friday, 8:00 AM - 4:00 PM (West Africa Time)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
