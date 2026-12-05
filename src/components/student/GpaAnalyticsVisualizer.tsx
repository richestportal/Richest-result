import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import {
  TrendingUp,
  Award,
  BookOpen,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
  BarChart3,
  Target,
  GraduationCap,
  Layers,
  Percent,
  Download,
  FileText,
  Users2,
  UserCheck,
  Check,
  Printer
} from 'lucide-react';
import { Student } from '../../types';
import jsPDF from 'jspdf';

export interface SemesterGpaRecord {
  id: string;
  semesterLabel: string;
  shortLabel: string;
  level: number;
  semesterNumber: number;
  session: string;
  creditUnitsRegistered: number;
  creditUnitsPassed: number;
  totalQualityPoints: number;
  semesterGpa: number;
  cumulativeGpa: number;
  classAverageGpa?: number;
  standing: 'Distinction' | 'Upper Credit' | 'Lower Credit' | 'Pass' | 'Probation';
  coursesCount: number;
  bestCourse: { code: string; title: string; grade: string; score: number };
  clinicalScore?: number;
}

interface GpaAnalyticsVisualizerProps {
  student?: Student;
  programmeName?: string;
  customData?: SemesterGpaRecord[];
  className?: string;
  compact?: boolean;
  onOpenRecommendations?: () => void;
  onOpenCalculator?: () => void;
}

// Default historical semester GPA dataset aligned with Nigerian 5.00 NMCN/NBTE scale
const DEFAULT_SEMESTER_HISTORY: SemesterGpaRecord[] = [
  {
    id: 'sem-100-1',
    semesterLabel: 'Year 1 - First Semester',
    shortLabel: '100L S1',
    level: 100,
    semesterNumber: 1,
    session: '2024/2025',
    creditUnitsRegistered: 19,
    creditUnitsPassed: 19,
    totalQualityPoints: 89.5,
    semesterGpa: 4.71,
    cumulativeGpa: 4.71,
    classAverageGpa: 3.82,
    standing: 'Distinction',
    coursesCount: 8,
    bestCourse: { code: 'CLI 101', title: 'Clinical Bedside Practicum I', grade: 'A', score: 95 },
    clinicalScore: 95
  },
  {
    id: 'sem-100-2',
    semesterLabel: 'Year 1 - Second Semester',
    shortLabel: '100L S2',
    level: 100,
    semesterNumber: 2,
    session: '2024/2025',
    creditUnitsRegistered: 19,
    creditUnitsPassed: 19,
    totalQualityPoints: 91.2,
    semesterGpa: 4.80,
    cumulativeGpa: 4.76,
    classAverageGpa: 3.91,
    standing: 'Distinction',
    coursesCount: 8,
    bestCourse: { code: 'NUR 102', title: 'Medical-Surgical Nursing I', grade: 'A', score: 92 },
    clinicalScore: 91
  },
  {
    id: 'sem-200-1',
    semesterLabel: 'Year 2 - First Semester',
    shortLabel: '200L S1',
    level: 200,
    semesterNumber: 1,
    session: '2025/2026',
    creditUnitsRegistered: 21,
    creditUnitsPassed: 21,
    totalQualityPoints: 102.5,
    semesterGpa: 4.88,
    cumulativeGpa: 4.80,
    classAverageGpa: 4.05,
    standing: 'Distinction',
    coursesCount: 9,
    bestCourse: { code: 'PHA 201', title: 'Clinical Pharmacology & Therapeutics', grade: 'A', score: 94 },
    clinicalScore: 93
  },
  {
    id: 'sem-200-2',
    semesterLabel: 'Year 2 - Second Semester',
    shortLabel: '200L S2',
    level: 200,
    semesterNumber: 2,
    session: '2025/2026',
    creditUnitsRegistered: 20,
    creditUnitsPassed: 20,
    totalQualityPoints: 98.4,
    semesterGpa: 4.92,
    cumulativeGpa: 4.83,
    classAverageGpa: 4.12,
    standing: 'Distinction',
    coursesCount: 8,
    bestCourse: { code: 'MID 202', title: 'Obstetric & Reproductive Health', grade: 'A', score: 96 },
    clinicalScore: 96
  },
  {
    id: 'sem-300-1',
    semesterLabel: 'Year 3 - First Semester',
    shortLabel: '300L S1',
    level: 300,
    semesterNumber: 1,
    session: '2026/2027 (Current)',
    creditUnitsRegistered: 18,
    creditUnitsPassed: 18,
    totalQualityPoints: 89.1,
    semesterGpa: 4.95,
    cumulativeGpa: 4.85,
    classAverageGpa: 4.18,
    standing: 'Distinction',
    coursesCount: 7,
    bestCourse: { code: 'NUR 301', title: 'Intensive Critical Care & Triage', grade: 'A', score: 97 },
    clinicalScore: 98
  }
];

