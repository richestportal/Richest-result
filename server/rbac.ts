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
  'approve',
  'delete'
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
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'student_records',
    label: 'Student Records Management',
    description: 'Access and maintain student biodata, academic profiles, and standing.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'admission_management',
    label: 'Admission Management',
    description: 'Screen applications, verify credentials, and process admission offers.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'course_management',
    label: 'Course Management',
    description: 'Configure courses, credit units, lecturer allocations, and curriculum.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'department_management',
    label: 'Department Management',
    description: 'Administer academic departments, HOD assignments, and programme mapping.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'academic_session',
    label: 'Academic Session Management',
    description: 'Manage academic sessions, active semesters, and calendar milestones.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'cbt_exam_creation',
    label: 'CBT Examination Creation',
    description: 'Schedule computer-based tests, configure timing rules, and publish exams.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'question_bank',
    label: 'Question Bank Management',
    description: 'Author, curate, moderate, and organize CBT assessment questions.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete']
  },
  {
    key: 'exam_monitoring',
    label: 'Examination Monitoring',
    description: 'Monitor live examination halls, attendance status, and proctoring events.',
    allowedActions: ['view', 'create', 'edit', 'approve']
  },
  {
    key: 'result_processing',
    label: 'Result Processing',
    description: 'Compile continuous assessments, practicals, and semester score sheets.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'result_approval',
    label: 'Result Approval',
    description: 'Verify, moderate, and grant statutory approval for finalized results.',
    allowedActions: ['view', 'approve']
  },
  {
    key: 'document_generation',
    label: 'Document Generation',
    description: 'Generate official transcripts, admission letters, and institutional slips.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'document_templates',
    label: 'Document Template Management',
    description: 'Configure official letterheads, signatory blocks, and document layouts.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['delete']
  },
  {
    key: 'reports',
    label: 'Reports',
    description: 'Generate operational, enrollment, examination, and audit summaries.',
    allowedActions: ['view', 'create', 'edit']
  },
  {
    key: 'system_settings',
    label: 'System Settings',
    description: 'Modify global college configuration, security policies, and feature switches.',
    allowedActions: ['view', 'create', 'edit', 'approve', 'delete'],
    superAdminOnlyActions: ['create', 'edit', 'approve', 'delete']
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

export const ADMIN_ROLE_DEFINITIONS: AdminRoleDefinitionMeta[] = [
  {
    role: 'super_admin',
    displayName: 'Super Admin',
    shortLabel: 'Super Admin',
    description:
      'Highest governance authority with full control over administrator accounts, RBAC policies, academic operations, security logs, and system settings.',
    scopeSummary: 'Full Control Panel & Governance',
    isSystemProtected: true,
    restrictedFromSuperAdminPanel: false,
    defaultPermissions: allPermissionsForSystem(),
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
      'student_records.view',
      'student_records.create',
      'student_records.edit',
      'admission_management.view',
      'admission_management.edit',
      'course_management.view',
      'course_management.create',
      'course_management.edit',
      'department_management.view',
      'department_management.edit',
      'academic_session.view',
      'academic_session.edit',
      'document_generation.view',
      'document_generation.create',
      'document_templates.view',
      'reports.view',
      'reports.create'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.delete',
      'result_approval.approve'
    ]
  },
  {
    role: 'cbt_coordinator',
    displayName: 'CBT Coordinator',
    shortLabel: 'CBT Coordinator',
    description:
      'Coordinates computer-based examinations, configures CBT schedules and question banks, and oversees live examination hall monitoring.',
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
      'question_bank.view',
      'question_bank.create',
      'question_bank.edit',
      'question_bank.approve',
      'question_bank.delete',
      'exam_monitoring.view',
      'exam_monitoring.create',
      'exam_monitoring.edit',
      'exam_monitoring.approve',
      'reports.view'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.delete',
      'admission_management.approve',
      'result_approval.approve',
      'student_records.delete'
    ]
  },
  {
    role: 'admissions_officer',
    displayName: 'Admissions Officer',
    shortLabel: 'Admissions Officer',
    description:
      'Handles prospective applicant screening, credential verification, student registration intake, and admission letter generation.',
    scopeSummary: 'Admissions Screening & Onboarding',
    isSystemProtected: false,
    restrictedFromSuperAdminPanel: true,
    defaultPermissions: [
      'dashboard_access.view',
      'student_registration.view',
      'student_registration.create',
      'student_registration.edit',
      'student_registration.approve',
      'student_records.view',
      'student_records.create',
      'admission_management.view',
      'admission_management.create',
      'admission_management.edit',
      'admission_management.approve',
      'document_generation.view',
      'document_generation.create',
      'reports.view'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.delete',
      'cbt_exam_creation.create',
      'question_bank.edit',
      'result_approval.approve',
      'student_records.delete'
    ]
  },
  {
    role: 'exam_officer',
    displayName: 'Examination Officer',
    shortLabel: 'Exam Officer',
    description:
      'Oversees examination monitoring, semester score collation, result verification and approval workflows, and official result statements.',
    scopeSummary: 'Exam Oversight & Result Approval',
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
      'result_processing.view',
      'result_processing.create',
      'result_processing.edit',
      'result_processing.approve',
      'result_approval.view',
      'result_approval.approve',
      'document_generation.view',
      'document_generation.create',
      'reports.view',
      'reports.create'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.delete',
      'admission_management.approve',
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
      'reports.view'
    ],
    disallowedPermissions: [
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.delete',
      'result_approval.approve',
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
      'reports.view'
    ],
    disallowedPermissions: [
      'system_settings.view',
      'system_settings.create',
      'system_settings.edit',
      'system_settings.approve',
      'system_settings.delete',
      'result_approval.approve',
      'admission_management.approve',
      'department_management.edit',
      'student_records.delete'
    ]
  }
];

