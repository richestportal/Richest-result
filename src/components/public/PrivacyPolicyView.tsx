import React, { useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  FileText,
  Eye,
  Server,
  UserCheck,
  Building2,
  Mail,
  Phone,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface PrivacyPolicyViewProps {
  onNavigate: (view: string) => void;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ onNavigate }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Breadcrumb & Back button */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('public_home')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
            Official Document • Ref: RIGCHEST/DPO/POL-2025/01
          </span>
        </div>

        {/* Hero Section */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 sm:p-10 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Nigeria Data Protection Regulation (NDPR) & Global Compliance</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Institutional Privacy & Student Data Protection Policy
          </h1>

          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Richest Gerawa College of Health Science and Technology Kano (RIGCHEST) is dedicated to protecting the privacy, confidentiality, and security of personal, academic, clinical, and biometric information belonging to our students, applicants, faculty members, alumni, and website visitors.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>• Effective Date: September 1, 2025</span>
            <span>• Current Academic Session: 2025/2026</span>
            <span>• Governed by: NDPR & National Board for Technical Education (NBTE)</span>
          </div>
        </div>

        {/* Policy Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Section 1: Information We Collect */}
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              1. Information We Collect
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              We collect information necessary for academic administration, admissions evaluation, clinical postings, and bursary accounting:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
              <li><strong>Applicant & Student Records:</strong> Full name, date of birth, contact address, national identification (NIN), O'Level results, and passport photographs.</li>
              <li><strong>Academic & Clinical Data:</strong> Continuous assessments, exam grades, semester GPAs, and clinical posting evaluations.</li>
              <li><strong>Newsletter & Inquiry Data:</strong> Email addresses submitted for college bulletins and notifications.</li>
              <li><strong>Financial Information:</strong> Remita/bursary payment reference numbers and tuition transaction receipts.</li>
            </ul>
          </div>

          {/* Section 2: How We Use Your Data */}
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              2. How Your Data Is Utilized
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Your personal and academic data is exclusively processed for legitimate educational and statutory purposes:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
              <li>Processing matriculation, admission clearances, and official student indexation.</li>
              <li>Generating verified academic transcripts, examination clearance cards, and statement of results.</li>
              <li>Coordinating clinical placements across accredited hospitals (e.g. AKTH, MMSH).</li>
              <li>Delivering institutional circulars, exam timetables, and campus emergency alerts.</li>
            </ul>
          </div>

          {/* Section 3: Data Security & Cloud Storage */}
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400 flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              3. Data Security & Storage Architecture
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              RIGCHEST employs industry-standard encryption protocols and secure database backends:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
              <li>All web and API traffic is encrypted in transit via Transport Layer Security (TLS 1.3/HTTPS).</li>
              <li>Persistent data is secured in authenticated cloud and local databases with role-based access control (RBAC).</li>
              <li>Strict firewall rules prevent unauthorized external modifications to student scores or financial ledgers.</li>
              <li>Regular automated audits and disaster recovery backups prevent data loss.</li>
            </ul>
          </div>

          {/* Section 4: Your Rights & Consent */}
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              4. Individual Rights Under NDPR
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              As a data subject, you retain full rights regarding your personal records held by the College:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
              <li><strong>Right to Access:</strong> Request review of personal data in your Student Information Management System (SIMS) profile.</li>
              <li><strong>Right to Rectification:</strong> Formally request correction of inaccurate biodata via the Registrar's Office.</li>
              <li><strong>Right to Opt-Out:</strong> Unsubscribe from newsletter announcements at any time with one click.</li>
              <li><strong>Data Portability:</strong> Obtain certified electronic copies of your academic transcript.</li>
            </ul>
          </div>

        </div>

        {/* Contact Data Protection Officer */}
        <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white rounded-3xl p-8 border border-emerald-800/40 shadow-md space-y-4">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <h2 className="text-xl font-bold">Data Protection & Privacy Inquiries</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            If you have questions regarding this policy, wish to exercise your data subject rights, or require assistance with student record verification, please contact our Institutional Data Protection Officer:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-slate-200">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>dpo@rgchst.edu.ng</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>+234 803 123 4567 (Ext 104)</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>Registrar's Office, Kano Campus</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
