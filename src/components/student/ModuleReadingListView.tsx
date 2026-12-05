import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Search,
  Filter,
  Bookmark,
  Sparkles,
  FileText,
  Copy,
  Check,
  CheckCircle2,
  Layers,
  GraduationCap,
  Eye,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
  Microscope,
  Calendar
} from 'lucide-react';
import { ModuleReadingItem } from '../../types';

interface ModuleReadingListViewProps {
  courseCode?: string;
  courseTitle?: string;
  onNavigateToLibrary?: (queryOrId?: string) => void;
}

const MODULE_READING_ITEMS: Record<string, ModuleReadingItem[]> = {
  'NUR 213': [
    {
      id: 'read-nur213-1',
      courseCode: 'NUR 213',
      title: 'Brunner & Suddarth’s Textbook of Medical-Surgical Nursing (15th Edition)',
      authors: ['Janice L. Hinkle', 'Kerry H. Cheever', 'Kristen J. Overbaugh'],
      type: 'required_textbook',
      editionAndYear: '15th Edition, 2024',
      publisherOrJournal: 'Wolters Kluwer Health / Lippincott Williams & Wilkins',
      isbnOrDoi: '978-1975161033',
      pagesOrChapters: 'Chapters 48 - 52 (Endocrine & Metabolic Emergencies: DKA & HHS Management)',
      description: 'The premier clinical benchmark text for adult nursing practice, pathophysiology mechanisms, patient assessment protocols, and NANDA-I compliant nursing care interventions.',
      libraryResourceId: 'lib-4',
      isMandatory: true,
      downloadUrl: '#'
    },
    {
      id: 'read-nur213-2',
      courseCode: 'NUR 213',
      title: 'Standard Operating Procedures for Aseptic Wound Dressing & Central Line Maintenance',
      authors: ['College Clinical Nursing Faculty Board'],
      type: 'statutory_manual',
      editionAndYear: '5th Edition, 2026',
      publisherOrJournal: 'RGCHST Institutional Clinical Manual & Preceptor Board',
      isbnOrDoi: '978-978-791-042-8',
      pagesOrChapters: 'Modules 3 & 4 (Post-operative wound bed care, sterile field maintenance)',
      description: 'Official College and NMCN statutory guidelines detailing step-by-step sterile barrier precautions, antiseptic solution selection criteria, and bedside documentation protocols.',
      libraryResourceId: 'lib-4',
      isMandatory: true,
      downloadUrl: '#'
    },
    {
      id: 'read-nur213-3',
      courseCode: 'NUR 213',
      title: 'Evidence-Based Fluid Resuscitation & Electrolyte Balance in Acute Septic Shock',
      authors: ['Prof. Ibrahim Bello Danbatta', 'Dr. Halima S. Aliyu'],
      type: 'research_paper',
      editionAndYear: '2025 Peer-Reviewed Paper',
      publisherOrJournal: 'West African Journal of Nursing & Midwifery Science (Vol. 34, No. 2)',
      isbnOrDoi: '10.1016/j.wajnms.2025.04.011',
      pagesOrChapters: 'pp. 142 - 159',
      description: 'A prospective multi-center trial evaluating crystalloid vs colloid resuscitation algorithms in secondary and tertiary clinical centers in Kano State.',
      libraryResourceId: 'lib-1',
      isMandatory: false,
      downloadUrl: '#'
    }
  ],
  'NUR 211': [
    {
      id: 'read-nur211-1',
      courseCode: 'NUR 211',
      title: 'Fundamentals of Nursing: Concepts, Process, and Practice (11th Edition)',
      authors: ['Audrey Berman', 'Shirlee Snyder', 'Geralyn Frandsen'],
      type: 'required_textbook',
      editionAndYear: '11th Edition, 2023',
      publisherOrJournal: 'Pearson Health Sciences',
      isbnOrDoi: '978-0135201589',
      pagesOrChapters: 'Chapters 28 - 34 (Infection Control, Sterile Asepsis, Vital Signs)',
      description: 'Comprehensive foundations of contemporary nursing, holistic care frameworks, patient safety principles, and clinical vital sign monitoring techniques.',
      libraryResourceId: 'lib-4',
      isMandatory: true,
      downloadUrl: '#'
    },
    {
      id: 'read-nur211-2',
      courseCode: 'NUR 211',
      title: 'NMCN Nursing and Midwifery Code of Professional Conduct & Ethics in Nigeria',
      authors: ['Nursing and Midwifery Council of Nigeria (NMCN)'],
      type: 'statutory_manual',
      editionAndYear: 'Revised Statutory Edition, 2024',
      publisherOrJournal: 'NMCN Official Publications, Abuja',
      isbnOrDoi: 'NMCN-CODE-2024-V3',
      pagesOrChapters: 'Full Regulatory Handbook',
      description: 'Official ethical tenets, patient rights, legal confidentiality boundaries, and professional licensure accountability for student nurses in clinical practice.',
      libraryResourceId: 'lib-4',
      isMandatory: true,
      downloadUrl: '#'
    }
  ],
  'PCO 215': [
    {
      id: 'read-pco215-1',
      courseCode: 'PCO 215',
      title: 'Rang & Dale’s Pharmacology (10th International Edition)',
      authors: ['James M. Ritter', 'Rod Flower', 'Graeme Henderson', 'Yoon Kong Loke'],
      type: 'required_textbook',
      editionAndYear: '10th Edition, 2024',
      publisherOrJournal: 'Elsevier Health Sciences',
      isbnOrDoi: '978-0702085000',
      pagesOrChapters: 'Section 4: Antimicrobial & Chemotherapeutic Agents (Chapters 45 - 52)',
      description: 'The definitive textbook for medical and allied health pharmacology, covering molecular drug targets, receptor kinetics, drug clearance calculations, and toxicity profiles.',
      libraryResourceId: 'lib-2',
      isMandatory: true,
      downloadUrl: '#'
    },
    {
      id: 'read-pco215-2',
      courseCode: 'PCO 215',
      title: 'Pharmacokinetics and Therapeutic Drug Monitoring of Artemisinin-Based Therapies (ACTs)',
      authors: ['Dr. Mustapha Umar', 'Pharm. Aisha Kabir Danbatta'],
      type: 'research_paper',
      editionAndYear: '2024 Research Journal',
      publisherOrJournal: 'Nigerian Journal of Clinical Pharmacology & Therapeutics',
      isbnOrDoi: '10.4103/njcpt.2024.11892',
      pagesOrChapters: 'Vol. 19, Issue 3, pp. 88-104',
      description: 'Comprehensive analysis of oral ACT dosing in pediatric and obstetric patients with hepatic and renal dosage adjustments.',
      libraryResourceId: 'lib-2',
      isMandatory: false,
      downloadUrl: '#'
    }
  ],
  'MLS 217': [
    {
      id: 'read-mls217-1',
      courseCode: 'MLS 217',
      title: 'Dacie and Lewis Practical Haematology (12th Edition)',
      authors: ['Barbara J. Bain', 'Imelda Bates', 'Mike A. Laffan'],
      type: 'required_textbook',
      editionAndYear: '12th Edition, 2024',
      publisherOrJournal: 'Elsevier / Churchill Livingstone',
      isbnOrDoi: '978-0702066962',
      pagesOrChapters: 'Chapters 5, 8 & 14 (Blood Cell Morphology, Automated Counters, Crossmatch)',
      description: 'The international reference gold-standard for laboratory hematology protocols, blood film staining methods, and quality control procedures.',
      libraryResourceId: 'lib-3',
      isMandatory: true,
      downloadUrl: '#'
    },
    {
      id: 'read-mls217-2',
      courseCode: 'MLS 217',
      title: 'Molecular Epidemiology & Diagnostic Antimicrobial Resistance Profiles at AKTH',
      authors: ['Dr. Usman Farouk', 'Mal. Abdullahi Mukhtar'],
      type: 'research_paper',
      editionAndYear: '2025 Paper',
      publisherOrJournal: 'African Journal of Medical Laboratory Sciences (AJMLS)',
      isbnOrDoi: '10.5897/AJMLS2025.019',
      pagesOrChapters: 'Original Research Articles',
      description: 'Extended spectrum beta-lactamase surveillance in clinical diagnostic isolates in Kano tertiary health facilities.',
      libraryResourceId: 'lib-3',
      isMandatory: false,
      downloadUrl: '#'
    }
  ],
  'CHE 219': [
    {
      id: 'read-che219-1',
      courseCode: 'CHE 219',
      title: 'Park’s Textbook of Preventive and Social Medicine (27th Edition)',
      authors: ['K. Park'],
      type: 'required_textbook',
      editionAndYear: '27th Edition, 2023',
      publisherOrJournal: 'Banarsidas Bhanot Publishers',
      isbnOrDoi: '978-9382219163',
      pagesOrChapters: 'Chapters 3, 7, 12 (Epidemiological Methods, Immunization, PHC Delivery)',
      description: 'Comprehensive treatise on public health epidemiology, maternal and child healthcare, community health worker mandates, and communicable disease surveillance.',
      libraryResourceId: 'lib-5',
      isMandatory: true,
      downloadUrl: '#'
    }
  ]
};

