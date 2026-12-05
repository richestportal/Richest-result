import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Download,
  Bookmark,
  BookmarkCheck,
  Share2,
  FileText,
  Filter,
  ExternalLink,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  UploadCloud,
  CheckCircle2,
  Copy,
  Eye,
  Award,
  BookMarked,
  Microscope,
  Stethoscope,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import { LibraryResource } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface DigitalLibraryPortalProps {
  onNavigate?: (view: string) => void;
}

const INITIAL_RESOURCES: LibraryResource[] = [
  {
    id: 'lib-1',
    title: 'Evidence-Based Maternal & Neonatal Resuscitation Protocols in Sub-Saharan Africa',
    authors: ['Prof. Ibrahim Bello Danbatta', 'Dr. Halima S. Aliyu', 'Matron Fatima Garba'],
    category: 'Midwifery & Obstetrics',
    publicationYear: 2025,
    journalOrPublisher: 'West African Journal of Nursing & Midwifery Science (Vol. 34, No. 2)',
    abstract: 'A comprehensive prospective clinical study evaluating the outcomes of modified WHO neonatal resuscitation algorithm implementation across secondary and tertiary health institutions in Northern Nigeria. The study documents a 28% reduction in early neonatal asphyxia mortality with rapid preceptor-led triage.',
    doi: '10.1016/j.wajnms.2025.04.011',
    fileFormat: 'PDF',
    fileSize: '2.4 MB',
    accessLevel: 'Open Access',
    downloadsCount: 1420,
    tags: ['Neonatal Care', 'Midwifery', 'Resuscitation', 'Clinical Protocols', 'MMSH Kano'],
    featured: true
  },
  {
    id: 'lib-2',
    title: 'Pharmacokinetics and Therapeutic Drug Monitoring of Artemisinin-Based Combination Therapies (ACTs)',
    authors: ['Dr. Mustapha Umar', 'Pharm. Aisha Kabir Danbatta'],
    category: 'Pharmacy & Pharmacology',
    publicationYear: 2024,
    journalOrPublisher: 'Nigerian Journal of Clinical Pharmacology & Therapeutics',
    abstract: 'Investigating metabolic clearance, drug-drug interactions, and adverse event profiles in pediatric patients undergoing oral Artemether-Lumefantrine treatment for uncomplicated Plasmodium falciparum malaria in endemic tropical zones.',
    doi: '10.4103/njcpt.2024.11892',
    fileFormat: 'PDF',
    fileSize: '3.8 MB',
    accessLevel: 'Student & Staff',
    downloadsCount: 980,
    tags: ['Pharmacology', 'Malaria', 'Pediatric Dosing', 'ACTs', 'Therapeutics'],
    featured: true
  },
  {
    id: 'lib-3',
    title: 'Molecular Epidemiology & Diagnostic Antimicrobial Resistance Profiles of Clinical Strains at AKTH Kano',
    authors: ['Dr. Usman Farouk', 'Mal. Abdullahi Mukhtar', 'Dr. Zainab B. Aliyu'],
    category: 'Medical Laboratory Science',
    publicationYear: 2025,
    journalOrPublisher: 'African Journal of Medical Laboratory Sciences (AJMLS)',
    abstract: 'Phenotypic and genotypic characterization of Extended-Spectrum Beta-Lactamase (ESBL) producing Enterobacteriaceae isolated from hospital-acquired urinary and surgical site infections at Aminu Kano Teaching Hospital.',
    doi: '10.5897/AJMLS2025.019',
    fileFormat: 'PDF',
    fileSize: '4.1 MB',
    accessLevel: 'Student & Staff',
    downloadsCount: 1210,
    tags: ['Antimicrobial Resistance', 'Microbiology', 'ESBL', 'AKTH', 'Diagnostics']
  },
  {
    id: 'lib-4',
    title: 'Standard Operating Procedures for Aseptic Wound Dressing & Central Line Maintenance',
    authors: ['College Clinical Nursing Faculty Board'],
    category: 'Nursing Sciences',
    publicationYear: 2026,
    journalOrPublisher: 'RGCHST Institutional Clinical Manual (5th Edition)',
    abstract: 'Official statutory guide covering step-by-step sterile barrier precautions, wound bed debridement techniques, antiseptic solution selection criteria, and bedside documentation protocols approved by NMCN preceptors.',
    isbn: '978-978-791-042-8',
    fileFormat: 'PDF',
    fileSize: '6.5 MB',
    accessLevel: 'Open Access',
    downloadsCount: 3150,
    tags: ['Nursing Manual', 'Asepsis', 'Wound Care', 'Clinical Skills', 'SOPs'],
    featured: true
  },
  {
    id: 'lib-5',
    title: 'Integrated Community Case Management (iCCM) of Childhood Pneumonia & Diarrhoeal Diseases',
    authors: ['World Health Organization (WHO) & Federal Ministry of Health Nigeria'],
    category: 'Community Health',
    publicationYear: 2024,
    journalOrPublisher: 'WHO Regional Guidelines for Primary Healthcare Extension',
    abstract: 'Standard operational algorithm designed for Community Health Extension Workers (CHEWs) for timely diagnosis, rapid oral rehydration therapy, zinc supplementation, and referral criteria for under-five children.',
    fileFormat: 'PDF',
    fileSize: '5.2 MB',
    accessLevel: 'Open Access',
    downloadsCount: 2430,
    tags: ['Primary Health Care', 'CHEW', 'Child Health', 'WHO Guidelines', 'EPI']
  },
  {
    id: 'lib-6',
    title: 'NMCN Professional Nursing Qualifying Examination Past Papers (2020 – 2025 Compendium)',
    authors: ['RGCHST Examination Review Committee'],
    category: 'Past Exam Papers',
    publicationYear: 2025,
    journalOrPublisher: 'RGCHST Academic Repository & Board Prep Series',
    abstract: 'Official compiled and fully solved past questions with marking schemes for General Nursing, Medical-Surgical Nursing, Pharmacology, Maternal & Child Health, and Anatomy & Physiology board papers.',
    fileFormat: 'PDF',
    fileSize: '12.4 MB',
    accessLevel: 'Student & Staff',
    downloadsCount: 5600,
    tags: ['NMCN Past Questions', 'Board Exam', 'Revision Notes', 'Nursing Questions'],
    featured: true
  },
  {
    id: 'lib-7',
    title: 'Epidemiological Assessment of Immunization Coverage & Vaccine Hesitancy in Urban Kano Municipal',
    authors: ['Hauwa Idris Lawan (HND Community Health Thesis)'],
    category: 'Research Theses',
    publicationYear: 2025,
    journalOrPublisher: 'RGCHST Postgraduate & Diploma Thesis Archive',
    abstract: 'A cross-sectional study evaluating childhood routine immunization uptake rates, cold chain maintenance challenges, and community health sensitization strategies across 12 primary healthcare facilities in Kano State.',
    fileFormat: 'PDF',
    fileSize: '3.1 MB',
    accessLevel: 'Open Access',
    downloadsCount: 840,
    tags: ['Thesis', 'Immunization', 'Public Health', 'Kano Municipal', 'Survey']
  },
  {
    id: 'lib-8',
    title: 'WHO Global Guidelines for the Prevention of Surgical Site Infections (2nd Edition)',
    authors: ['WHO Patient Safety Directorate'],
    category: 'WHO Guidelines',
    publicationYear: 2023,
    journalOrPublisher: 'World Health Organization Geneva Publications',
    abstract: 'Evidence-based global recommendations for pre-operative bathing, surgical hand preparation, antimicrobial prophylaxis timing, and postoperative wound care for healthcare facilities in resource-limited settings.',
    doi: '10.2471/BLT.23.289110',
    fileFormat: 'PDF',
    fileSize: '8.9 MB',
    accessLevel: 'Open Access',
    downloadsCount: 3890,
    tags: ['WHO', 'Surgical Safety', 'Infection Control', 'Sterilization', 'Clinical Guidelines']
  }
];

