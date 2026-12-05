import React, { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  Search,
  CheckCircle2,
  Sparkles,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  CreditCard,
  Building2,
  Stethoscope,
  ThumbsUp,
  MessageSquare
} from 'lucide-react';

export interface FAQItem {
  id: string;
  category: 'admissions' | 'academics' | 'fees' | 'clinical' | 'hostels' | 'cbt';
  question: string;
  answer: string;
  highlight?: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'admissions',
    question: 'What are the basic O-Level entry requirements for Nursing and Midwifery?',
    answer: 'Applicants must possess a minimum of Five (5) O-Level Credits in WAEC, NECO, or NABTEB in English Language, General Mathematics, Biology, Chemistry, and Physics in not more than two (2) sittings. Note: For Nursing Science, NABTEB cannot be combined with WAEC or NECO.',
    highlight: '5 Science Credits in ≤ 2 sittings'
  },
  {
    id: 'faq-2',
    category: 'admissions',
    question: 'Can I apply for admission without a JAMB UTME score?',
    answer: 'Yes! RGCHST Kano accepts direct internal applications. Candidates without JAMB UTME scores can register for our College Internal Entrance Computer-Based Test (CBT) and Oral Screening exercise held bi-weekly at the campus CBT centre.',
    highlight: 'Internal CBT Screening Available'
  },
  {
    id: 'faq-3',
    category: 'admissions',
    question: 'How do I track my admission status and print my Provisional Admission Letter?',
    answer: 'Once you submit your application online, you can track your review status anytime using the Admission Tracker on our website by entering your Application Reference (e.g. RGCHST/APP/2026/000101). Once admitted, you can instantly download and print your official signed Admission Letter.',
    highlight: 'Instant Online Slip & Letter'
  },
  {
    id: 'faq-4',
    category: 'academics',
    question: 'Are RGCHST Kano health programmes accredited by NMCN and statutory bodies?',
    answer: 'Yes. All our Nursing and Midwifery programmes are fully accredited by the Nursing and Midwifery Council of Nigeria (NMCN). Medical Laboratory Technician is accredited by MLSCN, Community Health by CHPRBN, and Pharmacy Technician by PCN with statutory indexing rights for all students.',
    highlight: '100% Statutory Board Accreditation'
  },
  {
    id: 'faq-5',
    category: 'fees',
    question: 'Does the College offer flexible installment payment plans for tuition?',
    answer: 'Yes. We provide a convenient two-tranche installment structure: 60% of total session fees payable upon resumption for 1st semester clearance, and the remaining 40% balance payable prior to the commencement of 2nd semester examinations.',
    highlight: '60% / 40% Tranche Structure'
  },
  {
    id: 'faq-6',
    category: 'fees',
    question: 'What methods of payment are accepted on the College portal?',
    answer: 'Payments can be made directly and securely via the portal using Debit/ATM Cards (Mastercard, Visa, Verve), Direct Bank Transfer, Remita RRR, or Paystack gateway. All payments generate an instant tamper-evident digital receipt with a verifiable QR code.',
    highlight: 'Instant Automated Receipts & QR'
  },
  {
    id: 'faq-7',
    category: 'clinical',
    question: 'Where are clinical postings and hospital rotations conducted?',
    answer: 'Clinical postings take place across accredited tertiary and specialist teaching hospitals in Kano, including Aminu Kano Teaching Hospital (AKTH), Murtala Muhammad Specialist Hospital (MMSH), and Muhammad Abdullahi Wase Teaching Hospital (Nassarawa). All rotations are supervised by certified preceptors.',
    highlight: 'AKTH & MMSH Preceptorship'
  },
  {
    id: 'faq-8',
    category: 'clinical',
    question: 'How is the Student Clinical Logbook managed and signed off?',
    answer: 'RGCHST utilizes a digital and physical hybrid clinical logbook system. Students log bed-side procedures, case summaries, and ward competencies which are reviewed and verified on the portal by hospital HODs and Clinical Supervisors with digital signatures.',
    highlight: 'Digital Logbook & Ward Sign-offs'
  },
  {
    id: 'faq-9',
    category: 'hostels',
    question: 'Is campus hostel accommodation compulsory for new students?',
    answer: 'Hostel accommodation is highly recommended for 100L fresh students for safety, 24/7 solar electricity, and easy access to clinical simulation laboratories. We offer standard shared rooms and ensuite executive rooms with perimeter security.',
    highlight: '24/7 Power, Water & Security'
  },
  {
    id: 'faq-10',
    category: 'cbt',
    question: 'How does the College Computer-Based Test (CBT) portal work?',
    answer: 'Students and applicants take internal semester tests and screening exams through our high-speed CBT engine. The system features auto-timer countdown, instant auto-grading, secure randomized question banks, and immediate performance analytics.',
    highlight: 'Real-time Timer & Auto Grading'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All Questions', icon: HelpCircle },
  { id: 'admissions', label: 'Admissions & Entry', icon: GraduationCap },
  { id: 'academics', label: 'Accreditation & Courses', icon: ShieldCheck },
  { id: 'fees', label: 'Tuition & Payments', icon: CreditCard },
  { id: 'clinical', label: 'Clinical Postings', icon: Stethoscope },
  { id: 'hostels', label: 'Hostel & Campus', icon: Building2 },
  { id: 'cbt', label: 'CBT & Exams', icon: BookOpen }
];

