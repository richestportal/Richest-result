import {
  AccountStatus,
  AdminRoleKey,
  PermissionAction,
  PermissionCategoryKey,
  RolePermissionDefinition,
  User,
  UserRole
} from '../src/types';

export interface PermissionCategoryMeta {
  key: PermissionCategoryKey;
  label: string;
  description: string;
  allowedActions: PermissionAction[];
  superAdminOnlyActions?: PermissionAction[];
}

export interface AdminRoleDefinitionMeta {
  role: AdminRoleKey;
  displayName: string;
  shortLabel: string;
  description: string;
  scopeSummary: string;
  isSystemProtected: boolean;
  restrictedFromSuperAdminPanel: boolean;
  defaultPermissions: string[];
  disallowedPermissions: string[];
}

export const ALL_PERMISSION_ACTIONS: PermissionAction[] = [
  'view',
  'create',
  'edit',
  'delete',
  'approve',
  'publish',
  'export',
  'print',
  'manage'
];

export const PERMISSION_CATEGORIES: PermissionCategoryMeta[] = [
  {
    key: 'dashboard_access',
    label: 'Dashboard Access',
    description: 'Access institutional analytics and assigned administrative workspace.',
    allowedActions: ['view']
  },
  {
    key: 'student_registration',
    label: 'Student Registration',
    description: 'Manage student onboarding, matriculation intake, and course enrollment.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'print', 'manage'],
    superAdminOnlyActions: ['delete', 'manage']
  },
  {
    key: 'student_records',
    label: 'Student Records Management',
    description: 'Access and maintain student biodata, academic profiles, and standing.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'print', 'manage'],
    superAdminOnlyActions: ['delete', 'manage']
  },
  {
    key: 'admission_management',
    label: 'Admission Management',
    description: 'Screen applications, verify credentials, and publish admission offers.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'publish', 'export', 'print'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'course_management',
    label: 'Course Management',
    description: 'Configure courses, credit units, lecturer allocations, and curriculum.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'publish', 'export'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'department_management',
    label: 'Department Management',
    description: 'Administer academic departments, HOD assignments, and programme mapping.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'manage'],
    superAdminOnlyActions: ['delete', 'manage']
  },
  {
    key: 'academic_session',
    label: 'Academic Session Management',
    description: 'Manage academic sessions, active semesters, and calendar milestones.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'publish', 'manage'],
    superAdminOnlyActions: ['delete', 'manage']
  },
  {
    key: 'cbt_exam_creation',
    label: 'CBT Examination Creation',
    description: 'Schedule computer-based tests, configure timing rules, and publish exams.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'publish', 'export', 'manage'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'question_bank',
    label: 'Question Bank Management',
    description: 'Author, curate, moderate, and organize CBT assessment questions.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'print']
  },
  {
    key: 'exam_monitoring',
    label: 'Examination Monitoring',
    description: 'Monitor live examination halls, attendance status, and proctoring events.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'export', 'manage']
  },
  {
    key: 'result_processing',
    label: 'Result Processing',
    description: 'Compile continuous assessments, practicals, and semester score sheets.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'print'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'result_approval',
    label: 'Result Approval',
    description: 'Verify, moderate, approve, and publish finalized examination results.',
    allowedActions: ['view', 'approve', 'publish', 'export', 'print']
  },
  {
    key: 'document_generation',
    label: 'Document Generation',
    description: 'Generate official transcripts, admission letters, and institutional slips.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'print'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'document_templates',
    label: 'Document Template Management',
    description: 'Configure official letterheads, signatory blocks, and document layouts.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'publish'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'reports',
    label: 'Reports',
    description: 'Generate, export, and print operational, enrollment, exam, and audit summaries.',
    allowedActions: ['view', 'create', 'edit', 'export', 'print']
  },
  {
    key: 'system_settings',
    label: 'System Settings',
    description: 'Modify global college configuration, RBAC, security policies, and feature switches.',
    allowedActions: ['view', 'create', 'edit', 'delete', 'approve', 'publish', 'export', 'manage'],
    superAdminOnlyActions: ['create', 'edit', 'delete', 'approve', 'publish', 'manage']
  }
];

