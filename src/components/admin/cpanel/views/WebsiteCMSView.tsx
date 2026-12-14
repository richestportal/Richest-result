import React, { useState } from 'react';
import {
  Globe,
  Layers,
  FileText,
  Menu,
  MousePointerClick,
  Image,
  HelpCircle,
  Save,
  Plus,
  Trash2,
  Edit,
  Eye,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  Upload,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import {
  HomepageConfig,
  WebsitePage,
  NavigationMenuItem,
  WebsiteCTAButton,
  MediaItem,
  FAQItem
} from '../../../../types';

interface WebsiteCMSViewProps {
  initialSubTab?: 'homepage' | 'pages' | 'menus' | 'buttons' | 'media' | 'faqs';
  homepageConfig?: HomepageConfig;
  websitePages?: WebsitePage[];
  navigationMenus?: NavigationMenuItem[];
  websiteButtons?: WebsiteCTAButton[];
  mediaLibrary?: MediaItem[];
  faqs?: FAQItem[];
  onRefresh: () => void;
  onOpenPublicSite: () => void;
}

export const WebsiteCMSView: React.FC<WebsiteCMSViewProps> = ({
  initialSubTab = 'homepage',
  homepageConfig: propHomepageConfig,
  websitePages: propPages = [],
  navigationMenus: propMenus = [],
  websiteButtons: propButtons = [],
  mediaLibrary: propMedia = [],
  faqs: propFaqs = [],
  onRefresh,
  onOpenPublicSite
}) => {
  const [subTab, setSubTab] = useState<'homepage' | 'pages' | 'menus' | 'buttons' | 'media' | 'faqs'>(initialSubTab);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 1. Homepage Config State
  const [hero, setHero] = useState(propHomepageConfig?.hero || {
    badgeText: 'NMCN, WAHEB & MLSCN ACCREDITED HEALTH INSTITUTION',
    badgeActive: true,
    titlePrefix: 'Hajiya Rakiya Gerawa College of',
    titleHighlight: 'Health Science & Technology',
    titleSuffix: 'Kano (RIGCHEST)',
    description: 'Knowledge For Serving Humanity. Premier institution in Northern Nigeria cultivating professional excellence in Community Health, Nursing, Medical Laboratory, Pharmacy Tech, and Environmental Health.',
    cta1Label: 'Apply for 2025/2026 Admission',
    cta1TargetView: 'admission_wizard',
    cta1Active: true,
    cta2Label: 'Student & Staff Portal',
    cta2TargetView: 'portal_login',
    cta2Active: true,
    backgroundImageUrl: '',
    announcementTickerActive: true
  });

  const [welcome, setWelcome] = useState(propHomepageConfig?.welcome || {
    sectionTitle: 'Office of the Provost & Chief Executive Officer',
    sectionSubtitle: 'Leadership, Integrity and Compassionate Healthcare Education',
    officerName: 'Mal. Ismail Abdulrasheed',
    officerTitle: 'School Provost & Chief Executive Officer',
    officerGreeting: 'Welcome to Richest Gerawa College of Health Science & Technology Kano (RIGCHEST)',
    officerBio: 'At RIGCHEST Kano, our commitment transcends basic classroom instruction. We equip each student with clinical skills, medical ethics, and technological agility required to conquer real-world healthcare emergencies across Nigeria.',
    officerImageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&auto=format&fit=crop&q=80',
    quote: 'Healthcare is a sacred trust. When you wear our coat, you carry the healing hands and hope of entire communities.',
    signatureUrl: ''
  });

  const [sectionVisibility, setSectionVisibility] = useState(propHomepageConfig?.sectionVisibility || {
    ticker: true,
    hero: true,
    stats: true,
    welcome: true,
    programmes: true,
    departments: true,
    billboard: true,
    feeds: true,
    quickLinks: true,
    faq: true,
    map: true
  });

  const [statsList, setStatsList] = useState(propHomepageConfig?.stats || []);

  // 2. Page Editor State
  const [pages, setPages] = useState<WebsitePage[]>(propPages);
  const [editingPage, setEditingPage] = useState<WebsitePage | null>(null);
  const [isNewPage, setIsNewPage] = useState(false);

  // 3. Menus State
  const [menus, setMenus] = useState<NavigationMenuItem[]>(propMenus);
  const [editingMenu, setEditingMenu] = useState<NavigationMenuItem | null>(null);

  // 4. Buttons State
  const [buttons, setButtons] = useState<WebsiteCTAButton[]>(propButtons);

  // 5. Media State
  const [mediaList, setMediaList] = useState<MediaItem[]>(propMedia);
  const [newMediaModal, setNewMediaModal] = useState(false);
  const [newMedia, setNewMedia] = useState<Partial<MediaItem>>({
    title: '',
    url: '',
    category: 'Image',
    fileSize: '1.5 MB',
    description: ''
  });

  // 6. FAQs State
  const [faqList, setFaqList] = useState<FAQItem[]>(propFaqs);
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null);
  const [confirmDeletePageId, setConfirmDeletePageId] = useState<string | null>(null);
  const [confirmDeleteMediaId, setConfirmDeleteMediaId] = useState<string | null>(null);
  const [confirmDeleteFaqId, setConfirmDeleteFaqId] = useState<string | null>(null);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const broadcastUpdate = () => {
    window.dispatchEvent(new CustomEvent('rigchest:cpanel-updated'));
  };

  // Save Homepage Settings
  const handleSaveHomepage = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/homepage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          homepageConfig: {
            hero,
            welcome,
            sectionVisibility,
            stats: statsList
          }
        })
      });
      if (res.ok) {
        showNotification('success', 'Homepage content updated and live on public website!');
        window.dispatchEvent(new CustomEvent('rigchest:cpanel-updated'));
        onRefresh();
      } else {
        showNotification('error', 'Failed to save homepage settings.');
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Page
  const handleSavePage = async (pageToSave: WebsitePage) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: pageToSave })
      });
      if (res.ok) {
        const d = await res.json();
        setPages(d.pages);
        setEditingPage(null);
        showNotification('success', `Page "${pageToSave.title}" saved successfully!`);
        broadcastUpdate();
        onRefresh();
      } else {
        showNotification('error', 'Failed to save page.');
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete Page
  const handleDeletePage = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/cms/pages/${id}`, { method: 'DELETE' });
      if (res.ok) {
        const d = await res.json();
        setPages(d.pages);
        setConfirmDeletePageId(null);
        showNotification('success', 'Page deleted.');
        broadcastUpdate();
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    }
  };

  // Save Menus
  const handleSaveMenus = async (updatedMenus: NavigationMenuItem[]) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/menus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menus: updatedMenus })
      });
      if (res.ok) {
        setMenus(updatedMenus);
        setEditingMenu(null);
        showNotification('success', 'Navigation menus updated!');
        broadcastUpdate();
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Button
  const handleSaveButton = async (btn: WebsiteCTAButton) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/buttons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ button: btn })
      });
      if (res.ok) {
        const d = await res.json();
        setButtons(d.buttons);
        showNotification('success', `Button "${btn.label}" updated!`);
        broadcastUpdate();
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Add Media
  const handleAddMedia = async () => {
    if (!newMedia.title || !newMedia.url) {
      showNotification('error', 'Title and URL are required to index a media asset.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ media: newMedia })
      });
      if (res.ok) {
        const d = await res.json();
        setMediaList(d.mediaLibrary);
        setNewMediaModal(false);
        setNewMedia({ title: '', url: '', category: 'Image', fileSize: '1.5 MB', description: '' });
        showNotification('success', 'Media asset uploaded and indexed!');
        broadcastUpdate();
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  // Save FAQ
  const handleSaveFaq = async (faq: FAQItem) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ faq })
      });
      if (res.ok) {
        const d = await res.json();
        setFaqList(d.faqs);
        setEditingFaq(null);
        showNotification('success', 'FAQ updated!');
        broadcastUpdate();
        onRefresh();
      }
    } catch (e: any) {
      showNotification('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notice */}
      {notice && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs font-semibold shadow-lg ${
            notice.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border border-emerald-800'
              : 'bg-rose-950 text-rose-200 border border-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-400" />}
            <span>{notice.text}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* CMS Module Subtabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="tab-cms-homepage"
            onClick={() => setSubTab('homepage')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'homepage'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-950'
                : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Homepage Builder</span>
          </button>

          <button
            id="tab-cms-pages"
            onClick={() => setSubTab('pages')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'pages'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-950'
                : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Pages ({pages.length})</span>
          </button>

          <button
            id="tab-cms-menus"
            onClick={() => setSubTab('menus')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'menus'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-950'
                : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Menu className="w-4 h-4" />
            <span>Menus ({menus.length})</span>
          </button>

          <button
            id="tab-cms-buttons"
            onClick={() => setSubTab('buttons')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'buttons'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-950'
                : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <MousePointerClick className="w-4 h-4" />
            <span>CTA Buttons ({buttons.length})</span>
          </button>

          <button
            id="tab-cms-media"
            onClick={() => setSubTab('media')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'media'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-950'
                : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Image className="w-4 h-4" />
            <span>Media ({mediaList.length})</span>
          </button>

          <button
            id="tab-cms-faqs"
            onClick={() => setSubTab('faqs')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'faqs'
                ? 'bg-teal-600 text-white shadow-md shadow-teal-950'
                : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>FAQs ({faqList.length})</span>
          </button>
        </div>

        <button
          onClick={onOpenPublicSite}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition-colors"
        >
          <Eye className="w-3.5 h-3.5 text-teal-400" />
          <span>Preview Live Site</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* 1. HOMEPAGE BUILDER SUBTAB */}
      {/* ======================================================== */}
      {subTab === 'homepage' && (
        <div className="space-y-6">
          {/* Section 1: Hero Section Content Editor */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-teal-400" />
                  Homepage Hero Banner Configuration
                </h3>
                <p className="text-xs text-slate-400">Control the main institutional headline, slogan, badges, and primary action buttons</p>
              </div>

              <button
                id="btn-save-hero-top"
                onClick={handleSaveHomepage}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-teal-950 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Publish Hero Changes'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Badge Text */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Accreditation Pill / Top Badge Text</span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-normal text-teal-400">
                    <input
                      type="checkbox"
                      checked={hero.badgeActive}
                      onChange={e => setHero({ ...hero, badgeActive: e.target.checked })}
                      className="rounded accent-teal-500"
                    />
                    Display Badge
                  </label>
                </label>
                <input
                  type="text"
                  value={hero.badgeText ?? ''}
                  onChange={e => setHero({ ...hero, badgeText: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              {/* Title Prefix & Highlight */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Title Prefix (Standard White)</label>
                <input
                  type="text"
                  value={hero.titlePrefix ?? ''}
                  onChange={e => setHero({ ...hero, titlePrefix: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Title Highlight (Teal Gradient)</label>
                <input
                  type="text"
                  value={hero.titleHighlight ?? ''}
                  onChange={e => setHero({ ...hero, titleHighlight: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              {/* Suffix */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300">Title Suffix / Location</label>
                <input
                  type="text"
                  value={hero.titleSuffix ?? ''}
                  onChange={e => setHero({ ...hero, titleSuffix: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300">Institutional Sub-Heading / Paragraph</label>
                <textarea
                  rows={3}
                  value={hero.description ?? ''}
                  onChange={e => setHero({ ...hero, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-teal-500 focus:outline-none"
                />
              </div>

              {/* CTA 1 (Apply button) */}
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between text-xs font-bold text-teal-400">
                  <span>Primary CTA Button (Green)</span>
                  <label className="flex items-center gap-1 cursor-pointer text-[11px] font-normal text-slate-400">
                    <input
                      type="checkbox"
                      checked={Boolean(hero.cta1Active)}
                      onChange={e => setHero({ ...hero, cta1Active: e.target.checked })}
                      className="rounded accent-teal-500"
                    />
                    Enabled
                  </label>
                </div>
                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    placeholder="Button Label"
                    value={hero.cta1Label ?? ''}
                    onChange={e => setHero({ ...hero, cta1Label: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white"
                  />
                  <input
                    type="text"
                    placeholder="Target Route (e.g. admission_wizard)"
                    value={hero.cta1TargetView ?? ''}
                    onChange={e => setHero({ ...hero, cta1TargetView: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-mono"
                  />
                </div>
              </div>

              {/* CTA 2 (Portal Login button) */}
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>Secondary CTA Button (Outline)</span>
                  <label className="flex items-center gap-1 cursor-pointer text-[11px] font-normal text-slate-400">
                    <input
                      type="checkbox"
                      checked={Boolean(hero.cta2Active)}
                      onChange={e => setHero({ ...hero, cta2Active: e.target.checked })}
                      className="rounded accent-teal-500"
                    />
                    Enabled
                  </label>
                </div>
                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    placeholder="Button Label"
                    value={hero.cta2Label ?? ''}
                    onChange={e => setHero({ ...hero, cta2Label: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white"
                  />
                  <input
                    type="text"
                    placeholder="Target Route (e.g. portal_login)"
                    value={hero.cta2TargetView ?? ''}
                    onChange={e => setHero({ ...hero, cta2TargetView: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Provost Welcome Message Editor */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-white">Provost Welcome Speech & Officer Profile</h3>
                <p className="text-xs text-slate-400">Official executive greeting displayed on the homepage</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Officer Full Name & Credentials</label>
                <input
                  type="text"
                  value={welcome.officerName ?? ''}
                  onChange={e => setWelcome({ ...welcome, officerName: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Officer Designation</label>
                <input
                  type="text"
                  value={welcome.officerTitle ?? ''}
                  onChange={e => setWelcome({ ...welcome, officerTitle: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300">Section Header Title</label>
                <input
                  type="text"
                  value={welcome.sectionTitle ?? ''}
                  onChange={e => setWelcome({ ...welcome, sectionTitle: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300">Officer Greeting & Welcome Message</label>
                <textarea
                  rows={4}
                  value={welcome.officerBio ?? ''}
                  onChange={e => setWelcome({ ...welcome, officerBio: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300">Inspirational Leadership Quote</label>
                <input
                  type="text"
                  value={welcome.quote ?? ''}
                  onChange={e => setWelcome({ ...welcome, quote: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white italic"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-300">Officer Portrait Image URL</label>
                <input
                  type="text"
                  value={welcome.officerImageUrl ?? ''}
                  onChange={e => setWelcome({ ...welcome, officerImageUrl: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Homepage Sections Visibility Matrix */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white">Homepage Section Visibility Toggles</h3>
              <p className="text-xs text-slate-400">Instantly turn on or off homepage layout blocks</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Object.entries(sectionVisibility).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => setSectionVisibility({ ...sectionVisibility, [key]: !val })}
                  className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                    val
                      ? 'bg-teal-950/40 border-teal-600/50 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <span className="capitalize text-xs font-bold">{key}</span>
                  {val ? (
                    <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-400 text-[10px] font-black uppercase">ON</span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-bold uppercase">OFF</span>
                  )}
                </button>
              ))}
            </div>

            <div className="pt-3 flex justify-end">
              <button
                id="btn-save-homepage-bottom"
                onClick={handleSaveHomepage}
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-teal-950 transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Publishing Updates...' : 'Publish All Homepage Changes'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. PAGES & CONTENT SUBTAB */}
      {/* ======================================================== */}
      {subTab === 'pages' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Institutional Web Pages</h3>
              <p className="text-xs text-slate-400">Create, edit, and publish rich pages accessible across the website</p>
            </div>
            <button
              id="btn-create-page"
              onClick={() => {
                setEditingPage({
                  id: `page-${Date.now()}`,
                  title: '',
                  slug: '',
                  category: 'Institutional',
                  summary: '',
                  content: '',
                  isPublished: true,
                  isCustom: true,
                  lastUpdated: new Date().toISOString(),
                  author: 'Super Admin'
                });
                setIsNewPage(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-teal-950 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Page</span>
            </button>
          </div>

          {/* Page Editor Modal / Slide-down */}
          {editingPage && (
            <div className="p-6 rounded-2xl bg-slate-900 border-2 border-teal-500/50 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-sm font-black text-white">
                  {isNewPage ? 'Create New Web Page' : `Edit Page: ${editingPage.title}`}
                </h4>
                <button
                  onClick={() => setEditingPage(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕ Close
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Page Title</label>
                  <input
                    type="text"
                    value={editingPage.title ?? ''}
                    onChange={e => {
                      const title = e.target.value;
                      const slug = isNewPage ? title.toLowerCase().replace(/[^a-z0-9]+/g, '_') : editingPage.slug;
                      setEditingPage({ ...editingPage, title, slug });
                    }}
                    placeholder="e.g. Student Handbook & Conduct"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">URL Slug / Key</label>
                  <input
                    type="text"
                    value={editingPage.slug ?? ''}
                    onChange={e => setEditingPage({ ...editingPage, slug: e.target.value })}
                    placeholder="e.g. student_handbook"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Category</label>
                  <select
                    value={editingPage.category ?? 'Institutional'}
                    onChange={e => setEditingPage({ ...editingPage, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Institutional">Institutional</option>
                    <option value="Academics">Academics</option>
                    <option value="Admissions">Admissions</option>
                    <option value="Policy">Policy & Regulations</option>
                    <option value="Campus">Campus & Student Life</option>
                    <option value="Custom">Custom Page</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-300">Status</label>
                  <div className="flex items-center gap-4 pt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer text-slate-200">
                      <input
                        type="checkbox"
                        checked={Boolean(editingPage.isPublished)}
                        onChange={e => setEditingPage({ ...editingPage, isPublished: e.target.checked })}
                        className="rounded accent-teal-500"
                      />
                      Published on Public Site
                    </label>
                  </div>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="font-bold text-slate-300">Summary / Meta Description</label>
                  <input
                    type="text"
                    value={editingPage.summary ?? ''}
                    onChange={e => setEditingPage({ ...editingPage, summary: e.target.value })}
                    placeholder="Brief description for search snippets"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="font-bold text-slate-300">Page Content (Markdown / Text)</label>
                  <textarea
                    rows={12}
                    value={editingPage.content ?? ''}
                    onChange={e => setEditingPage({ ...editingPage, content: e.target.value })}
                    placeholder="Write page content in markdown format..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono leading-relaxed"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingPage(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSavePage(editingPage)}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save & Publish Page'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Pages Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Page Title & Summary</th>
                  <th className="p-4">Slug / Route</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {pages.map(page => (
                  <tr key={page.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{page.title}</div>
                      <div className="text-[11px] text-slate-400 line-clamp-1">{page.summary}</div>
                    </td>
                    <td className="p-4 font-mono text-teal-400 text-xs">/{page.slug}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                        {page.category}
                      </span>
                    </td>
                    <td className="p-4">
                      {page.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                          PUBLISHED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold text-[10px]">
                          DRAFT
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditingPage(page);
                          setIsNewPage(false);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-teal-600 text-slate-300 hover:text-white transition-colors"
                        title="Edit Page"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeletePageId === page.id ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleDeletePage(page.id)}
                            className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeletePageId(null)}
                            className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[10px] font-bold"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setConfirmDeletePageId(page.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors"
                          title="Delete Page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. NAVIGATION MENUS SUBTAB */}
      {/* ======================================================== */}
      {subTab === 'menus' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Navigation Menus Manager</h3>
              <p className="text-xs text-slate-400">Add, edit, and reorder header and footer links and dropdown sub-items</p>
            </div>
            <button
              onClick={() => {
                const newMenu: NavigationMenuItem = {
                  id: `menu-${Date.now()}`,
                  label: '',
                  targetViewOrUrl: 'public_home',
                  isExternal: false,
                  order: menus.length + 1,
                  isVisible: true,
                  menuLocation: 'header'
                };
                setMenus([...menus, newMenu]);
              }}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Menu Item</span>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            {menus.map((m, idx) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-6 text-center font-mono font-bold text-slate-500">{idx + 1}</span>
                  <input
                    type="text"
                    value={m.label ?? ''}
                    onChange={e => {
                      const updated = [...menus];
                      updated[idx].label = e.target.value;
                      setMenus(updated);
                    }}
                    placeholder="Menu Label"
                    className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white font-bold w-44"
                  />
                  <input
                    type="text"
                    value={m.targetViewOrUrl ?? ''}
                    onChange={e => {
                      const updated = [...menus];
                      updated[idx].targetViewOrUrl = e.target.value;
                      setMenus(updated);
                    }}
                    placeholder="Target View or URL"
                    className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-teal-400 font-mono flex-1"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1 text-[11px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={m.isVisible}
                      onChange={e => {
                        const updated = [...menus];
                        updated[idx].isVisible = e.target.checked;
                        setMenus(updated);
                      }}
                      className="rounded accent-teal-500"
                    />
                    Visible
                  </label>

                  <button
                    onClick={() => {
                      setMenus(menus.filter(item => item.id !== m.id));
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex justify-end pt-3">
              <button
                onClick={() => handleSaveMenus(menus)}
                disabled={saving}
                className="px-6 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-teal-950"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Navigation Menus'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. CTA BUTTONS SUBTAB */}
      {/* ======================================================== */}
      {subTab === 'buttons' && (
        <div className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-black text-white">Call-To-Action (CTA) Buttons Control</h3>
            <p className="text-xs text-slate-400">Configure label, target view, and display state of website-wide action triggers</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {buttons.map(btn => (
              <div key={btn.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-mono text-xs font-bold text-teal-400">{btn.buttonKey}</span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-slate-300">
                    <input
                      type="checkbox"
                      checked={btn.isActive}
                      onChange={e => {
                        const updated = buttons.map(b => b.id === btn.id ? { ...b, isActive: e.target.checked } : b);
                        setButtons(updated);
                      }}
                      className="rounded accent-teal-500"
                    />
                    Active
                  </label>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Button Text</label>
                    <input
                      type="text"
                      value={btn.label ?? ''}
                      onChange={e => {
                        const updated = buttons.map(b => b.id === btn.id ? { ...b, label: e.target.value } : b);
                        setButtons(updated);
                      }}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Target Portal View or Link</label>
                    <input
                      type="text"
                      value={btn.targetViewOrUrl ?? ''}
                      onChange={e => {
                        const updated = buttons.map(b => b.id === btn.id ? { ...b, targetViewOrUrl: e.target.value } : b);
                        setButtons(updated);
                      }}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-teal-400 font-mono"
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 italic">{btn.locationDescription}</p>

                  <button
                    onClick={() => handleSaveButton(btn)}
                    className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-teal-600 text-slate-200 hover:text-white font-bold text-xs transition-colors"
                  >
                    Apply Changes
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. MEDIA LIBRARY SUBTAB */}
      {/* ======================================================== */}
      {subTab === 'media' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Media Library & Institutional Assets</h3>
              <p className="text-xs text-slate-400">Upload, categorize, and copy URLs of logos, prospectuses, campus photos, and handbooks</p>
            </div>
            <button
              onClick={() => setNewMediaModal(true)}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span>Index New Media Asset</span>
            </button>
          </div>

          {/* Add Media Modal */}
          {newMediaModal && (
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-teal-500/50 shadow-2xl space-y-3">
              <h4 className="text-sm font-black text-white">Add New Institutional Media Asset</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1">Asset Title</label>
                  <input
                    type="text"
                    value={newMedia.title ?? ''}
                    onChange={e => setNewMedia({ ...newMedia, title: e.target.value })}
                    placeholder="e.g. 2025/2026 Academic Brochure"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-300 block mb-1">Category</label>
                  <select
                    value={newMedia.category ?? 'Image'}
                    onChange={e => setNewMedia({ ...newMedia, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Image">Campus Photography</option>
                    <option value="Logo">Official Seal / Logo</option>
                    <option value="PDF">Policy / Handbook (PDF)</option>
                    <option value="Prospectus">College Prospectus</option>
                    <option value="Document">Administrative Document</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-slate-300 block mb-1">URL (Unsplash or direct asset path)</label>
                  <input
                    type="text"
                    value={newMedia.url ?? ''}
                    onChange={e => setNewMedia({ ...newMedia, url: e.target.value })}
                    placeholder="https://... or /downloads/prospectus.pdf"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setNewMediaModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddMedia}
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold"
                >
                  Save Asset
                </button>
              </div>
            </div>
          )}

          {/* Media Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mediaList.map(med => (
              <div key={med.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="h-36 rounded-xl bg-slate-950 overflow-hidden border border-slate-800 relative flex items-center justify-center">
                  {med.category === 'Image' || med.category === 'Logo' ? (
                    <img
                      src={med.url}
                      alt={med.title}
                      className="w-full h-full object-cover"
                      onError={e => {
                        (e.target as any).src = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400';
                      }}
                    />
                  ) : (
                    <div className="text-center p-4">
                      <FileText className="w-10 h-10 text-teal-400 mx-auto mb-1" />
                      <span className="text-[10px] font-mono text-slate-400 uppercase">{med.category}</span>
                    </div>
                  )}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 backdrop-blur-xs text-[10px] font-bold text-teal-300 uppercase">
                    {med.category}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="font-bold text-white text-xs truncate">{med.title}</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">{med.url}</div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(med.url);
                      showNotification('success', 'Asset URL copied to clipboard!');
                    }}
                    className="text-teal-400 hover:text-teal-300 flex items-center gap-1 font-semibold"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </button>

                  {confirmDeleteMediaId === med.id ? (
                    <span className="inline-flex items-center gap-1">
                      <button
                        onClick={async () => {
                          await fetch(`/api/admin/cms/media/${med.id}`, { method: 'DELETE' });
                          setMediaList(mediaList.filter(m => m.id !== med.id));
                          setConfirmDeleteMediaId(null);
                          showNotification('success', 'Media record removed.');
                          broadcastUpdate();
                          onRefresh();
                        }}
                        className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setConfirmDeleteMediaId(null)}
                        className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold"
                      >
                        No
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteMediaId(med.id)}
                      className="text-slate-500 hover:text-rose-400"
                      title="Delete Media"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 6. FAQS SUBTAB */}
      {/* ======================================================== */}
      {subTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-white">Frequently Asked Questions & Answers</h3>
              <p className="text-xs text-slate-400">Institutional Q&As presented on the public portal and help desk</p>
            </div>
            <button
              onClick={() => {
                setEditingFaq({
                  id: `faq-${Date.now()}`,
                  question: '',
                  answer: '',
                  category: 'General',
                  order: faqList.length + 1,
                  isPublished: true
                });
              }}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ</span>
            </button>
          </div>

          {editingFaq && (
            <div className="p-5 rounded-2xl bg-slate-900 border-2 border-teal-500/50 shadow-2xl space-y-3">
              <h4 className="text-sm font-black text-white">Edit FAQ</h4>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 block mb-1">Question</label>
                  <input
                    type="text"
                    value={editingFaq.question ?? ''}
                    onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Answer</label>
                  <textarea
                    rows={4}
                    value={editingFaq.answer ?? ''}
                    onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <select
                    value={editingFaq.category ?? 'General'}
                    onChange={e => setEditingFaq({ ...editingFaq, category: e.target.value as any })}
                    className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  >
                    <option value="Admissions">Admissions</option>
                    <option value="Academics">Academics</option>
                    <option value="Portal">Portal</option>
                    <option value="Payments">Payments</option>
                    <option value="Hostel">Hostel</option>
                    <option value="General">General</option>
                  </select>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingFaq(null)}
                      className="px-4 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSaveFaq(editingFaq)}
                      className="px-4 py-1.5 rounded-lg bg-teal-600 text-white font-bold"
                    >
                      Save FAQ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {faqList.map(item => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded bg-teal-500/20 text-teal-400 text-[10px] font-bold uppercase mb-1">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-black text-white">{item.question}</h4>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEditingFaq(item)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-teal-600 text-slate-300 hover:text-white"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteFaqId === item.id ? (
                      <span className="inline-flex items-center gap-1">
                        <button
                          onClick={async () => {
                            await fetch(`/api/admin/cms/faqs/${item.id}`, { method: 'DELETE' });
                            setFaqList(faqList.filter(f => f.id !== item.id));
                            setConfirmDeleteFaqId(null);
                            showNotification('success', 'FAQ deleted.');
                            broadcastUpdate();
                            onRefresh();
                          }}
                          className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDeleteFaqId(null)}
                          className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[10px] font-bold"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteFaqId(item.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
