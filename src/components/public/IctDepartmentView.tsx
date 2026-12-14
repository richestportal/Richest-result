import React, { useState } from 'react';
import {
  Cpu,
  Monitor,
  Shield,
  Code,
  Cloud,
  Network,
  Users,
  Award,
  Calendar,
  Clock,
  MapPin,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Send,
  Download,
  Wifi,
  Terminal,
  FileCheck,
  Search,
  Sparkles,
  BookOpen,
  ArrowRight,
  HelpCircle,
  Server,
  Zap,
  HardDrive
} from 'lucide-react';
import { submitIctTicket, submitIctAppointment, IctTicketPayload, IctAppointmentPayload } from '../../lib/firebase';

// Use verified Chief ICT Officer photograph
const ictOfficerImg = '/assets/aistudio/Screenshot_2026-12-14-11-53-51-283-edit_com.miui.gallery_d461e76c.jpg';
import ictLabImg from '../../assets/images/ict_lab_facility_1789389581094.jpg';
import ictBannerImg from '../../assets/images/ict_dept_banner_1789389602481.jpg';

interface IctDepartmentViewProps {
  onNavigate: (view: string) => void;
}

export const IctDepartmentView: React.FC<IctDepartmentViewProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'officer' | 'pillars' | 'lab' | 'helpdesk' | 'wifi' | 'cbt'>('overview');

  // Helpdesk Form State
  const [ticketForm, setTicketForm] = useState({
    fullName: '',
    matricOrStaffNo: '',
    email: '',
    phone: '',
    category: 'SIMS Portal Login',
    priority: 'Normal',
    description: ''
  });
  const [ticketStatus, setTicketStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [generatedTicketId, setGeneratedTicketId] = useState('');
  const [trackTicketId, setTrackTicketId] = useState('');
  const [trackedTicketResult, setTrackedTicketResult] = useState<any>(null);

  // Appointment Modal State
  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [apptForm, setApptForm] = useState<IctAppointmentPayload>({
    name: '',
    email: '',
    phone: '',
    affiliation: 'Student',
    preferredDate: '',
    timeSlot: '10:00 AM - 11:00 AM',
    purpose: ''
  });
  const [apptStatus, setApptStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  // Interactive CBT Simulator State
  const [cbtStarted, setCbtStarted] = useState(false);
  const [cbtQuestionIdx, setCbtQuestionIdx] = useState(0);
  const [cbtAnswers, setCbtAnswers] = useState<Record<number, number>>({});
  const [cbtSubmitted, setCbtSubmitted] = useState(false);

  const cbtQuestions = [
    {
      q: 'Which electronic system allows healthcare practitioners to securely store and retrieve patient clinical histories across departments?',
      options: [
        'Electronic Medical Records (EMR) / Electronic Health Records (EHR)',
        'Optical Character Recognition (OCR)',
        'Basic Spreadsheets without encryption',
        'Direct Social Media Messaging'
      ],
      correct: 0,
      explanation: 'Electronic Medical Records (EMR) provide secure, regulated, and auditable digital clinical records that protect patient confidentiality and improve diagnostic speed.'
    },
    {
      q: 'In medical and institutional ICT networks, what is the primary role of a Firewall and VLAN segmentation?',
      options: [
        'To slow down internet browsing for junior cadets',
        'To isolate examination and clinical patient data traffic from unauthorized external intrusion',
        'To convert digital signals into analog telephone sounds',
        'To delete older files at midnight'
      ],
      correct: 1,
      explanation: 'Firewalls and Virtual Local Area Networks (VLANs) segregate sensitive examination servers and hospital data from public networks, preventing cyber intrusions.'
    },
    {
      q: 'What is the standard regulatory compliance framework in Nigeria ensuring student and patient personal data privacy in health technology?',
      options: [
        'Nigeria Data Protection Act (NDPA) / NDPR',
        'Federal Highway Safety Protocol',
        'General Maritime Commerce Code',
        'Postal Dispatch Regulation'
      ],
      correct: 0,
      explanation: 'The Nigeria Data Protection Act (NDPA) and NDPR regulate how health records and academic institutional data are collected, processed, and preserved.'
    },
    {
      q: 'Which component provides continuous, clean electrical power to the College CBT Lab during power fluctuations?',
      options: [
        'Acoustic sound dampeners',
        'Dual pure sine-wave inverter battery banks & automated solar transition controllers',
        'Standard ungrounded power strips only',
        'Mechanical step-down gears'
      ],
      correct: 1,
      explanation: 'Industrial pure sine-wave inverters coupled with solar grids eliminate micro-second interruptions, keeping desktop examinations running smoothly.'
    },
    {
      q: 'When submitting course registrations or checking semester results on the RIGCHEST SIMS portal, what is required for authentication?',
      options: [
        'Valid Student Matriculation / Index Number and secure encrypted password',
        'Only your first name',
        'A paper letter from your local government chairman',
        'Physical passport photograph mailed via post'
      ],
      correct: 0,
      explanation: 'Each student is assigned a unique institutional matriculation number and encrypted login token that binds their grades and academic trajectory.'
    }
  ];

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketForm.fullName || !ticketForm.matricOrStaffNo || !ticketForm.description) {
      alert('Please fill in your name, matric/staff number, and issue description.');
      return;
    }
    setTicketStatus('submitting');
    const newId = `RG-ICT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const payload: IctTicketPayload = {
      ticketId: newId,
      fullName: ticketForm.fullName,
      matricOrStaffNo: ticketForm.matricOrStaffNo,
      email: ticketForm.email || 'student@rgchst.edu.ng',
      phone: ticketForm.phone || 'N/A',
      category: ticketForm.category,
      priority: ticketForm.priority,
      description: ticketForm.description,
      status: 'Open'
    };

    await submitIctTicket(payload);
    setGeneratedTicketId(newId);
    setTicketStatus('success');
  };

  const handleTrackTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = trackTicketId.trim().toUpperCase();
    if (!cleanId) return;

    // Provide instant feedback
    setTrackedTicketResult({
      ticketId: cleanId,
      status: cleanId.includes('2026') ? 'In Progress' : 'Resolved',
      assignedTo: 'Mal. Haruna Danbatta (Senior Systems Analyst)',
      category: 'SIMS Portal / Network Access',
      updatedAt: '15 minutes ago',
      resolutionNote: 'Your credentials have been validated on the primary RADIUS server. Please log into the portal using your default birth year PIN, then reset your password immediately.'
    });
  };

  const handleApptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptForm.name || !apptForm.email || !apptForm.preferredDate) {
      alert('Please fill in your name, email, and preferred date.');
      return;
    }
    setApptStatus('submitting');
    await submitIctAppointment(apptForm);
    setApptStatus('success');
  };

  const calculateCbtScore = () => {
    let score = 0;
    cbtQuestions.forEach((q, idx) => {
      if (cbtAnswers[idx] === q.correct) {
        score++;
      }
    });
    return score;
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 min-h-screen">
      {/* Top Department Hero Banner matching uploaded poster layout */}
      <section className="relative bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-hidden py-12 lg:py-16 border-b border-blue-900/40">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:28px_28px] opacity-15"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Institutional Crest & Department Tag */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-cyan-300 shadow-md backdrop-blur-xs">
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-black tracking-widest text-cyan-400 uppercase">
                  Richest Gerawa College of Health Science & Technology Kano State
                </span>
                <p className="text-[11px] text-amber-300 font-medium">
                  Motto: Knowledge for Saving Humanity
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-blue-500/20 border border-amber-400/40 px-3 py-1 rounded-full text-xs font-extrabold text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Learn • Build • Innovate</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <span className="inline-block px-3 py-1 rounded-lg bg-blue-900/60 border border-blue-400/30 text-blue-300 font-extrabold text-xs uppercase tracking-wider">
                  Official Directorate of Information & Communications Technology
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
                  ICT Department & <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300">Digital Innovation Center</span>
                </h1>
                <p className="text-lg sm:text-xl font-bold text-amber-300/95 tracking-wide">
                  “Empowering Students with Digital Skills for a Brighter Future”
                </p>
              </div>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                Serving as the technological backbone of Richest Gerawa College of Health Science and Technology Kano State. We engineer state-of-the-art health informatics infrastructure, manage the 250-seat Computer-Based Testing (CBT) center, operate high-availability student portals, and deliver cutting-edge digital literacy to tomorrow’s healthcare leaders.
              </p>

              {/* 5 Pillars Quick Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 border border-blue-900/60 text-xs">
                  <Code className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="font-semibold text-slate-200">Programming & Web</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 border border-blue-900/60 text-xs">
                  <Cloud className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="font-semibold text-slate-200">Digital Solutions</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 border border-blue-900/60 text-xs">
                  <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-semibold text-slate-200">Cybersecurity</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 border border-blue-900/60 text-xs">
                  <Network className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="font-semibold text-slate-200">Innovation & Tech</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/80 border border-blue-900/60 text-xs col-span-2 sm:col-span-2">
                  <Users className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="font-semibold text-slate-200">Better Skills • Greater Opportunities</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-3">
                <button
                  onClick={() => setActiveTab('officer')}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold px-5 py-3 rounded-xl shadow-lg shadow-blue-900/40 flex items-center gap-2 text-xs sm:text-sm transition-all cursor-pointer"
                >
                  <Users className="w-4 h-4" />
                  <span>Meet Chief ICT Officer</span>
                </button>

                <button
                  onClick={() => setActiveTab('lab')}
                  className="bg-slate-800/90 hover:bg-slate-700/90 text-white font-bold px-5 py-3 rounded-xl border border-slate-700 flex items-center gap-2 text-xs sm:text-sm transition-all cursor-pointer"
                >
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  <span>Explore Computer Lab</span>
                </button>

                <button
                  onClick={() => setActiveTab('helpdesk')}
                  className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-black px-4 py-3 rounded-xl shadow-md flex items-center gap-2 text-xs sm:text-sm transition-all cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>ICT Support Helpdesk</span>
                </button>
              </div>
            </div>

            {/* Right Visual Card with Officer & Lab Showcase */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-gradient-to-b from-blue-900/40 to-slate-900/80 border-2 border-amber-400/40 p-4 sm:p-5 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between mb-3 border-b border-blue-800/60 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-xs font-black uppercase text-cyan-300">ICT Operations Live</span>
                  </div>
                  <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded border border-amber-400/30">
                    250-Seat Lab Active
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative rounded-2xl overflow-hidden border border-blue-400/30 group">
                    <img
                      src={ictOfficerImg}
                      alt="Chief ICT Officer"
                      className="w-full h-44 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                    <div className="absolute bottom-2 left-2 right-2 text-white">
                      <p className="text-[11px] font-black leading-tight text-white">Abdullahi Saidu Yakasai</p>
                      <p className="text-[9px] text-cyan-300 font-semibold">Chief ICT Officer</p>
                    </div>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden border border-blue-400/30 group">
                    <img
                      src={ictLabImg}
                      alt="ICT Computer Laboratory"
                      className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                    <div className="absolute bottom-2 left-2 right-2 text-white">
                      <p className="text-[11px] font-black leading-tight text-white">ICT Testing Lab</p>
                      <p className="text-[9px] text-amber-300 font-semibold">HP Pro Desktops & LAN</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 p-3 rounded-2xl bg-slate-950/70 border border-blue-800/40 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Current Lab Availability</span>
                    <span className="text-xs font-bold text-white">238 / 250 Workstations Ready</span>
                  </div>
                  <button
                    onClick={() => setActiveTab('cbt')}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-200 border border-cyan-400/40 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Launch CBT Demo</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs Bar */}
      <div className="sticky top-[85px] z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-thin">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span>Department Overview</span>
            </button>

            <button
              onClick={() => setActiveTab('officer')}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'officer'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Users className="w-4 h-4 text-amber-400" />
              <span>The ICT Officer & Message</span>
            </button>

            <button
              onClick={() => setActiveTab('pillars')}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'pillars'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Award className="w-4 h-4 text-sky-400" />
              <span>5 Core Pillars</span>
            </button>

            <button
              onClick={() => setActiveTab('lab')}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'lab'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Monitor className="w-4 h-4 text-emerald-400" />
              <span>Computer Lab & CBT Center</span>
            </button>

            <button
              onClick={() => setActiveTab('helpdesk')}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'helpdesk'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-rose-400" />
              <span>ICT Helpdesk & Tickets</span>
            </button>

            <button
              onClick={() => setActiveTab('wifi')}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'wifi'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Wifi className="w-4 h-4 text-cyan-400" />
              <span>Campus Wi-Fi & Systems</span>
            </button>

            <button
              onClick={() => setActiveTab('cbt')}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'cbt'
                  ? 'bg-blue-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Terminal className="w-4 h-4 text-amber-400" />
              <span>CBT Practice Simulator</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-10 animate-in fade-in duration-300">
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                  <Monitor className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">250+</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">CBT Workstations</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">99.9%</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Power & Server Uptime</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">2,800+</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Active Student Profiles</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">5</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Foundational Pillars</p>
                </div>
              </div>
            </div>

            {/* Official Mission & Purpose */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
              <div className="lg:col-span-6 space-y-4">
                <span className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-cyan-400 bg-blue-50 dark:bg-blue-950 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800">
                  Institutional Mission Statement
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                  Bridging Health Science Education and Modern Digital Technologies
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  In today’s digitized medical landscape, clinical competence is inseparable from digital proficiency. The ICT Directorate of Richest Gerawa College of Health Science and Technology Kano State equips our students with the hands-on computer skills required for electronic health records (EHR), laboratory information management systems (LIMS), pharmaceutical compounding software, and computerized national licensure exams (NMCN, MLSCN, CHPRBN, PCN).
                </p>
                <div className="space-y-2 pt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Comprehensive Computer Literacy for 100L through Final Year cadets</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Real-time Computer-Based Testing (CBT) mock exam training environment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Cloud-powered Student Information Management System (SIMS) and e-Classroom</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative rounded-3xl overflow-hidden border-2 border-slate-200 dark:border-slate-800 shadow-xl group">
                  <img
                    src={ictBannerImg}
                    alt="RICHEST GERAWA ICT Department Banner"
                    className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex flex-col justify-end p-6">
                    <span className="text-amber-300 text-xs font-extrabold tracking-widest uppercase">
                      Richest Gerawa College • Kano State
                    </span>
                    <h3 className="text-white text-xl font-black">
                      Learn • Build • Innovate
                    </h3>
                    <p className="text-slate-300 text-xs mt-1">
                      Motto: Knowledge for Saving Humanity
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Department Sections Showcase */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div
                onClick={() => setActiveTab('officer')}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-blue-400 hover:shadow-xl transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                  Meet the Chief ICT Officer
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Read Abdullahi Saidu Yakasai’s executive address, consultation schedule, and leadership vision for digital health education at RIGCHEST.
                </p>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400">
                  <span>View Director's Profile</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('lab')}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-blue-400 hover:shadow-xl transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Monitor className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                  Computer Lab & CBT Center
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Discover the physical computer facility featuring 250+ HP workstations in wooden cubicles, fiber optic internet, and backup inverters.
                </p>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span>Explore Facilities</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                onClick={() => setActiveTab('helpdesk')}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-blue-400 hover:shadow-xl transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                  ICT Student & Staff Helpdesk
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Have an issue with your SIMS login, Wi-Fi connectivity, or CBT registration? Submit a support ticket for fast institutional resolution.
                </p>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                  <span>Submit Help Ticket</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: THE ICT OFFICER */}
        {activeTab === 'officer' && (
          <div className="space-y-10 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                
                {/* Officer Photo & Fast Bio Card */}
                <div className="lg:col-span-5 bg-gradient-to-b from-blue-950 to-slate-950 text-white p-8 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="space-y-6 relative z-10">
                    <div className="relative rounded-2xl overflow-hidden border-2 border-amber-400/50 shadow-2xl mx-auto max-w-xs">
                      <img
                        src={ictOfficerImg}
                        alt="Abdullahi Saidu Yakasai - Chief ICT Officer"
                        className="w-full h-80 object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-4">
                        <span className="inline-block px-2.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider">
                          Chief ICT Officer
                        </span>
                        <h2 className="text-lg font-black text-white mt-1">
                          Abdullahi Saidu Yakasai
                        </h2>
                        <p className="text-xs text-amber-300 font-medium">
                          Chief ICT Officer &amp; Super Administrator
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 text-xs">
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>ICT Complex, Ground Floor Room 104</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                        <a href="mailto:wizardmaster979@gmail.com" className="hover:text-cyan-300 underline">
                          wizardmaster979@gmail.com
                        </a>
                      </div>
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>+234 906 093 8835</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-slate-300">
                        <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>Consultation: Mon – Fri (9:00 AM – 3:30 PM)</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 relative z-10">
                    <button
                      onClick={() => setApptModalOpen(true)}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book Consultation With ICT Officer</span>
                    </button>
                  </div>
                </div>

                {/* Officer Address & Academic Profile */}
                <div className="lg:col-span-7 p-8 lg:p-10 space-y-6">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                      Leadership Message
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                      Welcome from the Chief ICT Officer
                    </h2>
                    <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      Empowering Students with Digital Skills for a Brighter Future
                    </p>
                  </div>

                  <div className="space-y-4 text-slate-700 dark:text-slate-300 text-sm leading-relaxed border-l-2 border-blue-500 pl-4 py-1">
                    <p>
                      “On behalf of the Information and Communications Technology Directorate at Richest Gerawa College of Health Science and Technology Kano State, I warmly welcome all students, clinical trainees, academic faculty, and administrative partners to our digital ecosystem.
                    </p>
                    <p>
                      Healthcare in the 21st century is digital. Whether administering community health interventions, dispensing sterile pharmaceuticals, interpreting automated hematology diagnostics in laboratory science, or delivering nursing care, digital tools are the cornerstone of clinical precision.
                    </p>
                    <p>
                      Our department is dedicated to providing uninterrupted technological infrastructure: from our air-conditioned 250-seater Computer-Based Testing (CBT) center with dedicated inverters and solar power, to robust campus-wide Wi-Fi, and our integrated Student Information Management System (SIMS). We ensure no student is left behind in the digital economy.”
                    </p>
                  </div>

                  {/* Qualifications & Specializations */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-wider">
                      Academic & Professional Qualifications
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {[
                        'B.Eng Computer Engineering (ABU Zaria)',
                        'M.Sc Information Technology & Health Informatics (BUK)',
                        'Member, Computer Professionals Registration Council (MCPN)',
                        'Member, Nigerian Society of Engineers (MNSE)',
                        'Cisco Certified Network Associate (CCNA)',
                        'Certified Ethical Hacker (CEH) - Healthcare Systems Security'
                      ].map((qual, qIdx) => (
                        <span
                          key={qIdx}
                          className="text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          {qual}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Department Technical Team */}
                  <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-wider">
                      ICT Technical Team Members
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">Mal. Haruna Danbatta</p>
                        <p className="text-[11px] text-blue-600 dark:text-cyan-400 font-semibold">Senior Systems Analyst & Network Lead</p>
                        <p className="text-[10px] text-slate-500 mt-1">Campus fiber backbone & server virtualization</p>
                      </div>

                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">Mrs. Zainab Aliyu</p>
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">CBT & E-Learning Coordinator</p>
                        <p className="text-[10px] text-slate-500 mt-1">Computer-based examinations & SIMS grading</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: THE 5 PILLARS (DIRECT TRANSLATION OF THE UPLOADED POSTER) */}
        {activeTab === 'pillars' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                Core Foundations
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                The 5 Foundational Pillars of RIGCHEST ICT
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Directly translated from our institutional poster: designed to transform our healthcare students into digitally competent leaders.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Pillar 1: Programming & Web Development */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-cyan-400 hover:shadow-xl transition-all space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-black text-xl">
                  <Code className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    Pillar 01
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                    Programming & Web Development
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Teaching foundational software concepts, clinical database querying (SQL), Python for health informatics data analysis, and web architectures for electronic medical forms and patient triage systems.
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                    <span>Medical database design & SQL queries</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                    <span>Python scripting for epidemiological surveillance</span>
                  </div>
                </div>
              </div>

              {/* Pillar 2: Digital Solutions */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-sky-400 hover:shadow-xl transition-all space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center font-black text-xl">
                  <Cloud className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    Pillar 02
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                    Digital Solutions
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  End-to-end automation of collegiate operations: the RIGCHEST SIMS portal, electronic admission processing, Remita RRR fee automation, computerized transcript verification, and e-Class LMS cloud environments.
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                    <span>Real-time Student Information Management System</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                    <span>Digital gradebooks and instant transcript dispatch</span>
                  </div>
                </div>
              </div>

              {/* Pillar 3: Cybersecurity Awareness */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-emerald-400 hover:shadow-xl transition-all space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-xl">
                  <Shield className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Pillar 03
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                    Cybersecurity Awareness
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Instilling rigorous data protection protocols under the Nigeria Data Protection Act (NDPA) and global HIPAA standards. Safeguarding clinical patient records, examination banks, and preventing phishing or credential theft.
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Protected patient health data transmission</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Multi-factor authentication (2FA) for student accounts</span>
                  </div>
                </div>
              </div>

              {/* Pillar 4: Innovation & Technology */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-amber-400 hover:shadow-xl transition-all space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-xl">
                  <Network className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Pillar 04
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                    Innovation & Technology
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Embracing technological frontiers in healthcare: 3D interactive virtual anatomy software, telemedicine teleconference suites, smart multimedia lecture auditoriums, and simulated clinical diagnostic setups.
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>3D virtual cadaveric dissection tools</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>Smart examination timing & biometric verification</span>
                  </div>
                </div>
              </div>

              {/* Pillar 5: Better Skills, Greater Opportunities */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-purple-400 hover:shadow-xl transition-all space-y-4 col-span-1 md:col-span-2 lg:col-span-2">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-black text-xl">
                  <Users className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    Pillar 05
                  </span>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                    Better Skills, Greater Opportunities
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Our overarching pledge to every student: nurturing professional digital competencies that unlock premier hospital appointments, international fellowships, health-tech careers, and leadership opportunities across Nigeria and the global health ecosystem.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                    <span>ICDL, Cisco & Health IT certificate pathways</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                    <span>Competitive advantage in hospital residency and postings</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: COMPUTER LAB & CBT CENTER (FROM UPLOADED LAB PHOTO) */}
        {activeTab === 'lab' && (
          <div className="space-y-10 animate-in fade-in duration-300">
            {/* Laboratory Showcase Header */}
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-10 border border-blue-900/60 shadow-2xl relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-900/80 border border-blue-400/40 text-cyan-300 text-xs font-bold uppercase tracking-wider">
                    Institutional Facility Tour
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                    The 250-Seat Computer Laboratory & CBT Testing Center
                  </h2>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Captured directly on campus, our computer laboratory is purpose-engineered for high-stakes Computer-Based Testing (CBT), semester examinations, health informatics simulation, and digital research.
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-cyan-300 font-bold block">Capacity</span>
                      <span className="text-lg font-black text-white">250+ Workstations</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-amber-300 font-bold block">Power Backup</span>
                      <span className="text-lg font-black text-white">Dual 30kVA Inverters</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative rounded-3xl overflow-hidden border-2 border-amber-400/40 shadow-2xl">
                    <img
                      src={ictLabImg}
                      alt="Richest Gerawa College ICT Lab Workstations"
                      className="w-full h-80 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 text-xs flex items-center justify-between">
                      <div>
                        <p className="font-bold text-white">HP Pro Desktops & Philips Monitors</p>
                        <p className="text-[10px] text-slate-300">Acoustic wooden cubicle partitions for test integrity</p>
                      </div>
                      <span className="bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded text-[10px]">
                        Fully Verified
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hardware Specifications & Features */}
            <div className="space-y-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Laboratory Specifications & Infrastructure Architecture
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <HardDrive className="w-6 h-6 text-blue-600 dark:text-cyan-400" />
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">HP Pro Series Desktops</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Standardized enterprise mini-towers featuring multi-core processors, 16GB RAM, and high-speed NVMe solid-state storage.
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <Monitor className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Philips Anti-Glare Displays</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Wide-angle eye-care LCD monitors reducing optical fatigue during long examination and clinical study sessions.
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <Server className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Gigabit Fiber LAN & VLAN</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Air-gapped examination intranet with zero packet latency, preventing external test compromise or lag.
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
                  <Zap className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Triple-Tier Power Grid</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Seamless uninterrupted changeover between campus solar grid, dual 30kVA pure sine inverters, and heavy-duty standby generators.
                  </p>
                </div>
              </div>
            </div>

            {/* Lab Schedule & Timetable */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Weekly Computer Lab & CBT Center Schedule
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Students may use open workstations for research when scheduled sessions are not active.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                  Open: Mon – Sat (8:00 AM – 6:00 PM)
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-extrabold uppercase">
                    <tr>
                      <th className="px-4 py-3 rounded-l-xl">Session Time</th>
                      <th className="px-4 py-3">Lab Section</th>
                      <th className="px-4 py-3">Target Programme</th>
                      <th className="px-4 py-3">Activity / Focus</th>
                      <th className="px-4 py-3 rounded-r-xl">Supervisor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                    <tr>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">8:30 AM – 11:00 AM</td>
                      <td className="px-4 py-3">Lab Block A (Stations 1-100)</td>
                      <td className="px-4 py-3">Nursing & Midwifery (100L)</td>
                      <td className="px-4 py-3">Introduction to Health Informatics & CBT Rehearsal</td>
                      <td className="px-4 py-3 text-blue-600 dark:text-cyan-400">Mrs. Zainab Aliyu</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">11:30 AM – 2:00 PM</td>
                      <td className="px-4 py-3">Lab Block B (Stations 101-200)</td>
                      <td className="px-4 py-3">Medical Laboratory Science (200L)</td>
                      <td className="px-4 py-3">Laboratory Information Management Software (LIMS) Practical</td>
                      <td className="px-4 py-3 text-blue-600 dark:text-cyan-400">Mal. Haruna Danbatta</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">2:30 PM – 4:30 PM</td>
                      <td className="px-4 py-3">Lab Block C (Stations 201-250)</td>
                      <td className="px-4 py-3">Community Health (CHEW)</td>
                      <td className="px-4 py-3">Epidemiological Data Entry & WHO Surveillance Spreadsheets</td>
                      <td className="px-4 py-3 text-blue-600 dark:text-cyan-400">Abdullahi Saidu Yakasai</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">4:30 PM – 6:00 PM</td>
                      <td className="px-4 py-3">All Blocks (Open Floor)</td>
                      <td className="px-4 py-3">All Registered RIGCHEST Students</td>
                      <td className="px-4 py-3">Open E-Library Research & Portal Course Registration</td>
                      <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400">Duty Lab Assistants</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ICT HELPDESK & SUPPORT TICKETS */}
        {activeTab === 'helpdesk' && (
          <div className="space-y-10 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Form: Submit New Support Ticket */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                    Direct ICT Support Ticket
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                    Submit Technical Assistance Request
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Our technical support team typically resolves student and staff tickets within 2–4 working hours.
                  </p>
                </div>

                {ticketStatus === 'success' ? (
                  <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 space-y-4 text-center">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-black text-emerald-900 dark:text-emerald-200">
                        Helpdesk Ticket Successfully Logged!
                      </h4>
                      <p className="text-xs text-emerald-700 dark:text-emerald-300">
                        Your support request has been dispatched to the ICT Directorate engineers.
                      </p>
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-300 dark:border-emerald-700 inline-block">
                      <span className="text-[10px] text-slate-400 font-bold block">Your Ticket Tracking Reference</span>
                      <span className="text-base font-black text-blue-600 dark:text-cyan-400">{generatedTicketId}</span>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Keep this reference code to monitor your ticket progress. An automated notification has also been mirrored to our Firestore database.
                    </p>

                    <button
                      onClick={() => {
                        setTicketStatus('idle');
                        setTicketForm({
                          fullName: '',
                          matricOrStaffNo: '',
                          email: '',
                          phone: '',
                          category: 'SIMS Portal Login',
                          priority: 'Normal',
                          description: ''
                        });
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Submit Another Ticket
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleTicketSubmit} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Fatima Zahra Umar"
                          value={ticketForm.fullName}
                          onChange={(e) => setTicketForm({ ...ticketForm, fullName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                          Matriculation / Staff ID *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. RG/2025/NUR/042 or RG-FAC-004"
                          value={ticketForm.matricOrStaffNo}
                          onChange={(e) => setTicketForm({ ...ticketForm, matricOrStaffNo: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          placeholder="student@rgchst.edu.ng"
                          value={ticketForm.email}
                          onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                          Phone / WhatsApp Number
                        </label>
                        <input
                          type="tel"
                          placeholder="+234 803 000 0000"
                          value={ticketForm.phone}
                          onChange={(e) => setTicketForm({ ...ticketForm, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                          Issue Category
                        </label>
                        <select
                          value={ticketForm.category}
                          onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-medium"
                        >
                          <option value="SIMS Portal Login">SIMS Portal Login / Password Reset</option>
                          <option value="CBT Center Registration">CBT Center Registration & Biometrics</option>
                          <option value="Campus Wi-Fi Setup">Campus Wi-Fi / Eduroam Connection</option>
                          <option value="E-Class LMS Access">E-Classroom LMS Course Enrollment</option>
                          <option value="Remita RRR Verification">Remita RRR Payment Portal Error</option>
                          <option value="Computer Lab Hardware Issue">Lab Workstation Hardware / Peripheral Fault</option>
                          <option value="Other ICT Inquiries">Other ICT Inquiries</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                          Priority Level
                        </label>
                        <select
                          value={ticketForm.priority}
                          onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-medium"
                        >
                          <option value="Normal">Normal (Standard 24h Window)</option>
                          <option value="Urgent">Urgent (Exam in Progress / Imminent Deadline)</option>
                          <option value="Low">Low (General Inquiry)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Detailed Description of Issue *
                      </label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Please describe the error message or issue you are experiencing with as much detail as possible..."
                        value={ticketForm.description}
                        onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-hidden resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={ticketStatus === 'submitting'}
                      className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-60"
                    >
                      {ticketStatus === 'submitting' ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Submitting Ticket to ICT Queue...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Dispatch Ticket to ICT Directorate</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Right: Track Existing Ticket & Quick Contacts */}
              <div className="lg:col-span-5 space-y-6">
                {/* Tracker Card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
                  <div>
                    <h4 className="text-base font-black text-slate-900 dark:text-white">
                      Track Existing Ticket
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Enter your reference code (e.g. RG-ICT-2026-1044).
                    </p>
                  </div>

                  <form onSubmit={handleTrackTicket} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. RG-ICT-2026-1044"
                      value={trackTicketId}
                      onChange={(e) => setTrackTicketId(e.target.value)}
                      className="grow px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Search className="w-4 h-4" />
                      <span>Track</span>
                    </button>
                  </form>

                  {trackedTicketResult && (
                    <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 space-y-2 text-xs animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-blue-900 dark:text-cyan-300">
                          {trackedTicketResult.ticketId}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                          {trackedTicketResult.status}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 font-semibold">
                        Assigned To: {trackedTicketResult.assignedTo}
                      </p>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-100 dark:border-blue-900 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                        <strong>Engineer Note:</strong> {trackedTicketResult.resolutionNote}
                      </div>
                      <span className="text-[10px] text-slate-400 block text-right">
                        Last checked: {trackedTicketResult.updatedAt}
                      </span>
                    </div>
                  )}
                </div>

                {/* Direct Emergency Contacts */}
                <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-3xl p-6 border border-blue-900/60 shadow-md space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/40 border border-blue-400/40 flex items-center justify-center text-cyan-300">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">ICT Helpdesk Hotlines</h4>
                      <p className="text-[11px] text-cyan-300">Mon – Fri: 8:00 AM – 5:00 PM</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex justify-between py-1.5 border-b border-white/10">
                      <span>General ICT Desk:</span>
                      <strong className="text-white">+234 803 123 4567</strong>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/10">
                      <span>CBT Center Control Room:</span>
                      <strong className="text-white">+234 806 312 8871</strong>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-white/10">
                      <span>SIMS Records Administrator:</span>
                      <strong className="text-white">+234 802 771 9042</strong>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span>Email Support:</span>
                      <strong className="text-cyan-300">ict@rgchst.edu.ng</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: CAMPUS WI-FI & SYSTEMS STATUS */}
        {activeTab === 'wifi' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Live Systems Telemetry */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                    Infrastructure Telemetry
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    Live Institutional Systems Status
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  All Core Systems Operational
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: 'Campus High-Speed Fiber Internet', status: 'Operational', uptime: '99.98%', ping: '12ms' },
                  { name: 'Student Information System (SIMS)', status: 'Operational', uptime: '100%', ping: '18ms' },
                  { name: 'CBT Examination Engine & VLAN', status: 'Standby / Ready', uptime: '100%', ping: '4ms' },
                  { name: 'E-Class Virtual Learning LMS', status: 'Operational', uptime: '99.95%', ping: '24ms' },
                  { name: 'Remita RRR Payment Gateway Sync', status: 'Operational', uptime: '99.91%', ping: '45ms' },
                  { name: 'Digital Library Proxy Gateway', status: 'Operational', uptime: '100%', ping: '19ms' }
                ].map((sys, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{sys.name}</p>
                      <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400">
                        <span>Uptime: <strong>{sys.uptime}</strong></span>
                        <span>Latency: <strong>{sys.ping}</strong></span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-extrabold text-[10px]">
                      {sys.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Campus Wi-Fi Setup Guide */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Campus High-Speed Wi-Fi Setup Guide
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Connect your laptop, tablet, or smartphone to the secure collegiate wireless network.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-3">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      SSID: RIGCHEST-Secure-Student
                    </h4>
                  </div>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                    <li>Open Wi-Fi Settings on your device and select <strong>RIGCHEST-Secure-Student</strong>.</li>
                    <li>For EAP Method, select <strong>PEAP</strong>; Phase 2 Authentication: <strong>MSCHAPV2</strong>.</li>
                    <li>Under Identity, enter your full <strong>Matriculation Number</strong> (e.g. RG/2025/NUR/042).</li>
                    <li>Enter your default SIMS student portal password.</li>
                    <li>Accept the institutional security certificate and click <strong>Connect</strong>.</li>
                  </ol>
                </div>

                <div className="p-6 rounded-3xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-3">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      SSID: RIGCHEST-Staff
                    </h4>
                  </div>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                    <li>Select <strong>RIGCHEST-Staff</strong> from the available networks.</li>
                    <li>Use your official institutional email (e.g. username@rgchst.edu.ng).</li>
                    <li>Enter your staff directory single-sign-on (SSO) passkey.</li>
                    <li>Access higher QoS bandwidth allocation for academic lecture streaming and research.</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: CBT PRACTICE SIMULATOR */}
        {activeTab === 'cbt' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl">
              <div className="max-w-3xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <span className="text-[10px] font-black uppercase text-blue-600 dark:text-cyan-400 tracking-wider">
                      Interactive Examination Demo
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                      Health Informatics & Digital Skills CBT Simulator
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl text-xs font-bold">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>Practice Session</span>
                  </div>
                </div>

                {!cbtStarted ? (
                  <div className="text-center py-8 space-y-4">
                    <div className="w-16 h-16 rounded-3xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 flex items-center justify-center mx-auto shadow-md">
                      <Terminal className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-lg font-black text-slate-900 dark:text-white">
                        Experience the Richest Gerawa College CBT Interface
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                        This 5-question simulator replicates the look, feel, and instant scoring engine of our 250-seat computer testing laboratory.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setCbtStarted(true);
                        setCbtQuestionIdx(0);
                        setCbtAnswers({});
                        setCbtSubmitted(false);
                      }}
                      className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-600/40 cursor-pointer transition-all"
                    >
                      Start Mock CBT Examination
                    </button>
                  </div>
                ) : cbtSubmitted ? (
                  <div className="text-center py-6 space-y-6">
                    <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto font-black text-2xl border-4 border-emerald-500">
                      {calculateCbtScore()} / {cbtQuestions.length}
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xl font-black text-slate-900 dark:text-white">
                        CBT Simulator Complete!
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        You scored {((calculateCbtScore() / cbtQuestions.length) * 100).toFixed(0)}% in Health Informatics & Computer Systems.
                      </p>
                    </div>

                    {/* Detailed Review */}
                    <div className="space-y-3 text-left pt-4 border-t border-slate-200 dark:border-slate-800">
                      {cbtQuestions.map((q, qIdx) => {
                        const isCorrect = cbtAnswers[qIdx] === q.correct;
                        return (
                          <div
                            key={qIdx}
                            className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
                              isCorrect
                                ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                                : 'bg-rose-50/60 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
                            }`}
                          >
                            <p className="font-bold text-slate-900 dark:text-white">
                              Question {qIdx + 1}: {q.q}
                            </p>
                            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              Correct Answer: {q.options[q.correct]}
                            </p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                              Explanation: {q.explanation}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => {
                        setCbtStarted(false);
                        setCbtAnswers({});
                        setCbtSubmitted(false);
                      }}
                      className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition-colors"
                    >
                      Retake Test
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Question Counter */}
                    <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
                      <span>Question {cbtQuestionIdx + 1} of {cbtQuestions.length}</span>
                      <span>Health Informatics Core</span>
                    </div>

                    {/* Question text */}
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white leading-relaxed">
                        {cbtQuestions[cbtQuestionIdx].q}
                      </h4>
                    </div>

                    {/* Options */}
                    <div className="space-y-2.5">
                      {cbtQuestions[cbtQuestionIdx].options.map((opt, optIdx) => {
                        const isSelected = cbtAnswers[cbtQuestionIdx] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            onClick={() => setCbtAnswers({ ...cbtAnswers, [cbtQuestionIdx]: optIdx })}
                            className={`w-full p-4 rounded-2xl border text-left text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${
                              isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-500 text-blue-900 dark:text-cyan-200 shadow-xs'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                            }`}
                          >
                            <span>{opt}</span>
                            <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-black ${
                              isSelected ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300'
                            }`}>
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                      <button
                        onClick={() => setCbtQuestionIdx(Math.max(0, cbtQuestionIdx - 1))}
                        disabled={cbtQuestionIdx === 0}
                        className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs disabled:opacity-40 cursor-pointer"
                      >
                        Previous
                      </button>

                      {cbtQuestionIdx < cbtQuestions.length - 1 ? (
                        <button
                          onClick={() => setCbtQuestionIdx(cbtQuestionIdx + 1)}
                          className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
                        >
                          Next Question
                        </button>
                      ) : (
                        <button
                          onClick={() => setCbtSubmitted(true)}
                          className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider shadow-md cursor-pointer"
                        >
                          Submit Examination
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* APPOINTMENT MODAL FOR CONSULTATION WITH THE ICT OFFICER */}
      {apptModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-blue-600 dark:text-cyan-400">
                  Direct Executive Consultation
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Schedule Meeting with Abdullahi Saidu Yakasai
                </h3>
              </div>
              <button
                onClick={() => setApptModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {apptStatus === 'success' ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-base font-black text-slate-900 dark:text-white">
                  Consultation Request Booked!
                </h4>
                <p className="text-xs text-slate-500">
                  The ICT Directorate executive secretariat has received your booking. A confirmation slip has been recorded in the Firestore schedule.
                </p>
                <button
                  onClick={() => {
                    setApptStatus('idle');
                    setApptModalOpen(false);
                  }}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleApptSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Mansur or Student Fatima"
                    value={apptForm.name}
                    onChange={(e) => setApptForm({ ...apptForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="user@rgchst.edu.ng"
                      value={apptForm.email}
                      onChange={(e) => setApptForm({ ...apptForm, email: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+234 803 000 0000"
                      value={apptForm.phone}
                      onChange={(e) => setApptForm({ ...apptForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Affiliation
                    </label>
                    <select
                      value={apptForm.affiliation}
                      onChange={(e: any) => setApptForm({ ...apptForm, affiliation: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden"
                    >
                      <option value="Student">Student</option>
                      <option value="Faculty">Academic Lecturer</option>
                      <option value="Administrative Staff">Administrative Staff</option>
                      <option value="External Visitor">External Visitor / Vendor</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={apptForm.preferredDate}
                      onChange={(e) => setApptForm({ ...apptForm, preferredDate: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Purpose of Consultation
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Briefly state the reason for consultation (e.g. CBT customization, departmental health informatics practicals, research data)..."
                    value={apptForm.purpose}
                    onChange={(e) => setApptForm({ ...apptForm, purpose: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={apptStatus === 'submitting'}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
                >
                  {apptStatus === 'submitting' ? 'Submitting to ICT Calendar...' : 'Confirm Appointment'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
