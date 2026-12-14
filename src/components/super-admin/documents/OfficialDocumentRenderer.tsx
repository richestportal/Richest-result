import React from 'react';
import {
  DocumentBrandingConfig,
  DocumentTemplateVersion,
  DocumentTypeKey,
  GeneratedDocumentRecord
} from '../../../types';
import { OfficialSealLogo } from '../../common/OfficialSealLogo';
import { QRCodeDisplay } from '../../common/QRCodeDisplay';

interface Props {
  documentType: DocumentTypeKey;
  branding: DocumentBrandingConfig;
  templateContent: DocumentTemplateVersion;
  holder: GeneratedDocumentRecord['snapshot']['holder'];
  resultsSummary?: GeneratedDocumentRecord['snapshot']['resultsSummary'];
  referenceNumber: string;
  serialNumber: string;
  issueDate: string;
  status?: 'valid' | 'revoked';
  revokedReason?: string;
}

export const OfficialDocumentRenderer: React.FC<Props> = ({
  documentType,
  branding,
  templateContent,
  holder,
  resultsSummary,
  referenceNumber,
  serialNumber,
  issueDate,
  status = 'valid',
  revokedReason
}) => {
  const accent = templateContent.accentColor || '#062E22';
  const qrPayload = `RGCHST-VERIFY:${referenceNumber}:${holder.registrationNumber}`;

  const renderLogo = (size: 'sm' | 'md' | 'lg' = 'lg') => {
    if (branding.logoMode === 'custom_image' && branding.logoUrl) {
      const dim = size === 'sm' ? 'w-9 h-9' : size === 'md' ? 'w-14 h-14' : 'w-20 h-20';
      return (
        <img
          src={branding.logoUrl}
          alt={branding.schoolTitle}
          className={`${dim} object-contain`}
          referrerPolicy="no-referrer"
        />
      );
    }
    return <OfficialSealLogo size={size} />;
  };

  const renderStamp = () => {
    if (!templateContent.showOfficialStamp) return null;
    if (branding.officialStampUrl) {
      return (
        <div className="flex flex-col items-center">
          <img
            src={branding.officialStampUrl}
            alt="Official Institutional Stamp"
            className="w-24 h-24 object-contain"
            referrerPolicy="no-referrer"
          />
          <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-600 mt-1">
            {branding.officialStampLabel}
          </span>
        </div>
      );
    }
    return (
      <div
        className="w-24 h-24 rounded-full border-2 border-dashed flex flex-col items-center justify-center text-center p-2"
        style={{ borderColor: accent }}
      >
        <span className="text-[9px] font-bold uppercase tracking-wide" style={{ color: accent }}>
          {branding.officialStampLabel || 'OFFICIAL SEAL'}
        </span>
        <span className="text-[8px] text-slate-500 mt-0.5">RGCHST KANO</span>
      </div>
    );
  };

  const renderSignatureBlock = (name: string, title: string, sigUrl?: string) => (
    <div className="text-xs text-center space-y-1 min-w-[180px]">
      {sigUrl ? (
        <img
          src={sigUrl}
          alt={name}
          className="h-10 mx-auto object-contain"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="h-9 flex items-end justify-center font-serif italic font-bold text-slate-800 text-sm">
          {name}
        </div>
      )}
      <div className="border-t border-slate-400 pt-1 font-bold text-slate-900">{name}</div>
      <div className="text-[10px] text-slate-600">{title}</div>
    </div>
  );

  // =========================================================================
  // 1. STUDENT ID CARD (FRONT + BACK STUDIO & PRINT LAYOUT)
  // =========================================================================
  if (documentType === 'student_id_card') {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-[794px] mx-auto print:border-0 print:p-2 space-y-6">
        {status === 'revoked' && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold text-center">
            REVOKED DOCUMENT — {revokedReason || 'Invalidated by Super Admin'}
          </div>
        )}

        <div className="text-center border-b border-slate-200 pb-3 print:pb-2">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Student Institutional Identity Card (CR-80 Front & Back)
          </p>
          <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
            Ref: {referenceNumber} · Serial: {serialNumber} · Issued: {issueDate}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center justify-items-center">
          {/* FRONT FACE */}
          <div
            className="w-full max-w-[360px] aspect-[1.586/1] rounded-xl text-white p-4 shadow-md flex flex-col justify-between relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${accent} 0%, #0F172A 100%)` }}
          >
            <div className="flex items-center justify-between border-b border-white/20 pb-2 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="bg-white rounded-full p-0.5 shrink-0">{renderLogo('sm')}</div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-tight text-white truncate">
                    {branding.schoolTitle}
                  </p>
                  <p className="text-[8px] text-emerald-200 uppercase tracking-wider truncate">
                    {templateContent.title}
                  </p>
                </div>
              </div>
              <span className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/15 text-emerald-100 shrink-0">
                {holder.level || 100}L
              </span>
            </div>

            <div className="grid grid-cols-12 gap-2.5 items-center my-auto py-1">
              <div className="col-span-4 flex flex-col items-center">
                <div className="w-20 h-24 rounded-lg bg-slate-800 border border-white/40 overflow-hidden flex items-center justify-center">
                  {holder.passportUrl ? (
                    <img
                      src={holder.passportUrl}
                      alt={holder.fullName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-lg font-bold text-slate-300">
                      {holder.fullName.charAt(0)}
                    </span>
                  )}
                </div>
              </div>

              <div className="col-span-5 space-y-1 min-w-0">
                <div>
                  <p className="text-[7px] uppercase text-emerald-200/80">Holder Name</p>
                  <p className="text-[11px] font-bold text-white leading-tight uppercase truncate">
                    {holder.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-[7px] uppercase text-emerald-200/80">Matric Number</p>
                  <p className="text-[10px] font-mono font-bold text-emerald-200 leading-tight truncate">
                    {holder.registrationNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[7px] uppercase text-emerald-200/80">Programme / Dept</p>
                  <p className="text-[9px] text-slate-100 leading-tight line-clamp-2">
                    {holder.programmeName}
                  </p>
                  <p className="text-[8px] text-slate-300 leading-tight truncate">
                    {holder.departmentName}
                  </p>
                </div>
              </div>

              {templateContent.showQrCode && (
                <div className="col-span-3 flex flex-col items-center">
                  <div className="bg-white p-0.5 rounded">
                    <QRCodeDisplay text={qrPayload} size={56} />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-[8px] text-slate-200 border-t border-white/20 pt-1.5 font-mono tabular-nums">
              <span>SN: {serialNumber}</span>
              <span>{holder.session}</span>
              <span>VALID THRU {holder.expiryLabel || '2028'}</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="w-full max-w-[360px] aspect-[1.586/1] rounded-xl bg-slate-900 text-slate-100 p-4 shadow-md border border-slate-700 flex flex-col justify-between">
            <div className="h-5 w-full bg-slate-950 rounded-sm border border-slate-800 flex items-center justify-between px-2 text-[8px] font-mono text-slate-400">
              <span>RGCHST KANO SECURITY PASS</span>
              <span>{referenceNumber}</span>
            </div>

            <div className="space-y-1.5 text-[9px] text-slate-300 leading-relaxed my-auto">
              <p className="font-bold text-white uppercase text-[9px]">Conditions of Issuance</p>
              {(templateContent.bodyClauses || []).map((clause, i) => (
                <p key={i}>{clause}</p>
              ))}
              <p className="text-[8px] text-slate-400 pt-0.5">{branding.schoolAddress}</p>
            </div>

            <div className="flex items-end justify-between border-t border-slate-700 pt-2 text-[8px]">
              <div>
                <p className="text-slate-400">Verification Hotline</p>
                <p className="font-bold text-emerald-300 font-mono">{branding.securityHotline}</p>
              </div>
              <div className="text-right">
                {branding.registrarSignatureUrl ? (
                  <img
                    src={branding.registrarSignatureUrl}
                    alt="Registrar Signature"
                    className="h-5 ml-auto object-contain invert"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <p className="font-serif italic font-bold text-white text-[10px]">
                    {branding.registrarSignatoryName}
                  </p>
                )}
                <p className="text-[7px] text-slate-400 uppercase">Authorized Registrar</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. A4 PORTRAIT DOCUMENTS (ADMISSION LETTER, STATEMENT OF RESULTS, SCHOOL CERTIFICATE)
  // =========================================================================
  const isCertificate = documentType === 'school_certificate';

  return (
    <div
      className={`bg-white text-slate-900 max-w-[794px] mx-auto p-8 sm:p-11 border border-slate-200 print:border-0 print:p-4 space-y-6 ${
        isCertificate ? 'outline-4 outline-double outline-offset-[-14px]' : ''
      }`}
      style={isCertificate ? { outlineColor: accent } : undefined}
    >
      {status === 'revoked' && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold text-center">
          NOTICE: THIS DOCUMENT HAS BEEN OFFICIALLY REVOKED ({revokedReason || 'Cancelled'})
        </div>
      )}

      {/* Official Institutional Letterhead */}
      <div className="border-b-2 pb-4 text-center space-y-1.5" style={{ borderColor: accent }}>
        <div className="flex justify-center mb-1">{renderLogo('lg')}</div>
        <h1 className="text-lg sm:text-xl font-bold uppercase tracking-tight" style={{ color: accent }}>
          {branding.schoolTitle}
        </h1>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {branding.schoolSubtitle}
        </p>
        <p className="text-[11px] text-slate-600">{branding.schoolAddress}</p>
        <p className="text-[11px] font-semibold uppercase tracking-widest pt-0.5" style={{ color: accent }}>
          {templateContent.headerSubtitle || branding.accreditationLine}
        </p>
      </div>

      {/* Reference, Date & QR Verification Strip */}
      <div className="flex flex-wrap items-start justify-between gap-4 text-xs border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <p>
            <span className="text-slate-500">Document Reference:</span>{' '}
            <strong className="font-mono text-slate-900">{referenceNumber}</strong>
          </p>
          <p>
            <span className="text-slate-500">Serial Number:</span>{' '}
            <strong className="font-mono text-slate-700">{serialNumber}</strong>
          </p>
          <p>
            <span className="text-slate-500">Issue Date:</span>{' '}
            <strong className="tabular-nums">{issueDate}</strong>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {templateContent.showPassportPhoto && holder.passportUrl && (
            <img
              src={holder.passportUrl}
              alt={holder.fullName}
              className="w-16 h-20 object-cover rounded border border-slate-300"
              referrerPolicy="no-referrer"
            />
          )}
          {templateContent.showQrCode && (
            <QRCodeDisplay text={qrPayload} size={74} label="Verify Authenticity" />
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* ADMISSION LETTER BODY                                             */}
      {/* ================================================================= */}
      {documentType === 'admission_letter' && (
        <div className="space-y-4 text-xs sm:text-[13px] leading-relaxed text-slate-800">
          <div className="space-y-0.5">
            <p className="font-bold text-sm text-slate-950 uppercase">{holder.fullName}</p>
            <p>
              Application / Registration No:{' '}
              <span className="font-mono font-bold">{holder.registrationNumber}</span>
            </p>
            {holder.stateOfOrigin && (
              <p>
                Origin: {holder.stateOfOrigin}
                {holder.lga ? ` (${holder.lga})` : ''}
              </p>
            )}
          </div>

          <h2 className="text-center text-sm font-bold uppercase underline underline-offset-4 text-slate-950 py-1">
            {templateContent.subjectHeading} — {holder.session} ACADEMIC SESSION
          </h2>

          <p>Dear <strong>{holder.fullName}</strong>,</p>
          <p className="text-justify">{templateContent.introText}</p>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <p>
              <strong>Programme Offered:</strong> {holder.programmeName}
            </p>
            <p>
              <strong>Department:</strong> {holder.departmentName}
            </p>
            <p>
              <strong>Academic Session:</strong> {holder.session}
            </p>
            <p>
              <strong>Admission Date:</strong> {holder.admissionDate || issueDate}
            </p>
            {holder.durationYears && (
              <p>
                <strong>Standard Duration:</strong> {holder.durationYears} Academic Years
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="font-bold text-slate-900">Conditions of Provisional Admission:</p>
            {(templateContent.bodyClauses || []).map((clause, i) => (
              <p key={i} className="text-justify">{clause}</p>
            ))}
            {holder.admissionConditions && (
              <p className="p-2.5 bg-slate-50 border border-slate-200 rounded text-xs">
                <strong>Additional Board Note:</strong> {holder.admissionConditions}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STATEMENT OF RESULTS BODY                                         */}
      {/* ================================================================= */}
      {documentType === 'statement_of_results' && (
        <div className="space-y-4 text-xs">
          <h2 className="text-center text-sm font-bold uppercase tracking-wide underline underline-offset-4 text-slate-950">
            {templateContent.title}
          </h2>
          <p className="text-slate-700 leading-relaxed">{templateContent.introText}</p>

          <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="space-y-1">
              <p><strong>Student Name:</strong> {holder.fullName}</p>
              <p><strong>Matriculation No:</strong> <span className="font-mono font-bold">{holder.registrationNumber}</span></p>
              <p><strong>Department:</strong> {holder.departmentName}</p>
            </div>
            <div className="space-y-1 text-right">
              <p><strong>Programme:</strong> {holder.programmeName}</p>
              <p><strong>Level / Session:</strong> {holder.level || 100} Level · {holder.session}</p>
              {resultsSummary?.gpaSupported ? (
                <p className="tabular-nums">
                  <strong>GPA / CGPA:</strong>{' '}
                  <span className="font-bold" style={{ color: accent }}>
                    {resultsSummary.gpa?.toFixed(2) ?? '0.00'} / {resultsSummary.cgpa?.toFixed(2) ?? '0.00'}
                  </span>
                </p>
              ) : (
                <p className="text-[11px] text-amber-800">
                  GPA/CGPA omitted (official grading policy not configured)
                </p>
              )}
            </div>
          </div>

          {resultsSummary && resultsSummary.rows.length > 0 ? (
            <table className="w-full text-left border-collapse border border-slate-300 tabular-nums">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-[10px] uppercase text-slate-700">
                  <th className="px-2.5 py-2 border-r border-slate-300">Code</th>
                  <th className="px-2.5 py-2 border-r border-slate-300">Course Title</th>
                  <th className="px-2.5 py-2 border-r border-slate-300 text-center">Units</th>
                  <th className="px-2.5 py-2 border-r border-slate-300 text-center">Mark</th>
                  <th className="px-2.5 py-2 border-r border-slate-300 text-center">Grade</th>
                  <th className="px-2.5 py-2 border-r border-slate-300 text-center">GP</th>
                  <th className="px-2.5 py-2 border-r border-slate-300 text-center">QP</th>
                  <th className="px-2.5 py-2 text-center">Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {resultsSummary.rows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-2.5 py-1.5 font-mono font-bold border-r border-slate-200">{row.courseCode}</td>
                    <td className="px-2.5 py-1.5 border-r border-slate-200">{row.courseTitle}</td>
                    <td className="px-2.5 py-1.5 text-center border-r border-slate-200">{row.creditUnits}</td>
                    <td className="px-2.5 py-1.5 text-center border-r border-slate-200">{row.totalScore}%</td>
                    <td className="px-2.5 py-1.5 text-center font-bold border-r border-slate-200">{row.grade}</td>
                    <td className="px-2.5 py-1.5 text-center border-r border-slate-200">{row.gradePoint}</td>
                    <td className="px-2.5 py-1.5 text-center border-r border-slate-200">{row.qualityPoint}</td>
                    <td className="px-2.5 py-1.5 text-center font-semibold">{row.remark}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 border-t border-slate-300 font-bold">
                  <td colSpan={2} className="px-2.5 py-2 text-right border-r border-slate-300">TOTALS</td>
                  <td className="px-2.5 py-2 text-center border-r border-slate-300">{resultsSummary.totalCredits}</td>
                  <td colSpan={3} className="border-r border-slate-300" />
                  <td className="px-2.5 py-2 text-center border-r border-slate-300">{resultsSummary.totalQualityPoints}</td>
                  <td className="px-2.5 py-2 text-center">
                    {resultsSummary.gpaSupported ? `GPA ${resultsSummary.gpa?.toFixed(2)}` : 'Approved'}
                  </td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <div className="p-4 border border-amber-200 bg-amber-50 rounded text-amber-900">
              No Senate/Academic Board approved results are available for this candidate.
            </div>
          )}

          {(templateContent.bodyClauses || []).map((c, i) => (
            <p key={i} className="text-[11px] text-slate-600">{c}</p>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* SCHOOL CERTIFICATE BODY                                           */}
      {/* ================================================================= */}
      {documentType === 'school_certificate' && (
        <div className="space-y-5 text-center py-4">
          <h2 className="text-xl font-bold uppercase tracking-wider" style={{ color: accent }}>
            {templateContent.title}
          </h2>
          <p className="text-xs uppercase tracking-widest text-slate-600 font-semibold">
            {templateContent.subjectHeading}
          </p>
          <p className="text-2xl font-serif font-bold text-slate-950 uppercase tracking-wide">
            {holder.fullName}
          </p>
          <p className="text-xs font-mono text-slate-700">
            Registration Number: <strong>{holder.registrationNumber}</strong>
          </p>
          <p className="text-sm text-slate-800 max-w-xl mx-auto leading-relaxed">
            {templateContent.introText}
          </p>

          <div className="py-3 px-6 bg-slate-50 border border-slate-300 rounded-lg inline-block space-y-1">
            <p className="text-base font-bold uppercase text-slate-950">
              {holder.qualificationAwarded || 'Qualification Pending Selection'}
            </p>
            <p className="text-xs text-slate-700">
              {holder.programmeName} · {holder.departmentName}
            </p>
            <p className="text-xs text-slate-600 tabular-nums">
              Date of Award: <strong>{holder.awardDate || issueDate}</strong> · Certificate Serial:{' '}
              <strong className="font-mono">{serialNumber}</strong>
            </p>
          </div>

          {(templateContent.bodyClauses || []).map((c, i) => (
            <p key={i} className="text-xs text-slate-600 italic max-w-lg mx-auto">{c}</p>
          ))}
        </div>
      )}

      {/* Official Signatory & Stamp Footer */}
      <div className="pt-8 border-t border-slate-200 flex flex-wrap items-end justify-between gap-6">
        {renderSignatureBlock(
          branding.registrarSignatoryName,
          branding.registrarSignatoryTitle,
          branding.registrarSignatureUrl
        )}

        {renderStamp()}

        {templateContent.showSecondarySignature &&
          renderSignatureBlock(
            branding.provostSignatoryName,
            branding.provostSignatoryTitle,
            branding.provostSignatureUrl
          )}
      </div>

      <p className="text-[10px] text-center text-slate-500 border-t border-slate-100 pt-3">
        {templateContent.footerNote} · Motto: {branding.schoolMotto}
      </p>
    </div>
  );
};
