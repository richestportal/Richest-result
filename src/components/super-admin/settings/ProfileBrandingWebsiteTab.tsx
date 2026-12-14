import React, { useEffect, useState } from 'react';
import {
  Building2,
  Palette,
  Globe,
  Upload,
  Trash2,
  Save,
  Eye,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { SystemSettingsOverviewPayload } from '../types';
import { OfficialSealLogo } from '../../common/OfficialSealLogo';

interface Props {
  mode: 'profile' | 'branding' | 'website';
  overview: SystemSettingsOverviewPayload;
  onSaved: () => Promise<void>;
}

export const ProfileBrandingWebsiteTab: React.FC<Props> = ({
  mode,
  overview,
  onSaved
}) => {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 1. School Profile State
  const [institutionName, setInstitutionName] = useState('');
  const [abbreviation, setAbbreviation] = useState('');
  const [shortName, setShortName] = useState('');
  const [motto, setMotto] = useState('');
  const [address, setAddress] = useState('');
  const [stateName, setStateName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [mission, setMission] = useState('');
  const [vision, setVision] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [syncToDocumentBranding, setSyncToDocumentBranding] = useState(true);
  const [profileChangeNote, setProfileChangeNote] = useState('');

  // 2. Branding State
  const [primaryColor, setPrimaryColor] = useState('#062E22');
  const [secondaryColor, setSecondaryColor] = useState('#10B981');
  const [dashboardTheme, setDashboardTheme] = useState<'forest_green_light' | 'classic_slate_light'>('forest_green_light');
  const [headerStyle, setHeaderStyle] = useState<'forest_bar' | 'classic_light'>('forest_bar');
  const [portalIdentityName, setPortalIdentityName] = useState('');
  const [footerTagline, setFooterTagline] = useState('');
  const [watermarkText, setWatermarkText] = useState('');
  const [showWatermark, setShowWatermark] = useState(false);
  const [logoMode, setLogoMode] = useState<'official_seal' | 'custom_image'>('official_seal');
  const [documentSchoolTitle, setDocumentSchoolTitle] = useState('');
  const [officialStampLabel, setOfficialStampLabel] = useState('');
  const [brandingChangeNote, setBrandingChangeNote] = useState('');

  // 3. Website Config State
  const [heroBadgeText, setHeroBadgeText] = useState('');
  const [heroBadgeActive, setHeroBadgeActive] = useState(true);
  const [heroTitlePrefix, setHeroTitlePrefix] = useState('');
  const [heroTitleHighlight, setHeroTitleHighlight] = useState('');
  const [heroTitleSuffix, setHeroTitleSuffix] = useState('');
  const [heroDescription, setHeroDescription] = useState('');
  const [heroCta1Label, setHeroCta1Label] = useState('');
  const [heroCta2Label, setHeroCta2Label] = useState('');
  const [tickerActive, setTickerActive] = useState(true);
  const [welcomeTitle, setWelcomeTitle] = useState('');
  const [welcomeBio, setWelcomeBio] = useState('');
  const [welcomeQuote, setWelcomeQuote] = useState('');
  const [admissionAnnouncement, setAdmissionAnnouncement] = useState('');
  const [navMenus, setNavMenus] = useState(overview.navigationMenus || []);
  const [sectionVis, setSectionVis] = useState<Record<string, boolean>>({});
  const [websiteChangeNote, setWebsiteChangeNote] = useState('');

  useEffect(() => {
    setFeedback(null);
    const s = overview.settings;
    setInstitutionName(s.institutionName || '');
    setAbbreviation(s.abbreviation || 'RICHEST');
    setShortName(s.shortName || '');
    setMotto(s.motto || '');
    setAddress(s.address || '');
    setStateName(s.state || '');
    setPhone(s.phone || '');
    setEmail(s.email || '');
    setWebsite(s.website || '');
    setMission(s.mission || '');
    setVision(s.vision || '');
    setContactPerson(s.contactPerson || '');
    setLogoUrl(s.logoUrl || overview.documentBranding?.logoUrl || '');

    setPrimaryColor(s.branding?.primaryColor || '#062E22');
    setSecondaryColor(s.branding?.secondaryColor || '#10B981');
    setDashboardTheme(s.branding?.dashboardTheme || 'forest_green_light');
    setHeaderStyle(s.branding?.headerStyle || 'forest_bar');
    setPortalIdentityName(s.branding?.portalIdentityName || 'RICHEST Portal & Academic Management System');
    setFooterTagline(s.branding?.footerTagline || '');
    setWatermarkText(s.branding?.watermarkText || 'RGCHEST KANO OFFICIAL RECORD');
    setShowWatermark(Boolean(s.branding?.showWatermark));
    setLogoMode(overview.documentBranding?.logoMode || 'official_seal');
    setDocumentSchoolTitle(overview.documentBranding?.schoolTitle || '');
    setOfficialStampLabel(overview.documentBranding?.officialStampLabel || 'OFFICIAL REGISTRY SEAL');

    const hc = overview.homepageConfig;
    if (hc) {
      setHeroBadgeText(hc.hero?.badgeText || '');
      setHeroBadgeActive(hc.hero?.badgeActive !== false);
      setHeroTitlePrefix(hc.hero?.titlePrefix || '');
      setHeroTitleHighlight(hc.hero?.titleHighlight || '');
      setHeroTitleSuffix(hc.hero?.titleSuffix || '');
      setHeroDescription(hc.hero?.description || '');
      setHeroCta1Label(hc.hero?.cta1Label || '');
      setHeroCta2Label(hc.hero?.cta2Label || '');
      setTickerActive(hc.hero?.announcementTickerActive !== false);
      setWelcomeTitle(hc.welcome?.sectionTitle || '');
      setWelcomeBio(hc.welcome?.officerBio || '');
      setWelcomeQuote(hc.welcome?.quote || '');
      setSectionVis((hc.sectionVisibility as unknown as Record<string, boolean>) || {});
    }
    setAdmissionAnnouncement(s.admissionSettings?.admissionAnnouncement || '');
    setNavMenus(overview.navigationMenus || []);
  }, [overview, mode]);

  const handleLogoFileUpload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_400_000) {
      setFeedback({ type: 'error', text: 'Logo file exceeds 1.4MB limit. Please choose a smaller PNG/JPEG/SVG.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setLogoUrl(dataUrl);
      setLogoMode('custom_image');
    };
    reader.readAsDataURL(file);
  };

  const notifyLiveSiteUpdate = () => {
    window.dispatchEvent(new Event('rigchest:cpanel-updated'));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/super-admin/settings/school-profile', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          institutionName,
          abbreviation,
          shortName,
          motto,
          address,
          state: stateName,
          phone,
          email,
          website,
          mission,
          vision,
          contactPerson,
          logoUrl,
          syncToDocumentBranding,
          changeNote: profileChangeNote
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save school profile.');
      await onSaved();
      notifyLiveSiteUpdate();
      setFeedback({
        type: 'success',
        text: `School profile saved cleanly (Configuration v${data.version.version}).`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to save school profile.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/super-admin/settings/branding', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primaryColor,
          secondaryColor,
          dashboardTheme,
          headerStyle,
          portalIdentityName,
          footerTagline,
          watermarkText,
          showWatermark,
          logoMode: logoUrl ? logoMode : 'official_seal',
          logoUrl,
          documentSchoolTitle,
          officialStampLabel,
          changeNote: brandingChangeNote
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save school branding.');
      await onSaved();
      notifyLiveSiteUpdate();
      setFeedback({
        type: 'success',
        text: `School branding & theme updated (Configuration v${data.version.version}).`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to update branding.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/super-admin/settings/website', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hero: {
            badgeText: heroBadgeText,
            badgeActive: heroBadgeActive,
            titlePrefix: heroTitlePrefix,
            titleHighlight: heroTitleHighlight,
            titleSuffix: heroTitleSuffix,
            description: heroDescription,
            cta1Label: heroCta1Label,
            cta2Label: heroCta2Label,
            announcementTickerActive: tickerActive
          },
          welcome: {
            sectionTitle: welcomeTitle,
            officerBio: welcomeBio,
            quote: welcomeQuote
          },
          sectionVisibility: sectionVis,
          footerTagline,
          publicEmail: email,
          publicPhone: phone,
          admissionAnnouncement,
          navigationMenus: navMenus,
          changeNote: websiteChangeNote
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save website configuration.');
      await onSaved();
      notifyLiveSiteUpdate();
      setFeedback({
        type: 'success',
        text: `Website configuration published safely without altering GitHub Pages routes (v${data.version.version}).`
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to save website configuration.' });
    } finally {
      setBusy(false);
    }
  };

  const renderFeedback = () =>
    feedback ? (
      <div
        className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
          feedback.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}
      >
        {feedback.type === 'success' ? (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        ) : (
          <AlertTriangle className="w-4 h-4 shrink-0" />
        )}
        <span>{feedback.text}</span>
      </div>
    ) : null;

  // =========================================================================
  // 1. SCHOOL PROFILE MANAGEMENT
  // =========================================================================
  if (mode === 'profile') {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Building2 className="w-4 h-4 text-[#062E22]" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Official School Profile Management</h2>
              <p className="text-xs text-slate-500">
                Verified institutional identity used across the public portal, circulars, and administrative records.
              </p>
            </div>
          </div>

          {renderFeedback()}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Official School Name *</label>
              <input
                required
                minLength={5}
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">School Abbreviation</label>
              <input
                value={abbreviation}
                onChange={(e) => setAbbreviation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Short Portal Name</label>
              <input
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Campus Address</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Phone Numbers</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Email Address *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Website URL</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">State / Location</label>
              <input
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">School Motto</label>
              <input
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Institutional Mission</label>
              <textarea
                rows={4}
                value={mission}
                onChange={(e) => setMission(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Institutional Vision</label>
              <textarea
                rows={4}
                value={vision}
                onChange={(e) => setVision(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Primary Contact Desk / Officer
              </label>
              <input
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g., Office of the Registrar / Admissions Desk"
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">School Logo</label>
              <div className="flex items-center gap-2">
                <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-slate-600" />
                  <span className="truncate">{logoUrl ? 'Replace Uploaded Logo' : 'Upload School Logo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => handleLogoFileUpload(e.target.files?.[0])}
                  />
                </label>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoUrl('');
                      setLogoMode('official_seal');
                    }}
                    className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                    title="Revert to Official Crest"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={syncToDocumentBranding}
              onChange={(e) => setSyncToDocumentBranding(e.target.checked)}
            />
            <span>Sync updated address, motto, and logo to future Document Studio templates</span>
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-200">
            <input
              type="text"
              value={profileChangeNote}
              onChange={(e) => setProfileChangeNote(e.target.value)}
              placeholder="Optional configuration change note..."
              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{busy ? 'Saving...' : 'Save School Profile'}</span>
            </button>
          </div>
        </form>

        {/* Live Profile Card Preview */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold text-slate-700">
            <Eye className="w-3.5 h-3.5 text-[#062E22]" />
            <span>Live Institutional Card Preview</span>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={institutionName}
                  className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 p-1"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <OfficialSealLogo size="md" />
              )}
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase text-[#062E22]">{abbreviation}</p>
                <p className="font-bold text-slate-900 leading-snug">{institutionName}</p>
              </div>
            </div>
            <p className="italic text-slate-600">"{motto}"</p>
            <div className="border-t border-slate-200 pt-2 space-y-1 text-[11px] text-slate-600">
              <p><strong>Address:</strong> {address}</p>
              <p><strong>Phone:</strong> <span className="tabular-nums">{phone}</span></p>
              <p><strong>Email:</strong> {email}</p>
              <p><strong>Website:</strong> {website}</p>
              {contactPerson && <p><strong>Contact Desk:</strong> {contactPerson}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. BRANDING & APPEARANCE CONTROL CENTRE
  // =========================================================================
  if (mode === 'branding') {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveBranding}
          className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Palette className="w-4 h-4 text-[#062E22]" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Branding & Appearance Control Centre</h2>
              <p className="text-xs text-slate-500">
                Configure primary forest-green and accent palette, dashboard appearance, header/footer identity, logo, and document watermarks.
              </p>
            </div>
          </div>

          {renderFeedback()}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Primary Color (Forest Green)</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-9 w-12 rounded border border-slate-300 p-0.5"
                />
                <input
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Secondary Accent Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="h-9 w-12 rounded border border-slate-300 p-0.5"
                />
                <input
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Dashboard Theme</label>
              <select
                value={dashboardTheme}
                onChange={(e) => setDashboardTheme(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="forest_green_light">RICHEST Forest Green & Crisp White (Default)</option>
                <option value="classic_slate_light">Classic Registry Slate & White</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Public Header Style</label>
              <select
                value={headerStyle}
                onChange={(e) => setHeaderStyle(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="forest_bar">Dark Forest Contact Bar + White Navbar</option>
                <option value="classic_light">Clean White Institutional Navbar</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Portal Identity Title</label>
              <input
                value={portalIdentityName}
                onChange={(e) => setPortalIdentityName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Website & Portal Footer Tagline</label>
              <input
                value={footerTagline}
                onChange={(e) => setFooterTagline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Document Header School Title</label>
              <input
                value={documentSchoolTitle}
                onChange={(e) => setDocumentSchoolTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official Stamp Seal Label</label>
              <input
                value={officialStampLabel}
                onChange={(e) => setOfficialStampLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Logo Mode & Upload</label>
              <div className="flex items-center gap-2">
                <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 cursor-pointer hover:bg-slate-100">
                  <Upload className="w-3.5 h-3.5 text-slate-600" />
                  <span className="truncate">{logoUrl ? 'Change Uploaded Logo' : 'Upload Custom Logo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => handleLogoFileUpload(e.target.files?.[0])}
                  />
                </label>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoUrl('');
                      setLogoMode('official_seal');
                    }}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Use Seal
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Document Watermark Text</label>
              <input
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
              <label className="flex items-center gap-2 mt-1.5 cursor-pointer text-slate-700">
                <input
                  type="checkbox"
                  checked={showWatermark}
                  onChange={(e) => setShowWatermark(e.target.checked)}
                />
                <span>Enable watermark text on generated documents</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-200">
            <input
              type="text"
              value={brandingChangeNote}
              onChange={(e) => setBrandingChangeNote(e.target.value)}
              placeholder="Branding update note..."
              className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{busy ? 'Applying...' : 'Publish Branding Changes'}</span>
            </button>
          </div>
        </form>

        {/* Live Branding Preview Panel */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold text-slate-700">
            <Eye className="w-3.5 h-3.5 text-[#062E22]" />
            <span>Live Branding & Portal Preview</span>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            {/* Simulated Top Contact Strip */}
            <div
              className="px-4 py-2 text-white flex items-center justify-between text-[11px]"
              style={{ backgroundColor: headerStyle === 'forest_bar' ? primaryColor : '#0F172A' }}
            >
              <span className="font-semibold truncate">{portalIdentityName}</span>
              <span className="font-mono opacity-85">{overview.settings.abbreviation || 'RICHEST'}</span>
            </div>

            {/* Simulated Navbar & Action Button */}
            <div className="p-4 bg-white flex items-center justify-between gap-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5 min-w-0">
                {logoMode === 'custom_image' && logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Preview Logo"
                    className="w-9 h-9 object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <OfficialSealLogo size="sm" />
                )}
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{shortName || 'RIGCHEST KANO'}</p>
                  <p className="text-[10px] text-slate-500 truncate">{motto}</p>
                </div>
              </div>
              <span
                className="px-3 py-1.5 rounded-lg text-white text-[11px] font-bold shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                Portal Login
              </span>
            </div>

            {/* Simulated Document Header & Footer Tagline */}
            <div className="p-4 bg-slate-50 space-y-2 relative">
              <div className="flex items-center justify-between">
                <p className="font-bold uppercase text-[11px]" style={{ color: primaryColor }}>
                  {documentSchoolTitle || institutionName}
                </p>
                <span
                  className="text-[10px] font-semibold"
                  style={{ color: secondaryColor }}
                >
                  {officialStampLabel}
                </span>
              </div>
              {showWatermark && watermarkText && (
                <p className="text-[11px] font-mono text-slate-500 border border-dashed border-slate-300 px-2.5 py-1.5 rounded bg-white">
                  Watermark Enabled: {watermarkText}
                </p>
              )}
              <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                Footer: {footerTagline || '—'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. WEBSITE CONFIGURATION (PRESERVES GITHUB PAGES ROUTING)
  // =========================================================================
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSaveWebsite}
        className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-5"
      >
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Globe className="w-4 h-4 text-[#062E22]" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">Public Website Configuration</h2>
            <p className="text-xs text-slate-500">
              Manage homepage announcements, school introduction, public admission messaging, navigation links, and footer details while preserving GitHub Pages routing.
            </p>
          </div>
        </div>

        {renderFeedback()}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Hero Accreditation Kicker</label>
            <input
              value={heroBadgeText}
              onChange={(e) => setHeroBadgeText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Hero Headline Prefix</label>
            <input
              value={heroTitlePrefix}
              onChange={(e) => setHeroTitlePrefix(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Hero Highlighted Phrase</label>
            <input
              value={heroTitleHighlight}
              onChange={(e) => setHeroTitleHighlight(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">School Introduction (Hero Summary)</label>
            <textarea
              rows={3}
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Primary CTA Label</label>
            <input
              value={heroCta1Label}
              onChange={(e) => setHeroCta1Label(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Secondary CTA Label</label>
            <input
              value={heroCta2Label}
              onChange={(e) => setHeroCta2Label(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Public Admission Notice</label>
            <input
              value={admissionAnnouncement}
              onChange={(e) => setAdmissionAnnouncement(e.target.value)}
              placeholder="Notice shown alongside public admissions info..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Public Contact Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Public Contact Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 tabular-nums"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Footer Institutional Information</label>
            <input
              value={footerTagline}
              onChange={(e) => setFooterTagline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
        </div>

        {/* Toggles for Homepage Sections */}
        <div className="border-t border-slate-200 pt-4 space-y-2 text-xs">
          <p className="font-bold text-slate-900">Homepage Sections & Announcement Ticker</p>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={tickerActive} onChange={(e) => setTickerActive(e.target.checked)} />
              <span>Announcement Ticker</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={heroBadgeActive} onChange={(e) => setHeroBadgeActive(e.target.checked)} />
              <span>Hero Accreditation Banner</span>
            </label>
            {(['programmes', 'departments', 'feeds', 'faq', 'map'] as const).map((sec) => (
              <label key={sec} className="flex items-center gap-1.5 cursor-pointer capitalize">
                <input
                  type="checkbox"
                  checked={sectionVis[sec] !== false}
                  onChange={(e) => setSectionVis((prev) => ({ ...prev, [sec]: e.target.checked }))}
                />
                <span>{sec}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Public Navigation Menu Controls */}
        {navMenus.length > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-2 text-xs">
            <p className="font-bold text-slate-900">Public Navigation Links</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {navMenus.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2 bg-slate-50"
                >
                  <input
                    value={item.label}
                    onChange={(e) => {
                      const next = [...navMenus];
                      next[idx] = { ...item, label: e.target.value };
                      setNavMenus(next);
                    }}
                    className="flex-1 px-2 py-1 rounded border border-slate-300 bg-white text-xs"
                  />
                  <label className="flex items-center gap-1 text-[11px] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={item.isVisible}
                      onChange={(e) => {
                        const next = [...navMenus];
                        next[idx] = { ...item, isVisible: e.target.checked };
                        setNavMenus(next);
                      }}
                    />
                    <span>Visible</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-200">
          <input
            type="text"
            value={websiteChangeNote}
            onChange={(e) => setWebsiteChangeNote(e.target.value)}
            placeholder="Website update note..."
            className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-slate-300 text-xs"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg bg-[#062E22] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{busy ? 'Publishing...' : 'Publish Website Settings'}</span>
          </button>
        </div>
      </form>

      {/* Live Website Hero Preview */}
      <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold text-slate-700">
          <Eye className="w-3.5 h-3.5 text-[#062E22]" />
          <span>Live Public Hero Preview</span>
        </div>
        <div className="rounded-xl bg-slate-950 text-white p-5 space-y-3">
          {heroBadgeActive && (
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              {heroBadgeText}
            </p>
          )}
          <h3 className="text-base font-bold leading-snug">
            {heroTitlePrefix}{' '}
            <span className="text-emerald-400">{heroTitleHighlight}</span>{' '}
            {heroTitleSuffix}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">{heroDescription}</p>
          {admissionAnnouncement && (
            <p className="text-[11px] bg-emerald-950/70 border border-emerald-800 rounded p-2 text-emerald-100">
              Notice: {admissionAnnouncement}
            </p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">
              {heroCta1Label || 'Apply Now'}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-[11px] font-semibold">
              {heroCta2Label || 'Super Admin CPanel'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
