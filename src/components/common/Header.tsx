import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  LogIn,
  UserPlus,
  ShieldCheck,
  ChevronDown,
  BookOpen,
  Award,
  Calendar,
  Search,
  CheckCircle2,
  FileCheck,
  Stethoscope,
  Bell,
  Sparkles,
  CreditCard,
  Users,
  Building2,
  Bot,
  Download,
  Cpu
} from 'lucide-react';
import { GlobalNotifications } from './GlobalNotifications';
import { RemitaLookupModal } from '../remita/RemitaLookupModal';
import { OfficialSealLogo } from './OfficialSealLogo';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenLogin: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onNavigate, onOpenLogin }) => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [academicsOpen, setAcademicsOpen] = useState(false);
  const [admissionsOpen, setAdmissionsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [remitaModalOpen, setRemitaModalOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(3);

  const getPortalView = () => {
    if (!user) return 'public_home';
    switch (user.role) {
      case 'student': return 'student_portal';
      case 'applicant': return 'applicant_portal';
      case 'lecturer':
      case 'hod':
      case 'clinical_supervisor':
      case 'exam_officer': return 'staff_portal';
      case 'registrar':
      case 'admission_officer': return 'registrar_portal';
      case 'bursar': return 'bursary_portal';
      case 'provost': return 'provost_portal';
      case 'super_admin': return 'admin_portal';
      default: return 'student_portal';
    }
  };

  return (
    <header className="w-full bg-white dark:bg-slate-900 shadow-xs sticky top-[33px] z-40 border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Top Institutional Contact Bar */}
      <div className="bg-slate-950 text-slate-300 py-1.5 px-4 text-xs border-b border-slate-800 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              Zaria Road, Kano State, Nigeria
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              +234 803 123 4567
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <Mail className="w-3.5 h-3.5 text-emerald-400" />
              admissions@rigchest.edu.ng
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setNotificationsOpen(true)}
              className="text-slate-300 hover:text-emerald-300 transition-colors flex items-center gap-1.5 font-medium cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-emerald-400" />
              <span>Notices</span>
              {unreadNotifs > 0 && (
                <span className="bg-emerald-500 text-slate-950 font-extrabold px-1.5 py-0.2 rounded-full text-[10px]">
                  {unreadNotifs}
                </span>
              )}
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigate('download_center')}
              className="text-cyan-300 hover:text-white transition-colors flex items-center gap-1 font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" /> Download Center
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigate('admission_status_checker')}
              className="text-amber-300 hover:text-white transition-colors flex items-center gap-1 font-bold cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-amber-400" /> Check Admission Status
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigate('eclass_portal')}
              className="text-indigo-300 hover:text-white transition-colors flex items-center gap-1 font-bold cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> E-Class Portal
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigate('level100_students')}
              className="text-emerald-300 hover:text-white transition-colors flex items-center gap-1 font-bold cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-emerald-400" /> 100L Students List
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigate('digital_library')}
              className="text-slate-300 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> E-Library
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigate('academic_calendar')}
              className="text-slate-300 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Calendar
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => onNavigate('ai_assistant')}
              className="text-emerald-300 hover:text-white transition-colors flex items-center gap-1 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/40 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-emerald-400" /> AI Assistant
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => setRemitaModalOpen(true)}
              className="text-amber-300 hover:text-amber-200 transition-colors flex items-center gap-1 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-600/40 cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5 text-amber-400" /> Remita RRR
            </button>
          </div>
        </div>
      </div>

      {/* Main Brand & Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex justify-between items-center">
          {/* Institution Logo & Title */}
          <div
            onClick={() => onNavigate('public_home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <OfficialSealLogo size="md" className="group-hover:scale-105 transition-transform" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg leading-tight tracking-tight uppercase">
                  Richest Gerawa College
                </span>
                <span className="text-[10px] font-black bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-cyan-300 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                  RIGCHEST
                </span>
              </div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 leading-tight tracking-wide uppercase">
                Of Health Science & Technology, Kano
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Motto: Knowledge For Serving Humanity
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
            <button
              onClick={() => onNavigate('public_home')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer ${currentView === 'public_home' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              Home
            </button>

            <button
              onClick={() => onNavigate('about_us')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer ${currentView === 'about_us' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              About
            </button>

            <button
              onClick={() => onNavigate('programmes')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer ${currentView === 'programmes' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              Programmes
            </button>

            <button
              onClick={() => onNavigate('admission_portal')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer ${currentView === 'admission_portal' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              Admission & Fees
            </button>

            <button
              onClick={() => onNavigate('level100_students')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${currentView === 'level100_students' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>100L Students</span>
            </button>

            <button
              onClick={() => onNavigate('download_center')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${currentView === 'download_center' ? 'text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/80 font-extrabold' : 'hover:text-cyan-700 dark:hover:text-cyan-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              <Download className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>Downloads</span>
            </button>

            <button
              onClick={() => onNavigate('director_office')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${currentView === 'director_office' || currentView === 'school_director' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Director</span>
            </button>

            <button
              onClick={() => onNavigate('ict_department')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap ${currentView === 'ict_department' || currentView === 'ict-department' ? 'text-blue-700 dark:text-cyan-400 bg-blue-50 dark:bg-blue-950/80 font-extrabold' : 'hover:text-blue-700 dark:hover:text-cyan-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              <Cpu className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
              <span>ICT & CBT</span>
            </button>

            <button
              onClick={() => onNavigate('news_events')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer ${currentView === 'news_events' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              News & Circulars
            </button>

            <button
              onClick={() => onNavigate('contact_us')}
              className={`px-2.5 py-2 rounded-md transition-colors cursor-pointer ${currentView === 'contact_us' ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 font-extrabold' : 'hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              Contact
            </button>

            <button
              onClick={() => onNavigate('ai_assistant')}
              className={`px-2.5 py-1.5 rounded-lg transition-colors border font-bold flex items-center gap-1 text-[11px] cursor-pointer ${
                currentView === 'ai_assistant'
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Ask AI Guide</span>
            </button>
          </nav>

          {/* Action CTAs & Auth Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Theme Toggle */}
            <ThemeToggle variant="icon" />

            {/* Notifications Bell Button */}
            <button
              onClick={() => setNotificationsOpen(true)}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              title="System Announcements & Deadlines"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-600 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse">
                  {unreadNotifs}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  id="btn-goto-portal"
                  onClick={() => onNavigate(getPortalView())}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>My Portal ({user.role.replace('_', ' ')})</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="btn-portal-login"
                  onClick={onOpenLogin}
                  className="text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 text-xs sm:text-sm font-medium px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-500 bg-white dark:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Portal Login</span>
                </button>
                <button
                  id="btn-apply-now-header"
                  onClick={() => onNavigate('admission_wizard')}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold px-3.5 py-2 rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>NEW STUDENT APPLICATION</span>
                </button>
              </div>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-2 shadow-lg">
          <button
            onClick={() => { onNavigate('public_home'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            Home
          </button>
          <button
            onClick={() => { onNavigate('about_us'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            About Us & Management
          </button>
          <button
            onClick={() => { onNavigate('programmes'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            Faculties & Programmes
          </button>
          <button
            onClick={() => { onNavigate('admission_wizard'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2.5 px-3 rounded-md text-emerald-950 dark:text-emerald-100 bg-emerald-400 dark:bg-emerald-600 hover:bg-emerald-300 font-extrabold flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-950 dark:text-emerald-900" />
            <span>NEW STUDENT APPLICATION</span>
          </button>
          <button
            onClick={() => { onNavigate('admission_status_checker'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 font-bold flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-amber-600" />
            <span>Check Admission Status (Letter & Slip)</span>
          </button>
          <button
            onClick={() => { onNavigate('eclass_portal'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-indigo-800 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 font-bold flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>E-Classroom & LMS Portal</span>
          </button>
          <button
            onClick={() => { onNavigate('admission_portal'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            Admission Requirements & Portal
          </button>
          <button
            onClick={() => { onNavigate('level100_students'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 font-bold flex items-center gap-2"
          >
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>100 Level Students List (Matriculation Roster)</span>
          </button>
          <button
            onClick={() => { onNavigate('download_center'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-cyan-800 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/60 hover:bg-cyan-100 font-bold flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Center (Forms & Transcripts)</span>
          </button>
          <button
            onClick={() => { onNavigate('verify_portal'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            Document & Student Verification
          </button>
          <button
            onClick={() => { onNavigate('director_office'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-emerald-900 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 font-bold flex items-center gap-2"
          >
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Office of the School Director (Eng. Nuhu Bala)</span>
          </button>
          <button
            onClick={() => { onNavigate('provost_office'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 font-bold flex items-center gap-2"
          >
            <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Office of the School Provost & CEO</span>
          </button>
          <button
            onClick={() => { onNavigate('ict_department'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-blue-900 dark:text-cyan-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 font-bold flex items-center gap-2"
          >
            <Cpu className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>ICT Department & ICT Officer</span>
          </button>
          <button
            onClick={() => { onNavigate('news_events'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            News & Events
          </button>
          <button
            onClick={() => { onNavigate('contact_us'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            Contact & Support
          </button>
          <button
            onClick={() => { onNavigate('digital_library'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            Digital Library & Health Journals
          </button>
          <button
            onClick={() => { onNavigate('academic_calendar'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 font-medium"
          >
            Academic Calendar & Timetable
          </button>
          <button
            onClick={() => { onNavigate('ai_assistant'); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-md text-emerald-900 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/60 hover:bg-emerald-100 font-bold flex items-center gap-2 border border-emerald-300/60 dark:border-emerald-700"
          >
            <Bot className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>Ask Campus AI Assistant (Amina)</span>
          </button>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            <button
              onClick={() => { onNavigate('admission_wizard'); setMobileMenuOpen(false); }}
              className="w-full text-center bg-emerald-700 text-white font-semibold py-2.5 rounded-lg"
            >
              Start Admission Application
            </button>
            <button
              onClick={() => { onOpenLogin(); setMobileMenuOpen(false); }}
              className="w-full text-center border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 rounded-lg"
            >
              Portal Sign In
            </button>
          </div>
        </div>
      )}

      {/* Global Notification Drawer Overlay */}
      <GlobalNotifications
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onNavigate={onNavigate}
      />

      {/* Remita RRR Verification Modal */}
      <RemitaLookupModal
        isOpen={remitaModalOpen}
        onClose={() => setRemitaModalOpen(false)}
      />
    </header>
  );
};