function allPermissionsForSystem(): string[] {
  const perms: string[] = [];
  for (const cat of PERMISSION_CATEGORIES) {
    for (const action of cat.allowedActions) {
      perms.push(`${cat.key}.${action}`);
    }
  }
  return perms;
}

const ALL_SYSTEM_PERMS = allPermissionsForSystem();

export const ADMIN_ROLE_DEFINITIONS: AdminRoleDefinitionMeta[] = [
  {
    role: 'super_admin',
    displayName: 'Super Admin',
    shortLabel: 'Super Admin',
    description:
      'Highest governance authority with full control over administrator accounts, RBAC policies, academic operations, security logs, and system settings.',
    scopeSummary: 'Full Control Panel & Security Governance',
    isSystemProtected: true,
    restrictedFromSuperAdminPanel: false,
    defaultPermissions: [...ALL_SYSTEM_PERMS],
    disallowedPermissions: []
  },
  {
    role: 'admin',
    displayName: 'Admin',
    shortLabel: 'Admin',
    description:
      'Operational college administrator overseeing student records, admissions, courses, departments, documents, and institutional reports without root privilege control.',
    scopeSummary: 'College Operations (No Privilege Escalation)',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'student_registration.view',
      'student_registration.create',
      'student_registration.edit',
      'student_registration.export',
      'student_registration.print',
      'student_records.view',
      'student_records.create',
      'student_records.edit',
      'student_records.export',
      'student_records.print',
      'admission_management.view',
      'admission_management.edit',
      'admission_management.export',
      'course_management.view',
      'course_management.create',
      'course_management.edit',
      'department_management.view',
      'department_management.edit',
      'academic_session.view',
      'academic_session.edit',
      'document_generation.view',
      'document_generation.create',
      'document_generation.print',
      'document_templates.view',
      'reports.view',
      'reports.create',
      'reports.export',
      'reports.print'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.publish',
      'system_settings.delete',
      'system_settings.manage',
      'result_approval.approve',
      'result_approval.publish'
    ]
  },
  {
    role: 'cbt_coordinator',
    displayName: 'CBT Coordinator',
    shortLabel: 'CBT Coordinator',
    description:
      'Coordinates computer-based examinations, configures CBT schedules and question banks, publishes CBT windows, and oversees live examination monitoring.',
    scopeSummary: 'CBT Setup, Question Bank & Live Monitoring',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'course_management.view',
      'cbt_exam_creation.view',
      'cbt_exam_creation.create',
      'cbt_exam_creation.edit',
      'cbt_exam_creation.approve',
      'cbt_exam_creation.publish',
      'cbt_exam_creation.export',
      'cbt_exam_creation.manage',
      'question_bank.view',
      'question_bank.create',
      'question_bank.edit',
      'question_bank.approve',
      'question_bank.export',
      'question_bank.print',
      'question_bank.delete',
      'exam_monitoring.view',
      'exam_monitoring.create',
      'exam_monitoring.edit',
      'exam_monitoring.approve',
      'exam_monitoring.export',
      'exam_monitoring.manage',
      'reports.view',
      'reports.export'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.publish',
      'system_settings.delete',
      'system_settings.manage',
      'admission_management.approve',
      'result_approval.approve',
      'result_approval.publish',
      'student_records.delete'
    ]
  },
  {
    role: 'exam_officer',
    displayName: 'Examination Officer',
    shortLabel: 'Exam Officer',
    description:
      'Oversees examination monitoring, semester score collation, result verification, approval and publication workflows, and official result statements.',
    scopeSummary: 'Exam Oversight & Result Approval/Publication',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'student_records.view',
      'course_management.view',
      'academic_session.view',
      'exam_monitoring.view',
      'exam_monitoring.edit',
      'exam_monitoring.approve',
      'exam_monitoring.export',
      'result_processing.view',
      'result_processing.create',
      'result_processing.edit',
      'result_processing.approve',
      'result_processing.export',
      'result_processing.print',
      'result_approval.view',
      'result_approval.approve',
      'result_approval.publish',
      'result_approval.export',
      'result_approval.print',
      'document_generation.view',
      'document_generation.create',
      'document_generation.export',
      'document_generation.print',
      'reports.view',
      'reports.create',
      'reports.export',
      'reports.print'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.publish',
      'system_settings.delete',
      'system_settings.manage',
      'admission_management.approve',
      'student_records.delete'
    ]
  },
  {
    role: 'admissions_officer',
    displayName: 'Admissions Officer',
    shortLabel: 'Admissions Officer',
    description:
      'Handles prospective applicant screening, credential verification, student registration intake, admission list publication, and admission letter generation.',
    scopeSummary: 'Admissions Screening, Offers & Onboarding',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'student_registration.view',
      'student_registration.create',
      'student_registration.edit',
      'student_registration.approve',
      'student_registration.export',
      'student_registration.print',
      'student_records.view',
      'student_records.create',
      'admission_management.view',
      'admission_management.create',
      'admission_management.edit',
      'admission_management.approve',
      'admission_management.publish',
      'admission_management.export',
      'admission_management.print',
      'document_generation.view',
      'document_generation.create',
      'document_generation.print',
      'reports.view',
      'reports.export'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.publish',
      'system_settings.delete',
      'system_settings.manage',
      'cbt_exam_creation.create',
      'question_bank.edit',
      'result_approval.approve',
      'result_approval.publish',
      'student_records.delete'
    ]
  },
  {
    role: 'department_admin',
    displayName: 'Department Administrator',
    shortLabel: 'Dept Admin',
    description:
      'Manages departmental student records, course allocations, departmental administration, and assessment score review within an assigned department.',
    scopeSummary: 'Departmental Courses & Student Oversight',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'student_registration.view',
      'student_registration.edit',
      'student_records.view',
      'student_records.edit',
      'student_records.export',
      'course_management.view',
      'course_management.create',
      'course_management.edit',
      'department_management.view',
      'department_management.edit',
      'academic_session.view',
      'exam_monitoring.view',
      'result_processing.view',
      'result_processing.create',
      'result_processing.edit',
      'result_processing.export',
      'reports.view',
      'reports.print'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.publish',
      'system_settings.delete',
      'system_settings.manage',
      'result_approval.approve',
      'result_approval.publish',
      'admission_management.approve',
      'student_records.delete'
    ]
  },
  {
    role: 'lecturer',
    displayName: 'Lecturer',
    shortLabel: 'Lecturer',
    description:
      'Prepares course CBT examinations, authors question banks, and submits draft continuous assessment and examination scores for moderation.',
    scopeSummary: 'Course Assessments, Question Bank & Score Entry',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'student_records.view',
      'course_management.view',
      'cbt_exam_creation.view',
      'cbt_exam_creation.create',
      'cbt_exam_creation.edit',
      'question_bank.view',
      'question_bank.create',
      'question_bank.edit',
      'result_processing.view',
      'result_processing.create',
      'result_processing.edit',
      'result_processing.print',
      'reports.view'
    ],
    disallowedPermissions: [
      'system_settings.view',
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.publish',
      'system_settings.delete',
      'system_settings.manage',
      'result_approval.approve',
      'result_approval.publish',
      'admission_management.approve',
      'department_management.edit',
      'student_records.delete'
    ]
  },
  {
    role: 'provost',
    displayName: 'Provost',
    shortLabel: 'Provost',
    description:
      'Chief Executive Academic Officer with institutional oversight, statutory approvals, and executive reporting access without Super Admin privilege mutation.',
    scopeSummary: 'Executive Oversight & Statutory Approvals',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'student_registration.view',
      'student_records.view',
      'student_records.export',
      'student_records.print',
      'admission_management.view',
      'admission_management.approve',
      'admission_management.publish',
      'course_management.view',
      'department_management.view',
      'department_management.approve',
      'academic_session.view',
      'academic_session.approve',
      'academic_session.publish',
      'exam_monitoring.view',
      'result_processing.view',
      'result_approval.view',
      'result_approval.approve',
      'result_approval.publish',
      'result_approval.export',
      'result_approval.print',
      'document_generation.view',
      'document_generation.approve',
      'document_generation.export',
      'document_generation.print',
      'reports.view',
      'reports.export',
      'reports.print',
      'system_settings.view'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.publish',
      'system_settings.delete',
      'system_settings.manage',
      'student_records.delete',
      'student_registration.delete',
      'admission_management.delete',
      'result_processing.delete'
    ]
  },
  {
    role: 'student',
    displayName: 'Student',
    shortLabel: 'Student',
    description:
      'Strictly isolated student portal role. Prohibited from accessing any administrative dashboards, staff workflows, audit logs, or other students records.',
    scopeSummary: 'Student Portal Only (Zero Admin Privileges)',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [],
    disallowedPermissions: [...ALL_SYSTEM_PERMS]
  }
];

