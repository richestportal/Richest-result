import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Programme, Faculty, Department } from '../../types';
import {
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  User,
  BookOpen,
  FileText,
  CreditCard,
  Printer,
  ArrowRight,
  ArrowLeft,
  UploadCloud,
  ShieldCheck,
  Award,
  Sparkles,
  QrCode,
  Save,
  Lock,
  Building2,
  CheckSquare,
  Eye,
  LogIn,
  UserPlus
} from 'lucide-react';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { PasswordResetModal } from '../auth/PasswordResetModal';
import confetti from 'canvas-confetti';

interface ApplicationWizardProps {
  onNavigate: (view: string) => void;
}

export const ApplicationWizard: React.FC<ApplicationWizardProps> = ({ onNavigate }) => {
  const { user, applicantProfile, refreshProfile, login } = useAuth();
  const [currentStep, setCurrentStep] = useState<number>(user ? 1 : 0);
  const [programmes, setProgrammes] = useState<Programme[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Account creation / Login tab in Step 0
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: applicantProfile?.fullName || user?.fullName || '',
    email: applicantProfile?.email || user?.email || '',
    phone: applicantProfile?.phone || '',
    gender: applicantProfile?.gender || 'Female',
    dob: applicantProfile?.dob || '2005-08-12',
    stateOfOrigin: applicantProfile?.stateOfOrigin || 'Kano State',
    lga: applicantProfile?.lga || 'Dala LGA',
    nationality: applicantProfile?.nationality || 'Nigerian',
    address: applicantProfile?.address || 'No 18 Kurna Babban Layi, Dala, Kano',
    passportUrl: applicantProfile?.passportUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',

    // Academic History
    previousSchool: applicantProfile?.previousSchool || 'Government Girls College, Dala, Kano',
    qualification: 'SSCE (WAEC)',
    examType: applicantProfile?.examType || 'WAEC',
    examNumber: applicantProfile?.examNumber || '4201992011',
    examYear: applicantProfile?.examYear || '2024',
    oLevelSubjects: applicantProfile?.oLevelSubjects || [
      { subject: 'English Language', grade: 'B3' },
      { subject: 'General Mathematics', grade: 'A1' },
      { subject: 'Biology', grade: 'A1' },
      { subject: 'Chemistry', grade: 'B2' },
      { subject: 'Physics', grade: 'B3' },
      { subject: 'Civic Education', grade: 'A1' }
    ],

    // Department & Programme
    departmentId: 'dept-nursing',
    programmeId: applicantProfile?.programmeId || 'prog-1',
    studyMode: 'Full Time (Clinical / Campus)',
    preferredSession: '2026/2027',

    // Documents
    documents: {
      passport: true,
      olevel: true,
      primarySchool: true,
      indigeneCert: true,
      birthCert: true
    },

    // Declaration
    agreedToTerms: false,

    // Payment
    paymentMethod: 'Paystack'
  });

  const [savedDraftNotice, setSavedDraftNotice] = useState<string | null>(null);
  const [draftSaving, setDraftSaving] = useState(false);
  const [submittedApplication, setSubmittedApplication] = useState<any | null>(applicantProfile || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/public/data')
      .then(res => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then(d => {
        if (!d) return;
        setProgrammes(d.programmes || []);
        setFaculties(d.faculties || []);
        setDepartments(d.departments || []);

        if (d.departments?.length && !formData.departmentId) {
          setFormData(prev => ({ ...prev, departmentId: d.departments[0].id }));
        }
      })
      .catch(err => console.error('Failed to load application wizard data:', err));
  }, []);

  // Sync user details if logged in
  useEffect(() => {
    if (user && !formData.fullName) {
      setFormData(prev => ({
        ...prev,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone || prev.phone
      }));
    }
  }, [user]);

  // Filter programmes by selected department
  const filteredProgrammes = programmes.filter(p => {
    if (!formData.departmentId) return true;
    return p.departmentId === formData.departmentId;
  });

  const selectedProgObj = programmes.find(p => p.id === formData.programmeId) || programmes[0] || {
    name: 'ND Community Health Extension Workers (CHEW)',
    degreeType: 'ND',
    durationYears: 2,
    annualFee: 120000,
    admissionRequirements: ['5 O-Level credit passes in English, Maths, Biology, Chemistry, Physics'],
    description: 'Accredited training for primary healthcare leaders and community clinicians.'
  };

  const selectedDeptObj = departments.find(d => d.id === formData.departmentId) || departments[0] || {
    name: 'Department of Community Health'
  };

  const handleSubjectChange = (index: number, field: 'subject' | 'grade', value: string) => {
    const updated = [...formData.oLevelSubjects];
    updated[index][field] = value;
    setFormData({ ...formData, oLevelSubjects: updated });
  };

  const handleAddSubject = () => {
    setFormData({
      ...formData,
      oLevelSubjects: [...formData.oLevelSubjects, { subject: 'Agricultural Science', grade: 'B3' }]
    });
  };

  const handleRemoveSubject = (index: number) => {
    if (formData.oLevelSubjects.length <= 5) return;
    const updated = formData.oLevelSubjects.filter((_, i) => i !== index);
    setFormData({ ...formData, oLevelSubjects: updated });
  };

  // STEP 0: Account Creation / Login Handler
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      if (authMode === 'register') {
        const res = await fetch('/api/auth/register-applicant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: authFullName,
            email: authEmail,
            phone: authPhone,
            password: authPassword
          })
        });

        const data = await res.json();
        if (res.ok) {
          setFormData(prev => ({
            ...prev,
            fullName: authFullName,
            email: authEmail,
            phone: authPhone
          }));
          await refreshProfile();
          setCurrentStep(1);
          setSavedDraftNotice(`Account created successfully! Your Application Number is ${data.applicantProfile?.applicationNumber}`);
          setTimeout(() => setSavedDraftNotice(null), 6000);
        } else {
          setAuthError(data.error || 'Failed to create account.');
        }
      } else {
        // Login existing
        const ok = await login(authEmail, 'applicant');
        if (ok) {
          await refreshProfile();
          setCurrentStep(1);
        } else {
          setAuthError('Invalid credentials. Please verify your email and password.');
        }
      }
    } catch (e) {
      setAuthError('Server error during authentication.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Save Application and Continue Later
  const handleSaveDraft = async () => {
    setDraftSaving(true);
    setSavedDraftNotice(null);
    try {
      const applicantId = applicantProfile?.id || user?.id || 'draft-applicant';
      const res = await fetch('/api/admissions/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantId,
          data: formData
        })
      });

      if (res.ok) {
        const d = await res.json();
        setSavedDraftNotice('Application draft saved successfully! You can log in anytime to continue your application.');
        setTimeout(() => setSavedDraftNotice(null), 5000);
      }
    } catch (e) {
      setSavedDraftNotice('Draft saved locally in your active session.');
      setTimeout(() => setSavedDraftNotice(null), 5000);
    } finally {
      setDraftSaving(false);
    }
  };

  // Submit Application
  const handleSubmitApplication = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      let applicantId = applicantProfile?.id;

      if (!applicantId) {
        const regRes = await fetch('/api/auth/register-applicant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone
          })
        });
        const regData = await regRes.json();
        applicantId = regData.applicantProfile?.id;
      }

      const res = await fetch('/api/admissions/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantId: applicantId || 'app-1',
          data: formData
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSubmittedApplication(data.applicant);
        setCurrentStep(7); // Final Slip Step
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        refreshProfile();
      } else {
        const err = await res.json();
        setErrorMsg(err.error || 'Submission failed.');
      }
    } catch (err) {
      setErrorMsg('Error contacting admission server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-emerald-500/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <GraduationCap className="w-4 h-4" /> Official Online Admissions • 2026/2027 Session
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              New Student Application
            </h1>
            <p className="text-xs text-slate-300 max-w-xl">
              HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY, KANO STATE, NIGERIA
            </p>
          </div>

          <div className="flex items-center gap-2">
            {currentStep > 0 && currentStep < 7 && (
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={draftSaving}
                className="bg-white/10 hover:bg-white/20 text-emerald-200 border border-emerald-400/40 text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4 text-emerald-400" />
                <span>{draftSaving ? 'Saving...' : 'Save Draft'}</span>
              </button>
            )}
            <button
              onClick={() => onNavigate('admission_portal')}
              className="text-xs font-semibold text-slate-300 hover:text-white border border-slate-700 bg-slate-800/80 px-3.5 py-2 rounded-xl"
            >
              Admissions Info
            </button>
          </div>
        </div>

        {savedDraftNotice && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{savedDraftNotice}</span>
          </div>
        )}

        {/* Stepper Navigation Bar (Steps 1 through 6) */}
        {currentStep >= 1 && currentStep <= 6 && (
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold overflow-x-auto pb-1 gap-2">
              {[
                { step: 1, label: 'Bio Data' },
                { step: 2, label: 'O-Level Academic' },
                { step: 3, label: 'Dept & Course' },
                { step: 4, label: 'Upload Documents' },
                { step: 5, label: 'Review Details' },
                { step: 6, label: 'Screening Fee' }
              ].map(s => (
                <div
                  key={s.step}
                  onClick={() => currentStep > s.step && setCurrentStep(s.step)}
                  className={`flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    currentStep === s.step
                      ? 'text-emerald-800 font-black'
                      : currentStep > s.step
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      currentStep === s.step
                        ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-emerald-300'
                        : currentStep > s.step
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {s.step}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Form Container */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 0: APPLICANT AUTHENTICATION / ACCOUNT CREATION */}
          {currentStep === 0 && (
            <div className="space-y-6 max-w-lg mx-auto py-4 animate-in fade-in duration-200">
              <div className="text-center space-y-1">
                <h2 className="text-xl font-black text-slate-900">
                  {authMode === 'register' ? 'Create Applicant Account' : 'Applicant Portal Login'}
                </h2>
                <p className="text-xs text-slate-500">
                  {authMode === 'register'
                    ? 'Start a new application for 2026/2027 admissions and receive your unique Application Number.'
                    : 'Sign in to access your saved application draft or print acknowledgement slips.'}
                </p>
              </div>

              {/* Toggle Register / Login */}
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => { setAuthMode('register'); setAuthError(null); }}
                  className={`grow py-2 rounded-lg transition-all cursor-pointer ${
                    authMode === 'register' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  New Applicant (Register)
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('login'); setAuthError(null); }}
                  className={`grow py-2 rounded-lg transition-all cursor-pointer ${
                    authMode === 'login' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Existing Applicant (Login)
                </button>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs">
                {authMode === 'register' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Full Legal Name (Surname First) *</label>
                    <input
                      type="text"
                      required
                      value={authFullName}
                      onChange={e => setAuthFullName(e.target.value)}
                      placeholder="e.g. Sani Fatima Abubakar"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    placeholder="e.g. applicant@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {authMode === 'register' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Mobile Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={authPhone}
                      onChange={e => setAuthPhone(e.target.value)}
                      placeholder="e.g. 08031234567"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block font-semibold text-slate-700">Account Password *</label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setResetModalOpen(true)}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-medium hover:underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={e => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  {authLoading ? (
                    <span>Authenticating...</span>
                  ) : authMode === 'register' ? (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Create Account & Start Application</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Sign In & Continue Application</span>
                    </>
                  )}
                </button>
              </form>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs text-slate-500 hover:text-slate-800 underline"
                >
                  Continue as Guest for Now →
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: PERSONAL & BIO DATA */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Step 1: Personal & Bio Data</h2>
                  <p className="text-xs text-slate-500">Provide legal personal details matching your birth certificate.</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Full Legal Name (Surname First) *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gender *</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option>Female</option>
                    <option>Male</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={formData.dob}
                    onChange={e => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State of Origin *</label>
                  <input
                    type="text"
                    required
                    value={formData.stateOfOrigin}
                    onChange={e => setFormData({ ...formData, stateOfOrigin: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Local Government Area (LGA) *</label>
                  <input
                    type="text"
                    required
                    value={formData.lga}
                    onChange={e => setFormData({ ...formData, lga: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Residential Street Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-300 px-4 py-2 rounded-xl"
                >
                  Save Draft & Continue Later
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Proceed to O-Level Academic Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: O-LEVEL ACADEMIC DETAILS */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Step 2: Academic History & O-Level Results</h2>
                  <p className="text-xs text-slate-500">Enter secondary school WAEC, NECO, or NABTEB subjects and grades.</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Previous Secondary School *</label>
                  <input
                    type="text"
                    required
                    value={formData.previousSchool}
                    onChange={e => setFormData({ ...formData, previousSchool: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Exam Type *</label>
                  <select
                    value={formData.examType}
                    onChange={e => setFormData({ ...formData, examType: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option>WAEC</option>
                    <option>NECO</option>
                    <option>NABTEB</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Examination Center / Reg No *</label>
                  <input
                    type="text"
                    required
                    value={formData.examNumber}
                    onChange={e => setFormData({ ...formData, examNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Examination Year *</label>
                  <input
                    type="text"
                    required
                    value={formData.examYear}
                    onChange={e => setFormData({ ...formData, examYear: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* O-Level Subject Grades Table */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-slate-800">
                    O-Level Subjects & Obtained Grades (Minimum 5 Credits Required)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddSubject}
                    className="text-xs text-emerald-700 font-bold hover:underline"
                  >
                    + Add Subject
                  </button>
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {formData.oLevelSubjects.map((subj, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 flex items-center gap-3 text-xs">
                      <span className="w-5 text-slate-400 font-mono">{idx + 1}.</span>
                      <input
                        type="text"
                        value={subj.subject}
                        onChange={e => handleSubjectChange(idx, 'subject', e.target.value)}
                        className="grow px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                      />
                      <select
                        value={subj.grade}
                        onChange={e => handleSubjectChange(idx, 'grade', e.target.value)}
                        className="w-24 px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-emerald-800"
                      >
                        <option>A1</option>
                        <option>B2</option>
                        <option>B3</option>
                        <option>C4</option>
                        <option>C5</option>
                        <option>C6</option>
                        <option>D7</option>
                        <option>E8</option>
                        <option>F9</option>
                      </select>
                      {formData.oLevelSubjects.length > 5 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSubject(idx)}
                          className="text-rose-600 hover:text-rose-800 font-bold px-2"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  ← Back to Step 1
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Select Department & Programme</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DEPARTMENT & PROGRAMME SELECTION */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Step 3: Choice of Department & Programme</h2>
                  <p className="text-xs text-slate-500">First select your academic department, then choose your accredited course.</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Department Selection */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Select Academic Department *
                  </label>
                  <select
                    value={formData.departmentId}
                    onChange={e => {
                      const newDeptId = e.target.value;
                      const matchedProgs = programmes.filter(p => p.departmentId === newDeptId);
                      setFormData({
                        ...formData,
                        departmentId: newDeptId,
                        programmeId: matchedProgs[0]?.id || formData.programmeId
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 text-xs"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                </div>

                {/* Programme Selection */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Select Programme / Course of Study *
                  </label>
                  <select
                    value={formData.programmeId}
                    onChange={e => setFormData({ ...formData, programmeId: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-emerald-950 focus:ring-2 focus:ring-emerald-500 text-xs"
                  >
                    {filteredProgrammes.length > 0 ? (
                      filteredProgrammes.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.degreeType} - {p.durationYears} Years) - ₦{(p.annualFee || 120000).toLocaleString()}/yr
                        </option>
                      ))
                    ) : (
                      programmes.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.degreeType} - {p.durationYears} Years)
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Course Details Card */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {selectedProgObj.degreeType || 'ND'} Accredited
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 mt-1">{selectedProgObj.name}</h3>
                    </div>
                    <span className="font-mono font-bold text-emerald-800 text-xs">
                      ₦{(selectedProgObj.annualFee || 120000).toLocaleString()} / Year
                    </span>
                  </div>

                  <p className="text-slate-600 leading-relaxed">{selectedProgObj.description}</p>

                  <div className="pt-2 border-t border-slate-200 space-y-1">
                    <p className="font-semibold text-slate-800">Minimum Entry Requirements:</p>
                    <p className="text-[11px] text-slate-600">
                      {selectedProgObj.admissionRequirements ? selectedProgObj.admissionRequirements.join(' • ') : '5 O-Level Credit passes in Science subjects.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Study Mode</label>
                    <select
                      value={formData.studyMode}
                      onChange={e => setFormData({ ...formData, studyMode: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                    >
                      <option>Full Time (Clinical / Campus)</option>
                      <option>Part Time / Weekend</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Preferred Academic Session</label>
                    <input
                      type="text"
                      disabled
                      value={formData.preferredSession}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  ← Back to Step 2
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Proceed to Document Upload</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: UPLOAD REQUIRED DOCUMENTS */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Step 4: Upload Required Credentials</h2>
                  <p className="text-xs text-slate-500">Attach clear digital copies of your passport photo and educational certificates.</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {[
                  { key: 'passport', title: 'Passport Photograph *', desc: 'Clear white background, JPEG/PNG format', icon: UploadCloud },
                  { key: 'olevel', title: 'O-Level Result Slip (WAEC/NECO) *', desc: 'Official printout with scratch card pin/reference', icon: FileText },
                  { key: 'primarySchool', title: 'Primary School Leaving Certificate *', desc: 'First School Leaving Certificate (FSLC)', icon: FileText },
                  { key: 'indigeneCert', title: 'LGA Indigene Identification Letter *', desc: 'Signed by Local Government Chairman', icon: ShieldCheck },
                  { key: 'birthCert', title: 'Birth Certificate / NPC Age Declaration *', desc: 'National Population Commission certificate', icon: FileText }
                ].map(doc => (
                  <div key={doc.key} className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <doc.icon className="w-5 h-5 text-emerald-700" />
                        <div>
                          <h3 className="font-bold text-slate-900">{doc.title}</h3>
                          <p className="text-[11px] text-slate-500">{doc.desc}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-slate-200 text-[11px]">
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> File Selected & Attached
                      </span>
                      <button
                        type="button"
                        className="text-slate-600 hover:underline font-semibold"
                      >
                        Change File
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  ← Back to Step 3
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(5)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Review Complete Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW APPLICATION BEFORE SUBMIT */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Step 5: Review Application Details</h2>
                  <p className="text-xs text-slate-500">Carefully verify all information before proceeding to fee payment and final submission.</p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
              </div>

              {/* Review Summary Cards */}
              <div className="space-y-4 text-xs">
                {/* Bio Summary */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h3 className="font-bold text-slate-900">1. Personal & Contact Information</h3>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="text-emerald-700 hover:underline font-bold"
                    >
                      Edit Bio Data
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-slate-700">
                    <p><strong>Name:</strong> {formData.fullName}</p>
                    <p><strong>Email:</strong> {formData.email}</p>
                    <p><strong>Phone:</strong> {formData.phone}</p>
                    <p><strong>Gender:</strong> {formData.gender}</p>
                    <p><strong>DOB:</strong> {formData.dob}</p>
                    <p><strong>State / LGA:</strong> {formData.stateOfOrigin} ({formData.lga})</p>
                  </div>
                </div>

                {/* Academic Summary */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h3 className="font-bold text-slate-900">2. Academic History & O-Level Results</h3>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="text-emerald-700 hover:underline font-bold"
                    >
                      Edit Academic
                    </button>
                  </div>
                  <p><strong>Exam:</strong> {formData.examType} ({formData.examYear}) - {formData.examNumber}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {formData.oLevelSubjects.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px]">
                        {s.subject}: <strong className="text-emerald-800">{s.grade}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Course Summary */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h3 className="font-bold text-slate-900">3. Selected Health Programme</h3>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(3)}
                      className="text-emerald-700 hover:underline font-bold"
                    >
                      Edit Course
                    </button>
                  </div>
                  <p><strong>Department:</strong> {selectedDeptObj.name}</p>
                  <p><strong>Programme:</strong> <strong className="text-emerald-950">{selectedProgObj.name}</strong> ({selectedProgObj.degreeType})</p>
                  <p><strong>Study Mode:</strong> {formData.studyMode} • Session: {formData.preferredSession}</p>
                </div>

                {/* Declaration Checkbox */}
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.agreedToTerms}
                      onChange={e => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                      className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-slate-800 leading-relaxed">
                      <strong>Solemn Declaration:</strong> I hereby declare that all information, certificates, and credentials submitted in this application are authentic and true. I understand that any false statement leads to immediate disqualification and revocation of admission.
                    </span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  ← Back to Step 4
                </button>
                <button
                  type="button"
                  disabled={!formData.agreedToTerms}
                  onClick={() => setCurrentStep(6)}
                  className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Proceed to Application Fee & Submission</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: APPLICATION FEE & FINAL SUBMISSION */}
          {currentStep === 6 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Step 6: Application Processing Fee & Submit</h2>
                <p className="text-xs text-slate-500">Pay the screening invoice to generate your official Application Slip and unique Application Number.</p>
              </div>

              {/* Fee Breakdown Card */}
              <div className="p-6 rounded-2xl bg-slate-950 text-white space-y-4 shadow-md">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <div>
                    <p className="text-xs text-emerald-400 font-bold uppercase">Online Application Invoice</p>
                    <h3 className="text-base font-bold text-white mt-0.5">{selectedProgObj.name}</h3>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded bg-emerald-900 text-emerald-300 font-bold border border-emerald-700">
                    2026/2027 Session
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Online Application Form Fee:</span>
                    <span className="font-mono font-bold text-white">₦8,000.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CBT Screening & Portal Verification Fee:</span>
                    <span className="font-mono font-bold text-white">₦2,000.00</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold text-white">
                    <span>Total Amount Due:</span>
                    <span className="font-mono text-emerald-400 text-base">₦10,000.00 NGN</span>
                  </div>
                </div>
              </div>

              {/* Payment Gateway Selector */}
              <div className="space-y-3 text-xs">
                <label className="block font-semibold text-slate-800">Select Payment Gateway</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {['Paystack', 'Remita', 'Direct Bank Card (Mastercard/Visa)'].map((method, i) => (
                    <div
                      key={i}
                      onClick={() => setFormData({ ...formData, paymentMethod: method })}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center gap-2 ${
                        formData.paymentMethod === method
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{method}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCurrentStep(5)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  ← Back to Step 5
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitApplication}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-8 py-3 rounded-xl text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Submitting Application & Processing Payment...</span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Submit Application & Pay (₦10,000)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: SUBMISSION SUCCESS & OFFICIAL ACKNOWLEDGEMENT SLIP */}
          {currentStep === 7 && submittedApplication && (
            <div className="space-y-6 animate-in zoom-in-95 duration-300">
              <div className="p-6 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h2 className="text-xl font-black text-emerald-950">
                  Application Successfully Registered!
                </h2>
                <p className="text-xs text-emerald-800 max-w-lg mx-auto leading-relaxed">
                  Your unique Application Number is <strong className="font-mono text-emerald-950 text-sm">{submittedApplication.applicationNumber}</strong>. Please print your Acknowledgement Slip below or access your Application Dashboard.
                </p>
              </div>

              {/* Printable Acknowledgement Slip Card */}
              <div id="print-slip" className="bg-white p-6 sm:p-8 rounded-2xl border-2 border-slate-800 shadow-lg space-y-6">
                <div className="text-center pb-4 border-b-2 border-slate-800 space-y-1">
                  <h3 className="font-black text-slate-950 text-base uppercase tracking-tight">
                    HAJIYA RAKIYA GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY
                  </h3>
                  <p className="text-xs font-bold text-emerald-800 uppercase">
                    Kano State, Nigeria • Central Admissions Directorate (2026/2027)
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    OFFICIAL APPLICATION ACKNOWLEDGEMENT & EXAMINATION PASS
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 text-xs">
                  <div className="space-y-1">
                    <p><span className="font-bold text-slate-600">Applicant Name:</span> <strong className="text-slate-900">{submittedApplication.fullName}</strong></p>
                    <p><span className="font-bold text-slate-600">Application Number:</span> <strong className="font-mono text-emerald-800">{submittedApplication.applicationNumber}</strong></p>
                    <p><span className="font-bold text-slate-600">Applied Programme:</span> <strong className="text-slate-900">{selectedProgObj.name}</strong></p>
                    <p><span className="font-bold text-slate-600">Academic Department:</span> {selectedDeptObj.name}</p>
                    <p><span className="font-bold text-slate-600">State / LGA:</span> {submittedApplication.stateOfOrigin} ({submittedApplication.lga})</p>
                    <p><span className="font-bold text-slate-600">Application Fee:</span> <strong className="text-emerald-700">PAID (₦10,000.00 - Ref: {submittedApplication.applicationFeeRef})</strong></p>
                  </div>

                  <div className="flex flex-col items-center">
                    <QRCodeDisplay text={`HRGCHST-APP:${submittedApplication.applicationNumber}`} size={95} />
                    <span className="text-[10px] text-slate-500 font-mono mt-1">Scan to Verify</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap justify-between items-center gap-4 text-xs">
                  <button
                    onClick={() => window.print()}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Acknowledgement Slip</span>
                  </button>

                  <button
                    onClick={() => onNavigate('applicant_portal')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Proceed to Application Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Password Reset Modal */}
      <PasswordResetModal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        initialIdentifier={authEmail}
        onSuccessLogin={(resolvedEmail) => {
          if (resolvedEmail) setAuthEmail(resolvedEmail);
          setResetModalOpen(false);
        }}
      />
    </div>
  );
};
