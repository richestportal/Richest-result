import React, { useState } from 'react';
import {
  FileText,
  Send,
  CheckCircle2,
  Clock,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  Building2,
  Globe,
  Mail,
  Truck,
  Download,
  AlertCircle,
  ExternalLink,
  QrCode,
  CreditCard,
  Layers,
  Sparkles,
  ArrowRight,
  UserCheck,
  GraduationCap,
  Award,
  BookOpen,
  TrendingUp,
  LineChart as LineChartIcon
} from 'lucide-react';
import { Student, TranscriptApplication, RemitaInvoiceData } from '../../types';
import { RemitaPaymentModal } from '../remita/RemitaPaymentModal';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { GpaAnalyticsVisualizer } from './GpaAnalyticsVisualizer';

interface TranscriptRequestModuleProps {
  student: Student;
  programme?: any;
}

const INITIAL_TRANSCRIPTS: TranscriptApplication[] = [
  {
    id: 'tr-1',
    trackingNumber: 'TRN-2026-8842',
    studentId: 'std-1',
    studentName: 'Amina Yusuf Danbatta',
    matricNumber: 'RGCHST/2024/ND/NUR/042',
    programme: 'ND Nursing Sciences',
    department: 'Department of Nursing Sciences',
    graduationYear: '2026 (In View)',
    destinationInstitution: 'World Education Services (WES) Canada',
    destinationAddress: 'WES Reference # 5910294, 2 Carlton Street, Suite 1400, Toronto, ON M5B 1J3',
    destinationCountry: 'Canada',
    recipientEmail: 'submit@wes.org',
    referenceNumber: 'WES-5910294',
    deliveryMode: 'electronic',
    purpose: 'WES / Credential Evaluation',
    amount: 15000,
    rrrNumber: '2408-7719-3301',
    bursaryStatus: 'verified',
    bursaryVerifiedAt: '2026-08-20 09:30 AM',
    status: 'registry_audit',
    createdAt: '2026-08-19',
    updatedAt: '2026-08-22',
    digitalVerificationCode: 'RG-WES-8842-CA',
    estimatedDeliveryDate: '2026-08-30'
  },
  {
    id: 'tr-2',
    trackingNumber: 'TRN-2025-4109',
    studentId: 'std-1',
    studentName: 'Amina Yusuf Danbatta',
    matricNumber: 'RGCHST/2024/ND/NUR/042',
    programme: 'ND Nursing Sciences',
    department: 'Department of Nursing Sciences',
    graduationYear: '2026 (In View)',
    destinationInstitution: 'Nursing and Midwifery Council of the United Kingdom (NMC UK)',
    destinationAddress: '23 Portland Place, London W1B 1PZ',
    destinationCountry: 'United Kingdom',
    recipientEmail: 'overseas.enquiries@nmc-uk.org',
    referenceNumber: 'PRN-9912048',
    deliveryMode: 'international_courier',
    purpose: 'Licensing & Board Certification',
    amount: 45000,
    rrrNumber: '1902-8812-4491',
    bursaryStatus: 'verified',
    bursaryVerifiedAt: '2025-11-12 11:00 AM',
    status: 'dispatched',
    createdAt: '2025-11-10',
    updatedAt: '2025-11-20',
    courierTrackingCode: 'DHL-NIG-99201948',
    courierProvider: 'DHL Express International',
    digitalVerificationCode: 'RG-NMC-4109-UK',
    estimatedDeliveryDate: '2025-11-25'
  }
];