export const ADMIN_ROLE_KEYS: AdminRoleKey[] = ADMIN_ROLE_DEFINITIONS.map((r) => r.role);

// Accounts strictly isolated from Administrative & Staff login endpoints
export const ISOLATED_PORTAL_ROLES: UserRole[] = ['student', 'applicant'];

// Administrative roles authorized for staff/admin portal login (strictly excludes student & applicant)
export const ADMINISTRATIVE_USER_ROLES: UserRole[] = [
  'super_admin',
  'admin',
  'cbt_coordinator',
  'exam_officer',
  'admissions_officer',
  'department_admin',
  'lecturer',
  'provost',
  'registrar',
  'bursar',
  'hod',
  'admission_officer',
  'clinical_supervisor',
  'librarian'
];

export const VALID_PERMISSION_KEYS = new Set<string>(ALL_SYSTEM_PERMS);

export function isValidAdminRoleKey(role: unknown): role is AdminRoleKey {
  return typeof role === 'string' && (ADMIN_ROLE_KEYS as string[]).includes(role);
}

export function isAssignableAdminAccountRole(role: unknown): role is AdminRoleKey {
  return isValidAdminRoleKey(role) && role !== 'student';
}

export function isAdministrativeUserRole(role: unknown): role is UserRole {
  return (
    typeof role === 'string' &&
    !(ISOLATED_PORTAL_ROLES as string[]).includes(role) &&
    (ADMINISTRATIVE_USER_ROLES as string[]).includes(role)
  );
}

