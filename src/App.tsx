import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { LoginModal } from './components/auth/LoginModal';
import { EmergencyHelpFAB } from './components/common/EmergencyHelpFAB';
import { DownloadCenter } from './components/common/DownloadCenter';
import { AlertTriangle, ShieldAlert, Home, LogIn, Clock } from 'lucide-react';
import { FeatureFlags, SystemSettings } from './types';

// Public Views
import { PublicWebsite } from './components/public/PublicWebsite';
import { ProgrammesView } from './components/public/ProgrammesView';
import { AboutUsView } from './components/public/AboutUsView';
import { AdmissionLanding } from './components/public/AdmissionLanding';
import { VerificationView } from './components/public/VerificationView';
import { NewsEventsView } from './components/public/NewsEventsView';
import { ContactView } from './components/public/ContactView';
import { StaffDirectoryView } from './components/public/StaffDirectoryView';
import { AcademicCalendarView } from './components/public/AcademicCalendarView';
import { AlumniConnectionView } from './components/public/AlumniConnectionView';
import { FacilityReservationView } from './components/facilities/FacilityReservationView';
import { CampusAiAssistantView } from './components/ai/CampusAiAssistantView';
import { CampusAiFloatingWidget } from './components/ai/CampusAiFloatingWidget';
import { CampusInteractiveMap } from './components/public/CampusInteractiveMap';
import { PrivacyPolicyView } from './components/public/PrivacyPolicyView';
import { Level100StudentsView } from './components/public/Level100StudentsView';
import { IctDepartmentView } from './components/public/IctDepartmentView';
import { ProvostOfficeView } from './components/public/ProvostOfficeView';
import { DirectorOfficeView } from './components/public/DirectorOfficeView';

// Admission & Super Admin CPanel
import { ApplicationWizard } from './components/admission/ApplicationWizard';
import { AdmissionStatusChecker } from './components/admission/AdmissionStatusChecker';
import { EClassPortalView } from './components/eclass/EClassPortalView';
import { AdminPortal } from './components/admin/AdminPortal';
import { DigitalLibraryPortal } from './components/library/DigitalLibraryPortal';
import { SuperAdminRouteShell } from './components/super-admin/SuperAdminRouteShell';
import { StudentPortal } from './components/student/StudentPortal';
import { StaffPortal } from './components/staff/StaffPortal';
import { ApplicantPortal } from './components/applicant/ApplicantPortal';

const VIEW_TO_FLAG: Record<string, keyof FeatureFlags> = {
  admission_portal: 'admissionsPortal',
  admission_wizard: 'admissionsPortal',
  admission_status_checker: 'admissionStatusChecker',
  eclass_portal: 'eclassrooms',
  digital_library: 'digitalLibrary',
  alumni_connection: 'alumniPortal',
  programmes: 'programmesDirectory',
  staff_directory: 'staffDirectory',
  academic_calendar: 'academicCalendar',
  news_events: 'newsAndEvents',
  facility_reservation: 'facilityReservation',
  campus_map: 'campusMap',
  download_center: 'downloadCenter',
  verify_portal: 'documentVerification',
  level100_students: 'level100StudentsList',
  provost_office: 'provostOffice',
  director_office: 'directorOffice',
  school_director: 'directorOffice',
  ict_department: 'ictDepartment',
  'ict-department': 'ictDepartment',
  ai_assistant: 'aiAssistant'
};

function isSuperAdminPathname(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/super-admin' || normalized.startsWith('/super-admin/');
}