export const TranscriptRequestModule: React.FC<TranscriptRequestModuleProps> = ({
  student,
  programme
}) => {
  const [transcripts, setTranscripts] = useState<TranscriptApplication[]>(INITIAL_TRANSCRIPTS);
  const [activeTab, setActiveTab] = useState<'cumulative_results' | 'new_request' | 'track_requests'>('cumulative_results');
  const [selectedTranscript, setSelectedTranscript] = useState<TranscriptApplication | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    destinationInstitution: '',
    destinationAddress: '',
    destinationCountry: 'Nigeria',
    recipientEmail: '',
    referenceNumber: '',
    deliveryMode: 'electronic' as TranscriptApplication['deliveryMode'],
    purpose: 'Postgraduate Admission' as TranscriptApplication['purpose'],
    specialInstructions: ''
  });

  // Remita Modal State
  const [remitaModalOpen, setRemitaModalOpen] = useState(false);
  const [pendingApplication, setPendingApplication] = useState<TranscriptApplication | null>(null);
  const [copiedTracking, setCopiedTracking] = useState<string | null>(null);

  // Pricing Matrix based on delivery mode
  const getDeliveryCost = (mode: TranscriptApplication['deliveryMode']) => {
    switch (mode) {
      case 'electronic':
        return 15000;
      case 'domestic_courier':
        return 25000;
      case 'international_courier':
        return 45000;
      case 'pickup':
        return 10000;
      default:
        return 15000;
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.destinationInstitution || !formData.destinationAddress) return;

    const amount = getDeliveryCost(formData.deliveryMode);
    const trackingNumber = `TRN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const rrrNumber = `${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newApp: TranscriptApplication = {
      id: `tr-${Date.now()}`,
      trackingNumber,
      studentId: student.id,
      studentName: student.fullName,
      matricNumber: student.matricNumber,
      programme: programme?.name || 'Nursing Sciences',
      department: 'Department of Nursing Sciences',
      graduationYear: `${student.session} (Class of 2026)`,
      destinationInstitution: formData.destinationInstitution,
      destinationAddress: formData.destinationAddress,
      destinationCountry: formData.destinationCountry,
      recipientEmail: formData.recipientEmail,
      referenceNumber: formData.referenceNumber,
      deliveryMode: formData.deliveryMode,
      purpose: formData.purpose,
      amount,
      rrrNumber,
      bursaryStatus: 'unpaid',
      status: 'submitted',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      digitalVerificationCode: `RG-TRN-${trackingNumber.slice(-4)}-KANO`,
      estimatedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };

    setPendingApplication(newApp);
    setRemitaModalOpen(true);
  };

  const handleRemitaSuccess = (invoiceData: RemitaInvoiceData) => {
    if (pendingApplication) {
      const updatedApp: TranscriptApplication = {
        ...pendingApplication,
        bursaryStatus: 'verified',
        bursaryVerifiedAt: new Date().toLocaleString(),
        status: 'bursary_verified'
      };

      setTranscripts(prev => [updatedApp, ...prev]);
      setSelectedTranscript(updatedApp);
      setPendingApplication(null);
      setRemitaModalOpen(false);
      setActiveTab('track_requests');

      // Reset form
      setFormData({
        destinationInstitution: '',
        destinationAddress: '',
        destinationCountry: 'Nigeria',
        recipientEmail: '',
        referenceNumber: '',
        deliveryMode: 'electronic',
        purpose: 'Postgraduate Admission',
        specialInstructions: ''
      });
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTracking(id);
    setTimeout(() => setCopiedTracking(null), 2500);
  };

  // Helper for Stepper stages
  const STAGES = [
    { key: 'submitted', label: '1. Request Submitted', desc: 'Application received & RRR generated' },
    { key: 'bursary_verified', label: '2. Bursary Cleared', desc: 'Remita payment confirmed' },
    { key: 'registry_audit', label: '3. Records Audit', desc: 'Grade audit & transcript compiled' },
    { key: 'certified', label: '4. Dean / HOD Certified', desc: 'Academic vetting complete' },
    { key: 'dispatched', label: '5. Registrar Seal & Dispatched', desc: 'Official seal & transmission' }
  ];

  const getStageIndex = (status: TranscriptApplication['status']) => {
    switch (status) {
      case 'submitted': return 0;
      case 'bursary_verified': return 1;
      case 'registry_audit': return 2;
      case 'certified': return 3;
      case 'dispatched': return 4;
      default: return 0;
    }
  };

  return (
    <div id="transcript-request-module" className="space-y-6">
      {/* Module Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
            <FileText className="w-3.5 h-3.5" /> Registry Exams & Records Division
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Automated Academic Transcript Service
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Apply for official, secure undergraduate transcripts for postgraduate applications, WES credential evaluation, licensing boards (NMC UK, NMCN), and international employers with automated Bursary Remita clearance.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex bg-white/10 p-1.5 rounded-2xl border border-white/10 shrink-0 self-start md:self-auto flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('cumulative_results')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'cumulative_results'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Cumulative Results & GPA</span>
          </button>
          <button
            onClick={() => setActiveTab('new_request')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'new_request'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Request Official Transcript</span>
          </button>
          <button
            onClick={() => setActiveTab('track_requests')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'track_requests'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Track Requests ({transcripts.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 0: CUMULATIVE RESULTS & UNOFFICIAL TRANSCRIPT */}
      {activeTab === 'cumulative_results' && (
        <div className="space-y-6" id="cumulative-academic-results-view">
          {/* Top Academic Standing Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400">Cumulative GPA (CGPA)</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-emerald-800 font-mono">4.88</span>
                <span className="text-xs text-slate-500 font-bold">/ 5.00 Scale</span>
              </div>
              <p className="text-[10px] text-emerald-700 font-bold mt-1">★ Distinction / First Class Honours</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Registered Units</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900 font-mono">38</span>
                <span className="text-xs text-slate-500 font-bold">Units</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">100% Units Earned & Cleared</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Quality Points (TQP)</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900 font-mono">186.0</span>
                <span className="text-xs text-slate-500 font-bold">Points</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">Weighted Curriculum Score</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Academic Standing</span>
                <p className="text-sm font-black text-emerald-800 mt-1">In Good Standing</p>
                <p className="text-[10px] text-slate-500">Board Vetted & Cleared</p>
              </div>
              <button
                onClick={() => setActiveTab('new_request')}
                className="mt-2 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-700 py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 transition-colors"
              >
                <span>Request Official Copy</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Visual Analytics GPA Progress Trend Line */}
          <GpaAnalyticsVisualizer
            student={student}
            programmeName={programme?.name}
          />

          {/* Unofficial Web Transcript Card */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <OfficialSealLogo size="md" />
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 uppercase">
                    Richest Gerawa College of Health Sciences and Technology
                  </h3>
                  <p className="text-xs font-bold text-emerald-800">
                    Unofficial Cumulative Academic Transcript & Grade Report
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Registry Department • Examination & Academic Records Division
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Web Transcript</span>
                </button>
              </div>
            </div>

            {/* Student Biodata Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Candidate Full Name</span>
                <span className="font-bold text-slate-900">{student.fullName}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Matriculation No</span>
                <span className="font-mono font-extrabold text-emerald-800">{student.matricNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Programme</span>
                <span className="font-bold text-slate-900">{programme?.name || 'ND Nursing Sciences'}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Current Level / Session</span>
                <span className="font-bold text-slate-900">Level {student.level || 100} • 2025/2026</span>
              </div>
            </div>

            {/* Semester 1 Results Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  100 Level • First Semester Examination Results (2025/2026)
                </h4>
                <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  Semester GPA: 4.90 / 5.00
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-2.5">Course Code</th>
                      <th className="p-2.5">Course Title</th>
                      <th className="p-2.5 text-center">Units</th>
                      <th className="p-2.5 text-center">CA (30)</th>
                      <th className="p-2.5 text-center">Exam (70)</th>
                      <th className="p-2.5 text-center">Total (100)</th>
                      <th className="p-2.5 text-center">Grade</th>
                      <th className="p-2.5 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {[
                      { code: 'NUR 101', title: 'Foundation of Nursing Practice & Bedside Care', units: 3, ca: 28, exam: 62, total: 90, grade: 'A', gp: 15.0 },
                      { code: 'ANA 101', title: 'Human Anatomy & Histology I', units: 3, ca: 26, exam: 58, total: 84, grade: 'A', gp: 15.0 },
                      { code: 'PHS 101', title: 'Human Physiology I', units: 3, ca: 25, exam: 56, total: 81, grade: 'A', gp: 15.0 },
                      { code: 'BCH 101', title: 'Medical Biochemistry I', units: 2, ca: 24, exam: 52, total: 76, grade: 'A', gp: 10.0 },
                      { code: 'MLS 101', title: 'Medical Microbiology & Parasitology', units: 2, ca: 27, exam: 57, total: 84, grade: 'A', gp: 10.0 },
                      { code: 'COM 101', title: 'Health Informatics & ICT Applications', units: 2, ca: 29, exam: 64, total: 93, grade: 'A', gp: 10.0 },
                      { code: 'GNS 101', title: 'Use of English & Scientific Communication', units: 2, ca: 26, exam: 54, total: 80, grade: 'A', gp: 10.0 },
                      { code: 'CLI 101', title: 'Clinical Skills & Bedside Practicum I', units: 3, ca: 29, exam: 66, total: 95, grade: 'A', gp: 15.0 }
                    ].map((c) => (
                      <tr key={c.code} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-bold text-emerald-800">{c.code}</td>
                        <td className="p-2.5 font-semibold text-slate-900">{c.title}</td>
                        <td className="p-2.5 text-center font-mono font-bold">{c.units}</td>
                        <td className="p-2.5 text-center font-mono">{c.ca}</td>
                        <td className="p-2.5 text-center font-mono">{c.exam}</td>
                        <td className="p-2.5 text-center font-mono font-bold">{c.total}</td>
                        <td className="p-2.5 text-center">
                          <span className="px-2 py-0.5 rounded font-black text-xs bg-emerald-100 text-emerald-900">
                            {c.grade}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-900">{c.gp.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-100 font-bold text-slate-900 text-xs">
                    <tr>
                      <td className="p-2.5" colSpan={2}>Semester 1 Totals (Registered: 20 Units | Passed: 20 Units)</td>
                      <td className="p-2.5 text-center font-mono">20</td>
                      <td colSpan={4}></td>
                      <td className="p-2.5 text-right font-mono text-emerald-800">100.0 TQP</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Semester 2 Results Table */}
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  100 Level • Second Semester Examination Results (2025/2026)
                </h4>
                <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                  Semester GPA: 4.86 / 5.00
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="p-2.5">Course Code</th>
                      <th className="p-2.5">Course Title</th>
                      <th className="p-2.5 text-center">Units</th>
                      <th className="p-2.5 text-center">CA (30)</th>
                      <th className="p-2.5 text-center">Exam (70)</th>
                      <th className="p-2.5 text-center">Total (100)</th>
                      <th className="p-2.5 text-center">Grade</th>
                      <th className="p-2.5 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {[
                      { code: 'NUR 102', title: 'Medical-Surgical Nursing Principles', units: 3, ca: 27, exam: 59, total: 86, grade: 'A', gp: 15.0 },
                      { code: 'ANA 102', title: 'Human Anatomy & Histology II', units: 3, ca: 24, exam: 52, total: 76, grade: 'A', gp: 15.0 },
                      { code: 'PHS 102', title: 'Human Physiology II', units: 3, ca: 25, exam: 53, total: 78, grade: 'A', gp: 15.0 },
                      { code: 'PHA 102', title: 'Introduction to Clinical Pharmacology', units: 2, ca: 26, exam: 56, total: 82, grade: 'A', gp: 10.0 },
                      { code: 'COM 102', title: 'Computer Applications & Biostatistics', units: 2, ca: 28, exam: 60, total: 88, grade: 'A', gp: 10.0 },
                      { code: 'GNS 102', title: 'Nigerian People and Culture', units: 2, ca: 25, exam: 51, total: 76, grade: 'A', gp: 10.0 },
                      { code: 'CLI 102', title: 'Bedside Nursing Practicum II (AKTH Rotation)', units: 3, ca: 29, exam: 65, total: 94, grade: 'A', gp: 15.0 }
                    ].map((c) => (
                      <tr key={c.code} className="hover:bg-slate-50">
                        <td className="p-2.5 font-mono font-bold text-emerald-800">{c.code}</td>
                        <td className="p-2.5 font-semibold text-slate-900">{c.title}</td>
                        <td className="p-2.5 text-center font-mono font-bold">{c.units}</td>
                        <td className="p-2.5 text-center font-mono">{c.ca}</td>
                        <td className="p-2.5 text-center font-mono">{c.exam}</td>
                        <td className="p-2.5 text-center font-mono font-bold">{c.total}</td>
                        <td className="p-2.5 text-center">
                          <span className="px-2 py-0.5 rounded font-black text-xs bg-emerald-100 text-emerald-900">
                            {c.grade}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-900">{c.gp.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-100 font-bold text-slate-900 text-xs">
                    <tr>
                      <td className="p-2.5" colSpan={2}>Semester 2 Totals (Registered: 18 Units | Passed: 18 Units)</td>
                      <td className="p-2.5 text-center font-mono">18</td>
                      <td colSpan={4}></td>
                      <td className="p-2.5 text-right font-mono text-emerald-800">86.0 TQP</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Official Grading Scale & Verification Footer */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-700">Official NMCN 5.00 Grading System:</p>
                <p>70-100% = A (5.0) • 60-69% = B (4.0) • 50-59% = C (3.0) • 45-49% = D (2.0) • 40-44% = E (1.0) • 0-39% = F (0.0)</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <QRCodeDisplay
                  data={`UNOFFICIAL_TRANSCRIPT:MATRIC=${student.matricNumber}:CGPA=4.88:STATUS=GOOD_STANDING`}
                  size={45}
                />
                <div className="text-right">
                  <p className="font-mono font-bold text-slate-700">DOC-UNOFFICIAL-WEB</p>
                  <p className="text-emerald-700 font-bold">Academic Board Verified</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: NEW APPLICATION FORM */}
      {activeTab === 'new_request' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Application Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-slate-900 text-base">
                Recipient Institution & Destination Details
              </h3>
              <p className="text-xs text-slate-500">
                Please ensure institutional addresses and recipient reference numbers (e.g. WES #) are accurate.
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              {/* Autofilled Student Profile Snapshot */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px]">
                <div>
                  <span className="text-slate-400 block font-semibold">Applicant Name</span>
                  <span className="font-bold text-slate-800">{student.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Matric Number</span>
                  <span className="font-bold font-mono text-slate-800">{student.matricNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Academic Programme</span>
                  <span className="font-bold text-emerald-800">{programme?.name || 'Nursing Sciences'}</span>
                </div>
              </div>

              {/* Recipient Institution Name */}
              <div>
                <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                  Recipient Institution / Organization Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. World Education Services (WES) Canada, or University of Ibadan"
                  value={formData.destinationInstitution}
                  onChange={(e) => setFormData({ ...formData, destinationInstitution: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>

              {/* Purpose & Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Purpose of Transcript *
                  </label>
                  <select
                    value={formData.purpose}
                    onChange={(e) => setFormData({ ...formData, purpose: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Postgraduate Admission">Postgraduate Admission</option>
                    <option value="WES / Credential Evaluation">WES / Credential Evaluation</option>
                    <option value="Licensing & Board Certification">Licensing & Board Certification (NMCN, NMC UK)</option>
                    <option value="Employment">Employment Verification</option>
                    <option value="Personal Records">Official Personal Copy</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Applicant Reference / File ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. WES Ref # 5910294, or App # UI/PG/2026/09"
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>
              </div>

              {/* Destination Country & Recipient Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Destination Country *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nigeria, United Kingdom, Canada, USA"
                    value={formData.destinationCountry}
                    onChange={(e) => setFormData({ ...formData, destinationCountry: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Official Admissions / Registry Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. submit@wes.org or pgadmissions@ui.edu.ng"
                    value={formData.recipientEmail}
                    onChange={(e) => setFormData({ ...formData, recipientEmail: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                  />
                </div>
              </div>

              {/* Destination Physical Address */}
              <div>
                <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                  Full Destination Physical Address *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Include Building Name, Street Address, Postal Code, City & State"
                  value={formData.destinationAddress}
                  onChange={(e) => setFormData({ ...formData, destinationAddress: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
                />
              </div>

              {/* Delivery Method Selection */}
              <div>
                <label className="block font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Select Transmission / Delivery Mode *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'electronic',
                      title: 'Electronic Direct Transmission',
                      desc: 'Encrypted official PDF sent via secure registry API to WES / University portal.',
                      cost: 15000,
                      badge: 'Fastest (24-48 hrs)',
                      icon: <Globe className="w-4 h-4 text-emerald-600" />
                    },
                    {
                      id: 'domestic_courier',
                      title: 'Domestic Courier (Nigeria)',
                      desc: 'Hard copy in tamper-proof official sealed envelope via DHL Nigeria / NIPOST.',
                      cost: 25000,
                      badge: '3 - 5 Days',
                      icon: <Truck className="w-4 h-4 text-sky-600" />
                    },
                    {
                      id: 'international_courier',
                      title: 'International Express (DHL/FedEx)',
                      desc: 'Global express dispatch with air waybill tracking to UK, USA, Canada, Europe.',
                      cost: 45000,
                      badge: '5 - 7 Days',
                      icon: <Globe className="w-4 h-4 text-indigo-600" />
                    },
                    {
                      id: 'pickup',
                      title: 'In-Person Registry Pick-up',
                      desc: 'Collect sealed envelope personally at College Exams & Records Registry.',
                      cost: 10000,
                      badge: 'Manual Collection',
                      icon: <Building2 className="w-4 h-4 text-amber-600" />
                    }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, deliveryMode: mode.id as any })}
                      className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                        formData.deliveryMode === mode.id
                          ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            {mode.icon}
                            <span>{mode.title}</span>
                          </div>
                          <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.2 rounded font-extrabold text-slate-700">
                            {mode.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{mode.desc}</p>
                      </div>
                      <div className="pt-2 text-right">
                        <span className="text-xs font-black text-emerald-800">
                          ₦{mode.cost.toLocaleString()}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs">
                  <span className="text-slate-500">Service Fee: </span>
                  <span className="text-base font-black text-slate-900">
                    ₦{getDeliveryCost(formData.deliveryMode).toLocaleString()}
                  </span>
                </div>

                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-6 py-3 rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer text-xs"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Generate RRR & Proceed to Remita</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Sidebar: Policy & Registry Verification Info */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4 text-xs">
              <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Transcript Issuance Guidelines</span>
              </h4>
              <ul className="space-y-2 text-slate-600 text-[11px] leading-relaxed">
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span><strong>Official Embossed Seal:</strong> Every transcript is printed on high-security watermark paper and signed by the College Registrar.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span><strong>Direct Transmission:</strong> As per NMCN and global academic ethics, official transcripts are transmitted directly to recipient bodies.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-600 font-bold">•</span>
                  <span><strong>Processing Timeline:</strong> Processing takes 48 hours following Bursary Remita clearance.</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-3 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Registry Verification Hotline
              </span>
              <h4 className="font-bold text-sm">Need Special Verification Assistance?</h4>
              <p className="text-[11px] text-slate-300">
                For urgent international evaluation requests (WES, ICAS, IQAS, NMC UK), contact the Exams & Records officer.
              </p>
              <div className="pt-1 text-[11px] text-emerald-300 font-mono space-y-0.5">
                <p>Email: transcripts@rgchst.edu.ng</p>
                <p>Phone: +234 803 881 2940</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRACK TRANSCRIPT REQUESTS */}
      {activeTab === 'track_requests' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Showing <strong>{transcripts.length}</strong> transcript applications</span>
            <button
              onClick={() => setActiveTab('new_request')}
              className="text-emerald-800 font-bold hover:underline flex items-center gap-1"
            >
              + Create New Request
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {transcripts.map((t) => {
              const currentStageIdx = getStageIndex(t.status);
              const isCopied = copiedTracking === t.trackingNumber;

              return (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5 hover:border-emerald-300 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black font-mono text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                            {t.trackingNumber}
                          </span>
                          <button
                            onClick={() => handleCopy(t.trackingNumber, t.trackingNumber)}
                            className="text-slate-400 hover:text-slate-700"
                            title="Copy tracking number"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">
                          Applied on: {t.createdAt}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          t.status === 'dispatched' ? 'bg-emerald-100 text-emerald-800' :
                          t.status === 'certified' ? 'bg-sky-100 text-sky-800' :
                          t.status === 'registry_audit' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {t.status.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[11px] font-bold text-slate-700 block mt-0.5">
                          ₦{t.amount.toLocaleString()} (Remita Cleared)
                        </span>
                      </div>
                    </div>

                    {/* Destination & Purpose */}
                    <div className="space-y-1.5 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Recipient Body</span>
                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {t.destinationInstitution}
                        </h4>
                        <p className="text-[11px] text-slate-500">{t.destinationAddress}, {t.destinationCountry}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                        <div>
                          <span className="text-slate-400 block font-medium">Purpose</span>
                          <span className="font-bold text-slate-800">{t.purpose}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Mode</span>
                          <span className="font-bold capitalize text-slate-800">{t.deliveryMode.replace(/_/g, ' ')}</span>
                        </div>
                        {t.referenceNumber && (
                          <div className="col-span-2">
                            <span className="text-slate-400 block font-medium">Ref Code</span>
                            <span className="font-mono font-bold text-emerald-800">{t.referenceNumber}</span>
                          </div>
                        )}
                        {t.courierTrackingCode && (
                          <div className="col-span-2">
                            <span className="text-slate-400 block font-medium">Courier AWB</span>
                            <span className="font-mono font-bold text-indigo-700">{t.courierProvider}: {t.courierTrackingCode}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stepper Progress Bar */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Live Processing Progress
                      </span>
                      <div className="space-y-2">
                        {STAGES.map((s, idx) => {
                          const isDone = idx <= currentStageIdx;
                          const isCurrent = idx === currentStageIdx;

                          return (
                            <div key={s.key} className="flex items-center gap-2.5 text-xs">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                                isDone ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                              }`}>
                                {isDone ? '✓' : idx + 1}
                              </div>
                              <div className="grow flex justify-between">
                                <span className={`text-[11px] font-bold ${isCurrent ? 'text-emerald-800' : isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                                  {s.label}
                                </span>
                                {isCurrent && (
                                  <span className="text-[9px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-black animate-pulse">
                                    Current Stage
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="text-[10px] text-slate-400 font-mono">
                      RRR: {t.rrrNumber}
                    </div>

                    <button
                      onClick={() => setSelectedTranscript(t)}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Official Slip</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PRINTABLE OFFICIAL TRANSCRIPT SLIP MODAL */}
      {selectedTranscript && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between border-b pb-4 border-slate-200">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Official Academic Transcript Application Slip
                </span>
                <h3 className="font-black text-slate-900 text-lg">
                  RGCHST Kano Exams & Records Department
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Tracking Code: {selectedTranscript.trackingNumber} | RRR: {selectedTranscript.rrrNumber}
                </p>
              </div>

              <button
                onClick={() => setSelectedTranscript(null)}
                className="text-slate-400 hover:text-slate-700 font-bold p-1 text-lg"
              >
                ✕
              </button>
            </div>

            {/* Slip Printable Details */}
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 border-b pb-3 border-slate-200">
                <div>
                  <span className="text-slate-400 block font-semibold">Student Full Name</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedTranscript.studentName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Matriculation Number</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{selectedTranscript.matricNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Programme of Study</span>
                  <span className="font-bold text-slate-900">{selectedTranscript.programme}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Bursary Clearance Status</span>
                  <span className="font-bold text-emerald-700">✓ REMITA VERIFIED (₦{selectedTranscript.amount.toLocaleString()})</span>
                </div>
              </div>

              <div className="space-y-1 text-[11px]">
                <p><strong>Recipient Body:</strong> {selectedTranscript.destinationInstitution}</p>
                <p><strong>Destination:</strong> {selectedTranscript.destinationAddress}, {selectedTranscript.destinationCountry}</p>
                <p><strong>Delivery Mode:</strong> {selectedTranscript.deliveryMode.replace(/_/g, ' ').toUpperCase()}</p>
                <p><strong>Purpose:</strong> {selectedTranscript.purpose}</p>
                {selectedTranscript.referenceNumber && (
                  <p><strong>Recipient Reference Code:</strong> {selectedTranscript.referenceNumber}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <div className="flex items-center gap-2">
                  <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-300">
                    <QRCodeDisplay value={`https://rgchst.edu.ng/verify-transcript?track=${selectedTranscript.trackingNumber}`} size={50} />
                  </div>
                  <div className="text-[9px] text-slate-400 leading-tight">
                    <p>Scan to verify status</p>
                    <p>Exams & Records Registry</p>
                    <p>RGCHST Kano</p>
                  </div>
                </div>

                <div className="text-right text-[10px] text-slate-500 space-y-1">
                  <p>Registry Officer: Mal. Aminu Bello</p>
                  <div className="inline-block p-1 border border-emerald-600 rounded text-emerald-800 font-bold uppercase text-[9px]">
                    ★ REGISTRY AUDIT CLEARED ★
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSelectedTranscript(null)}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center gap-1.5 shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remita Payment Modal */}
      {pendingApplication && (
        <RemitaPaymentModal
          isOpen={remitaModalOpen}
          onClose={() => setRemitaModalOpen(false)}
          serviceType="Academic Transcript Processing Fee"
          description={`Transcript to ${pendingApplication.destinationInstitution} (${pendingApplication.deliveryMode.toUpperCase()})`}
          amount={pendingApplication.amount}
          payerName={student.fullName}
          payerEmail={student.email}
          payerPhone={student.phone}
          matricOrAppNumber={student.matricNumber}
          onPaymentSuccess={handleRemitaSuccess}
        />
      )}
    </div>
  );
};
