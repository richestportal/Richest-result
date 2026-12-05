import React, { useState, useEffect } from 'react';
import { Sparkles, BookOpen, Award, CheckCircle2, TrendingUp, ArrowRight, ShieldCheck, RefreshCw, Star, Info, Zap } from 'lucide-react';
import { Student, Result } from '../../types';

interface AiCourseRecommendationsProps {
  student: Student;
  results: Result[];
  onSelectCourseForRegistration?: (courseCode: string) => void;
}

interface RecommendationItem {
  courseCode: string;
  courseTitle: string;
  category: 'Elective' | 'Clinical Specialization' | 'Foundational Reinforcement' | 'Honours Track';
  relevanceScore: number;
  rationale: string;
  careerImpact: string;
  recommendedSemester: string;
}

export const AiCourseRecommendations: React.FC<AiCourseRecommendationsProps> = ({
  student,
  results,
  onSelectCourseForRegistration
}) => {
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [savedCourses, setSavedCourses] = useState<string[]>([]);
  const [enrolledNotice, setEnrolledNotice] = useState<string | null>(null);

  // Compute strong areas from results
  const strongSubjects = results
    .filter(r => r.grade === 'A' || r.grade === 'B')
    .map(r => r.courseCode);

  const weakSubjects = results
    .filter(r => r.grade === 'D' || r.grade === 'E' || r.grade === 'F')
    .map(r => r.courseCode);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/course-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: student.fullName,
          programmeName: (student as any).programme || student.programmeId || 'Nursing Science',
          currentLevel: student.level,
          cgpa: student.cgpa,
          strongSubjects: strongSubjects.length > 0 ? strongSubjects : ['Clinical Practicum', 'Pharmacology', 'Anatomy'],
          weakAreas: weakSubjects
        })
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.recommendations)) {
        setRecommendations(data.recommendations);
      }
    } catch (err) {
      console.error('Failed to load AI course recommendations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [student.id, student.cgpa]);

  const handleSaveCourse = (code: string) => {
    if (savedCourses.includes(code)) {
      setSavedCourses(savedCourses.filter(c => c !== code));
    } else {
      setSavedCourses([...savedCourses, code]);
    }
  };

  const handleApplyCourse = (course: RecommendationItem) => {
    setEnrolledNotice(`Course ${course.courseCode} added to your provisional semester study plan.`);
    if (onSelectCourseForRegistration) {
      onSelectCourseForRegistration(course.courseCode);
    }
    setTimeout(() => setEnrolledNotice(null), 4000);
  };

  const filteredRecs = selectedFilter === 'All'
    ? recommendations
    : recommendations.filter(r => r.category === selectedFilter);

  const categories = ['All', 'Clinical Specialization', 'Elective', 'Honours Track', 'Foundational Reinforcement'];

  return (
    <div id="ai-course-recommendations" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg border border-emerald-700/40">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              Gemini AI Academic Advisor
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Personalized Course & Elective Recommendations
            </h2>
            <p className="text-emerald-100/80 text-sm max-w-2xl leading-relaxed">
              Curated dynamically based on your current CGPA of <strong className="text-white font-bold">{student.cgpa.toFixed(2)}</strong>, your clinical rotation performance, and NMCN/NBTE curriculum specializations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="refresh-ai-recs-btn"
              onClick={fetchRecommendations}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm transition-all border border-white/20 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Re-analyze Transcript
            </button>
          </div>
        </div>

        {/* Dynamic Metric Bar */}
        <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-emerald-300 block text-[11px] uppercase font-semibold">Academic Standing</span>
            <span className="font-bold text-white text-sm">{student.academicStanding}</span>
          </div>
          <div>
            <span className="text-emerald-300 block text-[11px] uppercase font-semibold">Primary Pathway</span>
            <span className="font-bold text-white text-sm truncate">{((student as any).programme || student.programmeId || 'Nursing Science').split(' ')[0]} Clinical Core</span>
          </div>
          <div>
            <span className="text-emerald-300 block text-[11px] uppercase font-semibold">Elective Quota</span>
            <span className="font-bold text-white text-sm">2 Electives (6 Units)</span>
          </div>
          <div>
            <span className="text-emerald-300 block text-[11px] uppercase font-semibold">AI Match Engine</span>
            <span className="font-bold text-white text-sm flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              Gemini 3.7 Flash
            </span>
          </div>
        </div>
      </div>

      {enrolledNotice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center gap-3 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{enrolledNotice}</span>
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              id={`filter-cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setSelectedFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedFilter === cat
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 font-medium">
          Showing {filteredRecs.length} curated options
        </span>
      </div>

      {/* Recommendations Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 py-8">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse space-y-4">
              <div className="h-4 bg-slate-200 rounded-md w-1/3" />
              <div className="h-6 bg-slate-200 rounded-md w-3/4" />
              <div className="h-16 bg-slate-100 rounded-md" />
              <div className="h-8 bg-slate-200 rounded-md w-full" />
            </div>
          ))}
        </div>
      ) : filteredRecs.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
          <Info className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No courses in this category</h3>
          <p className="text-slate-500 text-xs max-w-sm mx-auto">
            Switch filters to view recommendations across other specialization areas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredRecs.map((course, idx) => {
            const isSaved = savedCourses.includes(course.courseCode);
            return (
              <div
                key={course.courseCode || idx}
                id={`rec-card-${course.courseCode.toLowerCase().replace(/\s+/g, '-')}`}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group hover:border-emerald-300"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold font-mono border border-emerald-200">
                        {course.courseCode}
                      </span>
                      <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[11px] font-semibold">
                        {course.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-bold border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{course.relevanceScore}% Match</span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug mb-2 group-hover:text-emerald-800 transition-colors">
                    {course.courseTitle}
                  </h3>

                  {/* AI Rationale */}
                  <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-700 space-y-2 mb-4 border border-slate-100">
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        <strong className="text-slate-900 font-semibold">Why recommended: </strong>
                        {course.rationale}
                      </p>
                    </div>
                    <div className="flex items-start gap-2 pt-2 border-t border-slate-200/60 text-slate-600">
                      <Award className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        <strong className="text-slate-800 font-semibold">Career Value: </strong>
                        {course.careerImpact}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-500 font-medium truncate">
                    {course.recommendedSemester}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      id={`btn-save-${course.courseCode.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={() => handleSaveCourse(course.courseCode)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {isSaved ? '★ Shortlisted' : 'Shortlist'}
                    </button>

                    <button
                      id={`btn-add-plan-${course.courseCode.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={() => handleApplyCourse(course)}
                      className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <span>Add to Plan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