export function getEffectiveAccountStatus(user: Partial<User>): AccountStatus {
  if (user.accountStatus === 'suspended' || user.accountStatus === 'inactive' || user.accountStatus === 'active') {
    return user.accountStatus;
  }
  return user.isActive === false ? 'inactive' : 'active';
}

export function getRoleMeta(role: string): AdminRoleDefinitionMeta | undefined {
  return ADMIN_ROLE_DEFINITIONS.find((r) => r.role === role);
}

export function buildSeededRoleDefinitions(): RolePermissionDefinition[] {
  return ADMIN_ROLE_DEFINITIONS.map((meta) => ({
    role: meta.role,
    displayName: meta.displayName,
    description: meta.description,
    permissions: [...meta.defaultPermissions]
  }));
}

export function validatePermissionsForRole(
  role: AdminRoleKey,
  permissions: unknown
): { ok: true; normalized: string[] } | { ok: false; error: string } {
  if (!Array.isArray(permissions)) {
    return { ok: false, error: 'Permissions must be provided as an array of permission keys.' };
  }

  const meta = getRoleMeta(role);
  if (!meta) {
    return { ok: false, error: `Unknown role: ${role}` };
  }

  if (role === 'super_admin') {
    return { ok: true, normalized: [...ALL_SYSTEM_PERMS] };
  }

  if (role === 'student') {
    if (permissions.length > 0) {
      return {
        ok: false,
        error: 'Students are strictly isolated from administrative functions and cannot be granted admin permissions.'
      };
    }
    return { ok: true, normalized: [] };
  }

  const unique = Array.from(
    new Set(permissions.filter((p): p is string => typeof p === 'string').map((p) => p.trim()))
  );

  for (const perm of unique) {
    if (!VALID_PERMISSION_KEYS.has(perm)) {
      return { ok: false, error: `Invalid or unrecognized permission key: "${perm}".` };
    }
    if (meta.disallowedPermissions.includes(perm)) {
      return {
        ok: false,
        error: `Permission "${perm}" cannot be granted to role "${meta.displayName}" under institutional least-privilege policy.`
      };
    }
    const [catKey, actionKey] = perm.split('.') as [PermissionCategoryKey, PermissionAction];
    const catMeta = PERMISSION_CATEGORIES.find((c) => c.key === catKey);
    if (catMeta?.superAdminOnlyActions?.includes(actionKey)) {
      return {
        ok: false,
        error: `Privilege "${perm}" is reserved strictly for Super Admin.`
      };
    }
  }

  if (!unique.includes('dashboard_access.view')) {
    unique.unshift('dashboard_access.view');
  }

  return { ok: true, normalized: unique };
}

