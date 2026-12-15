import React, { useState, useEffect } from 'react';
import { CPanelSidebar, CPanelSection } from './CPanelSidebar';
import { CPanelHeader } from './CPanelHeader';
import { CPanelOverviewView } from './views/CPanelOverviewView';
import { WebsiteCMSView } from './views/WebsiteCMSView';
import { PostsCPanelView } from './views/PostsCPanelView';
import { AcademicsCPanelView } from './views/AcademicsCPanelView';
import { StudentsCPanelView } from './views/StudentsCPanelView';
import { StaffCPanelView } from './views/StaffCPanelView';
import { AdmissionsCPanelView } from './views/AdmissionsCPanelView';
import { FinanceCPanelView } from './views/FinanceCPanelView';
import { AnnouncementsCPanelView } from './views/AnnouncementsCPanelView';
import { SecurityRBACView } from './views/SecurityRBACView';
import { SecurityAuditCentreView } from './views/SecurityAuditCentreView';
import { SystemSettingsCPanelView } from './views/SystemSettingsCPanelView';
import { DocumentPrintCenterView } from './views/DocumentPrintCenterView';
import { CampusOperationsCPanelView } from './views/CampusOperationsCPanelView';
import { FirestoreDesksCPanelView } from './views/FirestoreDesksCPanelView';
import { Level100StudentsView } from '../../public/Level100StudentsView';
import { SystemHealthIntegrationsView } from '../../super-admin/SystemHealthIntegrationsView';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { Student, Applicant } from '../../../types';

import { useAuth } from '../../../context/AuthContext';

interface SuperAdminCPanelHubProps {
  onNavigate: (view: string) => void;
}

