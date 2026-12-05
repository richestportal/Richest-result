import { Express, Request, Response } from 'express';
import { getDatabase, saveDatabase, addAuditLog, resetDatabaseToDefault } from './db';
import {
  HomepageConfig,
  WebsitePage,
  NavigationMenuItem,
  WebsiteCTAButton,
  MediaItem,
  FAQItem,
  FeatureFlags,
  RolePermissionDefinition,
  FeeScheduleItem,
  Student,
  Staff,
  Course,
  Department,
  Faculty,
  Programme,
  User,
  Result,
  NewsArticle,
  EventItem,
  AnnouncementItem
} from '../src/types';

export function registerCPanelRoutes(app: Express) {
  // 1. Unified Full C-Panel Data Endpoint
  app.get('/api/admin/cpanel-data', (req: Request, res: Response) => {
    const db = getDatabase();

    const totalRevenue = db.payments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const totalInvoiced = db.invoices.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
    const totalOutstanding = Math.max(0, totalInvoiced - totalRevenue);

    const maleStudents = db.students.filter(s => s.gender === 'Male').length;
    const femaleStudents = db.students.filter(s => s.gender === 'Female').length;

    const programmeStats = db.programmes.map(p => ({
      programmeId: p.id,
      name: p.name,
      code: p.code,
      studentCount: db.students.filter(s => s.programmeId === p.id).length
    }));

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      stats: {
        usersCount: db.users.length,
        studentsCount: db.students.length,
        staffCount: db.staff.length,
        applicantsCount: db.applicants.length,
        coursesCount: db.courses.length,
        programmesCount: db.programmes.length,
        departmentsCount: db.departments.length,
        facultiesCount: db.faculties.length,
        totalRevenue,
        totalInvoiced,
        totalOutstanding,
        genderStats: { male: maleStudents, female: femaleStudents },
        programmeStats
      },
      homepageConfig: db.homepageConfig,
      websitePages: db.websitePages || [],
      navigationMenus: db.navigationMenus || [],
      websiteButtons: db.websiteButtons || [],
      mediaLibrary: db.mediaLibrary || [],
      faqs: db.faqs || [],
      featureFlags: db.featureFlags,
      rolesAndPermissions: db.rolesAndPermissions || [],
      feeSchedules: db.feeSchedules || [],
      settings: db.settings,
      users: db.users,
      students: db.students,
      staff: db.staff,
      applicants: db.applicants,
      faculties: db.faculties,
      departments: db.departments,
      programmes: db.programmes,
      courses: db.courses,
      results: db.results,
      payments: db.payments,
      invoices: db.invoices,
      news: db.news,
      events: db.events,
      announcements: db.announcements,
      academicCalendar: db.academicCalendar,
      auditLogs: db.auditLogs
    });
  });

  // 2. Homepage CMS Configuration (Hero, Stats, Welcome, Toggles)
  app.post('/api/admin/cms/homepage', (req: Request, res: Response) => {
    const { homepageConfig, adminUserId = 'usr-admin' } = req.body;
    if (!homepageConfig) {
      return res.status(400).json({ error: 'homepageConfig is required' });
    }

    const db = getDatabase();
    db.homepageConfig = {
      ...db.homepageConfig,
      ...homepageConfig
    };
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      'Updated Homepage CMS',
      'Website CMS',
      'Modified homepage hero, statistics, provost welcome, or section visibility'
    );

    res.json({ success: true, homepageConfig: db.homepageConfig });
  });

  // 3. Website Pages CRUD
  app.get('/api/admin/cms/pages', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({ pages: db.websitePages || [] });
  });

  app.post('/api/admin/cms/pages', (req: Request, res: Response) => {
    const { page, adminUserId = 'usr-admin' } = req.body;
    if (!page || !page.title || !page.slug) {
      return res.status(400).json({ error: 'Page title and slug are required' });
    }

    const db = getDatabase();
    if (!db.websitePages) db.websitePages = [];

    const existingIndex = db.websitePages.findIndex(p => p.id === page.id || p.slug === page.slug);
    const updatedPage: WebsitePage = {
      id: page.id || `page-${Date.now()}`,
      title: page.title.trim(),
      slug: page.slug.trim().toLowerCase().replace(/\s+/g, '_'),
      category: page.category || 'Institutional',
      summary: page.summary || '',
      content: page.content || '',
      featuredImageUrl: page.featuredImageUrl || '',
      isPublished: page.isPublished !== undefined ? Boolean(page.isPublished) : true,
      isCustom: page.isCustom !== undefined ? Boolean(page.isCustom) : true,
      metaTitle: page.metaTitle || page.title,
      metaDescription: page.metaDescription || page.summary,
      lastUpdated: new Date().toISOString(),
      author: page.author || 'Super Admin'
    };

    if (existingIndex >= 0) {
      db.websitePages[existingIndex] = updatedPage;
    } else {
      db.websitePages.push(updatedPage);
    }
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      existingIndex >= 0 ? 'Updated Website Page' : 'Created Website Page',
      'CMS Pages',
      `Modified page "${updatedPage.title}" (${updatedPage.slug})`
    );

    res.json({ success: true, page: updatedPage, pages: db.websitePages });
  });

  app.delete('/api/admin/cms/pages/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    if (!db.websitePages) db.websitePages = [];

    const pageIndex = db.websitePages.findIndex(p => p.id === id);
    if (pageIndex === -1) {
      return res.status(404).json({ error: 'Page not found' });
    }

    const removed = db.websitePages.splice(pageIndex, 1)[0];
    saveDatabase();

    addAuditLog(
      'usr-admin',
      'Super Administrator',
      'super_admin',
      'Deleted Website Page',
      'CMS Pages',
      `Deleted page "${removed.title}" (${removed.slug})`
    );

    res.json({ success: true, pages: db.websitePages });
  });

  // 4. Navigation Menus CRUD
  app.post('/api/admin/cms/menus', (req: Request, res: Response) => {
    const { menus, menu, adminUserId = 'usr-admin' } = req.body;
    const db = getDatabase();

    if (Array.isArray(menus)) {
      db.navigationMenus = menus;
      saveDatabase();
      addAuditLog(adminUserId, 'Super Administrator', 'super_admin', 'Reordered Navigation Menus', 'Website CMS', 'Bulk updated navigation items');
      return res.json({ success: true, menus: db.navigationMenus });
    }

    if (menu) {
      if (!db.navigationMenus) db.navigationMenus = [];
      const idx = db.navigationMenus.findIndex(m => m.id === menu.id);
      const updatedMenu: NavigationMenuItem = {
        id: menu.id || `menu-${Date.now()}`,
        label: menu.label.trim(),
        targetViewOrUrl: menu.targetViewOrUrl.trim(),
        isExternal: Boolean(menu.isExternal),
        order: menu.order || db.navigationMenus.length + 1,
        isVisible: menu.isVisible !== undefined ? Boolean(menu.isVisible) : true,
        menuLocation: menu.menuLocation || 'header',
        iconName: menu.iconName || 'Link',
        subItems: menu.subItems || []
      };

      if (idx >= 0) {
        db.navigationMenus[idx] = updatedMenu;
      } else {
        db.navigationMenus.push(updatedMenu);
      }
      saveDatabase();

      addAuditLog(adminUserId, 'Super Administrator', 'super_admin', 'Updated Navigation Menu', 'Website CMS', `Saved menu item "${updatedMenu.label}"`);
      return res.json({ success: true, menu: updatedMenu, menus: db.navigationMenus });
    }

    res.status(400).json({ error: 'Either menus array or menu object is required' });
  });

  app.delete('/api/admin/cms/menus/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    if (!db.navigationMenus) db.navigationMenus = [];

    db.navigationMenus = db.navigationMenus.filter(m => m.id !== id);
    saveDatabase();

    res.json({ success: true, menus: db.navigationMenus });
  });

  // 5. Website CTA Buttons
  app.post('/api/admin/cms/buttons', (req: Request, res: Response) => {
    const { buttons, button, adminUserId = 'usr-admin' } = req.body;
    const db = getDatabase();

    if (Array.isArray(buttons)) {
      db.websiteButtons = buttons;
      saveDatabase();
      return res.json({ success: true, buttons: db.websiteButtons });
    }

    if (button) {
      if (!db.websiteButtons) db.websiteButtons = [];
      const idx = db.websiteButtons.findIndex(b => b.id === button.id || b.buttonKey === button.buttonKey);
      if (idx >= 0) {
        db.websiteButtons[idx] = { ...db.websiteButtons[idx], ...button };
      } else {
        db.websiteButtons.push({
          id: button.id || `btn-${Date.now()}`,
          buttonKey: button.buttonKey || `key_${Date.now()}`,
          label: button.label || 'Action Button',
          targetViewOrUrl: button.targetViewOrUrl || 'public_home',
          isExternal: Boolean(button.isExternal),
          isActive: button.isActive !== undefined ? Boolean(button.isActive) : true,
          styleVariant: button.styleVariant || 'primary',
          iconName: button.iconName,
          locationDescription: button.locationDescription || ''
        });
      }
      saveDatabase();
      return res.json({ success: true, buttons: db.websiteButtons });
    }

    res.status(400).json({ error: 'button or buttons payload required' });
  });

  // 6. Media Library Management
  app.post('/api/admin/cms/media', (req: Request, res: Response) => {
    const { media, adminUserId = 'usr-admin' } = req.body;
    if (!media || !media.title || !media.url) {
      return res.status(400).json({ error: 'Media title and url are required' });
    }

    const db = getDatabase();
    if (!db.mediaLibrary) db.mediaLibrary = [];

    const newMedia: MediaItem = {
      id: media.id || `med-${Date.now()}`,
      title: media.title.trim(),
      fileName: media.fileName || 'asset.jpg',
      category: media.category || 'Image',
      url: media.url.trim(),
      fileSize: media.fileSize || '1.2 MB',
      mimeType: media.mimeType || 'image/jpeg',
      uploadedAt: new Date().toISOString(),
      uploadedBy: media.uploadedBy || 'Super Admin',
      description: media.description || ''
    };

    const idx = db.mediaLibrary.findIndex(m => m.id === newMedia.id);
    if (idx >= 0) {
      db.mediaLibrary[idx] = newMedia;
    } else {
      db.mediaLibrary.unshift(newMedia);
    }
    saveDatabase();

    addAuditLog(adminUserId, 'Super Administrator', 'super_admin', 'Added Media Asset', 'Media Library', `Uploaded asset "${newMedia.title}"`);
    res.json({ success: true, media: newMedia, mediaLibrary: db.mediaLibrary });
  });

  app.delete('/api/admin/cms/media/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    if (!db.mediaLibrary) db.mediaLibrary = [];

    db.mediaLibrary = db.mediaLibrary.filter(m => m.id !== id);
    saveDatabase();

    res.json({ success: true, mediaLibrary: db.mediaLibrary });
  });

  // 7. FAQs Management
  app.post('/api/admin/cms/faqs', (req: Request, res: Response) => {
    const { faq, adminUserId = 'usr-admin' } = req.body;
    if (!faq || !faq.question || !faq.answer) {
      return res.status(400).json({ error: 'Question and answer are required' });
    }

    const db = getDatabase();
    if (!db.faqs) db.faqs = [];

    const updatedFaq: FAQItem = {
      id: faq.id || `faq-${Date.now()}`,
      question: faq.question.trim(),
      answer: faq.answer.trim(),
      category: faq.category || 'General',
      order: faq.order || db.faqs.length + 1,
      isPublished: faq.isPublished !== undefined ? Boolean(faq.isPublished) : true
    };

    const idx = db.faqs.findIndex(f => f.id === updatedFaq.id);
    if (idx >= 0) {
      db.faqs[idx] = updatedFaq;
    } else {
      db.faqs.push(updatedFaq);
    }
    saveDatabase();

    res.json({ success: true, faq: updatedFaq, faqs: db.faqs });
  });

  app.delete('/api/admin/cms/faqs/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    if (!db.faqs) db.faqs = [];

    db.faqs = db.faqs.filter(f => f.id !== id);
    saveDatabase();

    res.json({ success: true, faqs: db.faqs });
  });

  // 7b. Posts & News Articles Full CRUD
  app.get('/api/admin/news', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({ news: db.news || [] });
  });

  app.get('/api/admin/news/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    const article = (db.news || []).find(n => n.id === id || n.slug === id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    res.json({ article });
  });

  app.post('/api/admin/news', (req: Request, res: Response) => {
    const { post, adminUserId = 'usr-admin' } = req.body;
    if (!post || !post.title) {
      return res.status(400).json({ error: 'Post title is required' });
    }

    const db = getDatabase();
    if (!db.news) db.news = [];

    const rawSlug = (post.slug && post.slug.trim()) ? post.slug.trim() : post.title.trim();
    const slug = rawSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    const wordCount = (post.content || '').trim().split(/\s+/).length;
    const readingTime = Math.max(1, Math.ceil(wordCount / 200));

    const updatedPost: NewsArticle = {
      id: post.id || `news-${Date.now()}`,
      title: post.title.trim(),
      slug,
      summary: post.summary || post.excerpt || (post.content ? post.content.slice(0, 180) + '...' : ''),
      content: post.content || '',
      category: post.category || 'Academic',
      author: post.author || 'Director of Information & Public Relations',
      publishDate: post.publishDate || new Date().toISOString().split('T')[0],
      imageUrl: post.imageUrl || 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=80',
      isFeatured: Boolean(post.isFeatured),
      status: post.status || 'published',
      tags: Array.isArray(post.tags)
        ? post.tags
        : (typeof post.tags === 'string'
          ? post.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
          : []),
      excerpt: post.excerpt || post.summary || '',
      seoTitle: post.seoTitle || post.title,
      seoDescription: post.seoDescription || post.summary || '',
      lastUpdated: new Date().toISOString(),
      views: post.views || 0,
      readingTimeMinutes: readingTime
    };

    const idx = db.news.findIndex(n => n.id === updatedPost.id);
    if (idx >= 0) {
      db.news[idx] = updatedPost;
    } else {
      db.news.unshift(updatedPost);
    }
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      idx >= 0 ? 'Updated Post/Article' : 'Created Post/Article',
      'Posts/News Management',
      `${idx >= 0 ? 'Edited' : 'Created'} article "${updatedPost.title}" [Status: ${updatedPost.status}]`
    );

    res.json({ success: true, post: updatedPost, news: db.news });
  });

  app.patch('/api/admin/news/:id/status', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, adminUserId = 'usr-admin' } = req.body;
    const db = getDatabase();
    if (!db.news) db.news = [];

    const article = db.news.find(n => n.id === id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const validStatuses = ['published', 'draft', 'unpublished', 'archived', 'trashed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    article.status = status;
    article.lastUpdated = new Date().toISOString();
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      'Changed Article Status',
      'Posts/News Management',
      `Changed status of "${article.title}" to ${status}`
    );

    res.json({ success: true, post: article, news: db.news });
  });

  app.delete('/api/admin/news/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { permanent, adminUserId = 'usr-admin' } = req.query;
    const db = getDatabase();
    if (!db.news) db.news = [];

    const idx = db.news.findIndex(n => n.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const article = db.news[idx];

    if (permanent === 'true' || article.status === 'trashed') {
      db.news.splice(idx, 1);
      saveDatabase();
      addAuditLog(
        typeof adminUserId === 'string' ? adminUserId : 'usr-admin',
        'Super Administrator',
        'super_admin',
        'Permanently Deleted Article',
        'Posts/News Management',
        `Permanently removed article "${article.title}"`
      );
    } else {
      article.status = 'trashed';
      article.lastUpdated = new Date().toISOString();
      saveDatabase();
      addAuditLog(
        typeof adminUserId === 'string' ? adminUserId : 'usr-admin',
        'Super Administrator',
        'super_admin',
        'Moved Article to Trash',
        'Posts/News Management',
        `Moved article "${article.title}" to trash`
      );
    }

    res.json({ success: true, news: db.news });
  });

  app.patch('/api/admin/news/:id/restore', (req: Request, res: Response) => {
    const { id } = req.params;
    const { adminUserId = 'usr-admin' } = req.body;
    const db = getDatabase();
    if (!db.news) db.news = [];

    const article = db.news.find(n => n.id === id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    article.status = 'draft';
    article.lastUpdated = new Date().toISOString();
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      'Restored Article',
      'Posts/News Management',
      `Restored article "${article.title}" to draft`
    );

    res.json({ success: true, post: article, news: db.news });
  });

  // Announcements CRUD
  app.get('/api/admin/announcements', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({ announcements: db.announcements || [] });
  });

  app.post('/api/admin/announcements', (req: Request, res: Response) => {
    const { announcement, adminUserId = 'usr-admin' } = req.body;
    if (!announcement || !announcement.title) {
      return res.status(400).json({ error: 'Announcement title is required' });
    }

    const db = getDatabase();
    if (!db.announcements) db.announcements = [];

    const updatedAnnounce: AnnouncementItem = {
      id: announcement.id || `ann-${Date.now()}`,
      title: announcement.title.trim(),
      message: announcement.message || announcement.content || '',
      content: announcement.content || announcement.message || '',
      date: announcement.date || new Date().toISOString(),
      publishedAt: announcement.publishedAt || new Date().toISOString(),
      priority: announcement.priority || 'high',
      targetAudience: announcement.targetAudience || 'all',
      category: announcement.category || 'General',
      referenceNo: announcement.referenceNo || `RIGCHEST/CIR/${new Date().getFullYear()}/${(db.announcements.length + 1).toString().padStart(3, '0')}`,
      issuedBy: announcement.issuedBy || 'Office of the Registrar',
      isActive: announcement.isActive !== undefined ? Boolean(announcement.isActive) : true,
      isPinned: Boolean(announcement.isPinned)
    };

    const idx = db.announcements.findIndex(a => a.id === updatedAnnounce.id);
    if (idx >= 0) {
      db.announcements[idx] = updatedAnnounce;
    } else {
      db.announcements.unshift(updatedAnnounce);
    }
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      idx >= 0 ? 'Updated Circular Announcement' : 'Broadcast Circular Announcement',
      'Circular Announcements',
      `Circular "${updatedAnnounce.title}" [Priority: ${updatedAnnounce.priority}]`
    );

    res.json({ success: true, announcement: updatedAnnounce, announcements: db.announcements });
  });

  app.delete('/api/admin/announcements/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    if (!db.announcements) db.announcements = [];

    const idx = db.announcements.findIndex(a => a.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    db.announcements.splice(idx, 1);
    saveDatabase();

    res.json({ success: true, announcements: db.announcements });
  });

  // Events CRUD
  app.get('/api/admin/events', (req: Request, res: Response) => {
    const db = getDatabase();
    res.json({ events: db.events || [] });
  });

  app.post('/api/admin/events', (req: Request, res: Response) => {
    const { event, adminUserId = 'usr-admin' } = req.body;
    if (!event || !event.title) {
      return res.status(400).json({ error: 'Event title is required' });
    }

    const db = getDatabase();
    if (!db.events) db.events = [];

    const updatedEvent: EventItem = {
      id: event.id || `event-${Date.now()}`,
      title: event.title.trim(),
      description: event.description || '',
      date: event.date || new Date().toISOString().split('T')[0],
      time: event.time || '10:00 AM',
      venue: event.venue || 'College Convocation Arena',
      category: event.category || 'Academic',
      isPublic: event.isPublic !== undefined ? Boolean(event.isPublic) : true,
      status: event.status || 'published',
      imageUrl: event.imageUrl || 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=800&auto=format&fit=crop&q=80',
      registrationUrl: event.registrationUrl || ''
    };

    const idx = db.events.findIndex(e => e.id === updatedEvent.id);
    if (idx >= 0) {
      db.events[idx] = updatedEvent;
    } else {
      db.events.unshift(updatedEvent);
    }
    saveDatabase();

    res.json({ success: true, event: updatedEvent, events: db.events });
  });

  app.delete('/api/admin/events/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    if (!db.events) db.events = [];

    db.events = db.events.filter(e => e.id !== id);
    saveDatabase();

    res.json({ success: true, events: db.events });
  });

  // 8. Feature Flags & Maintenance Mode
  app.post('/api/admin/feature-flags', (req: Request, res: Response) => {
    const { featureFlags, adminUserId = 'usr-admin' } = req.body;
    if (!featureFlags) {
      return res.status(400).json({ error: 'featureFlags object is required' });
    }

    const db = getDatabase();
    db.featureFlags = {
      ...db.featureFlags,
      ...featureFlags
    };
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      'Modified Feature Flags',
      'System Control',
      `Toggled portal feature flags (Maintenance mode: ${db.featureFlags.maintenanceMode ? 'ACTIVE' : 'OFF'})`
    );

    res.json({ success: true, featureFlags: db.featureFlags });
  });

  // 9. Roles & Permissions Matrix
  app.post('/api/admin/roles-permissions', (req: Request, res: Response) => {
    const { rolePermission, adminUserId = 'usr-admin' } = req.body;
    if (!rolePermission || !rolePermission.role) {
      return res.status(400).json({ error: 'Role permission definition required' });
    }

    const db = getDatabase();
    if (!db.rolesAndPermissions) db.rolesAndPermissions = [];

    const idx = db.rolesAndPermissions.findIndex(r => r.role === rolePermission.role);
    if (idx >= 0) {
      db.rolesAndPermissions[idx] = { ...db.rolesAndPermissions[idx], ...rolePermission };
    } else {
      db.rolesAndPermissions.push(rolePermission);
    }
    saveDatabase();

    addAuditLog(adminUserId, 'Super Administrator', 'super_admin', 'Modified RBAC Matrix', 'Security', `Updated permissions for role: ${rolePermission.role}`);
    res.json({ success: true, rolesAndPermissions: db.rolesAndPermissions });
  });

  // 10. Student Management CRUD (Create / Edit / Suspend / Password Reset)
  app.post('/api/admin/students/upsert', (req: Request, res: Response) => {
    const { student, adminUserId = 'usr-admin' } = req.body;
    if (!student || !student.firstName || !student.lastName) {
      return res.status(400).json({ error: 'Student first and last names are required' });
    }

    const db = getDatabase();
    const existingIdx = db.students.findIndex(s => s.id === student.id || (student.matricNumber && s.matricNumber === student.matricNumber));

    let updatedStudent: Student;

    if (existingIdx >= 0) {
      updatedStudent = {
        ...db.students[existingIdx],
        ...student
      };
      db.students[existingIdx] = updatedStudent;
      // Sync user table full name & phone
      const userIdx = db.users.findIndex(u => u.id === updatedStudent.userId);
      if (userIdx >= 0) {
        db.users[userIdx].fullName = `${updatedStudent.firstName} ${updatedStudent.lastName}`;
        if (updatedStudent.phoneNumber) db.users[userIdx].phoneNumber = updatedStudent.phoneNumber;
      }
    } else {
      const studentId = `std-${Date.now()}`;
      const userId = `usr-st-${Date.now()}`;
      const matric = student.matricNumber || `RGCHST/${new Date().getFullYear()}/${(db.students.length + 1).toString().padStart(4, '0')}`;

      // Create linked user account
      const newUser: User = {
        id: userId,
        email: student.email || `cadet.${Date.now()}@rgchst.edu.ng`,
        fullName: `${student.firstName} ${student.lastName}`,
        role: 'student',
        phoneNumber: student.phoneNumber || '',
        departmentId: student.departmentId || 'dept-chew',
        isActive: true,
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);

      updatedStudent = {
        id: studentId,
        userId,
        matricNumber: matric,
        fullName: `${student.firstName} ${student.lastName}`.trim(),
        phone: student.phoneNumber || student.phone || '',
        firstName: student.firstName,
        lastName: student.lastName,
        otherNames: student.otherNames || '',
        email: newUser.email,
        phoneNumber: student.phoneNumber || '',
        gender: student.gender || 'Male',
        dob: student.dateOfBirth || student.dob || '2004-05-12',
        dateOfBirth: student.dateOfBirth || student.dob || '2004-05-12',
        stateOfOrigin: student.stateOfOrigin || 'Kano',
        lga: student.lga || 'Kano Municipal',
        bloodGroup: student.bloodGroup || 'O+',
        genotype: student.genotype || 'AA',
        programmeId: student.programmeId || 'prog-chew',
        departmentId: student.departmentId || 'dept-chew',
        level: Number(student.level) || 100,
        admissionYear: Number(student.admissionYear) || new Date().getFullYear(),
        academicStatus: student.academicStatus || 'Good Standing',
        cgpa: Number(student.cgpa) || 3.85,
        isActive: student.isActive !== undefined ? Boolean(student.isActive) : true,
        isSuspended: Boolean(student.isSuspended),
        passportUrl: student.passportUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        nin: student.nin || '45892104928',
        isGraduated: Boolean(student.isGraduated)
      };

      db.students.unshift(updatedStudent);
    }
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      existingIdx >= 0 ? 'Updated Student Profile' : 'Enrolled New Student',
      'Student Records',
      `Saved student: ${updatedStudent.firstName} ${updatedStudent.lastName} (${updatedStudent.matricNumber})`
    );

    res.json({ success: true, student: updatedStudent, students: db.students });
  });

  app.post('/api/admin/students/status', (req: Request, res: Response) => {
    const { studentId, isActive, isSuspended, suspensionReason, adminUserId = 'usr-admin' } = req.body;
    const db = getDatabase();

    const student = db.students.find(s => s.id === studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    if (isActive !== undefined) student.isActive = Boolean(isActive);
    if (isSuspended !== undefined) student.isSuspended = Boolean(isSuspended);

    // Sync user active state
    const user = db.users.find(u => u.id === student.userId);
    if (user) {
      user.isActive = student.isActive && !student.isSuspended;
    }
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      'Modified Student Status',
      'Student Records',
      `Student ${student.matricNumber} status changed: Active=${student.isActive}, Suspended=${student.isSuspended}. Reason: ${suspensionReason || 'None'}`
    );

    res.json({ success: true, student, students: db.students });
  });

  // 11. Staff Management CRUD
  app.post('/api/admin/staff/upsert', (req: Request, res: Response) => {
    const { staff, adminUserId = 'usr-admin' } = req.body;
    if (!staff || !staff.firstName || !staff.lastName) {
      return res.status(400).json({ error: 'Staff names are required' });
    }

    const db = getDatabase();
    const existingIdx = db.staff.findIndex(s => s.id === staff.id || (staff.staffId && s.staffId === staff.staffId));

    let updatedStaff: Staff;

    if (existingIdx >= 0) {
      updatedStaff = {
        ...db.staff[existingIdx],
        ...staff
      };
      db.staff[existingIdx] = updatedStaff;

      const userIdx = db.users.findIndex(u => u.id === updatedStaff.userId);
      if (userIdx >= 0) {
        db.users[userIdx].fullName = `${updatedStaff.title || ''} ${updatedStaff.firstName} ${updatedStaff.lastName}`.trim();
        if (updatedStaff.email) db.users[userIdx].email = updatedStaff.email;
        if (updatedStaff.role) db.users[userIdx].role = updatedStaff.role as any;
      }
    } else {
      const sId = `stf-${Date.now()}`;
      const uId = `usr-stf-${Date.now()}`;
      const staffCode = staff.staffId || `RGCHST/STAFF/${(db.staff.length + 1).toString().padStart(3, '0')}`;

      const newUser: User = {
        id: uId,
        email: staff.email || `staff.${Date.now()}@rgchst.edu.ng`,
        fullName: `${staff.title || ''} ${staff.firstName} ${staff.lastName}`.trim(),
        role: (staff.role as any) || 'lecturer',
        phoneNumber: staff.phoneNumber || '',
        departmentId: staff.departmentId || '',
        isActive: true,
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);

      const staffFullName = `${staff.title || ''} ${staff.firstName || ''} ${staff.lastName || ''}`.trim() || 'Staff Member';
      const staffPhone = staff.phoneNumber || staff.phone || '';
      const staffDesignation = staff.designation || staff.rank || 'Senior Lecturer';

      updatedStaff = {
        id: sId,
        userId: uId,
        staffId: staffCode,
        fullName: staffFullName,
        phone: staffPhone,
        designation: staffDesignation,
        title: staff.title || 'MSc',
        firstName: staff.firstName,
        lastName: staff.lastName,
        email: newUser.email,
        phoneNumber: staffPhone,
        departmentId: staff.departmentId || '',
        role: staff.role || 'lecturer',
        rank: staff.rank || staffDesignation,
        qualification: staff.qualification || 'M.Sc Public Health, B.Sc Nursing',
        employmentDate: staff.employmentDate || new Date().toISOString().split('T')[0],
        isActive: staff.isActive !== undefined ? Boolean(staff.isActive) : true,
        avatarUrl: staff.avatarUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&auto=format&fit=crop&q=80'
      };

      db.staff.unshift(updatedStaff);
    }
    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      existingIdx >= 0 ? 'Updated Staff Profile' : 'Added New Staff Member',
      'Staff Directory',
      `Saved staff member: ${updatedStaff.firstName} ${updatedStaff.lastName} (${updatedStaff.staffId})`
    );

    res.json({ success: true, staff: updatedStaff, allStaff: db.staff });
  });

  // 12. Academics: Session, Registration Window & Examination Period
  app.post('/api/admin/academics/session', (req: Request, res: Response) => {
    const {
      currentSession,
      currentSemester,
      isCourseRegistrationOpen,
      isAdmissionOpen,
      adminUserId = 'usr-admin'
    } = req.body;

    const db = getDatabase();

    if (currentSession) db.settings.currentSession = currentSession;
    if (currentSemester !== undefined) db.settings.currentSemester = (Number(currentSemester) === 2 ? 2 : 1);
    if (isCourseRegistrationOpen !== undefined) db.settings.isCourseRegistrationOpen = Boolean(isCourseRegistrationOpen);
    if (isAdmissionOpen !== undefined) db.settings.isAdmissionOpen = Boolean(isAdmissionOpen);

    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      'Switched Academic Session/Semester',
      'Academics',
      `Active Session: ${db.settings.currentSession}, Semester: ${db.settings.currentSemester}, CourseReg: ${db.settings.isCourseRegistrationOpen}, Admission: ${db.settings.isAdmissionOpen}`
    );

    res.json({ success: true, settings: db.settings });
  });

  // 13. Courses CRUD
  app.post('/api/admin/courses/upsert', (req: Request, res: Response) => {
    const { course, adminUserId = 'usr-admin' } = req.body;
    if (!course || !course.code || !course.title) {
      return res.status(400).json({ error: 'Course code and title are required' });
    }

    const db = getDatabase();
    const idx = db.courses.findIndex(c => c.id === course.id || c.code.toLowerCase() === course.code.toLowerCase());

    const updatedCourse: Course = {
      id: course.id || `crs-${Date.now()}`,
      code: course.code.trim().toUpperCase(),
      title: course.title.trim(),
      creditUnits: Number(course.creditUnits || course.credits) || 3,
      credits: Number(course.creditUnits || course.credits) || 3,
      departmentId: course.departmentId || 'dept-chew',
      programmeId: course.programmeId || 'prog-chew',
      courseType: (course.courseType as any) || 'Core',
      level: Number(course.level) || 100,
      semester: (Number(course.semester) === 2 ? 2 : 1),
      lecturerId: course.lecturerId || 'stf-004',
      lecturerName: course.lecturerName || course.instructorName || '',
      description: course.description || ''
    };

    if (idx >= 0) {
      db.courses[idx] = updatedCourse;
    } else {
      db.courses.push(updatedCourse);
    }
    saveDatabase();

    addAuditLog(adminUserId, 'Super Administrator', 'super_admin', 'Saved Course', 'Academics', `Course ${updatedCourse.code}: ${updatedCourse.title}`);
    res.json({ success: true, course: updatedCourse, courses: db.courses });
  });

  app.delete('/api/admin/courses/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    db.courses = db.courses.filter(c => c.id !== id);
    saveDatabase();
    res.json({ success: true, courses: db.courses });
  });

  // 14. Academic Results Moderation & Publishing
  app.post('/api/admin/results/moderate', (req: Request, res: Response) => {
    const { resultId, status, caScore, examScore, adminUserId = 'usr-admin' } = req.body;
    const db = getDatabase();

    const result = db.results.find(r => r.id === resultId);
    if (!result) {
      return res.status(404).json({ error: 'Result record not found' });
    }

    if (status) result.status = status;
    if (caScore !== undefined) result.caScore = Number(caScore);
    if (examScore !== undefined) result.examScore = Number(examScore);

    // Recompute total and grade
    result.totalScore = result.caScore + result.examScore;
    if (result.totalScore >= 75) {
      result.grade = 'A';
      result.gradePoint = 4.0;
    } else if (result.totalScore >= 70) {
      result.grade = 'AB';
      result.gradePoint = 3.5;
    } else if (result.totalScore >= 65) {
      result.grade = 'B';
      result.gradePoint = 3.25;
    } else if (result.totalScore >= 60) {
      result.grade = 'BC';
      result.gradePoint = 3.0;
    } else if (result.totalScore >= 55) {
      result.grade = 'C';
      result.gradePoint = 2.75;
    } else if (result.totalScore >= 50) {
      result.grade = 'CD';
      result.gradePoint = 2.5;
    } else if (result.totalScore >= 45) {
      result.grade = 'D';
      result.gradePoint = 2.25;
    } else if (result.totalScore >= 40) {
      result.grade = 'E';
      result.gradePoint = 2.0;
    } else {
      result.grade = 'F';
      result.gradePoint = 0.0;
    }

    saveDatabase();

    addAuditLog(
      adminUserId,
      'Super Administrator',
      'super_admin',
      'Moderated Result',
      'Examination & Records',
      `Result ${result.id} updated: Status=${result.status}, Total=${result.totalScore} (${result.grade})`
    );

    res.json({ success: true, result, results: db.results });
  });

  // 15. Fee Schedules CRUD
  app.post('/api/admin/fee-schedules/upsert', (req: Request, res: Response) => {
    const { feeItem, adminUserId = 'usr-admin' } = req.body;
    if (!feeItem || !feeItem.category || !feeItem.amount) {
      return res.status(400).json({ error: 'Fee category and amount are required' });
    }

    const db = getDatabase();
    if (!db.feeSchedules) db.feeSchedules = [];

    const updatedItem: FeeScheduleItem = {
      id: feeItem.id || `fee-${Date.now()}`,
      programmeId: feeItem.programmeId || '',
      programmeName: feeItem.programmeName || 'All Programmes',
      level: Number(feeItem.level) || 100,
      category: feeItem.category,
      amount: Number(feeItem.amount),
      session: feeItem.session || db.settings.currentSession,
      isCompulsory: feeItem.isCompulsory !== undefined ? Boolean(feeItem.isCompulsory) : true,
      dueDate: feeItem.dueDate || ''
    };

    const idx = db.feeSchedules.findIndex(f => f.id === updatedItem.id);
    if (idx >= 0) {
      db.feeSchedules[idx] = updatedItem;
    } else {
      db.feeSchedules.push(updatedItem);
    }
    saveDatabase();

    addAuditLog(adminUserId, 'Super Administrator', 'super_admin', 'Updated Fee Schedule', 'Bursary', `Configured fee: ${updatedItem.category} (₦${updatedItem.amount.toLocaleString()})`);
    res.json({ success: true, feeItem: updatedItem, feeSchedules: db.feeSchedules });
  });

  app.delete('/api/admin/fee-schedules/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const db = getDatabase();
    if (!db.feeSchedules) db.feeSchedules = [];

    db.feeSchedules = db.feeSchedules.filter(f => f.id !== id);
    saveDatabase();

    res.json({ success: true, feeSchedules: db.feeSchedules });
  });

  // 16. Institutional Database Backup Snapshot Export & Restore
  app.get('/api/admin/backup/export', (req: Request, res: Response) => {
    const db = getDatabase();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=RIGCHEST_DB_BACKUP_${new Date().toISOString().split('T')[0]}.json`);
    res.send(JSON.stringify(db, null, 2));
  });

  app.post('/api/admin/backup/restore', (req: Request, res: Response) => {
    const { snapshot, adminUserId = 'usr-admin' } = req.body;
    if (!snapshot || typeof snapshot !== 'object') {
      return res.status(400).json({ error: 'Valid JSON snapshot object is required' });
    }

    try {
      const db = getDatabase();
      // Safely apply keys
      Object.assign(db, snapshot);
      saveDatabase();

      addAuditLog(
        adminUserId,
        'Super Administrator',
        'super_admin',
        'Restored Database Snapshot',
        'System Control',
        'Restored institutional database state from JSON snapshot'
      );

      res.json({ success: true, message: 'Institutional database successfully restored from snapshot.' });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to restore database: ' + err.message });
    }
  });
}