export const ADMIN_ROLE_KEYS: AdminRoleKey[] = ADMIN_ROLE_DEFINITIONS.map((r) => r.role);

// Includes legacy administrative roles present in existing seeds for read compatibility
export const ADMINISTRATIVE_USER_ROLES: UserRole[] = [
  ...ADMIN_ROLE_KEYS,
  'provost',
  'registrar',
  'bursar',
  'hod',
  'admission_officer'
];

export const VALID_PERMISSION_KEYS = new Set<string>(allPermissionsForSystem());

export function isValidAdminRoleKey(role: unknown): role is AdminRoleKey {
  return typeof role === 'string' && (ADMIN_ROLE_KEYS as string[]).includes(role);
}

export function isAdministrativeUserRole(role: unknown): role is UserRole {
  return typeof role === 'string' && (ADMINISTRATIVE_USER_ROLES as string[]).includes(role);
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
    return { ok: false, error: `Unknown administrative role: ${role}` };
  }

  if (role === 'super_admin') {
    // Super Admin authority cannot be stripped to prevent accidental governance lockout
    return { ok: true, normalized: allPermissionsForSystem() };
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

  // Always preserve dashboard_access.view so active non-super-admin accounts can inspect their scope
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

  // Remove conflicts: denied takes precedence over custom grant
  const deniedSet = new Set(deniedList);
  const filteredCustom = customList.filter((p) => !deniedSet.has(p));

  return { ok: true, custom: filteredCustom, denied: deniedList };
}

export function getRoleBaselinePermissions(
  role: UserRole,
  storedRoles?: RolePermissionDefinition[]
): string[] {
  if (role === 'super_admin') {
    return allPermissionsForSystem();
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
    return allPermissionsForSystem();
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
  if (getEffectiveAccountStatus(user) !== 'active') {
    return false;
  }
  if (user.role === 'super_admin') {
    return true;
  }
  const effective = computeEffectivePermissions(user, storedRoles);
  return effective.includes(`${category}.${action}`);
}