function AppContent() {
  const { user, sessionExpired } = useAuth();
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [currentView, setCurrentView] = useState<string>('public_home');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [featureFlags, setFeatureFlags] = useState<Partial<FeatureFlags>>({});
  const [systemSettings, setSystemSettings] = useState<Partial<SystemSettings>>({});

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const exitSuperAdminRoute = useCallback(() => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setPathname('/');
    setCurrentView('public_home');
  }, []);

  const loadSiteControls = useCallback(async () => {
    try {
      const res = await fetch('/api/public/data');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const json = await res.json();
        if (json.featureFlags) setFeatureFlags(json.featureFlags);
        if (json.settings) setSystemSettings(json.settings);
      }
    } catch (err) {
      console.error('Unable to load site feature controls:', err);
    }
  }, []);

  useEffect(() => {
    loadSiteControls();
    const handler = () => {
      loadSiteControls();
    };
    window.addEventListener('rigchest:cpanel-updated', handler);
    return () => window.removeEventListener('rigchest:cpanel-updated', handler);
  }, [loadSiteControls]);

  const isSuperAdminRoute = isSuperAdminPathname(pathname);
  const isSuperAdmin = user?.role === 'super_admin';
  const isMaintenanceActive =
    Boolean(featureFlags.maintenanceMode) && !isSuperAdmin && currentView !== 'admin_portal' && !isSuperAdminRoute;

  const isViewEnabled = (view: string) => {
    if (isSuperAdmin) return true;
    const flagKey = VIEW_TO_FLAG[view];
    if (!flagKey) return true;
    return featureFlags[flagKey] !== false;
  };

  const renderDisabledNotice = (moduleName: string) => (
    <div className="max-w-2xl mx-auto px-4 py-20">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center shadow-lg space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          Module Temporarily Disabled
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Access to <span className="font-bold">{moduleName}</span> has been temporarily paused by the Institutional Super Administrator from the Root C-Panel.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <button
            onClick={() => setCurrentView('public_home')}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Homepage</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderCurrentView = () => {
    if (!isViewEnabled(currentView)) {
      return renderDisabledNotice(currentView.replace(/_/g, ' '));
    }

    switch (currentView) {
      case 'public_home':
        return <PublicWebsite onNavigate={setCurrentView} onOpenLogin={() => setLoginModalOpen(true)} />;
      case 'programmes':
        return <ProgrammesView onNavigate={setCurrentView} />;
      case 'about_us':
        return <AboutUsView onNavigate={setCurrentView} />;
      case 'privacy_policy':
        return <PrivacyPolicyView onNavigate={setCurrentView} />;
      case 'level100_students':
        if (!isSuperAdmin) {
          return (
            <div className="max-w-lg mx-auto px-4 py-20">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center shadow-lg space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto text-emerald-700 dark:text-emerald-400">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {sessionExpired ? 'Super Admin Session Expired' : 'Super Admin Access Required'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {sessionExpired
                    ? 'Your Super Admin session timed out for security. Please sign in again to continue.'
                    : 'The 100 Level Students List (Matriculation Roster) has been moved exclusively to the Super Admin CPanel.'}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => setLoginModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Super Admin Sign In</span>
                  </button>
                  <button
                    onClick={() => setCurrentView('public_home')}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Home className="w-4 h-4" />
                    <span>Return Home</span>
                  </button>
                </div>
              </div>
            </div>
          );
        }
        return <Level100StudentsView onNavigate={setCurrentView} />;
      case 'admission_portal':
        return <AdmissionLanding onNavigate={setCurrentView} />;
      case 'verify_portal':
        return <VerificationView />;
      case 'download_center':
        return <DownloadCenter onNavigate={setCurrentView} />;
      case 'news_events':
        return <NewsEventsView onNavigate={setCurrentView} />;
      case 'contact_us':
        return <ContactView />;
      case 'staff_directory':
        return <StaffDirectoryView onNavigate={setCurrentView} />;
      case 'academic_calendar':
        return <AcademicCalendarView onNavigate={setCurrentView} />;
      case 'alumni_connection':
        return <AlumniConnectionView onNavigate={setCurrentView} />;
      case 'facility_reservation':
        return <FacilityReservationView onNavigate={setCurrentView} />;
      case 'admission_wizard':
        return <ApplicationWizard onNavigate={setCurrentView} />;
      case 'admission_status_checker':
        return <AdmissionStatusChecker onNavigate={setCurrentView} />;
      case 'eclass_portal':
        return <EClassPortalView onNavigate={setCurrentView} />;
      case 'digital_library':
        return <DigitalLibraryPortal onNavigate={setCurrentView} />;
      case 'campus_map':
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <CampusInteractiveMap />
          </div>
        );
      case 'ai_assistant':
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <CampusAiAssistantView onNavigateToTab={setCurrentView} />
          </div>
        );
      case 'ict_department':
      case 'ict-department':
        return <IctDepartmentView onNavigate={setCurrentView} />;
      case 'provost_office':
        return <ProvostOfficeView onNavigate={setCurrentView} />;
      case 'director_office':
      case 'school_director':
        return <DirectorOfficeView onNavigate={setCurrentView} />;

      // Super Admin CPanel
      case 'admin_portal':
        if (!isSuperAdmin) {
          return (
            <div className="max-w-lg mx-auto px-4 py-20">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center shadow-lg space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto text-emerald-700 dark:text-emerald-400">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {sessionExpired ? 'Super Admin Session Expired' : 'Super Admin CPanel Sign-In Required'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {sessionExpired
                    ? 'Your Super Admin session timed out for security. Please sign in again to continue.'
                    : 'Only an authenticated Super Administrator can access the Institutional Control Panel.'}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => setLoginModalOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Super Admin Sign In</span>
                  </button>
                  <button
                    onClick={() => setCurrentView('public_home')}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Home className="w-4 h-4" />
                    <span>Return Home</span>
                  </button>
                </div>
              </div>
            </div>
          );
        }
        return <AdminPortal onNavigate={setCurrentView} />;

      case 'student_portal':
        return <StudentPortal onNavigate={setCurrentView} />;

      case 'staff_portal':
        return <StaffPortal onNavigate={setCurrentView} />;

      case 'applicant_portal':
        return <ApplicantPortal onNavigate={setCurrentView} />;

      default:
        return <PublicWebsite onNavigate={setCurrentView} onOpenLogin={() => setLoginModalOpen(true)} />;
    }
  };

  if (isSuperAdminRoute) {
    return <SuperAdminRouteShell onExitToPublic={exitSuperAdminRoute} />;
  }

  const isPortalView = currentView === 'admin_portal';
  const hidePublicHeader = isMaintenanceActive || (isPortalView && isSuperAdmin);

  const showEmergencyFab = featureFlags.emergencyHelpFab !== false && !(isPortalView && isSuperAdmin);
  const showAiWidget = featureFlags.aiAssistant !== false && !(isPortalView && isSuperAdmin);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 selection:bg-emerald-500 selection:text-white relative transition-colors duration-200">

      {/* Main Header */}
      {!hidePublicHeader && (
        <Header
          currentView={currentView}
          onNavigate={setCurrentView}
          onOpenLogin={() => setLoginModalOpen(true)}
          featureFlags={featureFlags}
          settings={systemSettings}
        />
      )}

      {/* Main View Area */}
      <main className="grow">
        {isMaintenanceActive ? (
          <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
            <div className="max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl border border-rose-200 dark:border-rose-900/60 p-8 sm:p-10 text-center shadow-2xl space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 text-xs font-bold uppercase tracking-wider">
                  Scheduled Maintenance Mode
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  {systemSettings.institutionName || 'RIGCHEST Kano Portal'}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {featureFlags.maintenanceNotice ||
                    featureFlags.maintenanceMessage ||
                    'Our digital portals are undergoing scheduled ICT maintenance. Normal services will resume shortly.'}
                </p>
              </div>
              {featureFlags.maintenanceUntil && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <span>Estimated Resumption: {featureFlags.maintenanceUntil}</span>
                </div>
              )}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-center">
                <button
                  onClick={() => setLoginModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-700 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Super Admin Sign In</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          renderCurrentView()
        )}
      </main>

      {/* Persistent Emergency Help Floating Action Button */}
      {!isMaintenanceActive && showEmergencyFab && (
        <EmergencyHelpFAB onNavigate={setCurrentView} />
      )}

      {/* Persistent AI Campus Assistant Floating Widget */}
      {!isMaintenanceActive && showAiWidget && (
        <CampusAiFloatingWidget onNavigate={setCurrentView} />
      )}

      {/* Footer */}
      {!isMaintenanceActive && !isPortalView && (
        <Footer
          onNavigate={setCurrentView}
          onOpenLogin={() => setLoginModalOpen(true)}
          featureFlags={featureFlags}
          settings={systemSettings}
        />
      )}

      {/* Institutional Login Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onNavigate={setCurrentView}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
