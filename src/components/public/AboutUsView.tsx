import React from 'react';
import {
  Award,
  ShieldCheck,
  Building2,
  Users,
  Target,
  Eye,
  Heart,
  Stethoscope,
  GraduationCap,
  CheckCircle2,
  MapPin,
  Clock,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import provostPortraitImg from '../../assets/images/provost_ceo_portrait_1789390295262.jpg';
import directorPortraitImg from '../../assets/images/director_nuhu_bala_portrait_1796408695749.jpg';

interface AboutUsViewProps {
  onNavigate: (view: string) => void;
}

export const AboutUsView: React.FC<AboutUsViewProps> = ({ onNavigate }) => {
  const principalOfficers: Array<{
    name: string;
    title: string;
    qualification: string;
    image: string;
    bio: string;
    isProvost?: boolean;
    isDirector?: boolean;
  }> = [
    {
      name: 'Mal. Ismail Abdulrasheed',
      title: 'School Provost & Chief Executive Officer',
      qualification: 'B.Sc, M.Sc (Epidemiology), FWACN, F.IHA',
      image: provostPortraitImg,
      bio: 'Visionary higher education executive and provost spearheading health sciences excellence, modern clinical simulation, and institutional advancement at RGCHST Kano.',
      isProvost: true
    },
    {
      name: 'Eng. Nuhu Bala',
      title: 'School Director',
      qualification: 'B.Eng, M.Eng, COREN Registered, MNSE',
      image: directorPortraitImg,
      bio: 'Chartered engineer and institutional director overseeing campus infrastructure masterplanning, clinical laboratory engineering, solar power utilities, and NBTE facility standards.',
      isDirector: true
    },
    {
      name: 'Mal. Abubakar Sadiq Umar',
      title: 'Registrar & Secretary to Governing Council',
      qualification: 'BA, MPA, MNIM',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
      bio: 'Seasoned higher education administrator guiding admissions, student records, board governance, and statutory regulatory compliance.',
      isProvost: false
    },
    {
      name: 'Hajiya Maryam Garba Kano',
      title: 'Bursar & Head of Financial Services',
      qualification: 'BSc (Accounting), MBA, FCNA',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
      bio: 'Fellow of the Association of National Accountants of Nigeria (ANAN) overseeing institutional budgeting, fee administration, and fiscal audit integrity.'
    },
    {
      name: 'Dr. Garba Shehu Rano',
      title: 'Director of Academic Planning & Examinations',
      qualification: 'FMLSCN, MSc, PhD (Pathology)',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
      bio: 'Distinguished medical laboratory scientist and curriculum planning expert managing standardized CBT and OSCE examinations.'
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 rounded-2xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" /> About RGCHST Kano
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Pioneering Health Education & Clinical Rigor in Kano State
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Established with an unyielding mandate to address critical healthcare workforce shortages across Northern Nigeria and beyond through accredited, technologically advanced, and clinically grounded health sciences education.
            </p>
          </div>
        </div>

        {/* Vision, Mission & Core Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">Our Vision</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              To be a premier, internationally recognized centre of excellence in Nursing, Midwifery, Community Health, and Allied Health Sciences education, producing morally sound, globally competitive, and clinically exceptional healthcare practitioners.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">Our Mission</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              To provide top-tier academic teaching, intensive hospital bedside training, and innovative health research that empowers students with uncompromised professional competence, empathy, and ethical devotion to patient care and community wellness.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">Core Values</h2>
            <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <li className="flex items-center gap-2 font-medium text-slate-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Excellence & Precision in Practice
              </li>
              <li className="flex items-center gap-2 font-medium text-slate-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Compassion & Patient Dignity
              </li>
              <li className="flex items-center gap-2 font-medium text-slate-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Integrity & Professional Ethics
              </li>
              <li className="flex items-center gap-2 font-medium text-slate-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Community Service & Equity
              </li>
            </ul>
          </div>
        </div>

        {/* Leadership & Principal Officers */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Institutional Governance
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              College Principal Officers & Management
            </h2>
            <p className="text-xs text-slate-600">
              Guided by distinguished clinical professors, certified healthcare fellows, and dedicated academic administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {principalOfficers.map((officer, i) => (
              <div
                key={i}
                className={`bg-white rounded-xl overflow-hidden border ${
                  officer.isProvost
                    ? 'border-2 border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                    : officer.isDirector
                    ? 'border-2 border-emerald-600 ring-2 ring-emerald-500/15 shadow-md'
                    : 'border-slate-200 shadow-xs'
                } hover:shadow-md transition-all text-center p-6 space-y-3 relative flex flex-col justify-between`}
              >
                {officer.isProvost && (
                  <div className="absolute top-0 right-0 bg-amber-600 text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-bl-md">
                    Chief Executive
                  </div>
                )}
                {officer.isDirector && (
                  <div className="absolute top-0 right-0 bg-emerald-700 text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-bl-md">
                    School Director
                  </div>
                )}
                <div className="space-y-3">
                  <img
                    src={officer.image}
                    alt={officer.name}
                    className={`w-24 h-24 rounded-full object-cover object-top mx-auto border-2 ${
                      officer.isProvost
                        ? 'border-amber-500 ring-2 ring-amber-200'
                        : officer.isDirector
                        ? 'border-emerald-600 ring-2 ring-emerald-200'
                        : 'border-emerald-500/40'
                    } shadow-sm`}
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{officer.name}</h3>
                    <p className="text-[11px] font-bold text-emerald-700 mt-0.5">{officer.title}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{officer.qualification}</p>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed text-left line-clamp-3 pt-2 border-t border-slate-100">
                    {officer.bio}
                  </p>
                </div>
                {officer.isProvost && (
                  <button
                    onClick={() => onNavigate('provost_office')}
                    className="w-full mt-2 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Office of the Provost</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {officer.isDirector && (
                  <button
                    onClick={() => onNavigate('director_office')}
                    className="w-full mt-2 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Office of the School Director</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Accreditation Bodies Showcase */}
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold text-slate-900">Statutory Regulatory Accreditations</h2>
            <p className="text-xs text-slate-600 mt-1">
              Rikiya Gerawa College operates under full accreditation and statutory approvals from federal professional health regulatory bodies.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Award className="w-5 h-5 text-emerald-600" />
                <span>NMCN Accreditation</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Nursing and Midwifery Council of Nigeria statutory accreditation for the National Diploma in Nursing Science and Basic Midwifery.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Award className="w-5 h-5 text-teal-600" />
                <span>CHPRBN Certification</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Community Health Practitioners Registration Board of Nigeria approval for Community Health Extension Workers (CHEW) training.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Award className="w-5 h-5 text-sky-600" />
                <span>MLSCN Recognition</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                Medical Laboratory Science Council of Nigeria certified diagnostic demonstration laboratories and curricula.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