export const InteractiveFAQ: React.FC<{ onNavigate?: (view: string) => void }> = ({ onNavigate }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openItems, setOpenItems] = useState<string[]>(['faq-1', 'faq-2']);
  const [helpfulFeedback, setHelpfulFeedback] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setOpenItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleHelpful = (id: string) => {
    setHelpfulFeedback((prev) => ({ ...prev, [id]: true }));
  };

  const filteredFAQs = FAQ_DATA.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (faq.highlight && faq.highlight.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="interactive-faq-section" className="w-full bg-slate-50 py-16 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
            <HelpCircle className="w-3.5 h-3.5" /> Answers & Clear Guidance
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Find immediate, authoritative answers to common inquiries regarding admission criteria, professional board accreditation, fee structures, clinical postings, and student portal access.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="space-y-4 max-w-4xl mx-auto">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword (e.g., 'NABTEB', 'AKTH clinical', 'fees installment', 'JAMB')..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-300' : 'text-emerald-700'}`} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion FAQ List */}
        <div className="max-w-4xl mx-auto space-y-3">
          {filteredFAQs.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
              <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800">No matching questions found</p>
              <p className="text-xs text-slate-500">
                Try searching with different keywords or contact our admissions desk.
              </p>
            </div>
          ) : (
            filteredFAQs.map((faq) => {
              const isOpen = openItems.includes(faq.id);
              const isHelpful = helpfulFeedback[faq.id];

              return (
                <div
                  key={faq.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen ? 'border-emerald-300 shadow-sm' : 'border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <button
                    onClick={() => toggleItem(faq.id)}
                    className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 focus:outline-hidden"
                    aria-expanded={isOpen}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {faq.highlight && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {faq.highlight}
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">
                          {faq.category}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {faq.question}
                      </h3>
                    </div>

                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen ? 'bg-emerald-100 text-emerald-800 rotate-180' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-0 border-t border-slate-100 mt-1 space-y-4">
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-3">
                        {faq.answer}
                      </p>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                        <span className="text-[11px]">Was this helpful?</span>
                        <div className="flex items-center gap-2">
                          {isHelpful ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Thank you for the feedback!
                            </span>
                          ) : (
                            <button
                              onClick={() => handleHelpful(faq.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-emerald-700 bg-slate-50 hover:bg-emerald-50 px-2.5 py-1 rounded border border-slate-200 transition-colors"
                            >
                              <ThumbsUp className="w-3 h-3" /> Yes, helpful
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Quick Contact & Admission Support Card */}
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center justify-center sm:justify-start gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              <span>Still have questions regarding your application?</span>
            </h3>
            <p className="text-xs text-slate-300">
              Our Admission Help Desk officers are available Monday to Friday (8:00 AM – 4:00 PM) to assist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {onNavigate && (
              <button
                onClick={() => onNavigate('contact_us')}
                className="bg-white text-slate-900 hover:bg-slate-100 font-bold px-4 py-2.5 rounded-xl text-xs shadow-xs transition-colors"
              >
                Contact Helpdesk
              </button>
            )}
            {onNavigate && (
              <button
                onClick={() => onNavigate('admission_wizard')}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs shadow-xs transition-colors"
              >
                Apply Online Now
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
