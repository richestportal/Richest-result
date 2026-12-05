import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { RoleSwitcherBar } from './components/common/RoleSwitcherBar';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { LoginModal } from './components/auth/LoginModal';
import { EmergencyHelpFAB } from './components/common/EmergencyHelpFAB';
import { DownloadCenter } from './components/common/DownloadCenter';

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

// Admission & SIMS Portals
import { ApplicationWizard } from './components/admission/ApplicationWizard';
import { AdmissionStatusChecker } from './components/admission/AdmissionStatusChecker';
import { EClassPortalView } from './components/eclass/EClassPortalView';
import { StudentPortal } from './components/student/StudentPortal';
import { ApplicantPortal } from './components/applicant/ApplicantPortal';
import { StaffPortal } from './components/staff/StaffPortal';
import { RegistrarBursaryPortal } from './components/admin/RegistrarBursaryPortal';
import { ProvostExecutivePortal } from './components/provost/ProvostExecutivePortal';
import { AdminPortal } from './components/admin/AdminPortal';
import { DigitalLibraryPortal } from './components/library/DigitalLibraryPortal';

function AppContent() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<string>('public_home');
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const renderCurrentView = () => {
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

      // Portals
      case 'student_portal':
        return <StudentPortal onNavigate={setCurrentView} />;
      case 'applicant_portal':
        return <ApplicantPortal onNavigate={setCurrentView} />;
      case 'staff_portal':
        return <StaffPortal onNavigate={setCurrentView} />;
      case 'registrar_portal':
      case 'bursary_portal':
        return <RegistrarBursaryPortal onNavigate={setCurrentView} />;
      case 'provost_portal':
        return <ProvostExecutivePortal onNavigate={setCurrentView} />;
      case 'admin_portal':
        return <AdminPortal onNavigate={setCurrentView} />;

      default:
        return <PublicWebsite onNavigate={setCurrentView} onOpenLogin={() => setLoginModalOpen(true)} />;
    }
  };

  const isPortalView = [
    'student_portal',
    'applicant_portal',
    'staff_portal',
    'registrar_portal',
    'bursary_portal',
    'provost_portal',
    'admin_portal'
  ].includes(currentView);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 selection:bg-emerald-500 selection:text-white relative transition-colors duration-200">
      {/* Top Universal Role Switcher Demo Bar */}
      <RoleSwitcherBar currentView={currentView} onNavigate={setCurrentView} />

      {/* Main Header */}
      <Header
        currentView={currentView}
        onNavigate={setCurrentView}
        onOpenLogin={() => setLoginModalOpen(true)}
      />

      {/* Main View Area */}
      <main className="grow">
        {renderCurrentView()}
      </main>

      {/* Persistent Emergency Help Floating Action Button */}
      <EmergencyHelpFAB onNavigate={setCurrentView} />

      {/* Persistent Gemini AI Campus Assistant Floating Widget */}
      <CampusAiFloatingWidget onNavigate={setCurrentView} />

      {/* Footer */}
      {!isPortalView && (
        <Footer
          onNavigate={setCurrentView}
          onOpenLogin={() => setLoginModalOpen(true)}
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
