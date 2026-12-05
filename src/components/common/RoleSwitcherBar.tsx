import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { Users, ChevronDown, Check, Shield, GraduationCap, Stethoscope, Briefcase, FileCheck, DollarSign, Award, Settings, UserPlus, Eye, Download } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface RoleSwitcherBarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const RoleSwitcherBar: React.FC<RoleSwitcherBarProps> = ({ currentView, onNavigate }) => {
  const { user, switchRole, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const personas: { role: UserRole; title: string; name: string; targetView: string; icon: React.ReactNode; badge: string }[] = [
    { role: 'student', title: 'Nursing Student (100L)', name: 'Fatima Zahra Umar', targetView: 'student_portal', icon: <GraduationCap className="w-4 h-4 text-emerald-600" />, badge: 'Student' },
    { role: 'applicant', title: 'Admitted Applicant', name: 'Zubaida Haruna Abdullahi', targetView: 'applicant_portal', icon: <UserPlus className="w-4 h-4 text-sky-600" />, badge: 'Applicant' },
    { role: 'lecturer', title: 'Course Lecturer (Anatomy)', name: 'Dr. Sani Mustapha, MBBS', targetView: 'staff_portal', icon: <Briefcase className="w-4 h-4 text-teal-600" />, badge: 'Faculty' },
    { role: 'hod', title: 'Head of Department (Nursing)', name: 'Hajiya Amina Bello, MSc', targetView: 'staff_portal', icon: <Award className="w-4 h-4 text-indigo-600" />, badge: 'HOD' },
    { role: 'clinical_supervisor', title: 'Clinical Preceptor / Liaison', name: 'Sister Hauwa Abubakar, RN', targetView: 'staff_portal', icon: <Stethoscope className="w-4 h-4 text-rose-600" />, badge: 'Clinical' },
    { role: 'admission_officer', title: 'Admission Officer', name: 'Mrs. Safiya Ahmed Bichi', targetView: 'registrar_portal', icon: <FileCheck className="w-4 h-4 text-amber-600" />, badge: 'Admissions' },
    { role: 'bursar', title: 'Bursar & Head of Finance', name: 'Hajiya Maryam Garba Kano', targetView: 'bursary_portal', icon: <DollarSign className="w-4 h-4 text-amber-700" />, badge: 'Bursary' },
    { role: 'registrar', title: 'Registrar (Academic Records)', name: 'Mal. Abubakar Sadiq Umar', targetView: 'registrar_portal', icon: <FileCheck className="w-4 h-4 text-purple-600" />, badge: 'Registrar' },
    { role: 'provost', title: 'Provost & Chief Executive', name: 'Ismail Abdulrasheed', targetView: 'provost_portal', icon: <Award className="w-4 h-4 text-blue-700" />, badge: 'Provost' },
    { role: 'super_admin', title: 'Super Administrator / CPanel', name: 'Dr. Mansur Aliyu Gerawa', targetView: 'admin_portal', icon: <Shield className="w-4 h-4 text-red-600" />, badge: 'SuperAdmin' }
  ];

  const handleSelectPersona = async (p: typeof personas[0]) => {
    await switchRole(p.role);
    onNavigate(p.targetView);
    setIsOpen(false);
  };

  return (
    <div id="role-switcher-bar" className="bg-slate-900 dark:bg-slate-950 text-slate-100 text-xs px-3 py-1.5 border-b border-slate-800 dark:border-slate-800 sticky top-0 z-50 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          RIGCHEST LIVE SIMS
        </span>
        <span className="hidden sm:inline text-slate-400">|</span>
        <div className="flex items-center gap-1 text-slate-300">
          <span className="text-slate-400">Current Role:</span>
          <span className="font-semibold text-white capitalize bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
            {user ? `${user.role.replace('_', ' ')} (${user.fullName.split(' ')[0]})` : 'Guest / Visitor'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onNavigate('public_home')}
          className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${currentView === 'public_home' ? 'bg-emerald-700 text-white font-medium' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Public Website</span>
        </button>

        <button
          onClick={() => onNavigate('download_center')}
          className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${currentView === 'download_center' ? 'bg-cyan-700 text-white font-medium' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Download Center</span>
        </button>

        <button
          onClick={() => onNavigate('verify_portal')}
          className={`px-2 py-1 rounded transition-colors flex items-center gap-1 ${currentView === 'verify_portal' ? 'bg-indigo-700 text-white font-medium' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Public Verification</span>
        </button>

        {/* Global Theme Toggle */}
        <ThemeToggle variant="icon" />

        {/* Persona Switcher Dropdown */}
        <div className="relative">
          <button
            id="btn-switch-persona"
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-2.5 py-1 rounded shadow-xs transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Switch Role / Portal Demo</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-1.5 w-80 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-50 max-h-[85vh] overflow-y-auto">
              <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
                <p className="font-semibold text-slate-800 dark:text-white text-xs">Instant Role Switcher</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Test authentic institutional access with 1 click:</p>
              </div>

              <div className="p-1">
                {personas.map((p) => {
                  const isSelected = user?.role === p.role;
                  return (
                    <button
                      key={p.role}
                      onClick={() => handleSelectPersona(p)}
                      className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${isSelected ? 'bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-700 text-emerald-950 dark:text-emerald-300 font-medium' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-slate-100 dark:bg-slate-800">{p.icon}</div>
                        <div>
                          <p className="text-xs font-semibold leading-tight">{p.name}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{p.title}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono font-medium">
                          {p.badge}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {user && (
                <div className="border-t border-slate-100 dark:border-slate-800 p-1 bg-slate-50 dark:bg-slate-850">
                  <button
                    onClick={() => {
                      logout();
                      onNavigate('public_home');
                      setIsOpen(false);
                    }}
                    className="w-full text-center text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 py-1 rounded font-medium transition-colors"
                  >
                    Logout Current Account
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
