import React, { useState } from 'react';
import {
  Stethoscope,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Award,
  ChevronRight,
  ExternalLink,
  Lock,
  HeartHandshake,
  Send,
  CheckCircle2,
  AlertCircle,
  Bell,
  Sparkles,
  Database,
  Calendar,
  FileCheck,
  MonitorCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { saveNewsletterSubscription } from '../../lib/firebase';
import { FeatureFlags, SystemSettings } from '../../types';

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenLogin: () => void;
  featureFlags?: Partial<FeatureFlags>;
  settings?: Partial<SystemSettings>;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenLogin,
  featureFlags,
  settings
}) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [firestoreSaved, setFirestoreSaved] = useState(false);

  const isEnabled = (key: keyof FeatureFlags) => featureFlags?.[key] !== false;

  const validateEmailFormat = (emailStr: string): { isValid: boolean; message?: string } => {
    const trimmed = emailStr.trim();
    if (!trimmed) {
      return { isValid: false, message: 'Please enter your email address.' };
    }
    // Strict client-side email format regex
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmed)) {
      return {
        isValid: false,
        message: 'Please enter a valid email address (e.g., student@rigchest.edu.ng or user@domain.com).'
      };
    }
    return { isValid: true };
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    // Client-side email format validation
    const validation = validateEmailFormat(cleanEmail);
    if (!validation.isValid) {
      setStatus('error');
      setErrorMessage(validation.message || 'Invalid email format.');
      return;
    }

    try {
      setStatus('loading');
      setErrorMessage('');

      // 1. Direct Firebase Firestore persistence
      const firestoreResult = await saveNewsletterSubscription(cleanEmail);
      if (firestoreResult.success) {
        setFirestoreSaved(true);
      }

      // 2. Also notify backend audit log
      try {
        await fetch('/api/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail })
        });
      } catch (backendErr) {
        console.warn('Backend sync note:', backendErr);
      }

      // 3. Clear input field, display success message
      setEmail('');
      setSubscribedEmail(cleanEmail);
      setStatus('success');
      setSuccessMessage(
        'Thank you for subscribing! Your email has been registered in the college newsletter database to receive upcoming academic updates and circulars.'
      );

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.9 }
      });
    } catch (err: any) {
      console.error('Subscription submission error:', err);
      // Even if network glitches, provide clear user feedback
      setStatus('error');
      setErrorMessage('Unable to complete subscription at this time. Please verify your connection and try again.');
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        
        {/* ================= NEWSLETTER SIGNUP SECTION ================= */}
        {isEnabled('newsletterSignup') && (
        <div className="mb-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-emerald-950/70 via-slate-900 to-slate-950 border border-emerald-800/40 shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Newsletter Info */}
            <div className="lg:col-span-6 space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 text-[11px] font-bold uppercase tracking-wider">
                <Bell className="w-3.5 h-3.5 text-emerald-400" />
                <span>Institutional Communiqué</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Stay Updated on College News & Events
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                Subscribe to our newsletter to receive official academic circulars, clinical posting schedules, matriculation announcements, and upcoming health symposium notifications directly in your inbox.
              </p>
            </div>

            {/* Newsletter Input Form */}
            <div className="lg:col-span-6">
              {status === 'success' ? (
                <div
                  id="newsletter-success-alert"
                  className="p-5 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg animate-in fade-in duration-300"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0 mt-0.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-white text-sm">Successfully Subscribed!</p>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          <Database className="w-3 h-3" /> Firestore Synced
                        </span>
                      </div>
                      <p className="text-emerald-200 leading-relaxed">
                        {successMessage}
                      </p>
                      <p className="text-[11px] text-emerald-300 font-mono pt-0.5">
                        Registered address: <span className="font-bold text-white underline">{subscribedEmail}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setStatus('idle');
                      setErrorMessage('');
                      setSuccessMessage('');
                    }}
                    className="text-xs font-bold text-emerald-300 hover:text-white bg-emerald-900/60 hover:bg-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-600/40 transition-colors self-end sm:self-auto shrink-0 cursor-pointer"
                  >
                    Subscribe Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-2.5" noValidate>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        id="newsletter-email-input"
                        name="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status === 'error') {
                            setStatus('idle');
                            setErrorMessage('');
                          }
                        }}
                        placeholder="Enter your email address (e.g. name@example.com)..."
                        aria-label="Email address for college newsletter"
                        aria-invalid={status === 'error'}
                        aria-describedby={status === 'error' ? 'newsletter-error-msg' : undefined}
                        className={`w-full pl-10 pr-4 py-3 text-xs sm:text-sm rounded-xl bg-slate-900/90 text-white placeholder-slate-400 focus:outline-hidden transition-all shadow-inner border ${
                          status === 'error'
                            ? 'border-rose-500/80 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                            : 'border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                        }`}
                        disabled={status === 'loading'}
                      />
                    </div>
                    <button
                      type="submit"
                      id="newsletter-subscribe-btn"
                      disabled={status === 'loading'}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-emerald-900/40"
                    >
                      {status === 'loading' ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Subscribing...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Subscribe</span>
                        </>
                      )}
                    </button>
                  </div>

                  {status === 'error' && (
                    <div
                      id="newsletter-error-msg"
                      className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/40 p-2.5 rounded-xl border border-rose-800/40 animate-in fade-in"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>We respect your privacy. No spam.</span>
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400/80 font-medium">
                      <Database className="w-3 h-3" />
                      <span>Cloud Firestore Stored</span>
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              {settings?.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings?.institutionName || 'Richest Gerawa College'}
                  className="w-12 h-12 rounded-xl object-contain bg-white p-1 border border-emerald-500/30"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shadow-md border border-emerald-500/30">
                  <Stethoscope className="w-6 h-6 text-emerald-200" />
                </div>
              )}
              <div>
                <h3 className="font-extrabold text-white text-base tracking-tight uppercase leading-tight">
                  Richest Gerawa College
                </h3>
                <p className="text-xs font-semibold text-emerald-400 leading-tight tracking-wide uppercase">
                  Of Health Science & Technology, Kano ({settings?.abbreviation || 'RICHEST'})
                </p>
                <p className="text-[10px] text-slate-400">
                  {settings?.branding?.footerTagline || settings?.motto || 'Knowledge For Serving Humanity'}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed pr-4">
              A premier accredited higher health education institution in Kano State dedicated to training clinically competent, ethical, and compassionate health professionals in Community Health (CHEW & JCHEW), Pharmacy Technology, Medical Laboratory, Environmental Health, Public Health, Nursing, and Midwifery.
            </p>

            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Accredited by CHPRBN • PCN • MLSCN • EHORECON • NMCN</span>
              </div>
            </div>
          </div>

          {/* Quick Academic Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Programmes
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button onClick={() => onNavigate('programmes')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Community Health (CHEW & JCHEW)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('programmes')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Pharmacy Technician (PHT)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('programmes')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Medical Laboratory (MLT)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('programmes')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Environmental Health (EVT)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('programmes')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Public Health Technology
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('programmes')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Nursing & Midwifery Sciences
                </button>
              </li>
            </ul>
          </div>

          {/* Portal Access Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Portal Access
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              {isEnabled('level100StudentsList') && (
                <li>
                  <button onClick={() => onNavigate('level100_students')} className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-400" /> 100 Level Students List
                  </button>
                </li>
              )}
              {isEnabled('admissionsPortal') && (
                <>
                  <li>
                    <button onClick={() => onNavigate('admission_wizard')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                      <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Apply for Admission
                    </button>
                  </li>
                  <li>
                    <button onClick={() => onNavigate('admission_portal')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                      <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Tuition & Fee Calculator
                    </button>
                  </li>
                </>
              )}
              {isEnabled('academicCalendar') && (
                <li>
                  <button onClick={() => onNavigate('academic_calendar')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Academic Calendar
                  </button>
                </li>
              )}
              {isEnabled('staffDirectory') && (
                <li>
                  <button onClick={() => onNavigate('staff_directory')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Staff & Faculty Directory
                  </button>
                </li>
              )}
              {isEnabled('directorOffice') && (
                <li>
                  <button onClick={() => onNavigate('director_office')} className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer text-left">
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> School Director ({settings?.directorName || 'Eng. Nuhu Bala'})
                  </button>
                </li>
              )}
              {isEnabled('provostOffice') && (
                <li>
                  <button onClick={() => onNavigate('provost_office')} className="text-amber-400 font-bold hover:text-amber-300 transition-colors flex items-center gap-1.5 cursor-pointer text-left">
                    <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Office of the Provost & CEO
                  </button>
                </li>
              )}
              {isEnabled('ictDepartment') && (
                <li>
                  <button onClick={() => onNavigate('ict_department')} className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors flex items-center gap-1.5 cursor-pointer">
                    <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" /> ICT & CBT Department
                  </button>
                </li>
              )}
              {isEnabled('cbtExaminations') && (
                <li>
                  <a
                    href="https://kasuwarkanawa.github.io/RICHEST-CBT-EXAM-SYSTEM/"
                    className="text-amber-300 font-bold hover:text-amber-200 transition-colors flex items-center gap-1.5"
                  >
                    <MonitorCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" /> CBT EXAMINATION PORTAL
                  </a>
                </li>
              )}
              {isEnabled('digitalLibrary') && (
                <li>
                  <button onClick={() => onNavigate('digital_library')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Digital Library & Journals
                  </button>
                </li>
              )}
              {isEnabled('documentVerification') && (
                <li>
                  <button onClick={() => onNavigate('verify_portal')} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-500" /> Document Verification
                  </button>
                </li>
              )}
              <li>
                <button onClick={onOpenLogin} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 font-semibold text-emerald-300 cursor-pointer">
                  <ChevronRight className="w-3.5 h-3.5 text-emerald-400" /> Super Admin CPanel
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Address */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider">
              Contact College
            </h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{settings?.address || 'Plot 14-22 Gerawa Health Sciences Complex, Along Zaria Road, Kano State, Nigeria'}</span>
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{settings?.phone || '+234 803 123 4567'}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{settings?.email || 'admissions@rgchst.edu.ng'}</span>
              </p>
              <div className="pt-2">
                <p className="text-xs text-slate-500">
                  Admissions Office Hours: Monday - Friday (8:00 AM - 4:00 PM)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Clinical Affiliations Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-slate-300">
              <HeartHandshake className="w-4 h-4 text-rose-400" />
              <span className="font-medium">Official Clinical Training Affiliates:</span>
            </div>
            <div className="flex flex-wrap gap-4 text-slate-400">
              <span>• Aminu Kano Teaching Hospital (AKTH)</span>
              <span>• Murtala Muhammad Specialist Hospital (MMSH)</span>
              <span>• Muhammad Abdullahi Wase Teaching Hospital (Nassarawa)</span>
              <span>• Kano Municipal Primary Health Centers</span>
            </div>
          </div>
        </div>

        {/* ================= STANDARD FOOTER BOTTOM BAR ================= */}
        <div className="mt-8 pt-6 pb-2 border-t border-slate-800/80">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
            
            {/* Copyright & Accreditation info */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start lg:items-center gap-2 sm:gap-3 text-slate-400 text-center sm:text-left">
              <p>
                © {new Date().getFullYear()} {settings?.institutionName || 'Richest Gerawa College of Health Science and Technology Kano (RIGCHEST)'}. All rights reserved.
              </p>
              <span className="hidden sm:inline text-slate-700">|</span>
              <span className="text-slate-400 font-medium">
                Accredited by NBTE & Kano State Ministry of Health
              </span>
            </div>

            {/* Academic Year & Legal Links */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-slate-400">
              
              {/* Current Academic Year Indicator */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-emerald-400 font-mono text-[11px] font-semibold tabular-nums">
                <Calendar className="w-3 h-3 text-emerald-400" />
                <span>Academic Year: {settings?.currentSession || '2025/2026'}</span>
              </div>

              <span className="text-slate-700 hidden sm:inline">•</span>

              {/* Privacy Policy Link */}
              <button
                id="footer-privacy-policy-link"
                onClick={() => onNavigate('privacy_policy')}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-emerald-400 transition-colors font-medium cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Privacy Policy</span>
              </button>

              <span className="text-slate-700">•</span>

              {/* Academic Regulations */}
              <button
                onClick={() => onNavigate('about_us')}
                className="hover:text-emerald-400 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                Academic Regulations
              </button>

              <span className="text-slate-700">•</span>

              {/* Verification Link */}
              <button
                onClick={() => onNavigate('verify_portal')}
                className="inline-flex items-center gap-1 hover:text-emerald-400 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <FileCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>Credential Verification</span>
              </button>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
};