const CATEGORIES = [
  'All Disciplines',
  'Nursing Sciences',
  'Midwifery & Obstetrics',
  'Medical Laboratory Science',
  'Community Health',
  'Pharmacy & Pharmacology',
  'WHO Guidelines',
  'Research Theses',
  'Past Exam Papers'
] as const;

export const DigitalLibraryPortal: React.FC<DigitalLibraryPortalProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [resources, setResources] = useState<LibraryResource[]>(INITIAL_RESOURCES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Disciplines');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['lib-1', 'lib-4', 'lib-6']);
  const [activeTab, setActiveTab] = useState<'browse' | 'saved' | 'upload'>('browse');
  
  // Modal states
  const [previewResource, setPreviewResource] = useState<LibraryResource | null>(null);
  const [citationFormat, setCitationFormat] = useState<'APA' | 'Harvard' | 'Vancouver' | 'MLA'>('APA');
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);

  // Upload Form for Staff/Students
  const [uploadForm, setUploadForm] = useState({
    title: '',
    authors: '',
    category: 'Nursing Sciences' as LibraryResource['category'],
    publicationYear: 2026,
    journalOrPublisher: 'RGCHST Research Repository',
    abstract: '',
    accessLevel: 'Student & Staff' as LibraryResource['accessLevel'],
    tags: 'Health Sciences, Clinical Research'
  });
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBookmarkedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleDownload = (resource: LibraryResource, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setResources(prev =>
      prev.map(r => r.id === resource.id ? { ...r, downloadsCount: r.downloadsCount + 1 } : r)
    );
    setDownloadSuccessToast(`Downloading "${resource.title.slice(0, 40)}..." (Simulated PDF download)`);
    setTimeout(() => setDownloadSuccessToast(null), 4000);
  };

  const filteredResources = useMemo(() => {
    return resources.filter(res => {
      if (activeTab === 'saved') {
        if (!bookmarkedIds.includes(res.id)) return false;
      }

      const matchesCat =
        selectedCategory === 'All Disciplines' || res.category === selectedCategory;

      const matchesQuery =
        res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.authors.some(a => a.toLowerCase().includes(searchQuery.toLowerCase())) ||
        res.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (res.journalOrPublisher && res.journalOrPublisher.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCat && matchesQuery;
    });
  }, [resources, searchQuery, selectedCategory, activeTab, bookmarkedIds]);

  const generateCitation = (res: LibraryResource) => {
    const authorsStr = res.authors.join(', ');
    switch (citationFormat) {
      case 'APA':
        return `${authorsStr} (${res.publicationYear}). ${res.title}. ${res.journalOrPublisher}${res.doi ? `. https://doi.org/${res.doi}` : ''}.`;
      case 'Harvard':
        return `${authorsStr}, ${res.publicationYear}. ${res.title}. ${res.journalOrPublisher}.`;
      case 'Vancouver':
        return `${authorsStr}. ${res.title}. ${res.journalOrPublisher}. ${res.publicationYear}${res.doi ? `; doi:${res.doi}` : ''}.`;
      case 'MLA':
        return `${authorsStr}. "${res.title}." ${res.journalOrPublisher}, ${res.publicationYear}.`;
      default:
        return '';
    }
  };

  const handleCopyCitation = (res: LibraryResource) => {
    navigator.clipboard.writeText(generateCitation(res));
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2500);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title || !uploadForm.abstract) return;

    const newRes: LibraryResource = {
      id: `lib-user-${Date.now()}`,
      title: uploadForm.title,
      authors: uploadForm.authors.split(',').map(a => a.trim()).filter(Boolean),
      category: uploadForm.category,
      publicationYear: uploadForm.publicationYear,
      journalOrPublisher: uploadForm.journalOrPublisher,
      abstract: uploadForm.abstract,
      fileFormat: 'PDF',
      fileSize: '3.2 MB',
      accessLevel: uploadForm.accessLevel,
      downloadsCount: 1,
      tags: uploadForm.tags.split(',').map(t => t.trim()).filter(Boolean),
      featured: false
    };

    setResources(prev => [newRes, ...prev]);
    setUploadSuccess(true);
    setTimeout(() => {
      setUploadSuccess(false);
      setActiveTab('browse');
      setUploadForm({
        title: '',
        authors: '',
        category: 'Nursing Sciences',
        publicationYear: 2026,
        journalOrPublisher: 'RGCHST Research Repository',
        abstract: '',
        accessLevel: 'Student & Staff',
        tags: 'Health Sciences, Clinical Research'
      });
    }, 2000);
  };

  return (
    <div id="digital-library-portal" className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Toast Alert */}
        {downloadSuccessToast && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-emerald-300 p-4 rounded-xl shadow-2xl border border-emerald-500/30 flex items-center gap-3 animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold text-white">{downloadSuccessToast}</span>
          </div>
        )}

        {/* Hero Header */}
        <div className="bg-gradient-to-r from-slate-950 via-emerald-950 to-teal-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <BookOpen className="w-3.5 h-3.5" /> Institutional E-Library & Research Repository
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
              RGCHST Digital Library & Health Journals
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Instant academic access to accredited peer-reviewed health sciences journals, clinical surgery guidelines, NMCN qualifying examination compendiums, e-textbooks, and faculty research theses.
            </p>

            {/* Quick Stat Badges */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                <FileText className="w-4 h-4 text-emerald-400" />
                <strong>1,500+</strong> Peer-Reviewed Papers
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                <Award className="w-4 h-4 text-amber-400" />
                <strong>NMCN & WHO</strong> Standard Protocols
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                <strong>Open Access</strong> & Campus Repository
              </span>
            </div>
          </div>
        </div>

        {/* Navigation & Search Toolbar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* View Tabs */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('browse')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'browse'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Explore Catalog</span>
              </button>

              <button
                onClick={() => setActiveTab('saved')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'saved'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Saved Bookmarks ({bookmarkedIds.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'upload'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Submit Research Paper</span>
              </button>
            </div>

            {/* Live Search Input */}
            {activeTab !== 'upload' && (
              <div className="relative grow max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, author, keyword, DOI, or topic..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Discipline Category Chips */}
          {activeTab !== 'upload' && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Filter:
              </span>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab 1 & 2: Browse and Saved Resources */}
        {activeTab !== 'upload' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>
                Showing <strong>{filteredResources.length}</strong> academic publications
              </span>
              {selectedCategory !== 'All Disciplines' && (
                <span className="font-semibold text-emerald-800">
                  Filtering by: {selectedCategory}
                </span>
              )}
            </div>

            {filteredResources.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
                <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">No publications found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try broadening your search query or selecting a different academic category filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredResources.map((res) => {
                  const isSaved = bookmarkedIds.includes(res.id);
                  return (
                    <div
                      key={res.id}
                      onClick={() => setPreviewResource(res)}
                      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between cursor-pointer group"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {res.category}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500">
                              {res.publicationYear}
                            </span>
                            {res.featured && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> Core Resource
                              </span>
                            )}
                          </div>

                          <button
                            onClick={(e) => toggleBookmark(res.id, e)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                            title={isSaved ? 'Remove from saved' : 'Save bookmark'}
                          >
                            {isSaved ? (
                              <BookmarkCheck className="w-5 h-5 text-emerald-700 fill-emerald-700" />
                            ) : (
                              <Bookmark className="w-5 h-5" />
                            )}
                          </button>
                        </div>

                        <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug group-hover:text-emerald-700 transition-colors">
                          {res.title}
                        </h3>

                        <p className="text-xs text-emerald-800 font-semibold">
                          {res.authors.join(', ')}
                        </p>

                        <p className="text-[11px] text-slate-500 font-medium">
                          {res.journalOrPublisher}
                        </p>

                        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                          {res.abstract}
                        </p>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {res.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Footer Info & Action */}
                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3 text-[11px] text-slate-400">
                          <span>{res.fileFormat} • {res.fileSize}</span>
                          <span>•</span>
                          <span>{res.downloadsCount.toLocaleString()} downloads</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewResource(res);
                            }}
                            className="text-slate-700 hover:text-emerald-700 font-bold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-emerald-50 flex items-center gap-1 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Read</span>
                          </button>
                          <button
                            onClick={(e) => handleDownload(res, e)}
                            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3 py-1.5 rounded-lg shadow-2xs flex items-center gap-1 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Upload Research Paper (For Faculty & Students) */}
        {activeTab === 'upload' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-xs max-w-3xl mx-auto space-y-6">
            <div className="space-y-1 border-b border-slate-100 pb-4">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Faculty & Student Submission</span>
              <h2 className="text-2xl font-black text-slate-900">
                Deposit Paper into Institutional Repository
              </h2>
              <p className="text-xs text-slate-500">
                Submit health research articles, clinical case studies, or validated theses for peer review and indexing in the RGCHST College Library.
              </p>
            </div>

            {uploadSuccess ? (
              <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3 text-emerald-900">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold">Manuscript Submitted Successfully!</h3>
                <p className="text-xs text-emerald-700">
                  Your research paper has been uploaded and indexed in the digital repository catalog.
                </p>
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Manuscript / Paper Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                    placeholder="e.g. Clinical Efficacy of Chlorhexidine Cord Care in Rural Neonatal Health"
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                      Authors & Co-Investigators *
                    </label>
                    <input
                      type="text"
                      required
                      value={uploadForm.authors}
                      onChange={(e) => setUploadForm({ ...uploadForm, authors: e.target.value })}
                      placeholder="e.g. Dr. A. Bello, Matron H. Danbatta"
                      className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                      Health Sciences Category *
                    </label>
                    <select
                      value={uploadForm.category}
                      onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value as any })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Nursing Sciences">Nursing Sciences</option>
                      <option value="Midwifery & Obstetrics">Midwifery & Obstetrics</option>
                      <option value="Medical Laboratory Science">Medical Laboratory Science</option>
                      <option value="Community Health">Community Health</option>
                      <option value="Pharmacy & Pharmacology">Pharmacy & Pharmacology</option>
                      <option value="Research Theses">Research Theses</option>
                      <option value="WHO Guidelines">WHO Guidelines</option>
                      <option value="Past Exam Papers">Past Exam Papers</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Abstract / Executive Summary *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={uploadForm.abstract}
                    onChange={(e) => setUploadForm({ ...uploadForm, abstract: e.target.value })}
                    placeholder="Provide a structured abstract including Background, Methodology, Results, and Clinical Conclusion..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Drag-and-drop simulated file area */}
                <div className="p-6 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center space-y-2 cursor-pointer hover:border-emerald-500 transition-colors">
                  <UploadCloud className="w-8 h-8 text-emerald-600 mx-auto" />
                  <p className="font-bold text-slate-800">Drag & Drop Manuscript Document (PDF / DOCX)</p>
                  <p className="text-[11px] text-slate-500">Maximum file size: 25 MB</p>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('browse')}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-6 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Publish to Repository</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Publication Detail & PDF Preview Modal */}
        {previewResource && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200">
              <div className="flex items-start justify-between border-b pb-4 border-slate-200">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {previewResource.category} • {previewResource.publicationYear}
                  </span>
                  <h3 className="font-black text-slate-900 text-base sm:text-lg leading-snug">
                    {previewResource.title}
                  </h3>
                  <p className="text-xs text-emerald-800 font-semibold">
                    {previewResource.authors.join(', ')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {previewResource.journalOrPublisher} {previewResource.doi && `(DOI: ${previewResource.doi})`}
                  </p>
                </div>

                <button
                  onClick={() => setPreviewResource(null)}
                  className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1"
                >
                  ✕
                </button>
              </div>

              {/* Abstract */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Abstract & Clinical Findings
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  {previewResource.abstract}
                </p>
              </div>

              {/* Citation Generator */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Citation Generator
                  </span>
                  <div className="flex gap-1">
                    {(['APA', 'Harvard', 'Vancouver', 'MLA'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => setCitationFormat(fmt)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          citationFormat === fmt
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl font-mono text-[11px] text-slate-300 border border-slate-800 leading-relaxed break-words">
                  {generateCitation(previewResource)}
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => handleCopyCitation(previewResource)}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
                  >
                    {copiedCitation ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Copied to Clipboard!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Citation
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <div className="text-xs text-slate-500">
                  <span>{previewResource.fileFormat} • {previewResource.fileSize}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewResource(null)}
                    className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleDownload(previewResource)}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-5 py-2 rounded-xl flex items-center gap-2 shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Full Paper</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