export const SuperAdminCPanelHub: React.FC<SuperAdminCPanelHubProps> = ({ onNavigate }) => {
  const { token, handleSessionExpired } = useAuth();
  const [currentSection, setCurrentSection] = useState<CPanelSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Print center target document transfer state
  const [selectedStudentForDoc, setSelectedStudentForDoc] = useState<Student | null>(null);
  const [selectedApplicantForDoc, setSelectedApplicantForDoc] = useState<Applicant | null>(null);

  const fetchCPanelData = async (notifyPublic: unknown = true) => {
    try {
      setRefreshing(true);
      const res = await fetch('/api/admin/cpanel-data', {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      if (res.status === 401) {
        handleSessionExpired();
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setError(null);
        if (notifyPublic !== false) {
          window.dispatchEvent(new CustomEvent('rigchest:cpanel-updated'));
        }
      } else {
        setError('Failed to fetch institutional C-Panel telemetry.');
      }
    } catch (err: any) {
      console.error('Error fetching CPanel data:', err);
      setError(err.message || 'Connection error.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCPanelData(false);
  }, []);

  const handleOpenPublicSite = () => {
    window.dispatchEvent(new CustomEvent('rigchest:cpanel-updated'));
    onNavigate('public_home');
  };

  const handleOpenDocCenter = (student: Student, docType: string) => {
    setSelectedStudentForDoc(student);
    setCurrentSection('document_center');
  };

  const handleOpenApplicantLetter = (applicant: Applicant) => {
    setSelectedApplicantForDoc(applicant);
    setCurrentSection('document_center');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
        </div>
        <div className="text-center">
          <h3 className="text-sm font-black uppercase tracking-widest text-emerald-400">RIGCHEST Kano C-Panel</h3>
          <p className="text-xs text-slate-400">Loading Root Administration & SIMS Control Center...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Left Navigation Sidebar (Desktop) */}
      <div className="hidden lg:flex shrink-0 h-full">
        <CPanelSidebar
          currentSection={currentSection}
          onSelectSection={setCurrentSection}
          onOpenPublicSite={handleOpenPublicSite}
        />
      </div>

      {/* Mobile Slide-over Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            <CPanelSidebar
              currentSection={currentSection}
              onSelectSection={(sec) => {
                setCurrentSection(sec);
                setMobileSidebarOpen(false);
              }}
              onOpenPublicSite={handleOpenPublicSite}
              onCloseMobile={() => setMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Administrative Display Stage */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950 min-w-0">
        {/* Universal Top Header */}
        <CPanelHeader
          currentSection={currentSection}
          onRefresh={fetchCPanelData}
          isRefreshing={refreshing}
          onOpenPublicSite={handleOpenPublicSite}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          currentSession={data?.settings?.currentSession || '2025/2026'}
          currentSemester={data?.settings?.currentSemester || 1}
          maintenanceMode={data?.featureFlags?.maintenanceMode || false}
          onToggleMobileSidebar={() => setMobileSidebarOpen(prev => !prev)}
        />

        {/* Dynamic Section Scrollable Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 lg:p-8 bg-slate-950 min-w-0">
          <div className="max-w-7xl mx-auto space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-rose-950 text-rose-200 border border-rose-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {/* Render Active View */}
            {currentSection === 'overview' && (
              <CPanelOverviewView
                stats={data?.stats}
                onNavigateSection={setCurrentSection}
                auditLogs={data?.auditLogs || []}
                applicants={data?.applicants || []}
                payments={data?.payments || []}
              />
            )}

            {currentSection === 'cms_homepage' && (
              <WebsiteCMSView
                initialSubTab="homepage"
                homepageConfig={data?.homepageConfig}
                websitePages={data?.websitePages}
                navigationMenus={data?.navigationMenus}
                websiteButtons={data?.websiteButtons}
                mediaLibrary={data?.mediaLibrary}
                faqs={data?.faqs}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'cms_posts' && (
              <PostsCPanelView
                news={data?.news || []}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'cms_pages' && (
              <WebsiteCMSView
                initialSubTab="pages"
                homepageConfig={data?.homepageConfig}
                websitePages={data?.websitePages}
                navigationMenus={data?.navigationMenus}
                websiteButtons={data?.websiteButtons}
                mediaLibrary={data?.mediaLibrary}
                faqs={data?.faqs}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'cms_menus' && (
              <WebsiteCMSView
                initialSubTab="menus"
                homepageConfig={data?.homepageConfig}
                websitePages={data?.websitePages}
                navigationMenus={data?.navigationMenus}
                websiteButtons={data?.websiteButtons}
                mediaLibrary={data?.mediaLibrary}
                faqs={data?.faqs}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'cms_buttons' && (
              <WebsiteCMSView
                initialSubTab="buttons"
                homepageConfig={data?.homepageConfig}
                websitePages={data?.websitePages}
                navigationMenus={data?.navigationMenus}
                websiteButtons={data?.websiteButtons}
                mediaLibrary={data?.mediaLibrary}
                faqs={data?.faqs}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'cms_media' && (
              <WebsiteCMSView
                initialSubTab="media"
                homepageConfig={data?.homepageConfig}
                websitePages={data?.websitePages}
                navigationMenus={data?.navigationMenus}
                websiteButtons={data?.websiteButtons}
                mediaLibrary={data?.mediaLibrary}
                faqs={data?.faqs}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'cms_faqs' && (
              <WebsiteCMSView
                initialSubTab="faqs"
                homepageConfig={data?.homepageConfig}
                websitePages={data?.websitePages}
                navigationMenus={data?.navigationMenus}
                websiteButtons={data?.websiteButtons}
                mediaLibrary={data?.mediaLibrary}
                faqs={data?.faqs}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'academics' && (
              <AcademicsCPanelView
                initialTab="departments"
                departments={data?.departments || []}
                programmes={data?.programmes || []}
                courses={data?.courses || []}
                results={data?.results || []}
                students={data?.students || []}
                staff={data?.staff || []}
                academicSettings={data?.settings}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'results' && (
              <AcademicsCPanelView
                initialTab="results"
                departments={data?.departments || []}
                programmes={data?.programmes || []}
                courses={data?.courses || []}
                results={data?.results || []}
                students={data?.students || []}
                staff={data?.staff || []}
                academicSettings={data?.settings}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'students' && (
              <StudentsCPanelView
                students={data?.students || []}
                onRefresh={fetchCPanelData}
                onOpenDocumentCenter={handleOpenDocCenter}
                onOpenLevel100Roster={() => setCurrentSection('level100_roster')}
              />
            )}

            {currentSection === 'level100_roster' && (
              <Level100StudentsView
                onNavigate={() => setCurrentSection('students')}
                isCpanelMode={true}
                backLabel="Back to Students Directory"
              />
            )}

            {currentSection === 'staff' && (
              <StaffCPanelView
                staff={data?.staff || []}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'admissions' && (
              <AdmissionsCPanelView
                applicants={data?.applicants || []}
                onRefresh={fetchCPanelData}
                onOpenLetter={handleOpenApplicantLetter}
              />
            )}

            {currentSection === 'finance' && (
              <FinanceCPanelView
                feeSchedules={data?.feeSchedules || []}
                invoices={data?.invoices || []}
                payments={data?.payments || []}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'announcements' && (
              <AnnouncementsCPanelView
                announcements={data?.announcements || []}
                news={data?.news || []}
                onRefresh={fetchCPanelData}
                onOpenPublicSite={handleOpenPublicSite}
              />
            )}

            {currentSection === 'campus_operations' && (
              <CampusOperationsCPanelView
                events={data?.events || []}
                academicCalendar={data?.academicCalendar || []}
                libraryBooks={data?.libraryBooks || []}
                eclassMaterials={data?.eclassMaterials || []}
                cbtExams={data?.cbtExams || []}
                supportTickets={data?.supportTickets || []}
                searchQuery={searchQuery}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'firestore_desks' && (
              <FirestoreDesksCPanelView searchQuery={searchQuery} />
            )}

            {currentSection === 'security' && (
              <SecurityAuditCentreView initialTab="rbac_matrix" />
            )}

            {currentSection === 'audit_logs' && (
              <SecurityAuditCentreView initialTab="audit_trail" />
            )}

            {currentSection === 'system_settings' && (
              <SystemSettingsCPanelView
                initialTab="flags"
                featureFlags={data?.featureFlags}
                systemSettings={data?.settings}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'institution_settings' && (
              <SystemSettingsCPanelView
                initialTab="institution"
                featureFlags={data?.featureFlags}
                systemSettings={data?.settings}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'database_tools' && (
              <SystemSettingsCPanelView
                initialTab="backup"
                featureFlags={data?.featureFlags}
                systemSettings={data?.settings}
                onRefresh={fetchCPanelData}
              />
            )}

            {currentSection === 'document_center' && (
              <DocumentPrintCenterView
                students={data?.students || []}
                applicants={data?.applicants || []}
                selectedStudent={selectedStudentForDoc}
                selectedApplicant={selectedApplicantForDoc}
              />
            )}

            {currentSection === 'system_health' && (
              <SystemHealthIntegrationsView embeddedInDarkHub={true} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
