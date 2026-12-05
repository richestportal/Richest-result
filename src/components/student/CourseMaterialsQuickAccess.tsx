import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  FileText,
  Video,
  Download,
  ExternalLink,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronRight,
  FolderOpen,
  X,
  Share2,
  Bookmark
} from 'lucide-react';
import { Student } from '../../types';

export interface QuickMaterialItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  description: string;
  type: 'pdf' | 'video' | 'notes' | 'manual' | 'assignment';
  url: string;
  fileSize: string;
  uploadedDate: string;
  lecturerName: string;
  weekNumber: number;
  downloadCount?: number;
}

interface CourseMaterialsQuickAccessProps {
  student: Student;
  portalData?: any;
  onNavigateTab?: (tab: string) => void;
}

// Default high-yield materials per course in case none are loaded yet
const SEED_COURSE_MATERIALS: QuickMaterialItem[] = [
  {
    id: 'mat-nur213-01',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    title: 'Clinical Protocol: Diabetic Ketoacidosis (DKA) & Fluid Resuscitation Slides',
    description: 'Lecture slides detailing Glasgow coma scale staging, hourly venous blood gas analysis, insulin infusion titration, and hypokalemia prevention.',
    type: 'pdf',
    url: 'https://rgchst.edu.ng/eclass/materials/nur213_dka_resuscitation.pdf',
    fileSize: '4.8 MB',
    uploadedDate: '2026-03-05',
    lecturerName: 'Prof. Ibrahim Bello Danbatta',
    weekNumber: 6,
    downloadCount: 142
  },
  {
    id: 'mat-nur213-02',
    courseCode: 'NUR 213',
    courseTitle: 'Medical-Surgical Nursing I',
    title: 'OSCE Practical Guide: Aseptic Wound Dressing & Suture Removal Checklist',
    description: 'Official clinical procedure manual for hospital ward rotations at Aminu Kano Teaching Hospital (AKTH). Includes NMCN grading rubric.',
    type: 'manual',
    url: 'https://rgchst.edu.ng/eclass/materials/nur213_osce_wound_dressing.pdf',
    fileSize: '3.2 MB',
    uploadedDate: '2026-03-01',
    lecturerName: 'Matron Fatima Garba',
    weekNumber: 4,
    downloadCount: 98
  },
  {
    id: 'mat-pco215-01',
    courseCode: 'PCO 215',
    courseTitle: 'Clinical Pharmacology for Health Sciences',
    title: 'Antimicrobial Pharmacokinetics & Aminoglycoside Dosing Nomogram',
    description: 'Standard textbook slides, creatinine clearance estimation formula, peak/trough levels for gentamicin and vancomycin in renal impairment.',
    type: 'pdf',
    url: 'https://rgchst.edu.ng/eclass/materials/pco215_antibiotics_pk.pdf',
    fileSize: '5.4 MB',
    uploadedDate: '2026-03-07',
    lecturerName: 'Pharm. Aisha Kabir',
    weekNumber: 7,
    downloadCount: 165
  },
  {
    id: 'mat-mls217-01',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology & Blood Transfusion',
    title: 'Laboratory Practicum Manual: Peripheral Smear Differential & Sickle Cell Screening',
    description: 'Comprehensive bench reference guide featuring high-definition photomicrographs of abnormal red cell morphologies and hemoparasite identification.',
    type: 'manual',
    url: 'https://rgchst.edu.ng/eclass/materials/mls217_hematology_atlas.pdf',
    fileSize: '12.1 MB',
    uploadedDate: '2026-02-26',
    lecturerName: 'Dr. Usman Farouk',
    weekNumber: 5,
    downloadCount: 210
  },
  {
    id: 'mat-mls217-02',
    courseCode: 'MLS 217',
    courseTitle: 'Diagnostic Hematology & Blood Transfusion',
    title: 'Video Lecture: ABO & Rh Blood Grouping Crossmatch Demonstration',
    description: 'Full demonstration recorded in College Diagnostic Skills Lab showing tube agglutination and Coombs reagent interpretation.',
    type: 'video',
    url: 'https://rgchst.edu.ng/eclass/videos/mls217_crossmatch_demo.mp4',
    fileSize: '45.8 MB',
    uploadedDate: '2026-02-28',
    lecturerName: 'Dr. Usman Farouk',
    weekNumber: 5,
    downloadCount: 88
  },
  {
    id: 'mat-che219-01',
    courseCode: 'CHE 219',
    courseTitle: 'Community Epidemiology & Primary Health Care',
    title: 'Primary Health Care Cold-Chain System & Danbatta Demographic Survey Tool',
    description: 'Field survey instrument, vaccine storage temperature charts, and primary healthcare ward surveillance guidelines.',
    type: 'notes',
    url: 'https://rgchst.edu.ng/eclass/materials/che219_phc_coldchain.pdf',
    fileSize: '2.9 MB',
    uploadedDate: '2026-03-02',
    lecturerName: 'Mal. Ibrahim Bello, CHO',
    weekNumber: 6,
    downloadCount: 74
  }
];

