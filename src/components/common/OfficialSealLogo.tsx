import React from 'react';

interface OfficialSealLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showBorder?: boolean;
}

export const OfficialSealLogo: React.FC<OfficialSealLogoProps> = ({
  className = '',
  size = 'md',
  showText = false,
  showBorder = true
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
    xl: 'w-32 h-32'
  };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Authentic High-Fidelity Vector Representation of Official College Seal */}
      <div className={`relative ${sizeMap[size]} shrink-0 select-none group`}>
        <svg
          viewBox="0 0 400 400"
          className="w-full h-full drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        >
          {/* Outer Ring Circle with Deep Navy Blue */}
          <circle cx="200" cy="180" r="160" fill="#0f172a" stroke="#1e3a8a" strokeWidth="8" />
          <circle cx="200" cy="180" r="150" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
          
          {/* Mottled Cyan / Turquoise Inner Background Circle */}
          <defs>
            <radialGradient id="sealBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="70%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#38bdf8" />
            </radialGradient>
            <pattern id="stipple" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#0284c7" opacity="0.35" />
              <circle cx="6" cy="6" r="1" fill="#0369a1" opacity="0.35" />
            </pattern>
            <path
              id="topTextArc"
              d="M 60,180 A 140,140 0 1,1 340,180"
              fill="none"
            />
            <path
              id="bottomTextArc"
              d="M 340,180 A 140,140 0 0,1 60,180"
              fill="none"
            />
          </defs>

          {/* Background patterned circle */}
          <circle cx="200" cy="180" r="120" fill="url(#sealBg)" stroke="#0c4a6e" strokeWidth="3" />
          <circle cx="200" cy="180" r="120" fill="url(#stipple)" opacity="0.6" />

          {/* Curved Text in Outer Ring */}
          <text fontSize="14" fontWeight="900" fill="#0f172a" letterSpacing="2.5" textAnchor="middle">
            <textPath href="#topTextArc" startOffset="50%">
              RICHEST GERAWA COLLEGE OF HEALTH SCIENCE AND TECHNOLOGY
            </textPath>
          </text>
          
          <text fontSize="15" fontWeight="900" fill="#0f172a" letterSpacing="3.5" textAnchor="middle">
            <textPath href="#bottomTextArc" startOffset="50%">
              • KANO STATE •
            </textPath>
          </text>

          {/* Center Graphic: Syringe (Center Vertical) */}
          <g id="syringe" transform="translate(192, 90)">
            {/* Plunger top */}
            <rect x="2" y="0" width="12" height="4" fill="#64748b" rx="1" />
            <rect x="7" y="4" width="2" height="15" fill="#94a3b8" />
            {/* Barrel flange */}
            <rect x="-3" y="19" width="22" height="4" fill="#334155" rx="1" />
            {/* Barrel */}
            <rect x="0" y="23" width="16" height="45" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" rx="1" />
            {/* Fluid level */}
            <rect x="1.5" y="32" width="13" height="34" fill="#0284c7" opacity="0.6" />
            {/* Measurement lines */}
            <line x1="10" y1="28" x2="15" y2="28" stroke="#0f172a" strokeWidth="1" />
            <line x1="8" y1="35" x2="15" y2="35" stroke="#0f172a" strokeWidth="1" />
            <line x1="10" y1="42" x2="15" y2="42" stroke="#0f172a" strokeWidth="1" />
            <line x1="8" y1="49" x2="15" y2="49" stroke="#0f172a" strokeWidth="1" />
            <line x1="10" y1="56" x2="15" y2="56" stroke="#0f172a" strokeWidth="1" />
            {/* Needle hub & Needle */}
            <polygon points="5,68 11,68 9,75 7,75" fill="#475569" />
            <line x1="8" y1="75" x2="8" y2="92" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* Left Graphic: Stethoscope */}
          <g id="stethoscope" transform="translate(125, 105) scale(0.75)">
            {/* Eartips */}
            <circle cx="15" cy="15" r="4" fill="#1e293b" />
            <circle cx="55" cy="15" r="4" fill="#1e293b" />
            {/* Binaural metal tubes */}
            <path d="M 15,15 Q 20,45 35,55" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
            <path d="M 55,15 Q 50,45 35,55" fill="none" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
            {/* Flexible tubing loop */}
            <path d="M 35,55 C 35,85 10,95 20,120 C 30,145 60,135 55,100" fill="none" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            {/* Chestpiece / Diaphragm */}
            <circle cx="55" cy="100" r="12" fill="#cbd5e1" stroke="#0f172a" strokeWidth="3" />
            <circle cx="55" cy="100" r="8" fill="#e2e8f0" />
            <circle cx="55" cy="100" r="4" fill="#64748b" />
          </g>

          {/* Right Graphic: Microscope */}
          <g id="microscope" transform="translate(235, 105) scale(0.7)">
            {/* Base */}
            <rect x="10" y="110" width="60" height="15" fill="#475569" stroke="#0f172a" strokeWidth="2" rx="3" />
            <ellipse cx="40" cy="110" rx="15" ry="5" fill="#334155" />
            {/* Pillar & Curved Arm */}
            <path d="M 55,110 L 55,70 Q 55,30 35,25 L 20,25" fill="none" stroke="#64748b" strokeWidth="7" strokeLinecap="round" />
            {/* Stage */}
            <rect x="10" y="75" width="45" height="6" fill="#1e293b" rx="1" />
            {/* Eyepiece / Body tube */}
            <rect x="15" y="15" width="8" height="25" fill="#334155" transform="rotate(20 19 25)" />
            <ellipse cx="25" cy="12" rx="6" ry="3" fill="#0f172a" transform="rotate(20 25 12)" />
            {/* Objective lens */}
            <rect x="25" y="55" width="6" height="15" fill="#0f172a" rx="1" />
            <rect x="35" y="52" width="6" height="18" fill="#475569" rx="1" />
            {/* Focus knob */}
            <circle cx="48" cy="65" r="7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
          </g>

          {/* Bottom Center: Open Book of Knowledge */}
          <g id="openBook" transform="translate(145, 205)">
            {/* Book Spine Shadow */}
            <path d="M 55,10 L 55,42" stroke="#0f172a" strokeWidth="3" />
            {/* Left Page */}
            <path d="M 55,10 C 35,6 15,10 5,16 L 5,46 C 15,40 35,36 55,40 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            {/* Right Page */}
            <path d="M 55,10 C 75,6 95,10 105,16 L 105,46 C 95,40 75,36 55,40 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            {/* Page lines */}
            <line x1="12" y1="23" x2="48" y2="18" stroke="#64748b" strokeWidth="1.2" />
            <line x1="12" y1="30" x2="48" y2="25" stroke="#64748b" strokeWidth="1.2" />
            <line x1="12" y1="37" x2="48" y2="32" stroke="#64748b" strokeWidth="1.2" />
            
            <line x1="62" y1="18" x2="98" y2="23" stroke="#64748b" strokeWidth="1.2" />
            <line x1="62" y1="25" x2="98" y2="30" stroke="#64748b" strokeWidth="1.2" />
            <line x1="62" y1="32" x2="98" y2="37" stroke="#64748b" strokeWidth="1.2" />
          </g>

          {/* Bottom White Ribbon Banner */}
          <g id="mottoRibbon" transform="translate(0, 310)">
            {/* Ribbon Tails */}
            <path d="M 15,40 L 45,15 L 45,55 Z" fill="#1e1b4b" />
            <path d="M 385,40 L 355,15 L 355,55 Z" fill="#1e1b4b" />
            {/* Ribbon Body */}
            <path
              d="M 35,25 Q 200,-5 365,25 L 355,60 Q 200,30 45,60 Z"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            {/* Ribbon text path */}
            <path id="ribbonPath" d="M 50,47 Q 200,20 350,47" fill="none" />
            <text fontSize="14" fontWeight="bold" fontStyle="italic" fill="#0f172a" textAnchor="middle">
              <textPath href="#ribbonPath" startOffset="50%">
                Knowledge for Saving Humanity
              </textPath>
            </text>
          </g>
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className="font-black text-slate-900 leading-tight uppercase tracking-tight text-sm sm:text-base">
            Richest Gerawa College
          </span>
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
            Health Sciences & Technology Kano (RIGCHEST)
          </span>
          <span className="text-[10px] text-slate-500 font-medium italic">
            "Knowledge for Saving Humanity"
          </span>
        </div>
      )}
    </div>
  );
};