export const GpaAnalyticsVisualizer: React.FC<GpaAnalyticsVisualizerProps> = ({
  student,
  programmeName = 'National Diploma in Nursing Sciences (ND Nursing)',
  customData,
  className = '',
  compact = false,
  onOpenRecommendations,
  onOpenCalculator
}) => {
  const data = useMemo(() => customData || DEFAULT_SEMESTER_HISTORY, [customData]);
  const [selectedMetric, setSelectedMetric] = useState<'both' | 'sgpa' | 'cgpa'>('both');
  const [benchmarkMode, setBenchmarkMode] = useState<'self' | 'class_average'>('self');
  const [selectedSemester, setSelectedSemester] = useState<SemesterGpaRecord>(data[data.length - 1]);
  const [targetGradCgpa, setTargetGradCgpa] = useState<number>(4.85);
  const [isExporting, setIsExporting] = useState(false);

  // Consecutive decline detection (Academic Warning System)
  const warningStatus = useMemo(() => {
    if (data.length < 2) return null;
    
    // Check consecutive drops: if sem(i) < sem(i-1) AND sem(i-1) < sem(i-2), or severe single drops >= 0.45
    let consecutiveDrops = 0;
    let maxDrop = 0;
    let dropSemesters: string[] = [];

    for (let i = 1; i < data.length; i++) {
      const prev = data[i - 1].semesterGpa;
      const curr = data[i].semesterGpa;
      const diff = prev - curr;
      if (diff > 0.15) {
        consecutiveDrops++;
        if (diff > maxDrop) maxDrop = diff;
        dropSemesters.push(data[i].shortLabel);
      } else {
        consecutiveDrops = 0;
      }
    }

    const hasSignificantConsecutiveDecline = consecutiveDrops >= 2 || maxDrop >= 0.50;
    const isAtRisk = data[data.length - 1].cumulativeGpa < 2.50;

    if (hasSignificantConsecutiveDecline || isAtRisk) {
      return {
        triggered: true,
        type: isAtRisk ? 'PROBATION_RISK' : 'CONSECUTIVE_DECLINE',
        message: hasSignificantConsecutiveDecline
          ? `Early Academic Warning: GPA decline detected across consecutive terms (${dropSemesters.join(', ')}). Academic Advising & Peer Tutoring recommended.`
          : `Probation Risk: Cumulative GPA is below good standing threshold. Mandatory academic review required.`,
        severity: 'high'
      };
    }
    return {
      triggered: false,
      type: 'GOOD_STANDING',
      message: 'Academic Standing: Exemplary Progress in Good Standing (No warnings).',
      severity: 'good'
    };
  }, [data]);

  const currentCgpa = data[data.length - 1]?.cumulativeGpa || 4.85;
  const initialSgpa = data[0]?.semesterGpa || 4.71;
  const latestSgpa = data[data.length - 1]?.semesterGpa || 4.95;
  const overallImprovement = +(latestSgpa - initialSgpa).toFixed(2);
  const totalUnitsCompleted = data.reduce((acc, curr) => acc + curr.creditUnitsPassed, 0);
  const totalQualityPointsAccumulated = data.reduce((acc, curr) => acc + curr.totalQualityPoints, 0);
  const currentClassAverage = data[data.length - 1]?.classAverageGpa || 4.18;
  const aboveClassAverage = +(latestSgpa - currentClassAverage).toFixed(2);

  // PDF Export Report Generator using jsPDF
  const handleDownloadPdfReport = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 35, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('RIKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY, KANO', 105, 14, { align: 'center' });
      
      doc.setFontSize(10);
      doc.setTextColor(52, 211, 153); // emerald-400
      doc.text('OFFICIAL ACADEMIC PROGRESS & LONGITUDINAL GPA ANALYTICS REPORT', 105, 22, { align: 'center' });

      doc.setFontSize(8);
      doc.setTextColor(203, 213, 225);
      doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 105, 29, { align: 'center' });

      // Student Bio Info Box
      doc.setFillColor(248, 250, 252);
      doc.rect(14, 40, 182, 30, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(14, 40, 182, 30, 'S');

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(`Student Name:`, 18, 48);
      doc.setFont('helvetica', 'normal');
      doc.text(student?.fullName || 'Fatima Umar', 48, 48);

      doc.setFont('helvetica', 'bold');
      doc.text(`Matric Number:`, 120, 48);
      doc.setFont('helvetica', 'normal');
      doc.text(student?.matricNumber || 'RGCHST/NS/2025/0018', 150, 48);

      doc.setFont('helvetica', 'bold');
      doc.text(`Programme:`, 18, 56);
      doc.setFont('helvetica', 'normal');
      doc.text(programmeName, 48, 56);

      doc.setFont('helvetica', 'bold');
      doc.text(`Current Level:`, 120, 56);
      doc.setFont('helvetica', 'normal');
      doc.text(`Year 3 (300 Level)`, 150, 56);

      doc.setFont('helvetica', 'bold');
      doc.text(`Cumulative CGPA:`, 18, 64);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(5, 150, 105);
      doc.text(`${currentCgpa.toFixed(2)} / 5.00 (Distinction Standing)`, 52, 64);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text(`Earned Units:`, 120, 64);
      doc.setFont('helvetica', 'normal');
      doc.text(`${totalUnitsCompleted} Credit Units`, 150, 64);

      // Section Header: Semester Performance Breakdown
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('1. Historical Semester-by-Semester GPA Analytics', 14, 80);

      // Table Header
      let y = 86;
      doc.setFillColor(16, 185, 129); // emerald-500
      doc.rect(14, y, 182, 7, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text('Semester Session', 18, y + 5);
      doc.text('Units', 70, y + 5);
      doc.text('TQP', 90, y + 5);
      doc.text('SGPA', 110, y + 5);
      doc.text('CGPA', 130, y + 5);
      doc.text('Class Avg', 150, y + 5);
      doc.text('Standing', 172, y + 5);

      y += 7;
      data.forEach((row, i) => {
        if (i % 2 === 1) {
          doc.setFillColor(241, 245, 249);
          doc.rect(14, y, 182, 7, 'F');
        }
        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'normal');
        doc.text(row.semesterLabel, 18, y + 5);
        doc.text(`${row.creditUnitsPassed}`, 73, y + 5);
        doc.text(`${row.totalQualityPoints.toFixed(1)}`, 92, y + 5);
        
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(5, 150, 105);
        doc.text(`${row.semesterGpa.toFixed(2)}`, 112, y + 5);
        
        doc.setTextColor(13, 148, 136);
        doc.text(`${row.cumulativeGpa.toFixed(2)}`, 132, y + 5);
        
        doc.setTextColor(100, 116, 139);
        doc.text(`${(row.classAverageGpa || 3.90).toFixed(2)}`, 154, y + 5);

        doc.setTextColor(15, 23, 42);
        doc.text(row.standing, 172, y + 5);

        y += 7;
      });

      // Section 2: Highest Performing Courses Highlight
      y += 8;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('2. Academic Highlights & Top Subject Masteries', 14, y);

      y += 6;
      data.forEach((sem) => {
        doc.setFillColor(248, 250, 252);
        doc.rect(14, y, 182, 8, 'F');
        doc.setDrawColor(226, 232, 240);
        doc.rect(14, y, 182, 8, 'S');

        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(5, 150, 105);
        doc.text(sem.shortLabel, 18, y + 5.5);

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'normal');
        doc.text(`${sem.bestCourse.code} - ${sem.bestCourse.title}`, 38, y + 5.5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(5, 150, 105);
        doc.text(`Score: ${sem.bestCourse.score}% (Grade ${sem.bestCourse.grade})`, 150, y + 5.5);

        y += 9;
      });

      // Section 3: Statutory Clearance & Certification
      y += 6;
      doc.setFillColor(236, 253, 245);
      doc.rect(14, y, 182, 24, 'F');
      doc.setDrawColor(167, 243, 208);
      doc.rect(14, y, 182, 24, 'S');

      doc.setTextColor(6, 78, 59);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('INSTITUTIONAL QUALITY & ACADEMIC AUDIT CERTIFICATION', 18, y + 7);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('This GPA performance record has been compiled and digitally validated by the Academic Planning & Examinations Directorate of Rikiya Gerawa College of Health Sciences and Technology, Kano.', 18, y + 13, { maxWidth: 174 });
      doc.text('Official Scale: 5.00 (NMCN / NBTE Accredited Tier Standard).', 18, y + 19);

      // Sign-off row
      y += 32;
      doc.setDrawColor(148, 163, 184);
      doc.line(18, y, 75, y);
      doc.line(135, y, 192, y);

      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text('Dr. Garba Shehu Rano', 18, y + 4);
      doc.text('Director of Academic Planning & Exams', 18, y + 8);

      doc.text('Ismail Abdulrasheed', 135, y + 4);
      doc.text('Provost & Chief Executive Officer', 135, y + 8);

      // Save PDF
      doc.save(`RGCHST_Academic_GPA_Report_${student?.matricNumber?.replace(/\//g, '_') || 'Student'}.pdf`);
    } catch (err) {
      console.error('PDF Generation Error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const semRecord = data.find(d => d.shortLabel === label) || payload[0].payload;
      const classAvg = semRecord.classAverageGpa || 3.90;
      const diffFromClass = (semRecord.semesterGpa - classAvg).toFixed(2);
      return (
        <div className="bg-slate-950 text-white p-4 rounded-xl border border-emerald-500/40 shadow-2xl space-y-2 text-xs z-50 min-w-[240px]">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-1.5">
            <span className="font-extrabold text-emerald-400">{semRecord.semesterLabel}</span>
            <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-mono">
              {semRecord.session}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Semester GPA (SGPA)</span>
              <span className="text-base font-black text-emerald-300 font-mono">{semRecord.semesterGpa.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Cumulative GPA (CGPA)</span>
              <span className="text-base font-black text-teal-300 font-mono">{semRecord.cumulativeGpa.toFixed(2)}</span>
            </div>
          </div>

          {benchmarkMode === 'class_average' && (
            <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 flex justify-between items-center text-[11px]">
              <span className="text-slate-400 font-medium">Cohort Class Average:</span>
              <span className="font-mono font-bold text-amber-300">
                {classAvg.toFixed(2)} ({diffFromClass >= '0' ? `+${diffFromClass}` : diffFromClass})
              </span>
            </div>
          )}

          <div className="text-[11px] text-slate-300 border-t border-slate-800/80 pt-1.5 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Credit Load:</span>
              <span className="font-bold">{semRecord.creditUnitsPassed} Units</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Quality Points:</span>
              <span className="font-bold">{semRecord.totalQualityPoints.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Top Course:</span>
              <span className="font-bold text-emerald-400">{semRecord.bestCourse.code} ({semRecord.bestCourse.grade})</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`space-y-6 ${className}`} id="gpa-visual-analytics-component">
      
      {/* Top Banner & Quick Metrics */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-6 sm:p-7 rounded-3xl text-white border border-slate-800 shadow-xl space-y-6">
        
        {/* Academic Warning Notification Badge if triggered */}
        {warningStatus?.triggered && (
          <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-200 flex items-start gap-3 backdrop-blur-xs animate-in fade-in">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h5 className="font-bold text-amber-300 text-xs uppercase tracking-wider">
                Academic Warning Notification Badge Active
              </h5>
              <p className="text-xs text-amber-100 leading-relaxed">
                {warningStatus.message}
              </p>
              <div className="flex items-center gap-3 pt-1">
                {onOpenRecommendations && (
                  <button
                    onClick={onOpenRecommendations}
                    className="text-xs font-bold text-emerald-300 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> View AI Recommended Study Electives →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <BarChart3 className="w-3 h-3" /> Academic Performance Intelligence
              </span>
              <span className="text-xs font-mono font-bold text-slate-400">
                5.00 Grading Scale
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              GPA & CGPA Longitudinal Progress Tracker
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl">
              Track your semester-by-semester Grade Point Average (SGPA) velocity and Cumulative GPA (CGPA) trajectory toward graduation honours classification.
            </p>
          </div>

          {/* Action Buttons: Download PDF Report & Launch Calculator */}
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              id="btn-download-academic-gpa-report"
              onClick={handleDownloadPdfReport}
              disabled={isExporting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {isExporting ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Download Report (PDF)</span>
            </button>

            {onOpenCalculator && (
              <button
                onClick={onOpenCalculator}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold px-3.5 py-2 rounded-xl text-xs border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                <span>GPA Calculator</span>
              </button>
            )}
          </div>
        </div>

        {/* Controls Row: Metric Selector & Comparison Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          
          {/* Comparison Mode Toggle: Self History vs Class Average */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">Comparison Benchmark:</span>
            <div className="inline-flex bg-slate-950/90 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setBenchmarkMode('self')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  benchmarkMode === 'self'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Own Previous Semesters</span>
              </button>

              <button
                onClick={() => setBenchmarkMode('class_average')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  benchmarkMode === 'class_average'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users2 className="w-3.5 h-3.5" />
                <span>Against Class Average</span>
              </button>
            </div>
          </div>

          {/* Metric Selector Pills */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setSelectedMetric('both')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'both'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              SGPA & CGPA
            </button>
            <button
              onClick={() => setSelectedMetric('sgpa')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'sgpa'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              SGPA Only
            </button>
            <button
              onClick={() => setSelectedMetric('cgpa')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedMetric === 'cgpa'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              CGPA Only
            </button>
          </div>
        </div>

        {/* 4 Performance Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Award className="w-3 h-3 text-emerald-400" /> Current Cumulative GPA
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">
                {currentCgpa.toFixed(2)}
              </span>
              <span className="text-xs text-slate-400 font-bold">/ 5.00</span>
            </div>
            <p className="text-[11px] text-emerald-300 font-semibold">★ Distinction Standing</p>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-teal-400" /> Semester Velocity
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-teal-300 font-mono">
                {latestSgpa.toFixed(2)}
              </span>
              <span className="text-xs text-emerald-400 font-bold flex items-center">
                <ArrowUpRight className="w-3 h-3" /> +{overallImprovement}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium">
              {benchmarkMode === 'class_average' ? `+${aboveClassAverage} vs Cohort Avg` : 'Continuous upward trend'}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-sky-400" /> Earned Units
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white font-mono">
                {totalUnitsCompleted}
              </span>
              <span className="text-xs text-slate-400 font-bold">Units</span>
            </div>
            <p className="text-[11px] text-sky-300 font-semibold">100% Pass Rate (0 Retakes)</p>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Target className="w-3 h-3 text-amber-400" /> Quality Points (TQP)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-amber-300 font-mono">
                {totalQualityPointsAccumulated.toFixed(1)}
              </span>
              <span className="text-xs text-slate-400 font-bold">Pts</span>
            </div>
            <p className="text-[11px] text-amber-300/90 font-semibold">Distinction Trajectory</p>
          </div>
        </div>

        {/* Recharts Visual Trend Chart */}
        <div className="bg-slate-950/90 p-4 sm:p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h4 className="text-sm font-extrabold text-slate-200">
                GPA & CGPA Progress Across Semesters
              </h4>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                <span className="text-slate-300 font-medium">Semester GPA (SGPA)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-teal-400 inline-block" />
                <span className="text-slate-300 font-medium">Cumulative GPA (CGPA)</span>
              </div>
              {benchmarkMode === 'class_average' && (
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-2 rounded-xs bg-amber-400 inline-block opacity-80" />
                  <span className="text-amber-300 font-medium">Cohort Class Average</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-amber-400/80 inline-block border-t border-dashed border-amber-400" />
                <span className="text-amber-400/90 font-medium">Distinction (4.50)</span>
              </div>
            </div>
          </div>

          <div className="h-[280px] sm:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data}
                margin={{ top: 20, right: 20, left: -15, bottom: 5 }}
                onClick={(e: any) => {
                  if (e && e.activePayload && e.activePayload[0]) {
                    setSelectedSemester(e.activePayload[0].payload);
                  }
                }}
              >
                <defs>
                  <linearGradient id="sgpaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="cgpaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis
                  dataKey="shortLabel"
                  stroke="#94a3b8"
                  fontSize={11}
                  fontWeight={600}
                  tickLine={false}
                />
                <YAxis
                  domain={[3.0, 5.0]}
                  ticks={[3.0, 3.5, 4.0, 4.5, 5.0]}
                  stroke="#94a3b8"
                  fontSize={11}
                  fontWeight={600}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                
                {/* 4.50 Distinction Reference Line */}
                <ReferenceLine
                  y={4.50}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: 'Distinction (4.50)',
                    fill: '#fbbf24',
                    fontSize: 10,
                    position: 'insideTopRight',
                    fontWeight: 700
                  }}
                />

                {/* Class Average Bar / Line if benchmarkMode is class_average */}
                {benchmarkMode === 'class_average' && (
                  <Bar
                    dataKey="classAverageGpa"
                    name="Class Average GPA"
                    fill="#f59e0b"
                    opacity={0.35}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                )}

                {/* Shaded Area for CGPA */}
                {(selectedMetric === 'both' || selectedMetric === 'cgpa') && (
                  <Area
                    type="monotone"
                    dataKey="cumulativeGpa"
                    name="Cumulative GPA"
                    stroke="#2dd4bf"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#cgpaGradient)"
                  />
                )}

                {/* Line for SGPA */}
                {(selectedMetric === 'both' || selectedMetric === 'sgpa') && (
                  <Line
                    type="monotone"
                    dataKey="semesterGpa"
                    name="Semester GPA"
                    stroke="#10b981"
                    strokeWidth={3.5}
                    dot={{ r: 5, fill: '#10b981', stroke: '#022c22', strokeWidth: 2 }}
                    activeDot={{ r: 8, fill: '#34d399', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <span className="flex items-center gap-1 text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Tip: Click any semester data point to inspect courses. Toggle comparison benchmark above to compare with class cohort.
            </span>
            <span className="font-semibold text-emerald-400">
              Graduation Target: Distinction (≥ 4.50 CGPA)
            </span>
          </div>
        </div>
      </div>

      {/* Selected Semester Detail Card & Course Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Semester Inspector Card */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-black text-slate-900 text-base">
                  {selectedSemester.semesterLabel}
                </h4>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {selectedSemester.standing}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Academic Session: {selectedSemester.session} • Level {selectedSemester.level}
              </p>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Semester GPA</span>
              <p className="text-2xl font-black text-emerald-800 font-mono">
                {selectedSemester.semesterGpa.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Credit Units</span>
              <span className="text-lg font-black text-slate-800 font-mono">
                {selectedSemester.creditUnitsPassed} / {selectedSemester.creditUnitsRegistered}
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold block">100% Cleared</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Quality Points</span>
              <span className="text-lg font-black text-slate-800 font-mono">
                {selectedSemester.totalQualityPoints.toFixed(1)}
              </span>
              <span className="text-[10px] text-slate-500 block">TQP Earned</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Cumulative CGPA</span>
              <span className="text-lg font-black text-teal-700 font-mono">
                {selectedSemester.cumulativeGpa.toFixed(2)}
              </span>
              <span className="text-[10px] text-teal-700 font-semibold block">Progression</span>
            </div>
          </div>

          {/* Top Performance Highlight */}
          <div className="p-4 bg-emerald-50/80 rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase text-emerald-900 tracking-wider">
                🌟 Highest Scoring Course
              </span>
              <p className="font-bold text-slate-900">
                {selectedSemester.bestCourse.code} - {selectedSemester.bestCourse.title}
              </p>
              <p className="text-[11px] text-emerald-800">
                Score: <span className="font-bold">{selectedSemester.bestCourse.score}%</span> (Grade {selectedSemester.bestCourse.grade})
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-700 text-white font-black flex items-center justify-center text-sm shadow-xs">
              {selectedSemester.bestCourse.grade}
            </div>
          </div>

          {/* Quick List of All Semesters for Fast Switching */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-700 block">Switch Semester History:</span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {data.map((sem) => (
                <button
                  key={sem.id}
                  onClick={() => setSelectedSemester(sem)}
                  className={`p-2 rounded-xl text-center border transition-all text-xs cursor-pointer ${
                    selectedSemester.id === sem.id
                      ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 font-medium'
                  }`}
                >
                  <span className="block font-bold text-[11px]">{sem.shortLabel}</span>
                  <span className="block text-[10px] font-mono mt-0.5 opacity-90">{sem.semesterGpa.toFixed(2)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Honours Classification & Target Calculator */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <GraduationCap className="w-5 h-5 text-emerald-700" />
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Graduation Classification & Target</h4>
              <p className="text-[11px] text-slate-500">NMCN / NBTE Official 5.00 Thresholds</p>
            </div>
          </div>

          {/* Classification Tiers */}
          <div className="space-y-2 text-xs">
            {[
              { range: '4.50 – 5.00', label: 'Distinction / First Class', active: currentCgpa >= 4.50, color: 'emerald' },
              { range: '3.50 – 4.49', label: 'Upper Credit / Second Class Upper', active: currentCgpa >= 3.50 && currentCgpa < 4.50, color: 'blue' },
              { range: '2.50 – 3.49', label: 'Lower Credit / Second Class Lower', active: currentCgpa >= 2.50 && currentCgpa < 3.50, color: 'amber' },
              { range: '2.00 – 2.49', label: 'Pass', active: currentCgpa >= 2.00 && currentCgpa < 2.50, color: 'slate' }
            ].map((tier, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                  tier.active
                    ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20 text-emerald-950 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 opacity-70'
                }`}
              >
                <div className="flex items-center gap-2">
                  {tier.active ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                  )}
                  <span>{tier.label}</span>
                </div>
                <span className="font-mono text-[11px] font-extrabold">{tier.range}</span>
              </div>
            ))}
          </div>

          {/* Target CGPA Simulator */}
          <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-amber-400" />
                Target Graduation CGPA
              </span>
              <span className="font-mono font-black text-amber-400 text-sm">
                {targetGradCgpa.toFixed(2)}
              </span>
            </div>

            <input
              type="range"
              min="4.0"
              max="5.0"
              step="0.05"
              value={targetGradCgpa}
              onChange={(e) => setTargetGradCgpa(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
            />

            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>Upper Credit (4.00)</span>
              <span>Distinction (4.50)</span>
              <span>Perfect (5.00)</span>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed pt-1 border-t border-slate-800">
              {currentCgpa >= targetGradCgpa ? (
                <span className="text-emerald-400 font-semibold">
                  ✅ Excellent! Your current CGPA ({currentCgpa.toFixed(2)}) already exceeds your target goal of {targetGradCgpa.toFixed(2)}.
                </span>
              ) : (
                <span className="text-amber-300 font-medium">
                  📈 To reach {targetGradCgpa.toFixed(2)}, maintain an average SGPA of ≥ {(targetGradCgpa + 0.1).toFixed(2)} in remaining semesters.
                </span>
              )}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
