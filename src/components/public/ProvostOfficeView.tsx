import React, { useState } from 'react';
import {
  Award,
  ShieldCheck,
  Building2,
  Users,
  GraduationCap,
  Stethoscope,
  FileText,
  Calendar,
  Clock,
  MapPin,
  Mail,
  Phone,
  CheckCircle2,
  ChevronRight,
  Send,
  Download,
  FileCheck,
  Search,
  Sparkles,
  BookOpen,
  ArrowRight,
  ExternalLink,
  Briefcase,
  Layers,
  HelpCircle,
  Printer,
  FileSpreadsheet,
  BadgeAlert,
  AlertCircle
} from 'lucide-react';
import { submitProvostAppointment, submitProvostMemorandum, ProvostAppointmentPayload, ProvostMemorandumPayload } from '../../lib/firebase';

// High-resolution portrait matching the official photograph of the School Provost & Chief Executive Officer
import provostPortraitImg from '../../assets/images/provost_ceo_portrait_1789390295262.jpg';
import provostOfficeDeskImg from '../../assets/images/provost_office_desk_1789390319141.jpg';
import directorPortraitImg from '../../assets/images/director_nuhu_bala_portrait_1796408695749.jpg';

interface ProvostOfficeViewProps {
  onNavigate: (view: string) => void;
}

