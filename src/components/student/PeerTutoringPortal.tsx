import React, { useState, useEffect } from 'react';
import { Users, Star, BookOpen, Calendar, Clock, Award, CheckCircle2, Search, Filter, Plus, ShieldCheck, MessageSquare, ArrowRight, UserCheck } from 'lucide-react';
import { Student } from '../../types';

interface PeerTutoringPortalProps {
  student: Student;
}

interface TutorProfile {
  id: string;
  studentId: string;
  fullName: string;
  matricNumber: string;
  programme: string;
  level: number;
  cgpa: number;
  specialtyCourses: string[];
  hourlyRate: string;
  rating: number;
  reviewCount: number;
  isVerifiedDistinction: boolean;
  availableDays: string[];
  bio: string;
}

export const PeerTutoringPortal: React.FC<PeerTutoringPortalProps> = ({ student }) => {
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  // Booking Modal State
  const [selectedTutor, setSelectedTutor] = useState<TutorProfile | null>(null);
  const [bookingCourse, setBookingCourse] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('4:00 PM - 5:30 PM');
  const [bookingTopic, setBookingTopic] = useState('');
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Register as Tutor Form Modal State
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [registerSpecialties, setRegisterSpecialties] = useState('');
  const [registerBio, setRegisterBio] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const fetchTutors = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/peer-tutors');
      const data = await res.json();
      if (data.success && Array.isArray(data.tutors)) {
        setTutors(data.tutors);
      }
    } catch (e) {
      console.error('Failed to load peer tutors:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTutors();
  }, []);

  const handleBookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTutor || !bookingCourse || !bookingDate) return;

    setIsSubmittingBooking(true);
    try {
      const res = await fetch('/api/peer-tutors/book-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutorId: selectedTutor.id,
          studentId: student.id,
          studentName: student.fullName,
          courseCode: bookingCourse,
          preferredDate: bookingDate,
          preferredTime: bookingTime,
          topic: bookingTopic
        })
      });
      const data = await res.json();
      if (data.success) {
        setBookingSuccessMsg(`Session booked successfully with ${selectedTutor.fullName}! Reference: ${data.booking?.bookingRef}`);
        setTimeout(() => {
          setSelectedTutor(null);
          setBookingSuccessMsg(null);
          setBookingCourse('');
          setBookingDate('');
          setBookingTopic('');
        }, 3500);
      }
    } catch (err) {
      console.error('Error booking tutor:', err);
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleRegisterAsTutor = (e: React.FormEvent) => {
    e.preventDefault();
    const newTutor: TutorProfile = {
      id: `tut-${Date.now()}`,
      studentId: student.userId || 'usr-current',
      fullName: student.fullName,
      matricNumber: student.matricNumber,
      programme: (student as any).programme || student.programmeId || 'Nursing Science',
      level: student.level,
      cgpa: student.cgpa,
      specialtyCourses: registerSpecialties.split(',').map(s => s.trim()).filter(Boolean),
      hourlyRate: 'Free / Peer Service',
      rating: 5.0,
      reviewCount: 0,
      isVerifiedDistinction: student.cgpa >= 4.5,
      availableDays: ['Mondays', 'Thursdays', 'Saturdays'],
      bio: registerBio || 'Dedicated peer mentor eager to assist classmates in mastering health sciences coursework.'
    };

    setTutors([newTutor, ...tutors]);
    setRegisterSuccess(true);
    setTimeout(() => {
      setShowRegisterModal(false);
      setRegisterSuccess(false);
    }, 2000);
  };

  const filteredTutors = tutors.filter((t) => {
    const matchesSearch =
      t.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.programme.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.specialtyCourses.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesSearch;
  });

  return (
    <div id="peer-tutoring-portal" className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-900 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg border border-teal-700/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-400/30">
              <Users className="w-3.5 h-3.5" />
              Academic Peer Tutoring Network
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Peer Tutoring & Collaborative Study Hub
            </h2>
            <p className="text-teal-100/80 text-sm max-w-xl">
              Connect with distinction senior peers for 1-on-1 bedside case reviews, pharmacology revision, anatomy dissection breakdowns, and exam prep.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-register-as-tutor"
              onClick={() => setShowRegisterModal(true)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-all flex items-center gap-2 shadow-md cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              Register as Peer Tutor
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tutor name, course code, or topic..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <span>{filteredTutors.length} Verified Peer Tutors Available</span>
        </div>
      </div>

      {/* Tutors Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map(n => (
            <div key={n} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse space-y-4">
              <div className="h-12 w-12 bg-slate-200 rounded-full" />
              <div className="h-4 bg-slate-200 rounded w-1/2" />
              <div className="h-10 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : filteredTutors.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No tutors found</h3>
          <p className="text-slate-500 text-xs">Try adjusting your search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {filteredTutors.map((tutor) => (
            <div
              key={tutor.id}
              id={`tutor-card-${tutor.id}`}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative group hover:border-emerald-300"
            >
              <div>
                {/* Header Profile */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-800 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                      {tutor.fullName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-emerald-800 transition-colors">
                        {tutor.fullName}
                      </h3>
                      <span className="text-[11px] text-slate-500 font-medium block">
                        {tutor.level}L • {tutor.programme.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  {tutor.isVerifiedDistinction && (
                    <span
                      title="Distinction Honors Standing (CGPA >= 4.50)"
                      className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-bold flex items-center gap-1 shrink-0"
                    >
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      {tutor.cgpa.toFixed(2)} CGPA
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3">
                  {tutor.bio}
                </p>

                {/* Specialty Course Chips */}
                <div className="space-y-1.5 mb-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Specialty Subjects
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {tutor.specialtyCourses.map((c, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[11px] font-mono font-semibold"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Rating & Availability */}
                <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100 text-slate-500">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    <span className="font-bold text-slate-800">{tutor.rating.toFixed(1)}</span>
                    <span>({tutor.reviewCount} sessions)</span>
                  </div>
                  <span className="font-semibold text-emerald-700">{tutor.hourlyRate}</span>
                </div>
              </div>

              {/* Book Button */}
              <button
                id={`btn-book-tutor-${tutor.id}`}
                onClick={() => {
                  setSelectedTutor(tutor);
                  setBookingCourse(tutor.specialtyCourses[0] || '');
                }}
                className="w-full py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>Book Study Session</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Book Study Session Modal */}
      {selectedTutor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Schedule Session with {selectedTutor.fullName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedTutor.programme} • {selectedTutor.cgpa.toFixed(2)} CGPA
                </p>
              </div>
              <button
                onClick={() => setSelectedTutor(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            {bookingSuccessMsg ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-sm flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <span>{bookingSuccessMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleBookSession} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Select Subject / Module
                  </label>
                  <select
                    value={bookingCourse}
                    onChange={(e) => setBookingCourse(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                  >
                    {selectedTutor.specialtyCourses.map((c, idx) => (
                      <option key={idx} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Time Slot
                    </label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                    >
                      <option value="10:00 AM - 11:30 AM">10:00 AM - 11:30 AM</option>
                      <option value="2:00 PM - 3:30 PM">2:00 PM - 3:30 PM</option>
                      <option value="4:00 PM - 5:30 PM">4:00 PM - 5:30 PM</option>
                      <option value="6:00 PM - 7:30 PM">6:00 PM - 7:30 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Specific Topic / Questions
                  </label>
                  <textarea
                    rows={2}
                    value={bookingTopic}
                    onChange={(e) => setBookingTopic(e.target.value)}
                    placeholder="e.g., Cardiac cycle calculation, ECG waveform interpretation..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-600 space-y-1">
                  <p><strong>Venue:</strong> E-Library Discussion Pod 4 or Google Meet</p>
                  <p><strong>Remuneration:</strong> Peer Volunteering (Free of Charge)</p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTutor(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingBooking}
                    className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    {isSubmittingBooking ? 'Confirming...' : 'Confirm Study Session'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Register as Tutor Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Register as an RGCHST Peer Tutor
              </h3>
              <button
                onClick={() => setShowRegisterModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            {registerSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-sm flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>You are now registered on the Peer Tutoring directory!</span>
              </div>
            ) : (
              <form onSubmit={handleRegisterAsTutor} className="space-y-3.5 text-xs">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900">
                  <p className="font-bold">Applicant Profile: {student.fullName}</p>
                  <p className="text-[11px]">Current CGPA: {student.cgpa.toFixed(2)} • {student.level}L {((student as any).programme || student.programmeId || 'Nursing Science').split(' ')[0]}</p>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Specialty Courses (comma-separated)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. NUR 101, PHA 201, ANA 102"
                    value={registerSpecialties}
                    onChange={(e) => setRegisterSpecialties(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Short Bio / Mentorship Philosophy
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe how you help peers understand difficult concepts..."
                    value={registerBio}
                    onChange={(e) => setRegisterBio(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRegisterModal(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold cursor-pointer shadow-xs"
                  >
                    Publish Tutor Profile
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