export const CourseMaterialsQuickAccess: React.FC<CourseMaterialsQuickAccessProps> = ({
  student,
  portalData,
  onNavigateTab
}) => {
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewMaterial, setPreviewMaterial] = useState<QuickMaterialItem | null>(null);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);

  // Extract enrolled courses
  const enrolledCourses = useMemo(() => {
    if (portalData?.courses && portalData.courses.length > 0) {
      return portalData.courses.map((c: any) => ({
        code: c.code,
        title: c.title,
        creditUnits: c.creditUnits || 3,
        lecturer: c.lecturerName || 'Faculty Preceptor'
      }));
    }
    // Fallback enrolled courses
    return [
      { code: 'NUR 213', title: 'Medical-Surgical Nursing I', creditUnits: 4, lecturer: 'Prof. Ibrahim Bello Danbatta' },
      { code: 'PCO 215', title: 'Clinical Pharmacology for Health Sciences', creditUnits: 3, lecturer: 'Pharm. Aisha Kabir' },
      { code: 'MLS 217', title: 'Diagnostic Hematology & Blood Transfusion', creditUnits: 3, lecturer: 'Dr. Usman Farouk' },
      { code: 'CHE 219', title: 'Community Epidemiology & Primary Health Care', creditUnits: 3, lecturer: 'Matron Fatima Garba' },
      { code: 'EPI 211', title: 'Biostatistics & Health Research Methods', creditUnits: 3, lecturer: 'Dr. Kabir Sani' },
      { code: 'GNS 201', title: 'Peace Studies & Conflict Resolution', creditUnits: 2, lecturer: 'Ustaz Mustapha Aliyu' }
    ];
  }, [portalData]);

  // Merge portal materials if available
  const allMaterials = useMemo<QuickMaterialItem[]>(() => {
    if (portalData?.materials && Array.isArray(portalData.materials) && portalData.materials.length > 0) {
      const parsed: QuickMaterialItem[] = portalData.materials.map((m: any) => ({
        id: m.id || `mat-${Math.random()}`,
        courseCode: m.courseCode || 'NUR 213',
        courseTitle: m.courseTitle || 'Enrolled Course Material',
        title: m.title || 'Course Lecture Slides',
        description: m.description || 'Curriculum documentation available on RGCHEST E-Class portal.',
        type: m.type || 'pdf',
        url: m.url || m.fileUrl || '#',
        fileSize: m.fileSize || '3.5 MB',
        uploadedDate: m.uploadedDate ? m.uploadedDate.split('T')[0] : '2026-03-01',
        lecturerName: m.lecturerName || 'Course Lecturer',
        weekNumber: m.weekNumber || 1,
        downloadCount: 50 + Math.floor(Math.random() * 120)
      }));

      // Merge with seed materials for courses not in portal materials
      const existingCodes = new Set(parsed.map(p => p.courseCode));
      const complement = SEED_COURSE_MATERIALS.filter(s => !existingCodes.has(s.courseCode));
      return [...parsed, ...complement];
    }
    return SEED_COURSE_MATERIALS;
  }, [portalData]);

  // Filtered materials
  const filteredMaterials = useMemo(() => {
    return allMaterials.filter(m => {
      if (selectedCourseFilter !== 'all' && m.courseCode !== selectedCourseFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          m.courseCode.toLowerCase().includes(q) ||
          m.courseTitle.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.lecturerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allMaterials, selectedCourseFilter, searchQuery]);

  // Handle mock download
  const handleDownload = (material: QuickMaterialItem) => {
    setDownloadSuccessToast(`Downloading "${material.title}" (${material.fileSize})...`);
    setTimeout(() => {
      setDownloadSuccessToast(null);
    }, 4000);
  };

  const getFormatBadge = (type: string) => {
    switch (type) {
      case 'video':
        return { label: 'MP4 Video', color: 'bg-rose-50 text-rose-800 border-rose-200', icon: <Video className="w-3.5 h-3.5 text-rose-600" /> };
      case 'manual':
        return { label: 'Lab Manual', color: 'bg-purple-50 text-purple-800 border-purple-200', icon: <BookOpen className="w-3.5 h-3.5 text-purple-600" /> };
      case 'notes':
        return { label: 'Lecture Notes', color: 'bg-amber-50 text-amber-800 border-amber-200', icon: <FileText className="w-3.5 h-3.5 text-amber-600" /> };
      default:
        return { label: 'PDF Document', color: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: <FileText className="w-3.5 h-3.5 text-emerald-600" /> };
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-800">
              <BookOpen className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Quick-Access Course Materials & E-Class Portal
            </h3>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {allMaterials.length} Documents
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Direct access to lecture slides, clinical practicum manuals, and video demonstrations for your {enrolledCourses.length} registered courses.
          </p>
        </div>

        {/* Action to launch full E-Class portal */}
        {onNavigateTab && (
          <button
            onClick={() => onNavigateTab('eclass')}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
            title="Open complete RGCHEST E-Class Learning Management System"
          >
            <span>Open Full E-Class Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Download toast notification */}
      {downloadSuccessToast && (
        <div className="bg-emerald-900 text-white px-4 py-2.5 rounded-xl text-xs flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{downloadSuccessToast}</span>
          </div>
          <button onClick={() => setDownloadSuccessToast(null)} className="text-emerald-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Enrolled Course Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Course Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full text-xs font-bold">
          <button
            onClick={() => setSelectedCourseFilter('all')}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 ${
              selectedCourseFilter === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Registered Courses ({enrolledCourses.length})
          </button>

          {enrolledCourses.map(course => (
            <button
              key={course.code}
              onClick={() => setSelectedCourseFilter(course.code)}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                selectedCourseFilter === course.code
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className="font-mono">{course.code}</span>
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative shrink-0 md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search slides, manuals, topics..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-emerald-600"
          />
        </div>
      </div>

      {/* Enrolled Courses Cards Grid */}
      {filteredMaterials.length === 0 ? (
        <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
          <FolderOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No course materials match this filter</p>
          <p className="text-xs text-slate-500">Try selecting a different course filter or clearing your search keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMaterials.map(mat => {
            const badge = getFormatBadge(mat.type);
            return (
              <div
                key={mat.id}
                className="bg-slate-50/70 hover:bg-white rounded-xl p-4 border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                      {mat.courseCode}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                      {badge.icon}
                      {badge.label}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm group-hover:text-emerald-800 transition-colors leading-snug line-clamp-2">
                      {mat.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {mat.description}
                    </p>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-500 pt-2 border-t border-slate-200/60">
                    <div className="flex items-center justify-between">
                      <span className="truncate max-w-[170px]">Instructor: <strong className="text-slate-700">{mat.lecturerName}</strong></span>
                      <span className="font-mono text-slate-600 font-bold">{mat.fileSize}</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span>Week {mat.weekNumber} Module</span>
                      <span>Uploaded {mat.uploadedDate}</span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Links */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                  <button
                    onClick={() => setPreviewMaterial(mat)}
                    className="text-xs text-slate-600 hover:text-slate-900 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDownload(mat)}
                      className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                      title="Download document for offline study"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Download</span>
                    </button>

                    {onNavigateTab && (
                      <button
                        onClick={() => onNavigateTab('eclass')}
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer"
                        title="View in full E-Class module viewer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Preview Modal */}
      {previewMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {previewMaterial.courseCode}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Week {previewMaterial.weekNumber} Learning Unit
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 leading-snug">
                  {previewMaterial.title}
                </h3>
              </div>
              <button
                onClick={() => setPreviewMaterial(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block uppercase tracking-wider text-[10px]">
                  Module Synopsis & Learning Outcomes
                </span>
                <p className="text-slate-700 leading-relaxed">
                  {previewMaterial.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Preceptor</span>
                  <span className="font-bold text-slate-800">{previewMaterial.lecturerName}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">File Attributes</span>
                  <span className="font-bold text-slate-800">{previewMaterial.fileSize} • {previewMaterial.type.toUpperCase()}</span>
                </div>
              </div>

              <div className="bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-200 text-emerald-900 space-y-1">
                <span className="font-bold flex items-center gap-1.5 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  E-Class Portal Integration
                </span>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  This document is synchronized with the college cloud library and certified by the Department of {student.department || 'Health Sciences'}.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setPreviewMaterial(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close Preview
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleDownload(previewMaterial);
                    setPreviewMaterial(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </button>

                {onNavigateTab && (
                  <button
                    onClick={() => {
                      setPreviewMaterial(null);
                      onNavigateTab('eclass');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <span>Launch in E-Class</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
