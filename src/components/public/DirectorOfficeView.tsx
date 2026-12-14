import React, { useState } from 'react';
import {
  Building2,
  Compass,
  ShieldCheck,
  Wrench,
  Calendar,
  Clock,
  MapPin,
  Mail,
  Phone,
  CheckCircle2,
  ChevronRight,
  Send,
  FileCheck,
  Users,
  Award,
  ArrowRight,
  Cpu,
  Zap,
  Stethoscope,
  Microscope,
  FileText
} from 'lucide-react';
import {
  submitDirectorConsultation,
  submitDirectorProposal,
  DirectorConsultationPayload,
  DirectorProposalPayload
} from '../../lib/firebase';
import directorPortraitImg from '../../assets/images/director_nuhu_bala_portrait_1796408695749.jpg';
import directorBoardroomImg from '../../assets/images/director_office_boardroom_1796408695750.jpg';

interface DirectorOfficeViewProps {
  onNavigate: (view: string) => void;
}

type DirectorTab = 'address' | 'works' | 'governance' | 'consultation' | 'proposal';
type WorksFilter = 'All' | 'Academic Complexes' | 'Laboratory Engineering' | 'Power & Digital Grid';

export const DirectorOfficeView: React.FC<DirectorOfficeViewProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<DirectorTab>('address');
  const [worksFilter, setWorksFilter] = useState<WorksFilter>('All');
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [boardroomFailed, setBoardroomFailed] = useState(false);

  // Consultation form state
  const [consultForm, setConsultForm] = useState<Omit<DirectorConsultationPayload, 'consultationRef'>>({
    name: '',
    organizationOrUnit: '',
    email: '',
    phone: '',
    stakeholderType: 'Academic Faculty',
    preferredDate: '',
    timeSlot: '10:00 AM - 10:45 AM',
    topic: '',
    details: ''
  });
  const [consultSubmitting, setConsultSubmitting] = useState(false);
  const [consultSuccessRef, setConsultSuccessRef] = useState<string | null>(null);
  const [consultError, setConsultError] = useState<string | null>(null);

  // Proposal form state
  const [proposalForm, setProposalForm] = useState<Omit<DirectorProposalPayload, 'proposalRef'>>({
    senderName: '',
    designation: '',
    email: '',
    phone: '',
    title: '',
    domain: 'Campus Infrastructure & Works',
    estimatedScope: '',
    summary: ''
  });
  const [proposalSubmitting, setProposalSubmitting] = useState(false);
  const [proposalSuccessRef, setProposalSuccessRef] = useState<string | null>(null);
  const [proposalError, setProposalError] = useState<string | null>(null);

  const capitalProjects = [
    {
      code: 'RG-WRK-01',
      title: '250-Seat Computer-Based Testing (CBT) & Informatics Hall',
      category: 'Power & Digital Grid' as const,
      status: 'Commissioned · Operational',
      completion: 100,
      summary: 'Engineered with isolated examination VLAN networking, acoustic cubicle partitioning, climate control, and dual 30kVA pure sine-wave inverter backup.',
      leadUnit: 'Directorate of Works & ICT Directorate',
      timeline: 'Completed 2025'
    },
    {
      code: 'RG-WRK-02',
      title: 'Maternal, Midwifery & High-Acuity Nursing Simulation Suite',
      category: 'Laboratory Engineering' as const,
      status: 'Commissioned · Operational',
      completion: 100,
      summary: 'Clinical demonstration annex modeled after teaching hospital labour and ICU wards, supporting NMCN practical OSCE accreditation standards.',
      leadUnit: 'Engineering & Clinical Skills Unit',
      timeline: 'Completed 2025'
    },
    {
      code: 'RG-WRK-03',
      title: 'Medical Laboratory Pathology & Hematology Diagnostic Wing',
      category: 'Laboratory Engineering' as const,
      status: 'Active Upgrade · Phase II',
      completion: 85,
      summary: 'Biosafety cabinetry, pressurized water reticulation, automated hematology benchwork, and sterile specimen preparation bays.',
      leadUnit: 'Physical Planning & MLSCN Liaison',
      timeline: 'Target Q1 2027'
    },
    {
      code: 'RG-WRK-04',
      title: '120kWp Hybrid Solar Microgrid & Campus Water Reticulation',
      category: 'Power & Digital Grid' as const,
      status: 'Commissioned · Operational',
      completion: 100,
      summary: 'Clean uninterrupted campus power routing across lecture theatres, laboratories, e-library, and administrative offices along Zaria Road.',
      leadUnit: 'Campus Electrical & Utilities Division',
      timeline: 'Completed 2026'
    },
    {
      code: 'RG-WRK-05',
      title: 'Central Health Sciences Auditorium & Senate Expansion Block',
      category: 'Academic Complexes' as const,
      status: 'Active Construction · Structural',
      completion: 72,
      summary: '600-capacity tiered multimedia lecture auditorium, faculty seminar rooms, and NBTE resource inspection archive.',
      leadUnit: 'Directorate of Physical Development',
      timeline: 'Target Q2 2027'
    },
    {
      code: 'RG-WRK-06',
      title: 'Pharmacy Compounding & Pharmacognosy Teaching Laboratory',
      category: 'Academic Complexes' as const,
      status: 'Commissioned · Operational',
      completion: 100,
      summary: 'Fume-hood ventilated dispensing stations, analytical balances, and cold-chain storage calibrated for PCN curriculum delivery.',
      leadUnit: 'Works & Pharmaceutical Tech Unit',
      timeline: 'Completed 2025'
    }
  ];

  const filteredProjects = worksFilter === 'All'
    ? capitalProjects
    : capitalProjects.filter((p) => p.category === worksFilter);

  const executiveLeadership = [
    {
      name: 'Eng. Nuhu Bala',
      role: 'School Director',
      credentials: 'B.Eng, M.Eng · COREN Registered · MNSE',
      portfolio: 'Institutional Strategy, Capital Infrastructure, Laboratory Engineering & NBTE Physical Standards',
      email: 'director@rgchst.edu.ng',
      isCurrent: true,
      actionLabel: 'Director Mandate',
      onAction: () => setActiveTab('address')
    },
    {
      name: 'Mal. Ismail Abdulrasheed',
      role: 'School Provost & Chief Executive Officer',
      credentials: 'B.Sc, M.Sc (Epidemiology) · FWACN · F.IHA',
      portfolio: 'Academic Governance, Regulatory Board Accreditations & Executive Leadership',
      email: 'provost@rgchst.edu.ng',
      isCurrent: false,
      actionLabel: 'Visit Provost Office',
      onAction: () => onNavigate('provost_office')
    },
    {
      name: 'Abdullahi Saidu Yakasai',
      role: 'Chief ICT Officer & Director of Digital Transformation',
      credentials: 'Chief ICT Officer & Super Administrator',
      portfolio: 'SIMS Architecture, 250-Seat CBT Operations & Campus Network Security',
      email: 'wizardmaster979@gmail.com',
      isCurrent: false,
      actionLabel: 'Visit ICT Directorate',
      onAction: () => onNavigate('ict_department')
    },
    {
      name: 'Mal. Abubakar Sadiq Umar',
      role: 'Registrar & Secretary to Governing Council',
      credentials: 'B.A., MPA · MNIM',
      portfolio: 'Central Academic Registry, Admissions & Statutory Board Indexing',
      email: 'registrar@rgchst.edu.ng',
      isCurrent: false,
      actionLabel: 'Open Staff Directory',
      onAction: () => onNavigate('staff_directory')
    }
  ];

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setConsultError(null);

    if (!consultForm.name.trim() || !consultForm.email.trim() || !consultForm.phone.trim() || !consultForm.preferredDate || !consultForm.topic.trim()) {
      setConsultError('Please complete all required fields before submitting your consultation request.');
      return;
    }

    setConsultSubmitting(true);
    const refCode = `DIR-CONS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const result = await submitDirectorConsultation({
        ...consultForm,
        consultationRef: refCode
      });
      setConsultSuccessRef(result.id || refCode);
      setConsultForm({
        name: '',
        organizationOrUnit: '',
        email: '',
        phone: '',
        stakeholderType: 'Academic Faculty',
        preferredDate: '',
        timeSlot: '10:00 AM - 10:45 AM',
        topic: '',
        details: ''
      });
    } catch (err: any) {
      setConsultError(err?.message || 'Unable to log consultation request. Please try again.');
    } finally {
      setConsultSubmitting(false);
    }
  };

  const handleProposalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProposalError(null);

    if (!proposalForm.senderName.trim() || !proposalForm.email.trim() || !proposalForm.title.trim() || !proposalForm.summary.trim()) {
      setProposalError('Please fill in your name, email, proposal title, and executive summary.');
      return;
    }

    setProposalSubmitting(true);
    const refCode = `DIR-PROP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const result = await submitDirectorProposal({
        ...proposalForm,
        proposalRef: refCode
      });
      setProposalSuccessRef(result.id || refCode);
      setProposalForm({
        senderName: '',
        designation: '',
        email: '',
        phone: '',
        title: '',
        domain: 'Campus Infrastructure & Works',
        estimatedScope: '',
        summary: ''
      });
    } catch (err: any) {
      setProposalError(err?.message || 'Unable to submit proposal. Please verify your inputs and retry.');
    } finally {
      setProposalSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 transition-colors">
      {/* Breadcrumb Bar */}
      <div className="bg-slate-900 dark:bg-slate-950 text-slate-300 border-b border-slate-800 py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('public_home')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <button
              onClick={() => onNavigate('about_us')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Leadership
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-emerald-400 font-semibold whitespace-nowrap">
              Office of the School Director · Eng. Nuhu Bala
            </span>
          </div>
          <div className="text-slate-400 tabular-nums hidden sm:block">
            Directorate Wing, Suite 204 · director@rgchst.edu.ng
          </div>
        </div>
      </div>

      {/* Institutional Hero Section */}
      <section className="relative bg-slate-950 text-white border-b border-slate-800 overflow-hidden">
        {!boardroomFailed && (
          <div className="absolute inset-0 opacity-20">
            <img
              src={directorBoardroomImg}
              alt="Office of the School Director Boardroom at RIGCHEST Kano"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={() => setBoardroomFailed(true)}
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-emerald-950/75" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Portrait Column */}
            <div className="lg:col-span-4 flex flex-col justify-center">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-slate-800">
                  {portraitFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-emerald-950 p-6 text-center space-y-2">
                      <Building2 className="w-12 h-12 text-emerald-400" />
                      <p className="font-bold text-lg text-white">Eng. Nuhu Bala</p>
                      <p className="text-xs text-slate-300">School Director · RIGCHEST Kano</p>
                    </div>
                  ) : (
                    <img
                      src={directorPortraitImg}
                      alt="Eng. Nuhu Bala - School Director at Richest Gerawa College of Health Science and Technology Kano"
                      className="w-full h-full object-cover object-top"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitFailed(true)}
                    />
                  )}
                </div>

                <div className="pt-4 space-y-1 text-center">
                  <p className="text-xs font-medium text-emerald-400">
                    School Director · Principal Officer
                  </p>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Eng. Nuhu Bala
                  </h2>
                  <p className="text-xs text-slate-400">
                    B.Eng · M.Eng · COREN Registered · MNSE
                  </p>
                </div>
              </div>
            </div>

            {/* Mandate & CTA Column */}
            <div className="lg:col-span-8 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-emerald-400 tracking-wide">
                  Office of the School Director · Richest Gerawa College of Health Science & Technology, Kano
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight max-w-2xl [text-wrap:balance]">
                  Engineering Academic Excellence & Modern Health Infrastructure
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  Under the stewardship of <strong className="text-white">Eng. Nuhu Bala</strong>, the Directorate oversees campus physical masterplanning, accredited laboratory engineering, technical compliance with NBTE and professional health councils, and strategic institutional development.
                </p>
              </div>

              {/* Clean Metric Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800/80">
                <div>
                  <div className="text-2xl font-bold text-white tabular-nums">6</div>
                  <div className="text-xs text-slate-400">Major Lab & Works Units</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-emerald-400 tabular-nums">250+</div>
                  <div className="text-xs text-slate-400">CBT Testing Stations</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white tabular-nums">120 kWp</div>
                  <div className="text-xs text-slate-400">Hybrid Solar Grid</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-amber-400 tabular-nums">100%</div>
                  <div className="text-xs text-slate-400">NBTE / Council Standards</div>
                </div>
              </div>

              {/* Primary & Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setActiveTab('consultation')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Schedule Consultation</span>
                </button>

                <button
                  onClick={() => setActiveTab('proposal')}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm border border-slate-700 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-emerald-400" />
                  <span>Submit Institutional Proposal</span>
                </button>

                <button
                  onClick={() => setActiveTab('works')}
                  className="px-4 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View Capital Works</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Segmented Navigation Bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-[65px] z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 overflow-x-auto py-2.5">
            {[
              { id: 'address', label: "Director's Address", icon: FileText },
              { id: 'works', label: 'Capital Works & Labs', icon: Wrench },
              { id: 'governance', label: 'Executive Leadership', icon: Users },
              { id: 'consultation', label: 'Schedule Consultation', icon: Calendar },
              { id: 'proposal', label: 'Submit Proposal', icon: Send }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as DirectorTab)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 dark:bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* TAB 1: DIRECTOR'S ADDRESS & MANDATE */}
        {activeTab === 'address' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <article className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-5 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Executive Directorate Statement</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Ref: RGCHST/DIR/2026/01</span>
                  <span aria-hidden="true">·</span>
                  <span>Kano State Campus</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight [text-wrap:balance]">
                  Building Resilient Facilities for Tomorrow’s Healthcare Workforce
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-prose">
                <p>
                  At Richest Gerawa College of Health Science and Technology, Kano, academic rigor cannot thrive in isolation from modern physical and technological infrastructure. As School Director, my core mandate is to ensure that every lecture auditorium, clinical demonstration room, diagnostic bench, and digital testing hall meets the exact engineering and safety specifications demanded by Nigeria’s statutory health regulatory councils.
                </p>

                <p>
                  Working closely with the School Provost and Chief Executive Officer, <strong className="text-slate-900 dark:text-white">Mal. Ismail Abdulrasheed</strong>, and our Principal Officers, we have prioritized resilient power generation, structured campus expansion along Zaria Road, and fully equipped clinical skills laboratories across Community Health, Nursing Sciences, Medical Laboratory Technology, Pharmacy Technology, and Environmental Health.
                </p>

                <blockquote className="py-5 my-6 border-y border-slate-200 dark:border-slate-800">
                  <p className="text-lg sm:text-xl font-serif italic text-slate-900 dark:text-white leading-relaxed">
                    “Every microscope bench, every reliable kilowatt of solar power, and every sterile simulation ward we commission is an investment in the lives our graduates will save.”
                  </p>
                  <footer className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    — Eng. Nuhu Bala, School Director
                  </footer>
                </blockquote>

                <p>
                  We invite faculty, students, accreditation inspectors, hospital preceptors, and infrastructure partners to engage openly with the Directorate as we advance our Phase II laboratory upgrades and expand student learning spaces.
                </p>
              </div>

              {/* Directorate Boardroom Visual */}
              <div className="pt-4 space-y-2">
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[16/9] bg-slate-100 dark:bg-slate-800">
                  {boardroomFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
                      <Compass className="w-10 h-10 text-emerald-600" />
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        Strategic Planning & Physical Development Boardroom
                      </p>
                    </div>
                  ) : (
                    <img
                      src={directorBoardroomImg}
                      alt="Strategic planning meeting at the School Director's boardroom"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setBoardroomFailed(true)}
                    />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                  Fig. 1 — Directorate Strategic Planning Boardroom reviewing Phase II campus engineering blueprints, Zaria Road Campus, Kano.
                </p>
              </div>
            </article>

            {/* Right Sidebar: Office Secretariat & Core Portfolios */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Directorate Secretariat
                </h3>

                <dl className="space-y-3 text-xs divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="pt-1 flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-slate-900 dark:text-white">Office Location</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5">
                        Administrative & Directorate Wing, 2nd Floor Suite 204, RIGCHEST Kano.
                      </dd>
                    </div>
                  </div>

                  <div className="pt-3 flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-slate-900 dark:text-white">Consultation Hours</dt>
                      <dd className="text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                        Mondays, Wednesdays & Fridays: 10:00 AM – 2:00 PM
                      </dd>
                    </div>
                  </div>

                  <div className="pt-3 flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-slate-900 dark:text-white">Official Email</dt>
                      <dd className="text-slate-600 dark:text-slate-400 font-mono mt-0.5">
                        director@rgchst.edu.ng
                      </dd>
                    </div>
                  </div>

                  <div className="pt-3 flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-semibold text-slate-900 dark:text-white">Directorate Line</dt>
                      <dd className="text-slate-600 dark:text-slate-400 font-mono mt-0.5 tabular-nums">
                        +234 803 742 1190
                      </dd>
                    </div>
                  </div>
                </dl>

                <button
                  onClick={() => setActiveTab('consultation')}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Book Office Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Statutory Director Responsibilities
                </h3>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Campus physical masterplan, civil works, and laboratory expansion</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Microscope className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Calibration & procurement of clinical and diagnostic lab equipment</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Solar hybrid microgrid, water supply, and occupational safety compliance</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>NBTE, NMCN, MLSCN, PCN & CHPRBN facility inspection readiness</span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 2: CAPITAL WORKS & LAB ENGINEERING */}
        {activeTab === 'works' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Directorate Engineering & Physical Development
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Campus Facilities & Laboratory Engineering Portfolio
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                    Key academic buildings, clinical simulation units, and campus utilities overseen by Eng. Nuhu Bala.
                  </p>
                </div>

                {/* Interactive Filter Controls */}
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {(['All', 'Academic Complexes', 'Laboratory Engineering', 'Power & Digital Grid'] as WorksFilter[]).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setWorksFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        worksFilter === cat
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <div
                    key={project.code}
                    className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">{project.code}</span>
                        <span>{project.category}</span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                        {project.title}
                      </h3>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {project.summary}
                      </p>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-700/70">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">{project.status}</span>
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                          {project.completion}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full"
                          style={{ width: `${project.completion}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                        <span>{project.leadUnit}</span>
                        <span className="tabular-nums">{project.timeline}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EXECUTIVE GOVERNANCE */}
        {activeTab === 'governance' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1 max-w-2xl">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Institutional Leadership Coordination
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Executive Management & Directorate Structure
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                The School Director collaborates directly with the School Provost & CEO, Chief ICT Officer, and College Registrar to execute Governing Council mandates.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {executiveLeadership.map((leader) => (
                <div
                  key={leader.name}
                  className={`rounded-xl p-6 border flex flex-col justify-between space-y-4 ${
                    leader.isCurrent
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{leader.role}</span>
                      <span className="font-mono">{leader.email}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {leader.name}
                    </h3>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {leader.credentials}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      {leader.portfolio}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-700/60 flex justify-end">
                    <button
                      onClick={leader.onAction}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>{leader.actionLabel}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SCHEDULE CONSULTATION */}
        {activeTab === 'consultation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Directorate Protocol Scheduling
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  Schedule Consultation with Eng. Nuhu Bala
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Requests are recorded directly in the Directorate Firestore schedule and confirmed by the School Director’s office.
                </p>
              </div>

              {consultSuccessRef ? (
                <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-base">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Consultation Request Confirmed</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    Your appointment request with School Director <strong>Eng. Nuhu Bala</strong> has been logged in the institutional database.
                  </p>
                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Consultation Reference</span>
                    <strong className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">{consultSuccessRef}</strong>
                  </div>
                  <button
                    onClick={() => setConsultSuccessRef(null)}
                    className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Book Another Consultation
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConsultSubmit} className="space-y-4 text-xs">
                  {consultError && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
                      {consultError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={consultForm.name}
                        onChange={(e) => setConsultForm({ ...consultForm, name: e.target.value })}
                        placeholder="e.g. Dr. Halima Aliyu"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Department / Organization *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={160}
                        value={consultForm.organizationOrUnit}
                        onChange={(e) => setConsultForm({ ...consultForm, organizationOrUnit: e.target.value })}
                        placeholder="e.g. Nursing Sciences or Works Partner"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        maxLength={160}
                        value={consultForm.email}
                        onChange={(e) => setConsultForm({ ...consultForm, email: e.target.value })}
                        placeholder="name@rgchst.edu.ng"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={40}
                        value={consultForm.phone}
                        onChange={(e) => setConsultForm({ ...consultForm, phone: e.target.value })}
                        placeholder="+234 803 000 0000"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Stakeholder Category
                      </label>
                      <select
                        value={consultForm.stakeholderType}
                        onChange={(e) =>
                          setConsultForm({
                            ...consultForm,
                            stakeholderType: e.target.value as DirectorConsultationPayload['stakeholderType']
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="Academic Faculty">Academic Faculty</option>
                        <option value="Student / Class Rep">Student / Class Rep</option>
                        <option value="Engineering & Works Partner">Engineering & Works Partner</option>
                        <option value="Accreditation / Regulatory Body">Accreditation / Regulatory Body</option>
                        <option value="Parent / Community Stakeholder">Parent / Community Stakeholder</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={consultForm.preferredDate}
                        onChange={(e) => setConsultForm({ ...consultForm, preferredDate: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Time Slot
                      </label>
                      <select
                        value={consultForm.timeSlot}
                        onChange={(e) => setConsultForm({ ...consultForm, timeSlot: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="10:00 AM - 10:45 AM">10:00 AM - 10:45 AM</option>
                        <option value="11:00 AM - 11:45 AM">11:00 AM - 11:45 AM</option>
                        <option value="12:30 PM - 01:15 PM">12:30 PM - 01:15 PM</option>
                        <option value="01:30 PM - 02:15 PM">01:30 PM - 02:15 PM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Consultation Topic *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={consultForm.topic}
                      onChange={(e) => setConsultForm({ ...consultForm, topic: e.target.value })}
                      placeholder="e.g. Medical Laboratory Expansion Specs or Student Hostel Facility Inspection"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Briefing Notes
                    </label>
                    <textarea
                      rows={4}
                      maxLength={2000}
                      value={consultForm.details}
                      onChange={(e) => setConsultForm({ ...consultForm, details: e.target.value })}
                      placeholder="Provide relevant background details, project codes, or attendees..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={consultSubmitting}
                    className="w-full py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{consultSubmitting ? 'Submitting Request...' : 'Submit Consultation Request'}</span>
                  </button>
                </form>
              )}
            </div>

            <aside className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Directorate Office Protocol
              </h3>
              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  1. Infrastructure contractors and technical vendors must reference their pre-qualification or tender dossier number when scheduling project reviews.
                </p>
                <p>
                  2. Departmental Heads requesting laboratory calibration or physical space allocation should include equipment specifications.
                </p>
                <p>
                  3. Urgent campus utilities, electrical, or water reticulation faults are routed immediately through the Directorate Duty Engineer on <span className="font-mono font-semibold text-slate-900 dark:text-white">+234 803 742 1190</span>.
                </p>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 5: SUBMIT PROPOSAL */}
        {activeTab === 'proposal' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Institutional Development & Infrastructure Submissions
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  Submit Proposal to the School Director (Eng. Nuhu Bala)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Submit laboratory equipment requisitions, physical development proposals, solar/utility upgrades, or institutional partnerships.
                </p>
              </div>

              {proposalSuccessRef ? (
                <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-base">
                    <FileCheck className="w-5 h-5" />
                    <span>Proposal Registered in Directorate Docket</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    Your proposal has been logged to Firestore and assigned to the Office of the School Director.
                  </p>
                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Proposal Reference ID</span>
                    <strong className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">{proposalSuccessRef}</strong>
                  </div>
                  <button
                    onClick={() => setProposalSuccessRef(null)}
                    className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit Another Proposal
                  </button>
                </div>
              ) : (
                <form onSubmit={handleProposalSubmit} className="space-y-4 text-xs">
                  {proposalError && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
                      {proposalError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Submitter Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={proposalForm.senderName}
                        onChange={(e) => setProposalForm({ ...proposalForm, senderName: e.target.value })}
                        placeholder="e.g. Prof. Ibrahim Bello Danbatta"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Designation / Unit
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        value={proposalForm.designation}
                        onChange={(e) => setProposalForm({ ...proposalForm, designation: e.target.value })}
                        placeholder="e.g. Dean, Faculty of Nursing Sciences"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        maxLength={160}
                        value={proposalForm.email}
                        onChange={(e) => setProposalForm({ ...proposalForm, email: e.target.value })}
                        placeholder="name@rgchst.edu.ng"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        maxLength={40}
                        value={proposalForm.phone}
                        onChange={(e) => setProposalForm({ ...proposalForm, phone: e.target.value })}
                        placeholder="+234 800 000 0000"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Proposal Domain
                      </label>
                      <select
                        value={proposalForm.domain}
                        onChange={(e) =>
                          setProposalForm({
                            ...proposalForm,
                            domain: e.target.value as DirectorProposalPayload['domain']
                          })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="Campus Infrastructure & Works">Campus Infrastructure & Works</option>
                        <option value="Laboratory & Clinical Equipment">Laboratory & Clinical Equipment</option>
                        <option value="Academic Quality & NBTE Compliance">Academic Quality & NBTE Compliance</option>
                        <option value="Solar Power & Digital Utilities">Solar Power & Digital Utilities</option>
                        <option value="Strategic Institutional Partnership">Strategic Institutional Partnership</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Estimated Scope / Timeline
                      </label>
                      <input
                        type="text"
                        maxLength={160}
                        value={proposalForm.estimatedScope}
                        onChange={(e) => setProposalForm({ ...proposalForm, estimatedScope: e.target.value })}
                        placeholder="e.g. Q1 2027 · 12 Bench Stations"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Proposal Title *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={240}
                      value={proposalForm.title}
                      onChange={(e) => setProposalForm({ ...proposalForm, title: e.target.value })}
                      placeholder="e.g. Expansion of Clinical Simulation Oxygen Supply Manifold"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Executive Summary & Technical Justification *
                    </label>
                    <textarea
                      rows={5}
                      required
                      maxLength={4000}
                      value={proposalForm.summary}
                      onChange={(e) => setProposalForm({ ...proposalForm, summary: e.target.value })}
                      placeholder="Describe the technical requirements, academic or clinical impact, and alignment with statutory accreditation standards..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={proposalSubmitting}
                    className="w-full py-3 px-5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <FileCheck className="w-4 h-4" />
                    <span>{proposalSubmitting ? 'Submitting Proposal...' : 'Submit Proposal to Directorate'}</span>
                  </button>
                </form>
              )}
            </div>

            <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Review & Evaluation Cycle
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Proposals are evaluated weekly by the Directorate Technical Committee chaired by <strong className="text-slate-900 dark:text-white">Eng. Nuhu Bala</strong>, in alignment with the Provost’s Executive Cabinet and Bursary capital budget.
              </p>
              <dl className="space-y-2 text-xs border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Initial Technical Screen</dt>
                  <dd className="font-semibold tabular-nums">3–5 Working Days</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Registry Sync</dt>
                  <dd className="font-semibold">Cloud Firestore Verified</dd>
                </div>
              </dl>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
