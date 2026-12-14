import React, { useState } from 'react';
import {
  Search,
  Users,
  Building2,
  Mail,
  Phone,
  Clock,
  BookOpen,
  GraduationCap,
  MapPin,
  Filter,
  ExternalLink,
  Send,
  CheckCircle2,
  X,
  Sparkles,
  ChevronRight,
  Award,
  Stethoscope
} from 'lucide-react';
import { StaffDirectoryMember } from '../../types';
const ictOfficerImg = '/assets/aistudio/Screenshot_2026-12-14-11-53-51-283-edit_com.miui.gallery_d461e76c.jpg';
import provostPortraitImg from '../../assets/images/provost_ceo_portrait_1789390295262.jpg';
import directorPortraitImg from '../../assets/images/director_nuhu_bala_portrait_1796408695749.jpg';

interface StaffDirectoryViewProps {
  onNavigate?: (view: string) => void;
}

const SAMPLE_STAFF_MEMBERS: StaffDirectoryMember[] = [
  {
    id: 'staff-provost-1',
    staffId: 'RG-EX-001',
    fullName: 'Mal. Ismail Abdulrasheed',
    title: 'School Provost & Chief Executive Officer',
    rank: 'School Provost & Chief Executive Officer',
    department: 'Office of the Provost & CEO',
    faculty: 'College Principal Officers',
    email: 'provost@rgchst.edu.ng',
    phone: '+234 803 987 6543',
    officeLocation: 'Provost Executive Complex, Senate Wing, 1st Floor Suite 201',
    specialization: 'Higher Education Management, Healthcare Administration, Clinical Leadership & Epidemiology',
    qualifications: ['B.Sc Health Sciences', 'M.Sc Public Health & Epidemiology', 'FWACN', 'Fellow, Institute of Health Administrators (F.IHA)'],
    bio: 'Mal. Ismail Abdulrasheed serves as the visionary School Provost and Chief Executive Officer of Richest Gerawa College of Health Science and Technology Kano State. Committed to clinical excellence, uncompromised accreditation compliance with statutory health boards, and student empowerment, he spearheads the institution’s rapid transformation into Northern Nigeria’s premier health technology college.',
    consultationHours: 'Tuesdays & Thursdays: 11:00 AM – 2:00 PM (By Executive Secretariat Protocol Appointment)',
    coursesTaught: ['HSC 401 Health Systems Leadership, Ethics & Policy', 'EPI 302 Advanced Epidemiological Principles & Outbreak Response'],
    publicationsCount: 29,
    avatarUrl: provostPortraitImg,
    status: 'Active'
  },
  {
    id: 'staff-director-1',
    staffId: 'RG-EX-002',
    fullName: 'Eng. Nuhu Bala',
    title: 'School Director',
    rank: 'School Director & Principal Officer',
    department: 'Office of the School Director',
    faculty: 'College Principal Officers',
    email: 'director@rgchst.edu.ng',
    phone: '+234 803 742 1190',
    officeLocation: 'Administrative & Directorate Wing, 2nd Floor Suite 204',
    specialization: 'Institutional Infrastructure Engineering, Laboratory Design, Solar Microgrids & NBTE Physical Compliance',
    qualifications: ['B.Eng Engineering', 'M.Eng Infrastructure Systems', 'COREN Registered Engineer', 'MNSE (Nigerian Society of Engineers)'],
    bio: 'Eng. Nuhu Bala serves as School Director at Richest Gerawa College of Health Science and Technology, Kano. He directs campus physical masterplanning, clinical and diagnostic laboratory engineering, resilient hybrid solar power infrastructure, and accreditation readiness with NBTE, NMCN, and MLSCN.',
    consultationHours: 'Mondays, Wednesdays & Fridays: 10:00 AM – 2:00 PM (Suite 204)',
    coursesTaught: ['ENG 201 Health Facility Safety & Biomedical Utilities', 'LAB 104 Laboratory Infrastructure & Biosafety Standards'],
    publicationsCount: 18,
    avatarUrl: directorPortraitImg,
    status: 'Active'
  },
  {
    id: 'staff-ict-1',
    staffId: 'RG-ICT-001',
    fullName: 'Abdullahi Saidu Yakasai',
    title: 'Chief ICT Officer & Director of Information Technology',
    rank: 'Chief ICT Officer / Directorate Head',
    department: 'ICT & Digital Services',
    faculty: 'ICT Directorate',
    email: 'wizardmaster979@gmail.com',
    phone: '+234 906 093 8835',
    officeLocation: 'ICT Complex & Innovation Wing, Ground Floor Room 104',
    specialization: 'Health Informatics, CBT Examination Systems, Network Security & Telehealth',
    qualifications: ['B.Eng Computer Engineering (ABU)', 'M.Sc Information Technology (BUK)', 'MCPN', 'MNSE', 'CCNA', 'CEH'],
    bio: 'Abdullahi Saidu Yakasai leads the ICT Department and digital transformation at Richest Gerawa College of Health Science and Technology Kano State. Under his stewardship, the college deployed a 250-seat computer testing laboratory, automated campus SIMS, high-speed fiber connectivity, and specialized e-learning portals.',
    consultationHours: 'Mondays – Fridays: 9:00 AM – 3:30 PM (ICT Room 104)',
    coursesTaught: ['CSC 101 Introduction to Computer Applications in Healthcare', 'HIT 201 Health Information Management & Telemedicine Systems'],
    publicationsCount: 17,
    avatarUrl: ictOfficerImg,
    status: 'Active'
  },
  {
    id: 'staff-ict-2',
    staffId: 'RG-ICT-002',
    fullName: 'Mal. Haruna Danbatta',
    title: 'Senior Systems Analyst & Network Lead',
    rank: 'Principal Systems Analyst',
    department: 'ICT & Digital Services',
    faculty: 'ICT Directorate',
    email: 'h.danbatta@rgchst.edu.ng',
    phone: '+234 802 771 9042',
    officeLocation: 'Server Room & Network Operations Center (NOC), Room 106',
    specialization: 'Enterprise Routing & Switching, Cloud Infrastructure, Server Virtualization',
    qualifications: ['B.Sc Computer Science (BUK)', 'CCNP', 'AWS Certified Solutions Architect'],
    bio: 'Mal. Haruna oversees the campus fiber backbone, Wi-Fi infrastructure, biometric attendance scanners, and high-availability database replication across collegiate portals.',
    consultationHours: 'Daily: 8:30 AM – 4:00 PM',
    coursesTaught: ['CSC 102 Computer Hardware Maintenance & Networking Basics'],
    publicationsCount: 5,
    status: 'Active'
  },
  {
    id: 'staff-ict-3',
    staffId: 'RG-ICT-003',
    fullName: 'Mrs. Zainab Aliyu',
    title: 'CBT Systems Administrator & E-Learning Coordinator',
    rank: 'Senior Technical Officer',
    department: 'ICT & Digital Services',
    faculty: 'ICT Directorate',
    email: 'z.aliyu@rgchst.edu.ng',
    phone: '+234 806 312 8871',
    officeLocation: 'CBT Testing Center Control Booth, Room 102',
    specialization: 'Computer-Based Testing (CBT), Question Bank Encryption, E-Class LMS Management',
    qualifications: ['B.Sc Software Engineering (Bayero University Kano)', 'M.Sc Educational Tech (ABU)'],
    bio: 'Mrs. Zainab administers college-wide mock examinations, NMCN licensing CBT rehearsals, and faculty e-learning instructional design.',
    consultationHours: 'Mondays – Thursdays: 10:00 AM – 2:00 PM',
    coursesTaught: ['HIT 102 Digital Study Skills & E-Learning Technologies'],
    publicationsCount: 7,
    status: 'Active'
  },
  {
    id: 'staff-1',
    staffId: 'RG-FAC-001',
    fullName: 'Prof. Ibrahim Bello Danbatta',
    title: 'Professor & Dean, Faculty of Nursing Sciences',
    rank: 'Professor of Clinical Nursing Science',
    department: 'Nursing Sciences',
    faculty: 'Faculty of Nursing Sciences',
    email: 'i.danbatta@rgchst.edu.ng',
    phone: '+234 803 219 4001',
    officeLocation: 'Faculty Block A, Room 204 (Dean\'s Wing)',
    specialization: 'Critical Care & Emergency Trauma Nursing, Cardiovascular Life Support',
    qualifications: ['B.N.Sc (ABU)', 'M.Sc Nursing (UNILAG)', 'Ph.D Clinical Nursing (South Africa)', 'FWACN', 'RN', 'RPN'],
    bio: 'Prof. Ibrahim Bello Danbatta is a Fellow of the West African College of Nursing with over 24 years of clinical practice, curriculum design for NMCN, and advanced trauma simulation research.',
    consultationHours: 'Tuesdays & Thursdays: 10:00 AM – 1:00 PM',
    coursesTaught: ['NUR 213 Medical-Surgical Nursing I', 'NUR 401 Critical Care & Emergency Nursing', 'NUR 405 Nursing Ethics & Jurisprudence'],
    publicationsCount: 38,
    status: 'Active'
  },
  {
    id: 'staff-2',
    staffId: 'RG-FAC-002',
    fullName: 'Dr. Halima S. Aliyu',
    title: 'Head of Department & Senior Lecturer',
    rank: 'Senior Lecturer in Nursing Practice',
    department: 'Nursing Sciences',
    faculty: 'Faculty of Nursing Sciences',
    email: 'h.aliyu@rgchst.edu.ng',
    phone: '+234 802 881 3302',
    officeLocation: 'Nursing Skills Simulation Center, Room 102',
    specialization: 'Pediatric Oncology Nursing, Neonatal Resuscitation & Intensive Care',
    qualifications: ['B.Sc Nursing (BUK)', 'M.Sc Maternal & Child Health (Ibadan)', 'Ph.D Nursing (Ilorin)', 'FWACN', 'RN', 'RM'],
    bio: 'Dr. Halima Aliyu leads the pediatric clinical skills simulation team, focusing on reducing neonatal mortality through evidence-based resuscitation algorithms.',
    consultationHours: 'Mondays & Wednesdays: 11:00 AM – 2:30 PM',
    coursesTaught: ['NUR 211 Foundations of Nursing Practice II', 'NUR 312 Pediatric Nursing & Child Health'],
    publicationsCount: 24,
    status: 'Active'
  },
  {
    id: 'staff-3',
    staffId: 'RG-FAC-003',
    fullName: 'Matron Fatima Garba Danbatta',
    title: 'Chief Midwifery Preceptor & Coordinator',
    rank: 'Chief Nursing Officer (CNO) & Clinical Preceptor',
    department: 'Basic Midwifery',
    faculty: 'Faculty of Nursing Sciences',
    email: 'f.garba@rgchst.edu.ng',
    phone: '+234 806 441 9903',
    officeLocation: 'Maternal Skills Labor Ward Annex, Room 105',
    specialization: 'Obstetric Emergencies, High-Risk Midwifery, PMTCT of HIV',
    qualifications: ['RN', 'RM', 'PGD Public Health', 'M.Sc Midwifery (UK)', 'FWACN Fellow'],
    bio: 'Matron Fatima Garba coordinates the clinical rotations between the College and Murtala Muhammad Specialist Hospital and AKTH Kano labor wards.',
    consultationHours: 'Daily during Clinical Postings: 8:00 AM – 11:00 AM',
    coursesTaught: ['MID 201 Foundations of Midwifery Practice', 'MID 305 Complicated Labor Management'],
    publicationsCount: 14,
    status: 'Active'
  },
  {
    id: 'staff-4',
    staffId: 'RG-FAC-004',
    fullName: 'Dr. Usman Farouk',
    title: 'Head of Department & Associate Professor',
    rank: 'Associate Professor of Medical Laboratory Science',
    department: 'Medical Laboratory Science',
    faculty: 'Faculty of Allied Health & Diagnostics',
    email: 'u.farouk@rgchst.edu.ng',
    phone: '+234 803 772 1104',
    officeLocation: 'Diagnostic Labs Block C, Room 301',
    specialization: 'Hematology, Blood Transfusion Science, Molecular Diagnostics',
    qualifications: ['B.MLS (ABU)', 'M.Sc Medical Microbiology (BUK)', 'Ph.D Hematology (Sheffield)', 'FMLSCN', 'AIMLS'],
    bio: 'Dr. Farouk has published widely on hemoglobinopathies and sickle cell screening in sub-Saharan Africa. He directs the college automated diagnostics core.',
    consultationHours: 'Wednesdays & Fridays: 1:00 PM – 4:00 PM',
    coursesTaught: ['MLS 217 Diagnostic Hematology', 'MLS 301 Blood Transfusion Science'],
    publicationsCount: 31,
    status: 'Active'
  },
  {
    id: 'staff-5',
    staffId: 'RG-FAC-005',
    fullName: 'Pharm. Aisha Kabir Danbatta',
    title: 'Lecturer I & Pharmacy Technician Coordinator',
    rank: 'Lecturer in Clinical Pharmacology',
    department: 'Pharmacy & Pharmacology',
    faculty: 'Faculty of Pharmaceutical Sciences',
    email: 'a.kabir@rgchst.edu.ng',
    phone: '+234 805 119 5505',
    officeLocation: 'Pharmacy Compounding Laboratory, Room 201',
    specialization: 'Pharmacotherapeutics, Clinical Toxicology, Pharmaceutical Compounding',
    qualifications: ['B.Pharm (BUK)', 'M.Sc Clinical Pharmacy (UNN)', 'FPCPharm (Fellow, WAPCP)'],
    bio: 'Pharm. Aisha Kabir oversees sterile pharmaceutical compounding training and antimicrobial stewardship protocols for hospital technician interns.',
    consultationHours: 'Tuesdays & Fridays: 10:00 AM – 12:30 PM',
    coursesTaught: ['PCO 215 Clinical Pharmacology', 'PCO 302 Hospital & Clinical Dispensing'],
    publicationsCount: 16,
    status: 'Active'
  },
  {
    id: 'staff-6',
    staffId: 'RG-FAC-006',
    fullName: 'Sanitarian Kabiru Sani Bichi',
    title: 'Head of Department, Community Health & Environmental Sciences',
    rank: 'Principal Lecturer in Community Health',
    department: 'Community Health',
    faculty: 'Faculty of Public & Community Health',
    email: 'k.sani@rgchst.edu.ng',
    phone: '+234 803 994 2206',
    officeLocation: 'Community Health Annex, Room 108',
    specialization: 'Epidemiological Disease Surveillance, Water Sanitation (WASH), Rural Health Outreach',
    qualifications: ['CHO (ABUTH)', 'B.Sc Public Health (NOUN)', 'M.Sc Environmental Health (Ibadan)'],
    bio: 'Sanitarian Kabiru leads field community epidemiology postings across rural Kano LGA health centers and immunization campaign monitoring.',
    consultationHours: 'Mondays & Thursdays: 1:00 PM – 3:30 PM',
    coursesTaught: ['CHE 219 Primary Health Care & Epidemiology', 'CHE 303 Environmental Sanitation'],
    publicationsCount: 19,
    status: 'Active'
  },
  {
    id: 'staff-7',
    staffId: 'RG-FAC-007',
    fullName: 'Dr. Mukhtar Aliyu Gwarzo',
    title: 'Senior Lecturer in Anatomy & Physiology',
    rank: 'Senior Lecturer in Human Anatomy',
    department: 'Basic Medical Sciences',
    faculty: 'Faculty of Basic Medical Sciences',
    email: 'm.gwarzo@rgchst.edu.ng',
    phone: '+234 802 331 7707',
    officeLocation: 'Anatomy Cadaveric & Dissection Lab, Room 101',
    specialization: 'Clinical Neuroanatomy, Histopathology & Embryology',
    qualifications: ['MBBS (BUK)', 'M.Sc Anatomy (ABU)', 'Ph.D Neuroanatomy (UNIMAID)'],
    bio: 'Dr. Gwarzo specializes in 3D digital virtual anatomy instruction and micro-anatomical histological staining techniques.',
    consultationHours: 'Mondays & Wednesdays: 9:00 AM – 12:00 PM',
    coursesTaught: ['BMS 101 Gross Human Anatomy I', 'BMS 103 Medical Physiology I'],
    publicationsCount: 22,
    status: 'Active'
  },
  {
    id: 'staff-8',
    staffId: 'RG-FAC-008',
    fullName: 'Mal. Aminu Bello Danbatta',
    title: 'College Registrar & Academic Secretary',
    rank: 'Registrar',
    department: 'Administration & Registry',
    faculty: 'Registry Directorate',
    email: 'registrar@rgchst.edu.ng',
    phone: '+234 803 881 2940',
    officeLocation: 'Central Administrative Building, Ground Floor Suite 101',
    specialization: 'Higher Education Governance, Statutory Licensing & Regulatory Compliance',
    qualifications: ['B.Sc Public Admin (ABU)', 'M.Sc Educational Management (BUK)', 'MCIA', 'ANUPA Fellow'],
    bio: 'Mal. Aminu oversees student records, admissions matriculation, NMCN statutory indexing, and academic board secretariat.',
    consultationHours: 'Weekdays by Official Appointment: 10:00 AM – 1:00 PM',
    coursesTaught: ['Administrative Governance & Academic Regulations'],
    publicationsCount: 8,
    status: 'Active'
  }
];