export const ModuleReadingListView: React.FC<ModuleReadingListViewProps> = ({
  courseCode = 'NUR 213',
  courseTitle = 'Medical-Surgical Nursing I (Pathology & Care)',
  onNavigateToLibrary
}) => {
  const [selectedCourse, setSelectedCourse] = useState<string>(courseCode);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const readingItems = MODULE_READING_ITEMS[selectedCourse] || MODULE_READING_ITEMS['NUR 213'] || [];

  const filteredItems = readingItems.filter(item => {
    const matchType = typeFilter === 'all' || item.type === typeFilter;
    const matchSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.authors.some(a => a.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchSearch;
  });

  const handleCopyCitation = (item: ModuleReadingItem) => {
    const citation = `${item.authors.join(', ')} (${item.editionAndYear.split(',')[1]?.trim() || '2024'}). ${item.title}. ${item.publisherOrJournal}. ISBN/DOI: ${item.isbnOrDoi || 'N/A'}.`;
    navigator.clipboard.writeText(citation);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 3000);
  };

  return (
    <div id="module-reading-list-view" className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <BookOpen className="w-3.5 h-3.5" /> Curated Syllabus Literature & Digital Library Integration
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Required Reading List & Clinical Reference Guides
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Official faculty-prescribed textbooks, clinical procedural SOPs, NMCN statutory manuals, and peer-reviewed research papers directly linked to the college digital library.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 self-start md:self-center">
            {onNavigateToLibrary && (
              <button
                onClick={() => onNavigateToLibrary()}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>Open Full Digital Library</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Module Switcher & Filter Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Module Selector Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 text-xs">
            {['NUR 213', 'NUR 211', 'PCO 215', 'MLS 217', 'CHE 219'].map(code => (
              <button
                key={code}
                onClick={() => setSelectedCourse(code)}
                className={`px-3 py-1.5 rounded-xl font-mono font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCourse === code
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search reading list by title, author, or keywords..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs w-full md:w-auto"
          >
            <option value="all">All Material Types</option>
            <option value="required_textbook">Core Textbooks</option>
            <option value="statutory_manual">Clinical & SOP Manuals</option>
            <option value="research_paper">Research Papers</option>
          </select>
        </div>
      </div>

      {/* Reading Items Grid */}
      <div className="space-y-4">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 shadow-xs hover:shadow-md transition-all space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    {item.courseCode}
                  </span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    item.isMandatory
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}>
                    {item.isMandatory ? '★ Mandatory Core Syllabus' : 'Recommended Supplementary'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {item.type === 'required_textbook' ? '📖 Textbook' : item.type === 'statutory_manual' ? '🛡️ Statutory SOP Manual' : '🔬 Research Article'}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  By {item.authors.join(', ')} • <span className="text-slate-500 dark:text-slate-400">{item.editionAndYear}</span>
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong>Publisher / Source:</strong> {item.publisherOrJournal}
                  {item.isbnOrDoi && (
                    <span className="ml-2 font-mono">({item.isbnOrDoi.includes('10.') ? `DOI: ${item.isbnOrDoi}` : `ISBN: ${item.isbnOrDoi}`})</span>
                  )}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row sm:flex-col gap-2 shrink-0 self-start">
                <button
                  onClick={() => {
                    if (onNavigateToLibrary) {
                      onNavigateToLibrary(item.title);
                    }
                  }}
                  className="flex-1 sm:flex-none bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Access in Digital Library</span>
                </button>

                <button
                  onClick={() => handleCopyCitation(item)}
                  className="flex-1 sm:flex-none bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Citation Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy APA Citation</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Description & Prescribed Chapters */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {item.description}
              </p>

              {item.pagesOrChapters && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2 text-slate-600 dark:text-slate-400 font-medium">
                  <span className="font-bold text-slate-900 dark:text-white">Required Chapters / Reading Scope:</span>
                  <span>{item.pagesOrChapters}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