export const ProvostOfficeView: React.FC<ProvostOfficeViewProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'address' | 'pillars' | 'cabinet' | 'booking' | 'memorandum' | 'scholars' | 'bulletins'>('address');

  // Audience Booking Form State
  const [apptForm, setApptForm] = useState<ProvostAppointmentPayload>({
    name: '',
    organizationOrDept: '',
    email: '',
    phone: '',
    delegationType: 'Student Delegation',
    preferredDate: '',
    timeSlot: '11:00 AM - 11:45 AM',
    agendaSummary: '',
    priorityLevel: 'Standard'
  });
  const [apptSubmitting, setApptSubmitting] = useState(false);
  const [apptSuccessRef, setApptSuccessRef] = useState<string | null>(null);

  // Memorandum Form State
  const [memoForm, setMemoForm] = useState<{
    senderName: string;
    senderDesignation: string;
    senderEmail: string;
    senderPhone: string;
    subject: string;
    category: ProvostMemorandumPayload['category'];
    confidentiality: ProvostMemorandumPayload['confidentiality'];
    content: string;
  }>({
    senderName: '',
    senderDesignation: '',
    senderEmail: '',
    senderPhone: '',
    subject: '',
    category: 'Academic Quality & Accreditation',
    confidentiality: 'Routine',
    content: ''
  });
  const [memoSubmitting, setMemoSubmitting] = useState(false);
  const [memoSuccessRef, setMemoSuccessRef] = useState<string | null>(null);

  const handleApptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptForm.name || !apptForm.email || !apptForm.phone || !apptForm.preferredDate || !apptForm.agendaSummary) {
      alert('Please fill all required appointment fields.');
      return;
    }
    setApptSubmitting(true);
    try {
      const res = await submitProvostAppointment(apptForm);
      setApptSuccessRef(res.id || 'PRV-AUD-' + Math.floor(100000 + Math.random() * 900000));
      setApptForm({
        name: '',
        organizationOrDept: '',
        email: '',
        phone: '',
        delegationType: 'Student Delegation',
        preferredDate: '',
        timeSlot: '11:00 AM - 11:45 AM',
        agendaSummary: '',
        priorityLevel: 'Standard'
      });
    } catch (err) {
      console.error(err);
    } finally {
      setApptSubmitting(false);
    }
  };

  const handleMemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memoForm.senderName || !memoForm.senderEmail || !memoForm.subject || !memoForm.content) {
      alert('Please complete the memorandum fields.');
      return;
    }
    setMemoSubmitting(true);
    const generatedRef = `MEMO/PRV/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const res = await submitProvostMemorandum({
        ...memoForm,
        memorandumRef: generatedRef
      });
      setMemoSuccessRef(res.id || generatedRef);
      setMemoForm({
        senderName: '',
        senderDesignation: '',
        senderEmail: '',
        senderPhone: '',
        subject: '',
        category: 'Academic Quality & Accreditation',
        confidentiality: 'Routine',
        content: ''
      });
    } catch (err) {
      console.error(err);
    } finally {
      setMemoSubmitting(false);
    }
  };

  const strategicPillars = [
    {
      title: 'Full Statutory Accreditations & Board Compliance',
      lead: 'Zero Compromise on Professional Regulatory Benchmarks',
      desc: 'Securing and maintaining full statutory operating accreditations with the Nursing and Midwifery Council of Nigeria (NMCN), Medical Laboratory Science Council of Nigeria (MLSCN), Community Health Practitioners Registration Board of Nigeria (CHPRBN), and Pharmacists Council of Nigeria (PCN).',
      badge: 'Regulatory Mandate',
      color: 'border-emerald-500 bg-emerald-50/70 text-emerald-950',
      icon: <ShieldCheck className="w-6 h-6 text-emerald-700" />
    },
    {
      title: 'Tier-One Clinical Rotations & Hospital Preceptorships',
      lead: 'Real Clinical Wards from Year One',
      desc: 'Active institutional placement pacts with Aminu Kano Teaching Hospital (AKTH), Murtala Muhammad Specialist Hospital (MMSH), Sir Muhammad Sanusi Specialist Hospital, and Primary Health Care Centers across Kano State, ensuring real bedside patient-care mastery.',
      badge: 'Clinical Mastery',
      color: 'border-rose-500 bg-rose-50/70 text-rose-950',
      icon: <Stethoscope className="w-6 h-6 text-rose-700" />
    },
    {
      title: 'Digital Health Innovation & Ultra-Modern Infrastructure',
      lead: 'Fusing Health Sciences with 21st-Century Computing',
      desc: 'Championing our 250-seat dedicated Computer-Based Testing (CBT) Center, 3D computerized anatomical dissection laboratories, high-speed fiber-optic intranet, and automated Student Information Management System (SIMS).',
      badge: 'Innovation Hub',
      color: 'border-blue-500 bg-blue-50/70 text-blue-950',
      icon: <Layers className="w-6 h-6 text-blue-700" />
    },
    {
      title: 'Affordable Health Education & Provost Merit Scholarships',
      lead: 'No Passionate Student Left Behind Due to Finances',
      desc: 'Institutionalizing flexible installment tuition plans, transparent Remita RRR electronic payments, and the annual Provost Scholar Scheme providing full tuition waivers for students attaining a 4.50+ Cumulative Grade Point Average.',
      badge: 'Student Equity',
      color: 'border-amber-500 bg-amber-50/70 text-amber-950',
      icon: <Award className="w-6 h-6 text-amber-700" />
    },
    {
      title: 'Clinical Ethics, Compassionate Care & Zero Tolerance for Malpractice',
      lead: 'Integrity is the Foundation of Healing',
      desc: 'Enforcing the Florence Nightingale and Hippocratic tenets of empathy, punctuality, and moral fortitude. RGCHST upholds strict disciplinary sanctions for examination dishonesty and unprofessional demeanor.',
      badge: 'Honor & Ethics',
      color: 'border-purple-500 bg-purple-50/70 text-purple-950',
      icon: <FileCheck className="w-6 h-6 text-purple-700" />
    }
  ];

  const principalOfficersCabinet: Array<{
    name: string;
    title: string;
    qualification: string;
    role: string;
    email: string;
    office: string;
    image: string | null;
    isProvost: boolean;
    targetView?: string;
  }> = [
    {
      name: 'Mal. Ismail Abdulrasheed',
      title: 'School Provost & Chief Executive Officer',
      qualification: 'B.Sc, M.Sc (Epidemiology), FWACN, F.IHA',
      role: 'Chief Academic & Executive Head of Institution',
      email: 'provost@rgchst.edu.ng',
      office: 'Provost Executive Complex, Senate Wing Suite 201',
      image: provostPortraitImg,
      isProvost: true
    },
    {
      name: 'Eng. Nuhu Bala',
      title: 'School Director',
      qualification: 'B.Eng, M.Eng, COREN Registered, MNSE',
      role: 'Campus Masterplan, Laboratory Engineering, Power Grid & NBTE Standards',
      email: 'director@rgchst.edu.ng',
      office: 'Administrative & Directorate Wing, 2nd Floor Suite 204',
      image: directorPortraitImg,
      isProvost: false,
      targetView: 'director_office'
    },
    {
      name: 'Mal. Abubakar Sadiq Umar',
      title: 'Registrar & Secretary to Governing Council',
      qualification: 'B.A., MPA, MNIM',
      role: 'Admissions, Student Registry, Secretarial Head of Council',
      email: 'registrar@rgchst.edu.ng',
      office: 'Administrative Block, Registrar Suite 101',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
      isProvost: false
    },
    {
      name: 'Hajiya Maryam Garba Kano',
      title: 'Bursar & Head of Financial Services',
      qualification: 'B.Sc (Accounting), MBA, FCNA',
      role: 'Bursary Operations, Fee Verification & Budget Audits',
      email: 'bursar@rgchst.edu.ng',
      office: 'Finance Wing, Bursary Suite 102',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
      isProvost: false
    },
    {
      name: 'Dr. Garba Shehu Rano',
      title: 'Director of Academic Planning & Examinations',
      qualification: 'FMLSCN, M.Sc, Ph.D (Pathology)',
      role: 'Curriculum Standards, CBT Examination Board & Accreditation',
      email: 'academicplanning@rgchst.edu.ng',
      office: 'Academic Planning Block, Suite 105',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
      isProvost: false
    },
    {
      name: 'Engr. Ibrahim Farouk, MNSE, MCPN',
      title: 'Chief ICT Officer & Director of Digital Transformation',
      qualification: 'B.Eng (Computer), M.Sc (IT), MCPN, CCNA',
      role: 'Head of ICT Directorate, CBT Exam Center & SIMS Architecture',
      email: 'ict@rgchst.edu.ng',
      office: 'ICT Complex & Innovation Wing, Room 104',
      image: null,
      isProvost: false,
      targetView: 'ict_department'
    },
    {
      name: 'Matron Amina Mustapha',
      title: 'Director of Clinical Preceptorship & Hospital Rotations',
      qualification: 'RN, RM, BNS, FWACN',
      role: 'AKTH & MMSH Hospital Postings, Logbook Audits & OSCE',
      email: 'clinical@rgchst.edu.ng',
      office: 'Clinical Skills Lab Block, Room 112',
      image: 'https://images.unsplash.com/photo-1594824813628-98e3b08e2365?w=300&auto=format&fit=crop&q=80',
      isProvost: false
    }
  ];

  const provostScholars = [
    {
      name: 'Fatima Aliyu Umar',
      matricNo: 'RG/NUR/2024/0014',
      department: 'Nursing Sciences (ND)',
      cgpa: '4.88',
      award: 'Provost Overall Best Scholar Award',
      sponsorPerk: '100% Tuition Waiver & AKTH ICU Priority Placement'
    },
    {
      name: 'Usman Sani Danbatta',
      matricNo: 'RG/MLS/2024/0029',
      department: 'Medical Laboratory Science',
      cgpa: '4.76',
      award: 'Provost Clinical Diagnostic Excellence Prize',
      sponsorPerk: 'Full Textbook Grant & Research Sponsorship'
    },
    {
      name: 'Khadija Bello Ibrahim',
      matricNo: 'RG/CHW/2024/0088',
      department: 'Community Health Extension (CHEW)',
      cgpa: '4.72',
      award: 'Provost Community Health Leadership Award',
      sponsorPerk: 'MMSH Maternal Health Fellowship & Stipend'
    },
    {
      name: 'Ibrahim Muhammad Kabir',
      matricNo: 'RG/PHT/2024/0045',
      department: 'Pharmacy Technician',
      cgpa: '4.65',
      award: 'Provost Pharmacotherapy Innovation Prize',
      sponsorPerk: 'Hospital Compounding Lab Research Grant'
    }
  ];

  const provostBulletins = [
    {
      ref: 'RGCHST/PRV/CIR/2026/014',
      title: 'Executive Directive on Strict Attendance for Clinical Postings at AKTH & MMSH',
      date: 'September 2, 2026',
      category: 'Clinical Policy',
      summary: 'Re-iterating the statutory requirement of 85% clinical ward physical attendance prior to NMCN and MLSCN professional board indexing.',
      status: 'Enforced'
    },
    {
      ref: 'RGCHST/PRV/CIR/2026/011',
      title: 'Rollout of Automated Computer-Based Testing (CBT) at the 250-Seat Lab for Semester Exams',
      date: 'August 18, 2026',
      category: 'Examinations',
      summary: 'All general and foundation courses will be administered at the air-conditioned ICT testing center with instant biometric verification.',
      status: 'Active'
    },
    {
      ref: 'RGCHST/PRV/CIR/2026/008',
      title: 'Expansion of 2026/2027 Admission Quota for Basic Midwifery & Environmental Health',
      date: 'July 29, 2026',
      category: 'Admissions',
      summary: 'Governing Council and Regulatory Boards approval to admit additional qualified applicants for Batches A, B, and C.',
      status: 'Public'
    }
  ];

  return (
    <div className="bg-slate-100 min-h-screen pb-20">
      {/* Top Banner / Breadcrumb */}
      <div className="bg-slate-900 text-slate-300 py-2.5 px-4 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => onNavigate('home')} className="hover:text-white cursor-pointer">Home</button>
            <ChevronRight className="w-3 h-3 text-slate-500" />
            <span className="text-amber-400 font-bold">Office of the School Provost & CEO</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[11px] font-mono">
            <span>Official Desk: Senate Wing Suite 201</span>
            <span>•</span>
            <span>Direct Email: provost@rgchst.edu.ng</span>
          </div>
        </div>
      </div>

      {/* Hero Section with Official Provost Portrait & Office Setting */}
      <section className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white overflow-hidden py-12 sm:py-16 border-b-4 border-amber-500">
        {/* Subtle background ambient overlay */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img
            src={provostOfficeDeskImg}
            alt="Provost Executive Office"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left: Official Portrait Box */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              <div className="relative group">
                <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-400 rounded-3xl blur-sm opacity-70 group-hover:opacity-100 transition duration-500"></div>
                <div className="relative bg-slate-900 p-2.5 rounded-3xl border-2 border-amber-400/40 shadow-2xl">
                  <img
                    src={provostPortraitImg}
                    alt="School Provost & Chief Executive Officer - Mal. Ismail Abdulrasheed"
                    className="w-64 sm:w-72 md:w-80 h-auto rounded-2xl object-cover shadow-inner"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-amber-600 via-amber-700 to-yellow-600 text-white text-xs font-black px-5 py-1.5 rounded-full shadow-lg border border-amber-300 uppercase tracking-wider whitespace-nowrap flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-200" />
                    <span>School Provost & CEO</span>
                  </div>
                </div>
              </div>

              <div className="mt-7 space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Mal. Ismail Abdulrasheed
                </h2>
                <p className="text-amber-400 font-bold text-sm sm:text-base">
                  School Provost & Chief Executive Officer
                </p>
                <p className="text-xs text-slate-300 max-w-sm">
                  Richest Gerawa College of Health Science and Technology Kano State (RIGCHEST)
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  <span className="text-[10px] font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-md">
                    B.Sc, M.Sc (Epidemiology)
                  </span>
                  <span className="text-[10px] font-semibold bg-blue-950/80 text-blue-300 border border-blue-500/40 px-2.5 py-0.5 rounded-md">
                    FWACN Fellow
                  </span>
                  <span className="text-[10px] font-semibold bg-amber-950/80 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-md">
                    Council Chairman
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Institutional Welcome & Authority Statement */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Office of the Provost & Chief Executive Officer</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                "Knowledge for Saving Humanity: Leading a New Era of Clinical Excellence."
              </h1>

              <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                Welcome to the official desk of the <strong>School Provost & Chief Executive Officer</strong> of Richest Gerawa College of Health Science and Technology Kano. We stand dedicated to raising disciplined, skilled, and technologically adept healthcare professionals who will champion curative, preventive, and diagnostic medicine across Northern Nigeria and the global community.
              </p>

              {/* Quick Pillars Snapshot */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
                  <div className="text-amber-400 font-black text-xl">100%</div>
                  <div className="text-[11px] text-slate-300 font-medium">Board Accreditations</div>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
                  <div className="text-emerald-400 font-black text-xl">AKTH & MMSH</div>
                  <div className="text-[11px] text-slate-300 font-medium">Clinical Preceptors</div>
                </div>
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl col-span-2 sm:col-span-1">
                  <div className="text-teal-400 font-black text-xl">250+ Seats</div>
                  <div className="text-[11px] text-slate-300 font-medium">Ultra-Modern CBT Lab</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-4">
                <button
                  onClick={() => setActiveTab('booking')}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg cursor-pointer transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request Executive Audience</span>
                </button>

                <button
                  onClick={() => setActiveTab('memorandum')}
                  className="px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 border border-slate-700 cursor-pointer transition-all"
                >
                  <Send className="w-4 h-4 text-emerald-400" />
                  <span>Submit Official Memorandum</span>
                </button>

                <button
                  onClick={() => onNavigate('provost_portal')}
                  className="px-4 py-3 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 font-bold text-xs flex items-center gap-1.5 border border-emerald-700/50 cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  <span>Provost Management Portal</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 text-xs font-bold scrollbar-none">
            <button
              onClick={() => setActiveTab('address')}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'address'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Keynote & Vision</span>
            </button>

            <button
              onClick={() => setActiveTab('pillars')}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'pillars'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>5 Strategic Pillars</span>
            </button>

            <button
              onClick={() => setActiveTab('cabinet')}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'cabinet'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Principal Officers Cabinet</span>
            </button>

            <button
              onClick={() => setActiveTab('booking')}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'booking'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Audience Booking</span>
            </button>

            <button
              onClick={() => setActiveTab('memorandum')}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'memorandum'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Executive Memorandum</span>
            </button>

            <button
              onClick={() => setActiveTab('scholars')}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'scholars'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Provost Scholar Honor Roll</span>
            </button>

            <button
              onClick={() => setActiveTab('bulletins')}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'bulletins'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Provost Bulletins</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* TAB 1: KEYNOTE ADDRESS & INSTITUTIONAL VISION */}
        {activeTab === 'address' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                    Official Executive Keynote
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                    Nurturing Next-Generation Healthcare Heroes for Kano State & Nigeria
                  </h2>
                </div>
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-mono text-slate-500">Document Ref:</span>
                  <p className="text-xs font-bold text-slate-800">RGCHST/PRV/ADDR/2026</p>
                </div>
              </div>

              <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p className="font-semibold text-slate-900">
                  Bismillahir Rahmanir Rahim. Peace, goodwill, and blessings to all matriculants, esteemed faculty, clinical preceptors, parents, and partners of Richest Gerawa College of Health Science and Technology Kano State.
                </p>

                <p>
                  When this noble institution was conceived, our mission was clear and uncompromising: to establish a citadel of health education where clinical proficiency, scientific inquiry, moral fortitude, and compassionate bedside ethics intersect. Healthcare is not merely a trade or a certificate; it is a sacred covenant with humanity.
                </p>

                <div className="p-5 rounded-xl bg-amber-50/80 border-l-4 border-amber-600 my-6">
                  <p className="italic text-amber-950 font-medium text-sm sm:text-base leading-snug">
                    "When a patient is in distress at an emergency ward or a remote primary healthcare center, they do not just seek medicine—they place their life in the hands of the practitioner. At RIGCHEST, we ensure those hands are impeccably trained, licensed, and guided by fear of God and love for mankind."
                  </p>
                  <p className="text-xs font-bold text-amber-800 mt-2 text-right">
                    — Mal. Ismail Abdulrasheed, School Provost & CEO
                  </p>
                </div>

                <p>
                  Today, through strategic investments in physical infrastructure and human capital, our students train in an environment that rivals leading health colleges across Africa. From our air-conditioned 250-seat Computer-Based Testing (CBT) Center to modern medical diagnostic laboratories, pharmaceutical compounding rooms, maternal simulation wards, and direct clinical postings at Aminu Kano Teaching Hospital (AKTH) and Murtala Muhammad Specialist Hospital (MMSH), every graduate is empowered to practice with distinction.
                </p>

                <p>
                  To our students: remember our college motto, <em>"Knowledge for Saving Humanity."</em> Uphold the highest standard of personal discipline, abstain from examination dishonesty, dress with dignity, and treat every laboratory assignment as if a human life depended on it.
                </p>

                <p>
                  May Almighty Allah guide our vision and grant our graduates success as they go forth to heal, protect, and preserve lives across our great nation.
                </p>

                <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-black text-slate-900 text-base">Mal. Ismail Abdulrasheed</h4>
                    <p className="text-xs font-semibold text-emerald-700">School Provost & Chief Executive Officer</p>
                    <p className="text-[11px] text-slate-500">Richest Gerawa College of Health Science and Technology Kano</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-mono text-slate-400">Official Seal Applied</span>
                    <div className="text-xs font-extrabold text-amber-700">RIGCHEST Executive Council</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Provost Profile & Office Secretariat Info */}
            <div className="lg:col-span-4 space-y-6">
              {/* Executive Office Desk Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-amber-600" />
                  <span>Office of the Provost Secretariat</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800">Physical Location:</span>
                      <p className="text-slate-600 mt-0.5">
                        Senate Wing, 1st Floor, Executive Provost Complex, RIGCHEST Campus, Kano State, Nigeria.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800">Audience & Protocol Hours:</span>
                      <p className="text-slate-600 mt-0.5">
                        Tuesdays & Thursdays: 11:00 AM – 2:00 PM (By prior appointment with the Principal Secretary).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <Mail className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800">Executive Correspondence:</span>
                      <p className="text-slate-600 font-mono mt-0.5">provost@rgchst.edu.ng</p>
                      <p className="text-slate-400 text-[10px]">secretariat.provost@rgchst.edu.ng</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <Phone className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800">Direct Secretariat Line:</span>
                      <p className="text-slate-600 font-mono mt-0.5">+234 803 987 6543</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => setActiveTab('booking')}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>Schedule Official Visit</span>
                    <ArrowRight className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>

              {/* Regulatory Accreditations Quick Panel */}
              <div className="bg-gradient-to-br from-emerald-900 to-teal-950 p-6 rounded-2xl text-white shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <h4 className="font-black text-sm">Regulatory Accreditations</h4>
                </div>
                <p className="text-xs text-emerald-200 leading-relaxed">
                  Under Mal. Ismail Abdulrasheed’s stewardship, RIGCHEST maintains continuous operating licensing and indexing quotas:
                </p>
                <div className="space-y-2 text-xs">
                  <div className="bg-emerald-950/60 p-2.5 rounded-lg border border-emerald-500/30 flex justify-between items-center">
                    <span className="font-bold">NMCN (Nursing & Midwifery)</span>
                    <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded">Full</span>
                  </div>
                  <div className="bg-emerald-950/60 p-2.5 rounded-lg border border-emerald-500/30 flex justify-between items-center">
                    <span className="font-bold">MLSCN (Medical Laboratory)</span>
                    <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded">Approved</span>
                  </div>
                  <div className="bg-emerald-950/60 p-2.5 rounded-lg border border-emerald-500/30 flex justify-between items-center">
                    <span className="font-bold">CHPRBN (Community Health)</span>
                    <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded">Licensed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 5 STRATEGIC PILLARS */}
        {activeTab === 'pillars' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                Strategic Institutional Blueprint
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-2">
                The 5 Strategic Pillars of the Provost & CEO Administration
              </h2>
              <p className="text-sm text-slate-600 mt-1 max-w-3xl">
                The strategic governance framework championed by Mal. Ismail Abdulrasheed to cement Richest Gerawa College as Northern Nigeria’s premier health science citadel.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {strategicPillars.map((pillar, idx) => (
                  <div
                    key={idx}
                    className={`p-6 rounded-2xl border-2 ${pillar.color} shadow-xs flex flex-col justify-between`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-xl bg-white shadow-xs flex items-center justify-center">
                          {pillar.icon}
                        </div>
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-white/80 border shadow-2xs">
                          {pillar.badge}
                        </span>
                      </div>
                      <h3 className="font-black text-base text-slate-900 leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="text-xs font-bold text-amber-800">
                        {pillar.lead}
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>

                    <div className="mt-6 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-semibold text-slate-600">
                      <span>Pillar 0{idx + 1} of 05</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRINCIPAL OFFICERS CABINET */}
        {activeTab === 'cabinet' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
              <div className="max-w-2xl">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                  Institutional Governance
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-2">
                  The Principal Officers & Executive Directorate Cabinet
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Chaired by the School Provost & CEO, the Executive Cabinet executes governing council mandates and oversees academic, clinical, and administrative leadership.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {principalOfficersCabinet.map((officer, idx) => (
                  <div
                    key={idx}
                    className={`bg-white rounded-2xl border ${
                      officer.isProvost ? 'border-2 border-amber-500 shadow-md ring-2 ring-amber-500/20' : 'border-slate-200 shadow-xs'
                    } p-6 flex flex-col justify-between relative overflow-hidden`}
                  >
                    {officer.isProvost && (
                      <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 font-black text-[10px] px-3 py-0.5 rounded-bl-lg uppercase tracking-wider">
                        Executive Head
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        {officer.image ? (
                          <img
                            src={officer.image}
                            alt={officer.name}
                            className={`w-16 h-16 rounded-2xl object-cover object-top border-2 ${
                              officer.isProvost ? 'border-amber-500' : 'border-slate-200'
                            }`}
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-700 to-slate-900 text-white font-black text-xl flex items-center justify-center">
                            {officer.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                          </div>
                        )}

                        <div>
                          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                            {officer.name}
                          </h3>
                          <p className="text-xs font-bold text-amber-700 mt-0.5">
                            {officer.title}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500">
                            {officer.qualification}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl">
                        <div>
                          <span className="font-bold text-slate-800">Portfolio:</span> {officer.role}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {officer.email}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          <span className="font-semibold">Office:</span> {officer.office}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        Active Statutory Member
                      </span>
                      {officer.isProvost ? (
                        <button
                          onClick={() => setActiveTab('address')}
                          className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Desk Profile</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : officer.targetView ? (
                        <button
                          onClick={() => onNavigate(officer.targetView!)}
                          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Director Office</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => onNavigate('staff_directory')}
                          className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Directory</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AUDIENCE BOOKING & PROTOCOL SCHEDULER */}
        {activeTab === 'booking' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                  Provost Executive Protocol
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                  Request Official Audience with the School Provost & CEO
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  All requests are vetted by the Provost's Principal Executive Assistant. You will receive an official SMS/email confirmation with protocol clearance.
                </p>
              </div>

              {apptSuccessRef ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    <h4 className="font-extrabold text-base">Audience Request Logged Successfully</h4>
                  </div>
                  <p className="text-xs">
                    Your request has been officially recorded in the Provost Executive Docket. The Principal Protocol Officer will review the agenda and dispatch entry clearance.
                  </p>
                  <div className="p-3 bg-white rounded-xl border border-emerald-200 font-mono text-xs flex justify-between items-center">
                    <span>Protocol Reference ID:</span>
                    <strong className="text-emerald-800 text-sm">{apptSuccessRef}</strong>
                  </div>
                  <button
                    onClick={() => setApptSuccessRef(null)}
                    className="mt-3 px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold text-xs cursor-pointer"
                  >
                    Schedule Another Appointment
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApptSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={apptForm.name}
                        onChange={e => setApptForm({ ...apptForm, name: e.target.value })}
                        placeholder="e.g., Dr. Aminu Kano or Comrade Kabir"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Organization / Department / Faculty *</label>
                      <input
                        type="text"
                        required
                        value={apptForm.organizationOrDept}
                        onChange={e => setApptForm({ ...apptForm, organizationOrDept: e.target.value })}
                        placeholder="e.g., AKTH Clinical Directorate or Student Union"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Official Email Address *</label>
                      <input
                        type="email"
                        required
                        value={apptForm.email}
                        onChange={e => setApptForm({ ...apptForm, email: e.target.value })}
                        placeholder="yourname@domain.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Phone Number (WhatsApp Active) *</label>
                      <input
                        type="tel"
                        required
                        value={apptForm.phone}
                        onChange={e => setApptForm({ ...apptForm, phone: e.target.value })}
                        placeholder="+234 800 000 0000"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Delegation Category</label>
                      <select
                        value={apptForm.delegationType}
                        onChange={e => setApptForm({ ...apptForm, delegationType: e.target.value as any })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="Student Delegation">Student Delegation</option>
                        <option value="Academic Faculty">Academic Faculty</option>
                        <option value="Clinical Partner (AKTH/MMSH)">Clinical Partner (AKTH/MMSH)</option>
                        <option value="Government/Accreditation Official">Government / Accreditation Official</option>
                        <option value="Public Dignitary / Parent">Public Dignitary / Parent</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Preferred Date *</label>
                      <input
                        type="date"
                        required
                        value={apptForm.preferredDate}
                        onChange={e => setApptForm({ ...apptForm, preferredDate: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Preferred Time Slot</label>
                      <select
                        value={apptForm.timeSlot}
                        onChange={e => setApptForm({ ...apptForm, timeSlot: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="11:00 AM - 11:45 AM">11:00 AM - 11:45 AM</option>
                        <option value="12:00 PM - 12:45 PM">12:00 PM - 12:45 PM</option>
                        <option value="01:00 PM - 01:45 PM">01:00 PM - 01:45 PM</option>
                        <option value="02:00 PM - 02:45 PM">02:00 PM - 02:45 PM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Detailed Agenda & Purpose of Audience *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={apptForm.agendaSummary}
                      onChange={e => setApptForm({ ...apptForm, agendaSummary: e.target.value })}
                      placeholder="Outline the core objective, specific matters for executive decision, and list of delegation members attending..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={apptSubmitting}
                    className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all disabled:opacity-50"
                  >
                    {apptSubmitting ? (
                      <span>Dispatching to Provost Secretariat...</span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Transmit Formal Audience Request</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Protocol Rules & Guidelines */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-600" />
                  <span>Official Protocol Regulations</span>
                </h3>
                <div className="space-y-3 text-xs text-slate-600">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-bold text-slate-900">1. Advance Notice</p>
                    <p className="mt-0.5">
                      All routine delegations must book at least 48 hours in advance to allow security vetting and schedule clearance.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-bold text-slate-900">2. Official Dress Code</p>
                    <p className="mt-0.5">
                      Students must be in full college clinical uniform or formal modest attire. External guests must present official ID cards.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="font-bold text-slate-900">3. Electronic Devices</p>
                    <p className="mt-0.5">
                      Recording devices and personal smartphones are strictly deposited with the Provost's Chief Security Escort before entering the Inner Cabinet.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-amber-400">
                  <AlertCircle className="w-5 h-5" />
                  <h4 className="font-black text-sm">Emergency / Urgent Interventions</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  For immediate clinical emergency alerts at AKTH/MMSH or acute campus incidents, contact the Dean of Student Affairs or Provost Duty Officer directly on <strong>+234 803 987 6543</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: OFFICIAL EXECUTIVE MEMORANDUM */}
        {activeTab === 'memorandum' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  Official Communication Docket
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                  Dispatch Formal Memorandum to the Provost & CEO
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Direct paperless transmission of policy proposals, departmental requests, student representations, or statutory briefings to the Chief Executive Officer.
                </p>
              </div>

              {memoSuccessRef ? (
                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    <h4 className="font-extrabold text-base">Memorandum Logged in Executive Docket</h4>
                  </div>
                  <p className="text-xs">
                    Your official memorandum has been stamped with institutional docketing and transmitted to the Provost’s personal desk.
                  </p>
                  <div className="p-3.5 bg-white rounded-xl border border-emerald-200 font-mono text-xs flex justify-between items-center">
                    <span>Executive Memo Reference:</span>
                    <strong className="text-emerald-800 text-sm">{memoSuccessRef}</strong>
                  </div>
                  <button
                    onClick={() => setMemoSuccessRef(null)}
                    className="mt-3 px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold text-xs cursor-pointer"
                  >
                    Draft Another Memorandum
                  </button>
                </div>
              ) : (
                <form onSubmit={handleMemoSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Originator Name *</label>
                      <input
                        type="text"
                        required
                        value={memoForm.senderName}
                        onChange={e => setMemoForm({ ...memoForm, senderName: e.target.value })}
                        placeholder="e.g., Dr. Maryam Sani"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Designation / Title / Matric No *</label>
                      <input
                        type="text"
                        required
                        value={memoForm.senderDesignation}
                        onChange={e => setMemoForm({ ...memoForm, senderDesignation: e.target.value })}
                        placeholder="e.g., HOD Nursing Sciences or 300L Class Representative"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Official Email *</label>
                      <input
                        type="email"
                        required
                        value={memoForm.senderEmail}
                        onChange={e => setMemoForm({ ...memoForm, senderEmail: e.target.value })}
                        placeholder="name@rgchst.edu.ng"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={memoForm.senderPhone}
                        onChange={e => setMemoForm({ ...memoForm, senderPhone: e.target.value })}
                        placeholder="+234 800 000 0000"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Memorandum Category</label>
                      <select
                        value={memoForm.category}
                        onChange={e => setMemoForm({ ...memoForm, category: e.target.value as any })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="Academic Quality & Accreditation">Academic Quality & Accreditation</option>
                        <option value="Clinical Training & Hospital Posting">Clinical Training & Hospital Posting</option>
                        <option value="Student Welfare & Discipline">Student Welfare & Discipline</option>
                        <option value="Institutional Advancement & Infrastructure">Institutional Advancement & Infrastructure</option>
                        <option value="General Policy Memo">General Policy Memo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Confidentiality Grading</label>
                      <select
                        value={memoForm.confidentiality}
                        onChange={e => setMemoForm({ ...memoForm, confidentiality: e.target.value as any })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="Routine">Routine</option>
                        <option value="Confidential">Confidential</option>
                        <option value="Strictly Secret / Executive Only">Strictly Secret / Executive Only</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Subject Matter *</label>
                    <input
                      type="text"
                      required
                      value={memoForm.subject}
                      onChange={e => setMemoForm({ ...memoForm, subject: e.target.value })}
                      placeholder="e.g., Request for Additional Microscope Sets for Histopathology Practical Exams"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Full Text of Memorandum *
                    </label>
                    <textarea
                      rows={6}
                      required
                      value={memoForm.content}
                      onChange={e => setMemoForm({ ...memoForm, content: e.target.value })}
                      placeholder="State the background facts, justifications, statutory regulations applicable, and the specific prayer/approval requested from the Provost & CEO..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-serif leading-relaxed"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={memoSubmitting}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all disabled:opacity-50"
                  >
                    {memoSubmitting ? (
                      <span>Docketing with Provost Registry...</span>
                    ) : (
                      <>
                        <FileCheck className="w-4 h-4 text-emerald-400" />
                        <span>Dispatch Official Memorandum to Provost Desk</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Memorandum Protocol Info */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>Memorandum Routing Protocol</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every memorandum sent through this terminal is assigned a tamper-evident serial reference code. Official Provost rulings, minutes, or approvals are returned via registered email.
                </p>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-700">Turnaround Time:</span>
                    <span className="text-emerald-700 font-bold">24 – 48 Hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-700">Registry Stamp:</span>
                    <span className="text-slate-500 font-mono">Digital HMAC-256</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-700">Archival:</span>
                    <span className="text-slate-500">Provost Confidential Vault</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: PROVOST SCHOLAR HONOR ROLL */}
        {activeTab === 'scholars' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                    Academic Distinction
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 mt-2">
                    The School Provost Scholar Honor Roll
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Celebrating outstanding scholars maintaining a 4.50+ CGPA across accredited programmes, decorated personally by the School Provost & CEO.
                  </p>
                </div>

                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center gap-3">
                  <Award className="w-8 h-8 text-amber-600 shrink-0" />
                  <div>
                    <div className="text-xs font-black text-amber-950">Provost Merit Scholarship</div>
                    <div className="text-[11px] text-amber-800">100% Tuition Waiver & Research Grants</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                {provostScholars.map((scholar, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-4 hover:border-amber-400 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-slate-500">{scholar.matricNo}</span>
                          <h3 className="font-black text-slate-900 text-lg mt-0.5">{scholar.name}</h3>
                          <p className="text-xs font-semibold text-emerald-700">{scholar.department}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-black text-amber-600">{scholar.cgpa}</span>
                          <span className="block text-[10px] uppercase font-bold text-slate-400">Cumulative GPA</span>
                        </div>
                      </div>

                      <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-xs">
                        <span className="font-bold text-amber-950 block">{scholar.award}</span>
                        <p className="text-amber-800 text-[11px] mt-0.5">{scholar.sponsorPerk}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Indexed for NMCN/Board Licensure</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: EXECUTIVE BULLETINS & CIRCULARS */}
        {activeTab === 'bulletins' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                Official Gazette
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-2">
                Provost Executive Circulars & Official Bulletins
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl">
                Statutory pronouncements, institutional policies, examination directives, and clinical placement notices issued by the Office of the Provost & CEO.
              </p>

              <div className="space-y-4 mt-8">
                {provostBulletins.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-amber-400 transition-all shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-3xl">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          {item.ref}
                        </span>
                        <span className="text-xs text-slate-500">{item.date}</span>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {item.category}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 text-base mt-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <button
                      onClick={() => alert(`Official Circular: ${item.ref}\n${item.title}\n\nSigned by:\nMal. Ismail Abdulrasheed\nSchool Provost & Chief Executive Officer\nRichest Gerawa College of Health Science and Technology Kano.`)}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-400" />
                      <span>Read Gazetted Circular</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
