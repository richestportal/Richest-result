import React, { useState } from 'react';
import {
  GraduationCap,
  Briefcase,
  Award,
  Users,
  Search,
  Filter,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Calendar,
  Building2,
  Mail,
  Phone,
  Send,
  Sparkles,
  TrendingUp,
  FileCheck,
  ChevronRight,
  BookOpen,
  ArrowRight,
  HeartHandshake
} from 'lucide-react';
import { AlumniStory, AlumniCareerMilestone, JobPlacementResource, AlumniRegistrationForm } from '../../types';
import { OfficialSealLogo } from '../common/OfficialSealLogo';

interface AlumniConnectionViewProps {
  onNavigate: (view: string) => void;
}

export const AlumniConnectionView: React.FC<AlumniConnectionViewProps> = ({ onNavigate }) => {
  const [selectedTab, setSelectedTab] = useState<'stories' | 'milestones' | 'jobs' | 'mentor' | 'register'>('stories');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [registrationSubmitted, setRegistrationSubmitted] = useState(false);
  const [mentorModalOpen, setMentorModalOpen] = useState<AlumniStory | null>(null);
  const [mentorRequestSent, setMentorRequestSent] = useState(false);

  // Form State
  const [regForm, setRegForm] = useState<AlumniRegistrationForm>({
    fullName: '',
    matricNumber: '',
    email: '',
    phone: '',
    graduationYear: 2024,
    programme: 'Community Health (CHEW)',
    currentEmployer: '',
    jobTitle: '',
    cityCountry: 'Kano, Nigeria',
    willingToMentor: true,
    notes: ''
  });

  // Mock Success Stories
  const alumniStories: AlumniStory[] = [
    {
      id: 'alm-1',
      name: 'Amina Yusuf Bello, CHEW',
      graduationYear: 2022,
      programme: 'Community Health Extension Worker (CHEW)',
      department: 'Community Health',
      currentRole: 'Senior Community Health Officer & Immunization Lead',
      organization: 'Aminu Kano Teaching Hospital (AKTH)',
      location: 'Kano State, Nigeria',
      photoUrl: 'https://images.unsplash.com/photo-1594824813629-87a4192b1a1c?auto=format&fit=crop&q=80&w=400',
      testimonial: 'The rigorous clinical postings and hands-on community health diagnostic training at Richest Gerawa College gave me the exact confidence needed to lead state-level maternal and child healthcare vaccination drives.',
      keyAchievements: [
        'Over 14,000 children immunized under her zonal PHC supervision',
        'Awarded Kano State Best Primary Healthcare Field Officer 2024',
        'First-Class Distinction in CHPRBN National Licensing Exams'
      ],
      licensingCert: 'CHPRBN Certified Practitioner #CH-2022-8419',
      mentorshipAvailable: true
    },
    {
      id: 'alm-2',
      name: 'Ibrahim Danladi, MLT',
      graduationYear: 2021,
      programme: 'Medical Laboratory Technician (ND)',
      department: 'Medical Laboratory Science',
      currentRole: 'Chief Laboratory Diagnostician & Quality Control Lead',
      organization: 'Sahel Medical Diagnostic & Research Institute',
      location: 'Abuja (FCT), Nigeria',
      photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
      testimonial: 'RIGCHEST hematology and clinical pathology laboratories are equipped with modern auto-analyzers. Walking into national diagnostic centers felt like a natural continuation of my college practicals.',
      keyAchievements: [
        'Pioneered automated blood culture screening protocol',
        'Published co-authored paper on sickle cell screening in Northern Nigeria',
        'MLSCN Registered Medical Lab Technician #MLT-9811'
      ],
      licensingCert: 'MLSCN Board Registered #ML-2021-9811',
      mentorshipAvailable: true
    },
    {
      id: 'alm-3',
      name: 'Fatima Zarah Sanusi, PHT',
      graduationYear: 2023,
      programme: 'Pharmacy Technician (PHT)',
      department: 'Pharmacy Technician',
      currentRole: 'Clinical Dispensary Supervisor',
      organization: 'Muhammad Abdullahi Wase Teaching Hospital',
      location: 'Kano, Nigeria',
      photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400',
      testimonial: 'Pharmacology calculations, compounding drills, and drug dispensing ethics taught by our lecturers prepared me to handle high-volume hospital prescriptions without a single dispensing error.',
      keyAchievements: [
        'Managed daily inpatient inventory of over 120 critical care pharmaceuticals',
        'PCN National Indexing & Board Examination Score of 88%',
        'Mentors 6 current RIGCHEST student interns annually'
      ],
      licensingCert: 'Pharmacists Council of Nigeria (PCN) Certified #PHT-2023-4512',
      mentorshipAvailable: true
    },
    {
      id: 'alm-4',
      name: 'Usman Garba Lawan, EHT',
      graduationYear: 2020,
      programme: 'Environmental Health Technology (ND/HND)',
      department: 'Environmental Health',
      currentRole: 'Environmental Sanitation & Vector Control Officer',
      organization: 'Kano State Ministry of Environment & WHO Field Unit',
      location: 'Kano / Jigawa, Nigeria',
      photoUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=400',
      testimonial: 'The field epidemiological training and water sanitation fieldworks at Richest Gerawa College shaped my passion for environmental public health and urban waste management.',
      keyAchievements: [
        'Coordinated flood-risk water chlorination in 18 local government areas',
        'EHORECON Registered Environmental Health Officer #EHO-2020-3321',
        'Keynote speaker at Northern Youth Environmental Health Summit'
      ],
      licensingCert: 'EHORECON Licensed #EH-2020-3321',
      mentorshipAvailable: false
    }
  ];

  // Career Milestones
  const careerMilestones: AlumniCareerMilestone[] = [
    {
      id: 'ms-1',
      title: 'Licensing Board Pass Rate',
      metric: '99.4%',
      description: 'First-attempt success rate across CHPRBN, MLSCN, PCN, and EHORECON professional board council examinations.',
      iconName: 'Award',
      badgeText: 'National Distinction'
    },
    {
      id: 'ms-2',
      title: 'Practicing Alumni Network',
      metric: '4,850+',
      description: 'Graduates actively saving lives in teaching hospitals, primary health centers, international NGOs, and private clinics.',
      iconName: 'Users',
      badgeText: 'Across 36 States & FCT'
    },
    {
      id: 'ms-3',
      title: 'Rapid Job Placement',
      metric: '93.8%',
      description: 'Of our health science graduates secure verified healthcare employment or residency postings within 6 months of graduation.',
      iconName: 'TrendingUp',
      badgeText: 'High Employability'
    },
    {
      id: 'ms-4',
      title: 'Primary Health Centers Founded',
      metric: '52+',
      description: 'Private community maternity homes, diagnostics labs, and pharmaceutical outlets founded and managed by college alumni.',
      iconName: 'Building2',
      badgeText: 'Healthcare Entrepreneurs'
    }
  ];

  // Active Job Placement Resources
  const jobResources: JobPlacementResource[] = [
    {
      id: 'job-1',
      title: 'Community Health Extension Workers (CHEW) - 8 Positions',
      organization: 'Kano State Primary Health Care Management Board',
      location: 'Various LGAs (Gwale, Dala, Nasarawa, Fagge), Kano',
      employmentType: 'Full-Time',
      programmeTarget: ['Community Health (CHEW)', 'JCHEW'],
      salaryRange: '₦120,000 - ₦160,000 / month',
      deadline: 'September 30, 2026',
      applicationLink: '#',
      description: 'Seeking energetic licensed CHEWs to execute maternal-child health triage, routine antenatal checkups, child growth monitoring, and community outreach immunization.',
      requirements: [
        'Diploma in Community Health from an accredited institution (RIGCHEST graduates prioritized)',
        'Valid CHPRBN Practicing License',
        'Fluency in Hausa and English',
        'Strong clinical assessment and patient empathy'
      ],
      isFeatured: true
    },
    {
      id: 'job-2',
      title: 'Medical Laboratory Technician (Hematology & Serology)',
      organization: 'Al-Rayyan Specialist Hospital & Diagnostic Center',
      location: 'Kano Municipal, Kano',
      employmentType: 'Full-Time',
      programmeTarget: ['Medical Laboratory Science'],
      salaryRange: '₦140,000 - ₦190,000 / month',
      deadline: 'October 15, 2026',
      applicationLink: '#',
      description: 'Perform automated blood counts, blood grouping/cross-matching, malaria microscopy, rapid viral assays, and maintain laboratory quality control calibration.',
      requirements: [
        'National Diploma (ND) or Technician Certificate in Medical Laboratory Technology',
        'Active MLSCN Registration & Practicing seal',
        'Familiarity with Mindray / Sysmex hematology analyzers'
      ],
      isFeatured: true
    },
    {
      id: 'job-3',
      title: 'Hospital Pharmacy Dispensing Technician',
      organization: 'MedPlus Health & Wellness Clinics',
      location: 'Kaduna South, Kaduna State',
      employmentType: 'Full-Time',
      programmeTarget: ['Pharmacy Technician'],
      salaryRange: '₦130,000 - ₦175,000 / month',
      deadline: 'October 25, 2026',
      applicationLink: '#',
      description: 'Dispense prescription medications under pharmacist supervision, maintain cold-chain storage for vaccines/insulin, and counsel patients on dosage compliance.',
      requirements: [
        'Diploma in Pharmacy Technology from a recognized institution',
        'Current PCN Permit to Practice',
        'Good inventory management and computer literacy'
      ],
      isFeatured: false
    },
    {
      id: 'job-4',
      title: 'Field Environmental & Disease Surveillance Officer',
      organization: 'International Health Relief Initiative (NGO)',
      location: 'Kano & Katsina border zones',
      employmentType: 'Contract',
      programmeTarget: ['Environmental Health', 'Public Health'],
      salaryRange: '₦220,000 - ₦280,000 / month + Field Per Diem',
      deadline: 'November 10, 2026',
      applicationLink: '#',
      description: 'Conduct potable water testing, cholera outbreak risk assessment, community hygiene education, and infectious disease vector control.',
      requirements: [
        'ND/HND in Environmental Health or Public Health Science',
        'EHORECON registration',
        'Experience in community mobilization and field surveys'
      ],
      isFeatured: true
    }
  ];

  // Filtering
  const filteredStories = alumniStories.filter(story => {
    const matchesDept = selectedDeptFilter === 'All' || story.department.includes(selectedDeptFilter);
    const matchesQuery = story.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      story.currentRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      story.organization.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesQuery;
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegistrationSubmitted(true);
  };

  const handleMentorRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setMentorRequestSent(true);
    setTimeout(() => {
      setMentorModalOpen(null);
      setMentorRequestSent(false);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-emerald-950 text-white p-8 md:p-12 shadow-2xl border border-emerald-500/30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>RICHEST GERAWA ALUMNI GLOBAL NETWORK</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              Shaping the Future of <span className="text-emerald-400">Healthcare in Africa</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Connect with over 4,850+ practicing health technicians, community health officers, laboratory scientists, and public health practitioners who began their professional journey at Richest Gerawa College of Health Sciences and Technology Kano.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setSelectedTab('register')}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-emerald-950/50 transition-transform active:scale-95 flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                <span>Join / Update Alumni Profile</span>
              </button>
              <button
                onClick={() => setSelectedTab('jobs')}
                className="px-5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-bold text-xs sm:text-sm border border-slate-600 transition-colors flex items-center gap-2"
              >
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <span>Browse Health Job Placement</span>
              </button>
              <button
                onClick={() => onNavigate('transcript_request')}
                className="px-4 py-2.5 rounded-xl bg-blue-900/60 hover:bg-blue-800 text-blue-200 font-semibold text-xs sm:text-sm border border-blue-400/30 transition-colors flex items-center gap-1.5"
              >
                <FileCheck className="w-4 h-4 text-blue-300" />
                <span>Request Official Transcript</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 overflow-x-auto scrollbar-none gap-2">
          {[
            { id: 'stories', label: 'Success Stories', icon: GraduationCap },
            { id: 'milestones', label: 'Career Milestones & Impact', icon: TrendingUp },
            { id: 'jobs', label: 'Job Placement & Internships', icon: Briefcase },
            { id: 'register', label: 'Alumni Network Registration', icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as any)}
                className={`flex items-center gap-2 py-3 px-4 font-bold text-sm border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50 rounded-t-lg'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: SUCCESS STORIES */}
        {selectedTab === 'stories' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search alumni by name, hospital, role..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
                <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Department:
                </span>
                {['All', 'Community Health', 'Medical Laboratory', 'Pharmacy', 'Environmental Health'].map(dept => (
                  <button
                    key={dept}
                    onClick={() => setSelectedDeptFilter(dept)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-colors shrink-0 ${
                      selectedDeptFilter === dept
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            {/* Stories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredStories.map(story => (
                <div
                  key={story.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-4">
                    {/* Top profile banner */}
                    <div className="flex items-start gap-4">
                      <img
                        src={story.photoUrl}
                        alt={story.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/40 shadow-md shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-extrabold text-slate-900 text-base truncate">
                            {story.name}
                          </h3>
                          <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                            Class of {story.graduationYear}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-emerald-600 mt-0.5">
                          {story.currentRole}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate">{story.organization}</span>
                        </p>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{story.location}</span>
                        </p>
                      </div>
                    </div>

                    {/* Testimonial Quote */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 italic leading-relaxed">
                      "{story.testimonial}"
                    </div>

                    {/* Key Achievements */}
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                        Key Career Milestones
                      </p>
                      <ul className="space-y-1 text-xs text-slate-700">
                        {story.keyAchievements.map((ach, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Footer actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                      {story.licensingCert}
                    </span>

                    {story.mentorshipAvailable && (
                      <button
                        onClick={() => setMentorModalOpen(story)}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <HeartHandshake className="w-3.5 h-3.5" />
                        <span>Request Mentorship</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CAREER MILESTONES & IMPACT */}
        {selectedTab === 'milestones' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {careerMilestones.map(ms => (
                <div
                  key={ms.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3 relative overflow-hidden"
                >
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                    <Award className="w-6 h-6" />
                  </div>
                  <div className="text-3xl font-black text-slate-900 tracking-tight">
                    {ms.metric}
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-800">
                    {ms.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {ms.description}
                  </p>
                  <div className="pt-2">
                    <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                      {ms.badgeText}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Institutional Endorsement Section */}
            <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-emerald-950 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-blue-500/30">
              <div className="flex items-center gap-4">
                <OfficialSealLogo size="lg" className="shrink-0" />
                <div className="space-y-1">
                  <h3 className="text-lg font-black uppercase text-white">
                    Official Regulatory Council Accreditations
                  </h3>
                  <p className="text-xs text-blue-200 max-w-xl leading-relaxed">
                    All Richest Gerawa College diploma curricula strictly conform to the national examination benchmarks established by the Community Health Practitioners Registration Board of Nigeria (CHPRBN), Medical Laboratory Science Council of Nigeria (MLSCN), and Pharmacists Council of Nigeria (PCN).
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('verify_portal')}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shrink-0 shadow-md transition-transform active:scale-95 flex items-center gap-2"
              >
                <FileCheck className="w-4 h-4" />
                <span>Verify Graduate License</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: JOB PLACEMENT & INTERNSHIPS */}
        {selectedTab === 'jobs' && (
          <div className="space-y-6">
            <div className="bg-emerald-900 text-white p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-emerald-400" />
                  <span>Healthcare Career & Placement Board</span>
                </h3>
                <p className="text-xs text-emerald-200 mt-1">
                  Verified job openings, hospital residency quotas, and community health vacancies for RIGCHEST graduates.
                </p>
              </div>
              <button
                onClick={() => setSelectedTab('register')}
                className="px-4 py-2 rounded-xl bg-white text-emerald-900 font-extrabold text-xs hover:bg-emerald-100 transition-colors shrink-0"
              >
                Post a Vacancy (Employers/Alumni)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobResources.map(job => (
                <div
                  key={job.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {job.employmentType}
                        </span>
                        <h4 className="font-extrabold text-slate-900 text-base mt-1">
                          {job.title}
                        </h4>
                        <p className="text-xs font-semibold text-slate-700 flex items-center gap-1 mt-0.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{job.organization}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {job.location}
                      </span>
                      {job.salaryRange && (
                        <span className="flex items-center gap-1 bg-emerald-50 text-emerald-800 font-bold px-2 py-1 rounded">
                          💰 {job.salaryRange}
                        </span>
                      )}
                      <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Deadline: {job.deadline}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {job.description}
                    </p>

                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-slate-400 uppercase">Requirements:</p>
                      <ul className="text-xs text-slate-600 space-y-1">
                        {job.requirements.map((req, rIdx) => (
                          <li key={rIdx} className="flex items-start gap-1.5">
                            <span className="text-emerald-500 font-bold">•</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Target: {job.programmeTarget.join(', ')}
                    </span>
                    <button
                      onClick={() => alert(`Application submitted for: ${job.title}. Our career officer will link your credentials directly to ${job.organization}.`)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition-colors flex items-center gap-1 shadow-sm"
                    >
                      <span>Apply via RIGCHEST</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ALUMNI REGISTRATION FORM */}
        {selectedTab === 'register' && (
          <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-md">
            {registrationSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">
                  Welcome to RIGCHEST Alumni Network!
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Your alumni profile has been registered and synced with the Directorate of Academic Planning & Career Services. You will receive updates regarding mentorship matchings and career fairs.
                </p>
                <button
                  onClick={() => { setRegistrationSubmitted(false); setSelectedTab('stories'); }}
                  className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                >
                  Return to Alumni Hub
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="text-xl font-black text-slate-900">
                    Graduate & Alumni Network Registration
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Stay connected with fellow alumni, volunteer to mentor current students, and access exclusive health sector placement notices.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr./Mal./Mrs. Aisha Kabir"
                      value={regForm.fullName}
                      onChange={e => setRegForm({ ...regForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Matriculation Number</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. RGCHST/CHEW/2021/045"
                      value={regForm.matricNumber}
                      onChange={e => setRegForm({ ...regForm, matricNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="youremail@hospital.org"
                      value={regForm.email}
                      onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone / WhatsApp Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="+234 803 XXX XXXX"
                      value={regForm.phone}
                      onChange={e => setRegForm({ ...regForm, phone: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Graduation Year</label>
                    <select
                      value={regForm.graduationYear}
                      onChange={e => setRegForm({ ...regForm, graduationYear: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    >
                      {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019].map(yr => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Programme Completed</label>
                    <select
                      value={regForm.programme}
                      onChange={e => setRegForm({ ...regForm, programme: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Community Health (CHEW)">Community Health (CHEW)</option>
                      <option value="Junior CHEW (JCHEW)">Junior CHEW (JCHEW)</option>
                      <option value="Medical Laboratory Technician (ND)">Medical Laboratory Technician (ND)</option>
                      <option value="Pharmacy Technician (PHT)">Pharmacy Technician (PHT)</option>
                      <option value="Environmental Health Technology">Environmental Health Technology</option>
                      <option value="Public Health Nursing">Public Health Nursing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Current Employer / Hospital</label>
                    <input
                      type="text"
                      placeholder="e.g. Murtala Muhammad Specialist Hospital"
                      value={regForm.currentEmployer}
                      onChange={e => setRegForm({ ...regForm, currentEmployer: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Job Designation</label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Medical Lab Officer"
                      value={regForm.jobTitle}
                      onChange={e => setRegForm({ ...regForm, jobTitle: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regForm.willingToMentor}
                      onChange={e => setRegForm({ ...regForm, willingToMentor: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-xs font-bold text-emerald-900">
                      I am willing to volunteer as a career mentor for current RIGCHEST students during clinical postings.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-900/30 transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Alumni Network Registration</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Mentorship Inquiry Modal */}
        {mentorModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h4 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <HeartHandshake className="w-5 h-5 text-emerald-600" />
                  <span>Connect with Mentor</span>
                </h4>
                <button
                  onClick={() => setMentorModalOpen(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              </div>

              {mentorRequestSent ? (
                <div className="text-center py-6 space-y-2">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <p className="font-black text-slate-900 text-sm">Mentorship Request Dispatched!</p>
                  <p className="text-xs text-slate-500">
                    {mentorModalOpen.name} will be notified via the official college mentorship registry.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleMentorRequest} className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                    <img
                      src={mentorModalOpen.photoUrl}
                      alt={mentorModalOpen.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-extrabold text-xs text-slate-900">{mentorModalOpen.name}</p>
                      <p className="text-[11px] text-emerald-600 font-semibold">{mentorModalOpen.currentRole}</p>
                      <p className="text-[10px] text-slate-500">{mentorModalOpen.organization}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Your Name & Matric / Application #</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Fatima Kabir (RGCHST/CHEW/2025/110)"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry / Mentorship Focus</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Describe what guidance you need (e.g. Preparing for CHPRBN licensing exams, clinical posting in pediatrics, or CV review)..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors shadow"
                  >
                    Send Mentorship Request
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