export function validateUserPermissionOverrides(
  role: UserRole,
  customPermissions: unknown,
  deniedPermissions: unknown
):
  | { ok: true; custom: string[]; denied: string[] }
  | { ok: false; error: string } {
  if (role === 'super_admin') {
    return { ok: true, custom: [], denied: [] };
  }

  if (role === 'student' || role === 'applicant') {
    return { ok: false, error: 'Student and applicant accounts cannot hold administrative permission overrides.' };
  }

  const customList = Array.isArray(customPermissions)
    ? Array.from(
        new Set(
          customPermissions.filter((p): p is string => typeof p === 'string').map((p) => p.trim())
        )
      )
    : [];

  const deniedList = Array.isArray(deniedPermissions)
    ? Array.from(
        new Set(
          deniedPermissions.filter((p): p is string => typeof p === 'string').map((p) => p.trim())
        )
      )
    : [];

  for (const perm of customList) {
    if (!VALID_PERMISSION_KEYS.has(perm)) {
      return { ok: false, error: `Invalid permission override: "${perm}".` };
    }
    const [catKey, actionKey] = perm.split('.') as [PermissionCategoryKey, PermissionAction];
    const catMeta = PERMISSION_CATEGORIES.find((c) => c.key === catKey);
    if (catMeta?.superAdminOnlyActions?.includes(actionKey)) {
      return {
        ok: false,
        error: `Cannot grant Super Admin reserved permission "${perm}" to a non-Super-Admin account.`
      };
    }
  }

  for (const perm of deniedList) {
    if (!VALID_PERMISSION_KEYS.has(perm)) {
      return { ok: false, error: `Invalid denied permission key: "${perm}".` };
    }
  }

  const deniedSet = new Set(deniedList);
  const filteredCustom = customList.filter((p) => !deniedSet.has(p));

  return { ok: true, custom: filteredCustom, denied: deniedList };
}

export function getRoleBaselinePermissions(
  role: UserRole,
  storedRoles?: RolePermissionDefinition[]
): string[] {
  if (role === 'super_admin') {
    return [...ALL_SYSTEM_PERMS];
  }
  if (role === 'student' || role === 'applicant') {
    return [];
  }

  const stored = (storedRoles || []).find((r) => r.role === role);
  if (stored && Array.isArray(stored.permissions)) {
    const valid = stored.permissions.filter(
      (p): p is string => typeof p === 'string' && VALID_PERMISSION_KEYS.has(p)
    );
    if (valid.length > 0) return valid;
  }

  const meta = getRoleMeta(role);
  return meta ? [...meta.defaultPermissions] : [];
}

export function computeEffectivePermissions(
  user: Partial<User>,
  storedRoles?: RolePermissionDefinition[]
): string[] {
  const role = user.role || 'lecturer';
  if (role === 'super_admin') {
    return [...ALL_SYSTEM_PERMS];
  }
  if (role === 'student' || role === 'applicant') {
    return [];
  }

  const base = new Set(getRoleBaselinePermissions(role, storedRoles));
  for (const p of user.customPermissions || []) {
    if (VALID_PERMISSION_KEYS.has(p)) {
      const [catKey, actionKey] = p.split('.') as [PermissionCategoryKey, PermissionAction];
      const catMeta = PERMISSION_CATEGORIES.find((c) => c.key === catKey);
      if (!catMeta?.superAdminOnlyActions?.includes(actionKey)) {
        base.add(p);
      }
    }
  }
  for (const p of user.deniedPermissions || []) {
    base.delete(p);
  }

  return Array.from(base);
}

export function hasGranularPermission(
  user: Partial<User>,
  category: PermissionCategoryKey,
  action: PermissionAction,
  storedRoles?: RolePermissionDefinition[]
): boolean {
  if (!user.role || user.role === 'student' || user.role === 'applicant') {
    return false;
  }
  if (getEffectiveAccountStatus(user) !== 'active') {
    return false;
  }
  if (user.role === 'super_admin') {
    return true;
  }
  const effective = computeEffectivePermissions(user, storedRoles);
  return effective.includes(`${category}.${action}`);
}