const DEPARTMENTS = [
  'All Departments',
  'Office of the Provost & CEO',
  'Office of the School Director',
  'ICT & Digital Services',
  'Nursing Sciences',
  'Basic Midwifery',
  'Medical Laboratory Science',
  'Community Health',
  'Pharmacy & Pharmacology',
  'Basic Medical Sciences',
  'Administration & Registry'
];

export const StaffDirectoryView: React.FC<StaffDirectoryViewProps> = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [selectedStaff, setSelectedStaff] = useState<StaffDirectoryMember | null>(null);

  // Inquiry message state
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState('');

  const filteredStaff = SAMPLE_STAFF_MEMBERS.filter((s) => {
    const matchesDept = selectedDept === 'All Departments' || s.department === selectedDept;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchLower) ||
      s.specialization.toLowerCase().includes(searchLower) ||
      s.officeLocation.toLowerCase().includes(searchLower) ||
      s.rank.toLowerCase().includes(searchLower) ||
      s.department.toLowerCase().includes(searchLower) ||
      s.coursesTaught.some(c => c.toLowerCase().includes(searchLower));

    return matchesDept && matchesSearch;
  });

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    setTimeout(() => {
      setInquirySent(false);
      setInquiryMessage('');
    }, 3000);
  };

  return (
    <div className="bg-slate-100 min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 p-8 sm:p-12 rounded-3xl text-white shadow-xl space-y-4 relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
            <Users className="w-3.5 h-3.5" /> Academic & Administrative Faculty Directory
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
            Staff & Faculty Directory
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Search our distinguished team of professors, clinical preceptors, hospital supervisors, and administrative officers. Find office locations, consultation schedules, and direct contact details.
          </p>

          {/* Quick Search Bar */}
          <div className="pt-4 max-w-2xl">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by faculty name, specialization, office location, or course code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 shadow-lg"
              />
            </div>
          </div>
        </div>

        {/* Department Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedDept === dept
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        {/* Search Stats */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Found <strong>{filteredStaff.length}</strong> faculty & administrative members
          </span>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-emerald-800 font-bold hover:underline"
            >
              Clear search filter
            </button>
          )}
        </div>

        {/* Faculty Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStaff.map((staff) => (
            <div
              key={staff.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-emerald-300 hover:shadow-xl transition-all duration-300 p-6 flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-4">
                {/* Profile Header */}
                <div className="flex items-start gap-3.5">
                  {staff.avatarUrl ? (
                    <img
                      src={staff.avatarUrl}
                      alt={staff.fullName}
                      className="w-14 h-14 rounded-2xl object-cover object-top shrink-0 shadow-md border-2 border-emerald-500/30"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-900 text-white flex items-center justify-center text-lg font-black shrink-0 shadow-md">
                      {staff.fullName
                        .replace(/(Prof\.|Dr\.|Pharm\.|Matron|Sanitarian|Mal\.|Engr\.)/g, '')
                        .trim()
                        .split(' ')
                        .slice(0, 2)
                        .map(n => n[0])
                        .join('')}
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {staff.department}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug group-hover:text-emerald-800 transition-colors">
                      {staff.fullName}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 leading-tight">
                      {staff.rank}
                    </p>
                  </div>
                </div>

                {/* Specialization & Bio summary */}
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Area of Clinical Specialization
                    </span>
                    <p className="text-slate-800 font-semibold text-[11px] leading-snug">
                      {staff.specialization}
                    </p>
                  </div>

                  {/* Office & Consultation Info */}
                  <div className="space-y-1.5 text-[11px] text-slate-600">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{staff.officeLocation}</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                      <span>{staff.consultationHours}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <a
                  href={`mailto:${staff.email}`}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 transition-colors text-xs font-bold flex items-center gap-1.5"
                  title={`Send email to ${staff.email}`}
                >
                  <Mail className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Email</span>
                </a>

                <a
                  href={`tel:${staff.phone.replace(/\s+/g, '')}`}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 transition-colors text-xs font-bold flex items-center gap-1.5"
                  title={`Call ${staff.phone}`}
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Call</span>
                </a>

                <button
                  onClick={() => setSelectedStaff(staff)}
                  className="grow py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Full Profile</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* FACULTY PROFILE DETAIL MODAL */}
        {selectedStaff && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 p-6 text-white relative">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    {selectedStaff.avatarUrl ? (
                      <img
                        src={selectedStaff.avatarUrl}
                        alt={selectedStaff.fullName}
                        className="w-16 h-16 rounded-2xl object-cover object-top shadow-lg border-2 border-amber-400/50"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white font-black text-2xl flex items-center justify-center shadow-lg">
                        {selectedStaff.fullName
                          .replace(/(Prof\.|Dr\.|Pharm\.|Matron|Sanitarian|Mal\.|Engr\.)/g, '')
                          .trim()
                          .split(' ')
                          .slice(0, 2)
                          .map(n => n[0])
                          .join('')}
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] font-bold uppercase text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-400/30">
                        {selectedStaff.department}
                      </span>
                      <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                        {selectedStaff.fullName}
                      </h3>
                      <p className="text-xs text-slate-300 font-medium">
                        {selectedStaff.title}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedStaff(null)}
                    className="text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto text-xs">
                {/* Academic Biography */}
                <div className="space-y-1.5">
                  <h4 className="font-extrabold text-slate-900 text-sm">Academic Biography</h4>
                  <p className="text-slate-600 leading-relaxed text-[11px] sm:text-xs">
                    {selectedStaff.bio}
                  </p>
                </div>

                {/* Qualifications */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-slate-900 text-sm">Qualifications & Fellowships</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStaff.qualifications.map((q, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 font-bold text-[11px] border border-emerald-200"
                      >
                        {q}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Office Location & Contact Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-[11px]">
                  <div>
                    <span className="text-slate-400 block font-semibold">Office Location</span>
                    <span className="font-bold text-slate-900">{selectedStaff.officeLocation}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Consultation Hours</span>
                    <span className="font-bold text-slate-900">{selectedStaff.consultationHours}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Email Address</span>
                    <a href={`mailto:${selectedStaff.email}`} className="font-bold text-emerald-800 hover:underline">
                      {selectedStaff.email}
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Telephone Extension</span>
                    <span className="font-mono font-bold text-slate-900">{selectedStaff.phone}</span>
                  </div>
                </div>

                {/* Courses Taught */}
                <div className="space-y-1.5">
                  <h4 className="font-extrabold text-slate-900 text-sm">Assigned Courses & Modules</h4>
                  <ul className="space-y-1 text-slate-700 text-[11px]">
                    {selectedStaff.coursesTaught.map((course, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{course}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Direct Consultation / Message Form */}
                <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-3">
                  <h4 className="font-extrabold text-slate-900 text-xs">
                    Send Consultation Inquiry / Message
                  </h4>

                  {inquirySent ? (
                    <div className="p-3 bg-emerald-100 text-emerald-900 rounded-xl font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Message dispatched to {selectedStaff.fullName}'s institutional inbox.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleSendInquiry} className="space-y-2">
                      <textarea
                        rows={2}
                        required
                        placeholder={`Write your inquiry for ${selectedStaff.fullName}...`}
                        value={inquiryMessage}
                        onChange={(e) => setInquiryMessage(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs focus:ring-2 focus:ring-emerald-500"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Transmit Message</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                {selectedStaff.id === 'staff-provost-1' && onNavigate ? (
                  <button
                    onClick={() => {
                      setSelectedStaff(null);
                      onNavigate('provost_office');
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Visit Office of the School Provost & CEO</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : selectedStaff.id === 'staff-director-1' && onNavigate ? (
                  <button
                    onClick={() => {
                      setSelectedStaff(null);
                      onNavigate('director_office');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Visit Office of the School Director</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : selectedStaff.department === 'ICT & Digital Services' && onNavigate ? (
                  <button
                    onClick={() => {
                      setSelectedStaff(null);
                      onNavigate('ict-department');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Visit ICT Department & CBT Center</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div></div>
                )}
                <button
                  onClick={() => setSelectedStaff(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                >
                  Close Directory Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
