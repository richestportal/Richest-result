import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Express, Request, Response } from 'express';
import {
  BackupRetentionPolicy,
  CBTQuestion,
  Course,
  DatabaseBackupRecord,
  DatabaseRestoreRecord,
  StorageAccessLevel,
  StorageBucketKey,
  StorageFileRecord,
  Student,
  User
} from '../src/types';
import {
  addAuditLog,
  DatabaseSchema,
  getDatabase,
  getDatabaseFilePath,
  recordSecurityAlert,
  replaceDatabaseContents,
  saveDatabase
} from './db';
import { requireSuperAdmin, verifySuperAdminRequest } from './super_admin_auth';
import { buildCsvBuffer, parseCsvText } from './spreadsheet';

const DATA_ROOT = path.resolve(process.cwd(), 'data');
const BACKUPS_DIR = path.resolve(DATA_ROOT, 'backups');
const SANDBOX_DIR = path.resolve(DATA_ROOT, 'restore_sandbox');
const STORAGE_DIR = path.resolve(DATA_ROOT, 'storage');

const RUNTIME_FALLBACK_KEY = crypto.randomBytes(32).toString('hex');
let schedulerStarted = false;

const VALID_BUCKETS: StorageBucketKey[] = [
  'student_photographs',
  'admission_documents',
  'result_documents',
  'payment_receipts',
  'institutional_media'
];

const ALLOWED_UPLOAD_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'text/csv',
  'application/json',
  'text/plain'
]);

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

function ensureDirectories(): void {
  for (const dir of [DATA_ROOT, BACKUPS_DIR, SANDBOX_DIR, STORAGE_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  for (const bucket of VALID_BUCKETS) {
    const bDir = path.resolve(STORAGE_DIR, bucket);
    if (!fs.existsSync(bDir)) {
      fs.mkdirSync(bDir, { recursive: true });
    }
  }
}

function resolveConfinedPath(baseDir: string, ...segments: string[]): string {
  const resolvedBase = path.resolve(baseDir);
  const candidate = path.resolve(resolvedBase, ...segments);
  if (candidate !== resolvedBase && !candidate.startsWith(resolvedBase + path.sep)) {
    throw new Error('Path traversal rejected.');
  }
  return candidate;
}

function sanitizeSafeFileName(input: string, fallback = 'file'): string {
  const base = path.basename(String(input || '')).trim();
  const cleaned = base.replace(/[^A-Za-z0-9._-]/g, '_').replace(/^\.+/, '');
  return cleaned.slice(0, 120) || fallback;
}

function getBackupEncryptionKey(): Buffer {
  const raw =
    (process.env.BACKUP_ENCRYPTION_KEY && process.env.BACKUP_ENCRYPTION_KEY.trim()) ||
    (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) ||
    RUNTIME_FALLBACK_KEY;
  return crypto.createHash('sha256').update(raw).digest();
}

function getSignedUrlSecret(): Buffer {
  const raw =
    (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) ||
    (process.env.BACKUP_ENCRYPTION_KEY && process.env.BACKUP_ENCRYPTION_KEY.trim()) ||
    RUNTIME_FALLBACK_KEY;
  return crypto.createHash('sha256').update(`signed-storage:${raw}`).digest();
}

function encryptBackupJson(plainJson: string): string {
  const key = getBackupEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainJson, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    format: 'RICHEST-ENCRYPTED-BACKUP-V1',
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ciphertext: encrypted.toString('base64')
  });
}

function decryptBackupFileContent(rawContent: string, encrypted: boolean): string {
  if (!encrypted) return rawContent;
  const envelope = JSON.parse(rawContent);
  if (!envelope || envelope.alg !== 'aes-256-gcm' || !envelope.iv || !envelope.tag || !envelope.ciphertext) {
    throw new Error('Encrypted backup envelope is invalid or corrupted.');
  }
  const key = getBackupEncryptionKey();
  const iv = Buffer.from(envelope.iv, 'base64');
  const tag = Buffer.from(envelope.tag, 'base64');
  const ciphertext = Buffer.from(envelope.ciphertext, 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}

function sha256Hex(content: string | Buffer): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function getActor(req: Request): User {
  const ctx = (req as any).superAdmin || (req as any).adminSession;
  if (ctx?.user) return ctx.user as User;
  return {
    id: 'usr-admin',
    email: 'superadmin@richest.edu.ng',
    fullName: 'Super Administrator',
    role: 'super_admin',
    isActive: true,
    createdAt: new Date().toISOString()
  };
}

function recordDbAudit(
  actor: User,
  action: string,
  moduleName: string,
  details: string,
  ip = '127.0.0.1'
): void {
  addAuditLog(actor.id, actor.fullName, actor.role, action, moduleName, details, ip);
}

const TABLE_DEFINITIONS: Array<{
  tableName: keyof DatabaseSchema;
  label: string;
  category: 'Core' | 'Academic' | 'CBT' | 'Documents & CMS' | 'Governance';
  primaryKey: string;
  indexes: string[];
}> = [
  { tableName: 'users', label: 'Users & Admin Accounts', category: 'Core', primaryKey: 'id', indexes: ['email (unique)', 'role', 'accountStatus'] },
  { tableName: 'students', label: 'Student Registry', category: 'Core', primaryKey: 'id', indexes: ['matricNumber (unique)', 'departmentId', 'level', 'academicSession'] },
  { tableName: 'applicants', label: 'Admission Applicants', category: 'Core', primaryKey: 'id', indexes: ['applicationNumber (unique)', 'status', 'programmeId'] },
  { tableName: 'staff', label: 'Staff & Lecturers', category: 'Core', primaryKey: 'id', indexes: ['staffId (unique)', 'departmentId', 'email'] },
  { tableName: 'faculties', label: 'Faculties / Schools', category: 'Academic', primaryKey: 'id', indexes: ['code (unique)'] },
  { tableName: 'departments', label: 'Academic Departments', category: 'Academic', primaryKey: 'id', indexes: ['code (unique)', 'facultyId'] },
  { tableName: 'programmes', label: 'Accredited Programmes', category: 'Academic', primaryKey: 'id', indexes: ['code (unique)', 'departmentId'] },
  { tableName: 'courses', label: 'Courses & Curriculum', category: 'Academic', primaryKey: 'id', indexes: ['code (unique)', 'departmentId', 'level', 'semester'] },
  { tableName: 'courseRegistrations', label: 'Course Registrations', category: 'Academic', primaryKey: 'id', indexes: ['studentId', 'courseId', 'session', 'semester'] },
  { tableName: 'results', label: 'Examination Results', category: 'Academic', primaryKey: 'id', indexes: ['studentId', 'courseId', 'session', 'status'] },
  { tableName: 'cbtExams', label: 'CBT Examinations', category: 'CBT', primaryKey: 'id', indexes: ['courseId', 'courseCode', 'status', 'academicSession'] },
  { tableName: 'examAttempts', label: 'CBT Exam Attempts', category: 'CBT', primaryKey: 'id', indexes: ['examId', 'studentId', 'syncStatus', 'syncMode'] },
  { tableName: 'cbtQuestionBank', label: 'CBT Question Bank', category: 'CBT', primaryKey: 'id', indexes: ['courseCode', 'questionType', 'difficulty'] },
  { tableName: 'cbtSessions', label: 'CBT Active Sessions', category: 'CBT', primaryKey: 'id', indexes: ['examId', 'studentId', 'status'] },
  { tableName: 'payments', label: 'Bursary Payments', category: 'Core', primaryKey: 'id', indexes: ['rrr', 'studentId', 'status'] },
  { tableName: 'invoices', label: 'Student Invoices', category: 'Core', primaryKey: 'id', indexes: ['studentId', 'session', 'status'] },
  { tableName: 'generatedDocuments', label: 'Issued Official Documents', category: 'Documents & CMS', primaryKey: 'id', indexes: ['referenceNumber (unique)', 'documentType', 'holderId'] },
  { tableName: 'transcripts', label: 'Statement / Transcript Requests', category: 'Documents & CMS', primaryKey: 'id', indexes: ['studentId', 'referenceNumber'] },
  { tableName: 'clinicalPostings', label: 'Clinical & Practical Postings', category: 'Academic', primaryKey: 'id', indexes: ['studentId', 'facilityId', 'session'] },
  { tableName: 'mediaLibrary', label: 'CMS Media Library', category: 'Documents & CMS', primaryKey: 'id', indexes: ['category', 'uploadedAt'] },
  { tableName: 'systemSettingsVersions', label: 'Settings Version Snapshots', category: 'Governance', primaryKey: 'id', indexes: ['version', 'section', 'savedAt'] },
  { tableName: 'auditLogs', label: 'Security & Audit Trail', category: 'Governance', primaryKey: 'id', indexes: ['module', 'userId', 'timestamp'] }
];

function computeTableStats(db: DatabaseSchema) {
  return TABLE_DEFINITIONS.map((def) => {
    const val = db[def.tableName];
    const records = Array.isArray(val) ? val : [];
    const sizeBytes = Buffer.byteLength(JSON.stringify(records), 'utf8');
    return {
      tableName: String(def.tableName),
      label: def.label,
      category: def.category,
      recordCount: records.length,
      sizeBytes,
      primaryKey: def.primaryKey,
      indexes: def.indexes
    };
  });
}

function buildLinkedStorageRecords(db: DatabaseSchema): Array<StorageFileRecord & { source: 'linked_record' }> {
  const linked: Array<StorageFileRecord & { source: 'linked_record' }> = [];

  for (const st of db.students || []) {
    if (st.passportUrl) {
      const sizeBytes = Buffer.byteLength(st.passportUrl, 'utf8');
      linked.push({
        id: `link-std-photo-${st.id}`,
        bucket: 'student_photographs',
        fileName: `${sanitizeSafeFileName(st.matricNumber || st.id)}_passport`,
        originalName: `${st.fullName} Passport`,
        mimeType: st.passportUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg',
        category: 'image',
        sizeBytes,
        externalUrl: st.passportUrl,
        uploadedAt: st.academicSession || st.session || new Date().toISOString(),
        uploadedBy: 'Student Admissions Pipeline',
        accessLevel: 'authenticated_portal',
        isProtected: true,
        linkedEntityType: 'student',
        linkedEntityId: st.id,
        source: 'linked_record'
      });
    }
  }

  for (const doc of db.generatedDocuments || []) {
    const bucket: StorageBucketKey =
      doc.documentType === 'admission_letter' ? 'admission_documents' : 'result_documents';
    linked.push({
      id: `link-doc-${doc.id}`,
      bucket,
      fileName: `${sanitizeSafeFileName(doc.referenceNumber || doc.id)}.json`,
      originalName: `${doc.templateName || doc.documentType} - ${doc.holderName}`,
      mimeType: 'application/json',
      category: 'document',
      sizeBytes: Buffer.byteLength(JSON.stringify(doc), 'utf8'),
      uploadedAt: doc.generatedAt || doc.issueDate,
      uploadedBy: doc.generatedByName || 'Document Studio',
      accessLevel: 'private_super_admin',
      isProtected: true,
      linkedEntityType: 'generatedDocument',
      linkedEntityId: doc.id,
      source: 'linked_record'
    });
  }

  for (const tr of db.transcripts || []) {
    linked.push({
      id: `link-tr-${tr.id}`,
      bucket: 'result_documents',
      fileName: `${sanitizeSafeFileName(tr.verificationCode || tr.id)}.json`,
      originalName: `Transcript ${tr.verificationCode || tr.id} - ${tr.studentName}`,
      mimeType: 'application/json',
      category: 'document',
      sizeBytes: Buffer.byteLength(JSON.stringify(tr), 'utf8'),
      uploadedAt: tr.issuedAt,
      uploadedBy: tr.registrarName || 'Registry Results Unit',
      accessLevel: 'private_super_admin',
      isProtected: true,
      linkedEntityType: 'transcript',
      linkedEntityId: tr.id,
      source: 'linked_record'
    });
  }

  for (const pay of db.payments || []) {
    linked.push({
      id: `link-pay-${pay.id}`,
      bucket: 'payment_receipts',
      fileName: `RECEIPT_${sanitizeSafeFileName(pay.receiptNumber || pay.id)}.json`,
      originalName: `Bursary Receipt ${pay.receiptNumber || pay.transactionRef} (${pay.invoiceTitle || pay.purpose || 'Tuition Fee'})`,
      mimeType: 'application/json',
      category: 'pdf',
      sizeBytes: Buffer.byteLength(JSON.stringify(pay), 'utf8'),
      uploadedAt: pay.paidAt || pay.paymentDate || new Date().toISOString(),
      uploadedBy: 'Bursary Treasury',
      accessLevel: 'private_super_admin',
      isProtected: true,
      linkedEntityType: 'payment',
      linkedEntityId: pay.id,
      source: 'linked_record'
    });
  }

  for (const media of db.mediaLibrary || []) {
    linked.push({
      id: `link-media-${media.id}`,
      bucket: 'institutional_media',
      fileName: sanitizeSafeFileName(media.title || media.id),
      originalName: media.title,
      mimeType: 'image/jpeg',
      category: 'image',
      sizeBytes: Buffer.byteLength(media.url || '', 'utf8'),
      externalUrl: media.url,
      uploadedAt: media.uploadedAt,
      uploadedBy: media.uploadedBy || 'Institutional CMS',
      accessLevel: 'public_read_only',
      isProtected: true,
      linkedEntityType: 'mediaLibrary',
      linkedEntityId: media.id,
      source: 'linked_record'
    });
  }

  return linked;
}

function getAllCombinedStorageFiles(db: DatabaseSchema): Array<StorageFileRecord & { source: 'uploaded_file' | 'linked_record' }> {
  const uploaded: Array<StorageFileRecord & { source: 'uploaded_file' | 'linked_record' }> = (db.storageFiles || []).map((f) => ({
    ...f,
    source: 'uploaded_file'
  }));
  const linked = buildLinkedStorageRecords(db);
  return [...uploaded, ...linked].sort(
    (a, b) => new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime()
  );
}

function inspectFirebaseMetadata() {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
  let configured = false;
  let projectId: string | null = null;
  let firestoreDatabaseId: string | null = null;
  let storageBucket: string | null = null;
  let collectionPaths: string[] = [];

  try {
    if (fs.existsSync(configPath)) {
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      configured = Boolean(cfg?.projectId);
      projectId = cfg?.projectId || null;
      firestoreDatabaseId = cfg?.firestoreDatabaseId || null;
      storageBucket = cfg?.storageBucket || null;
    }
  } catch {
    configured = false;
  }

  try {
    if (fs.existsSync(blueprintPath)) {
      const bp = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
      if (bp?.firestore && typeof bp.firestore === 'object') {
        collectionPaths = Object.keys(bp.firestore);
      }
    }
  } catch {
    collectionPaths = [];
  }

  return {
    configured,
    projectId,
    firestoreDatabaseId,
    storageBucket,
    collectionsCount: collectionPaths.length,
    collectionPaths
  };
}

function buildBackupPayload(db: DatabaseSchema, meta: { backupId: string; createdAt: string; createdBy: string; includesStorageMetadata: boolean }) {
  const snapshotData: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(db)) {
    snapshotData[k] = v;
  }
  const storageMeta = meta.includesStorageMetadata
    ? {
        buckets: db.storageBuckets || [],
        files: db.storageFiles || []
      }
    : undefined;

  return {
    format: 'RICHEST-DB-BACKUP-1',
    backupId: meta.backupId,
    createdAt: meta.createdAt,
    createdBy: meta.createdBy,
    institution: db.settings?.shortName || 'RICHEST',
    includesStorageMetadata: meta.includesStorageMetadata,
    storageMetadata: storageMeta,
    data: snapshotData
  };
}

function pruneOldBackups(db: DatabaseSchema): number {
  const policy = db.backupPolicy;
  if (!policy || !Array.isArray(db.databaseBackups)) return 0;

  const retentionCount = Math.max(1, Number(policy.retentionCount) || 14);
  const retentionDays = Math.max(1, Number(policy.retentionDays) || 30);
  const cutoffMs = Date.now() - retentionDays * 86_400_000;

  let removed = 0;
  let regularSeen = 0;
  const kept: DatabaseBackupRecord[] = [];

  for (const item of db.databaseBackups) {
    if (item.protectedFromPrune || item.backupType === 'pre_restore') {
      kept.push(item);
      continue;
    }
    regularSeen += 1;
    const itemMs = Date.parse(item.createdAt);
    const expiredByAge = Number.isFinite(itemMs) && itemMs < cutoffMs;
    const expiredByCount = regularSeen > retentionCount;

    if (expiredByAge || expiredByCount) {
      try {
        const fp = resolveConfinedPath(BACKUPS_DIR, item.fileName);
        if (fs.existsSync(fp)) fs.unlinkSync(fp);
      } catch {
        // ignore missing file during prune
      }
      removed += 1;
    } else {
      kept.push(item);
    }
  }

  db.databaseBackups = kept;
  return removed;
}

export function executeBackupJob(
  db: DatabaseSchema,
  options: {
    name?: string;
    backupType: 'manual' | 'scheduled' | 'pre_restore';
    actor: User;
    notes?: string;
    protectedFromPrune?: boolean;
    ip?: string;
  }
): DatabaseBackupRecord {
  ensureDirectories();
  if (!Array.isArray(db.databaseBackups)) db.databaseBackups = [];

  const policy: BackupRetentionPolicy = db.backupPolicy || {
    autoBackupEnabled: false,
    scheduleIntervalHours: 24,
    retentionCount: 14,
    retentionDays: 30,
    encryptBackups: true,
    includeStorageMetadata: true,
    notifyOnFailure: true
  };

  const now = new Date();
  const createdAt = now.toISOString();
  const stamp = createdAt.replace(/[:.]/g, '-').slice(0, 19);
  const backupId = `bkp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const useEncryption = Boolean(policy.encryptBackups);
  const fileName = sanitizeSafeFileName(
    `${options.backupType}_${stamp}_${backupId}${useEncryption ? '.json.enc' : '.json'}`
  );

  const tableStats = computeTableStats(db);
  const tableCounts: Record<string, number> = {};
  let totalRecords = 0;
  for (const t of tableStats) {
    tableCounts[t.tableName] = t.recordCount;
    totalRecords += t.recordCount;
  }

  const record: DatabaseBackupRecord = {
    id: backupId,
    name:
      (options.name && options.name.trim()) ||
      `RICHEST ${options.backupType === 'pre_restore' ? 'Pre-Restore Safety' : options.backupType === 'scheduled' ? 'Scheduled Auto' : 'Manual'} Backup (${stamp})`,
    backupType: options.backupType,
    status: 'Running',
    encrypted: useEncryption,
    fileName,
    sizeBytes: 0,
    checksumSha256: '',
    createdAt,
    createdBy: options.actor.fullName,
    includesStorageMetadata: Boolean(policy.includeStorageMetadata),
    tableCounts,
    totalRecords,
    notes: options.notes?.trim() || undefined,
    protectedFromPrune: Boolean(options.protectedFromPrune || options.backupType === 'pre_restore')
  };

  try {
    const payload = buildBackupPayload(db, {
      backupId,
      createdAt,
      createdBy: options.actor.fullName,
      includesStorageMetadata: Boolean(policy.includeStorageMetadata)
    });
    const plainJson = JSON.stringify(payload, null, 2);
    const checksumSha256 = sha256Hex(plainJson);
    const outputContent = useEncryption ? encryptBackupJson(plainJson) : plainJson;

    const targetPath = resolveConfinedPath(BACKUPS_DIR, fileName);
    fs.writeFileSync(targetPath, outputContent, 'utf8');

    const stat = fs.statSync(targetPath);
    record.status = 'Completed';
    record.completedAt = new Date().toISOString();
    record.sizeBytes = stat.size;
    record.checksumSha256 = checksumSha256;

    db.databaseBackups.unshift(record);
    if (options.backupType === 'scheduled') {
      policy.lastScheduledRunAt = record.completedAt;
      policy.lastBackupError = undefined;
      db.backupPolicy = policy;
    }
    pruneOldBackups(db);
    saveDatabase();

    recordDbAudit(
      options.actor,
      'Backup created',
      'Database & Backup',
      `${record.name} (${record.sizeBytes} bytes, encrypted=${record.encrypted}, sha256=${record.checksumSha256.slice(0, 16)}...)`,
      options.ip || '127.0.0.1'
    );
  } catch (err: any) {
    record.status = 'Failed';
    record.completedAt = new Date().toISOString();
    record.errorMessage = err?.message || 'Backup write failed';
    db.databaseBackups.unshift(record);
    policy.lastBackupError = `${record.completedAt}: ${record.errorMessage}`;
    db.backupPolicy = policy;
    saveDatabase();

    recordDbAudit(
      options.actor,
      'Backup failed',
      'Database & Backup',
      `Failed ${options.backupType} backup "${record.name}": ${record.errorMessage}`,
      options.ip || '127.0.0.1'
    );

    if (db.securityPolicy?.notifySuperAdminOnBackupFailures !== false) {
      recordSecurityAlert({
        type: 'backup_failure',
        severity: 'critical',
        title: `Database Backup Failed: ${record.name}`,
        description: `Backup job "${record.name}" (${options.backupType}) failed: ${record.errorMessage}`,
        accountIdentifier: options.actor.email,
        targetRecord: record.id,
        ipAddress: options.ip || '127.0.0.1'
      });
    }
  }

  return record;
}

function loadAndValidateBackupSource(
  db: DatabaseSchema,
  input: { backupId?: string; backupPayload?: unknown }
): {
  backupId: string;
  backupName: string;
  checksumValid: boolean;
  checksumSha256: string;
  parsedData: DatabaseSchema;
  diffSummary: Record<string, { before: number; inBackup: number; newRecords: number; existingMatching: number }>;
} {
  let rawJsonText = '';
  let expectedChecksum = '';
  let backupId = 'uploaded-backup';
  let backupName = 'Uploaded Backup JSON';

  if (input.backupId) {
    const rec = (db.databaseBackups || []).find((b) => b.id === input.backupId);
    if (!rec) {
      throw new Error('Selected backup record not found.');
    }
    if (rec.status !== 'Completed') {
      throw new Error(`Backup "${rec.name}" has status "${rec.status}" and cannot be restored.`);
    }
    const fp = resolveConfinedPath(BACKUPS_DIR, rec.fileName);
    if (!fs.existsSync(fp)) {
      throw new Error(`Backup archive file "${rec.fileName}" is missing from storage.`);
    }
    const rawFile = fs.readFileSync(fp, 'utf8');
    rawJsonText = decryptBackupFileContent(rawFile, rec.encrypted);
    expectedChecksum = rec.checksumSha256;
    backupId = rec.id;
    backupName = rec.name;
  } else if (input.backupPayload !== undefined) {
    rawJsonText =
      typeof input.backupPayload === 'string'
        ? input.backupPayload
        : JSON.stringify(input.backupPayload);
  } else {
    throw new Error('Either backupId or backupPayload must be provided.');
  }

  const actualChecksum = sha256Hex(rawJsonText);
  if (expectedChecksum && actualChecksum !== expectedChecksum) {
    throw new Error('Backup integrity check failed: SHA-256 checksum mismatch.');
  }

  const parsedEnvelope = JSON.parse(rawJsonText);
  const candidateData: any =
    parsedEnvelope && parsedEnvelope.format === 'RICHEST-DB-BACKUP-1' && parsedEnvelope.data
      ? parsedEnvelope.data
      : parsedEnvelope;

  const requiredCollections = ['users', 'students', 'courses', 'results', 'settings'];
  for (const key of requiredCollections) {
    if (!(key in (candidateData || {}))) {
      throw new Error(`Backup schema validation failed: missing required entity "${key}".`);
    }
  }
  if (!Array.isArray(candidateData.users) || !Array.isArray(candidateData.students)) {
    throw new Error('Backup schema validation failed: core arrays are malformed.');
  }

  const trackedCollections: Array<keyof DatabaseSchema> = [
    'users',
    'students',
    'applicants',
    'courses',
    'departments',
    'results',
    'cbtExams',
    'examAttempts',
    'generatedDocuments',
    'payments'
  ];

  const diffSummary: Record<string, { before: number; inBackup: number; newRecords: number; existingMatching: number }> = {};
  for (const key of trackedCollections) {
    const currentArr = Array.isArray(db[key]) ? (db[key] as Array<{ id?: string }>) : [];
    const backupArr = Array.isArray(candidateData[key]) ? (candidateData[key] as Array<{ id?: string }>) : [];
    const currentIds = new Set(currentArr.map((item) => item?.id).filter(Boolean));
    let newRecords = 0;
    let existingMatching = 0;
    for (const item of backupArr) {
      if (item?.id && currentIds.has(item.id)) existingMatching += 1;
      else newRecords += 1;
    }
    diffSummary[String(key)] = {
      before: currentArr.length,
      inBackup: backupArr.length,
      newRecords,
      existingMatching
    };
  }

  return {
    backupId: parsedEnvelope?.backupId || backupId,
    backupName: parsedEnvelope?.institution ? `${backupName}` : backupName,
    checksumValid: true,
    checksumSha256: actualChecksum,
    parsedData: candidateData as DatabaseSchema,
    diffSummary
  };
}

function validateImportPayload(
  db: DatabaseSchema,
  input: { target: 'students' | 'courses' | 'cbtQuestions'; format: 'csv' | 'json'; content: string }
) {
  if (!['students', 'courses', 'cbtQuestions'].includes(input.target)) {
    throw new Error('Unsupported import target. Allowed: students, courses, cbtQuestions.');
  }
  if (!['csv', 'json'].includes(input.format)) {
    throw new Error('Unsupported import format. Allowed: csv or json.');
  }
  if (!input.content || typeof input.content !== 'string' || !input.content.trim()) {
    throw new Error('Import file content is empty.');
  }

  let objects: Array<Record<string, any>> = [];
  if (input.format === 'json') {
    const parsed = JSON.parse(input.content);
    const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : Array.isArray(parsed?.data) ? parsed.data : null;
    if (!arr) {
      throw new Error('JSON import must be an array of records (or an object containing "rows" or "data").');
    }
    objects = arr;
  } else {
    const parsedCsv = parseCsvText(input.content);
    if (parsedCsv.headers.length === 0) {
      throw new Error('CSV import contains no header row.');
    }
    const headersLower = parsedCsv.headers.map((h) => h.trim());
    objects = parsedCsv.rows.map((cells) => {
      const obj: Record<string, string> = {};
      headersLower.forEach((h, idx) => {
        obj[h] = (cells[idx] || '').trim();
      });
      return obj;
    });
  }

  const validItems: any[] = [];
  const duplicates: Array<{ rowNumber: number; identifier: string; reason: string }> = [];
  const errors: Array<{ rowNumber: number; reason: string }> = [];

  if (input.target === 'students') {
    const existingMatrics = new Set((db.students || []).map((s) => s.matricNumber.toLowerCase()));
    const existingEmails = new Set((db.students || []).map((s) => (s.email || '').toLowerCase()).filter(Boolean));
    const batchMatrics = new Set<string>();
    const batchEmails = new Set<string>();

    objects.forEach((row, idx) => {
      const rowNum = idx + 1;
      const matricNumber = String(row.matricNumber || row.matric_number || row['Matric Number'] || '').trim();
      const fullName = String(row.fullName || row.full_name || row['Full Name'] || '').trim();
      const email = String(row.email || row['Email'] || '').trim().toLowerCase();
      const departmentId = String(row.departmentId || row.department_id || 'dept-chew').trim();
      const programmeId = String(row.programmeId || row.programme_id || 'prog-chew').trim();
      const level = Number(row.level || row['Level'] || 100);

      if (!matricNumber || !fullName) {
        errors.push({ rowNumber: rowNum, reason: 'Missing required matricNumber or fullName.' });
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push({ rowNumber: rowNum, reason: `Invalid email address "${email}".` });
        return;
      }
      const mKey = matricNumber.toLowerCase();
      if (existingMatrics.has(mKey) || batchMatrics.has(mKey)) {
        duplicates.push({ rowNumber: rowNum, identifier: matricNumber, reason: 'Duplicate matricNumber already exists.' });
        return;
      }
      if (email && (existingEmails.has(email) || batchEmails.has(email))) {
        duplicates.push({ rowNumber: rowNum, identifier: email, reason: 'Duplicate student email already exists.' });
        return;
      }
      batchMatrics.add(mKey);
      if (email) batchEmails.add(email);

      const newStudent: Student = {
        id: `std-imp-${Date.now()}-${rowNum}`,
        userId: `usr-imp-${Date.now()}-${rowNum}`,
        matricNumber,
        fullName,
        email: email || `${matricNumber.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}@student.richest.edu.ng`,
        phone: String(row.phone || row['Phone'] || '').trim() || '+234 000 000 0000',
        gender: String(row.gender || '').toLowerCase() === 'male' ? 'Male' : 'Female',
        departmentId,
        programmeId,
        level: Number.isFinite(level) && level >= 100 ? level : 100,
        currentSemester: (Number(row.semester) === 2 ? 2 : 1) as 1 | 2,
        session: String(row.academicSession || db.settings?.currentSession || '2025/2026'),
        academicSession: String(row.academicSession || db.settings?.currentSession || '2025/2026'),
        cgpa: 0,
        status: 'Active',
        isActive: true
      };
      validItems.push(newStudent);
    });
  } else if (input.target === 'courses') {
    const existingCodes = new Set((db.courses || []).map((c) => c.code.toLowerCase()));
    const batchCodes = new Set<string>();

    objects.forEach((row, idx) => {
      const rowNum = idx + 1;
      const code = String(row.code || row.courseCode || row['Course Code'] || '').trim().toUpperCase();
      const title = String(row.title || row.courseTitle || row['Course Title'] || '').trim();
      const creditUnits = Number(row.creditUnits || row.credits || row['Credit Units'] || 2);
      const level = Number(row.level || row['Level'] || 100);
      const semester = (Number(row.semester || row['Semester']) === 2 ? 2 : 1) as 1 | 2;
      const departmentId = String(row.departmentId || row['Department ID'] || 'dept-chew').trim();
      const programmeId = String(row.programmeId || row['Programme ID'] || 'prog-chew').trim();
      const lecturerName = String(row.lecturerName || row['Lecturer Name'] || 'Assigned Course Lecturer').trim();

      if (!code || !title) {
        errors.push({ rowNumber: rowNum, reason: 'Missing required course code or title.' });
        return;
      }
      const cKey = code.toLowerCase();
      if (existingCodes.has(cKey) || batchCodes.has(cKey)) {
        duplicates.push({ rowNumber: rowNum, identifier: code, reason: 'Duplicate course code already exists.' });
        return;
      }
      batchCodes.add(cKey);

      const newCourse: Course = {
        id: `crs-imp-${Date.now()}-${rowNum}`,
        code,
        title,
        departmentId,
        programmeId,
        courseType: 'Core',
        level: Number.isFinite(level) ? level : 100,
        semester,
        creditUnits: Number.isFinite(creditUnits) && creditUnits > 0 ? creditUnits : 2,
        lecturerId: 'stf-1',
        lecturerName
      };
      validItems.push(newCourse);
    });
  } else {
    // cbtQuestions
    const existingKeys = new Set(
      (db.cbtQuestionBank || []).map((q) => `${(q.courseCode || '').toLowerCase()}::${q.questionText.trim().toLowerCase()}`)
    );
    const batchKeys = new Set<string>();

    objects.forEach((row, idx) => {
      const rowNum = idx + 1;
      const questionText = String(row.questionText || row.question || row['Question'] || '').trim();
      const courseCode = String(row.courseCode || row['Course Code'] || 'CHE101').trim().toUpperCase();
      const rawOptions = Array.isArray(row.options)
        ? row.options.map((x: unknown) => String(x || '').trim()).filter(Boolean)
        : [row.optionA, row.optionB, row.optionC, row.optionD].map((x) => String(x || '').trim()).filter(Boolean);
      const correctOptionIndex = Number(row.correctOptionIndex ?? row.correctIndex ?? 0);

      if (!questionText) {
        errors.push({ rowNumber: rowNum, reason: 'Missing required questionText.' });
        return;
      }
      if (rawOptions.length < 2) {
        errors.push({ rowNumber: rowNum, reason: 'Objective question requires at least 2 options.' });
        return;
      }
      if (!Number.isInteger(correctOptionIndex) || correctOptionIndex < 0 || correctOptionIndex >= rawOptions.length) {
        errors.push({ rowNumber: rowNum, reason: `correctOptionIndex (${correctOptionIndex}) is out of range.` });
        return;
      }
      const qKey = `${courseCode.toLowerCase()}::${questionText.toLowerCase()}`;
      if (existingKeys.has(qKey) || batchKeys.has(qKey)) {
        duplicates.push({ rowNumber: rowNum, identifier: questionText.slice(0, 48), reason: 'Duplicate CBT question for this course.' });
        return;
      }
      batchKeys.add(qKey);

      const q: CBTQuestion = {
        id: `qbank-imp-${Date.now()}-${rowNum}`,
        questionText,
        questionType: 'multiple_choice',
        options: rawOptions,
        correctOptionIndex,
        marks: Math.max(1, Number(row.marks) || 1),
        courseCode,
        topic: String(row.topic || 'General').trim(),
        difficulty: 'medium',
        createdAt: new Date().toISOString()
      };
      validItems.push(q);
    });
  }

  return {
    target: input.target,
    format: input.format,
    summary: {
      totalRows: objects.length,
      validCount: validItems.length,
      duplicateCount: duplicates.length,
      errorCount: errors.length
    },
    validItems,
    duplicates,
    errors
  };
}

export function registerBatch8DatabaseRoutes(app: Express): void {
  ensureDirectories();

  // Lightweight background scheduled backup check (non-blocking)
  if (!schedulerStarted) {
    schedulerStarted = true;
    const timer = setInterval(() => {
      try {
        const db = getDatabase();
        const policy = db.backupPolicy;
        if (!policy || !policy.autoBackupEnabled) return;
        const intervalMs = Math.max(1, Number(policy.scheduleIntervalHours) || 24) * 3600_000;
        const lastMs = policy.lastScheduledRunAt ? Date.parse(policy.lastScheduledRunAt) : 0;
        if (!lastMs || Date.now() - lastMs >= intervalMs) {
          executeBackupJob(db, {
            backupType: 'scheduled',
            actor: {
              id: 'sys-scheduler',
              email: 'scheduler@richest.edu.ng',
              fullName: 'Automated Backup Scheduler',
              role: 'super_admin',
              isActive: true,
              createdAt: new Date().toISOString()
            },
            notes: `Automatic scheduled backup (interval: ${policy.scheduleIntervalHours}h)`
          });
        }
      } catch {
        // never crash process
      }
    }, 15 * 60_000);
    if (typeof timer.unref === 'function') timer.unref();
  }

  // =========================================================================
  // 1. DATABASE MANAGEMENT DASHBOARD
  // =========================================================================
  app.get('/api/super-admin/database/overview', requireSuperAdmin, (_req: Request, res: Response) => {
    const db = getDatabase();
    const dbFile = getDatabaseFilePath();

    let dbHealthy = false;
    let fileSizeBytes = 0;
    let lastModifiedAt: string | null = null;
    let errorSummary: string | null = null;

    try {
      fs.accessSync(dbFile, fs.constants.R_OK | fs.constants.W_OK);
      const stat = fs.statSync(dbFile);
      fileSizeBytes = stat.size;
      lastModifiedAt = stat.mtime.toISOString();
      dbHealthy = true;
    } catch (err: any) {
      dbHealthy = false;
      errorSummary = err?.message || 'Database file read/write check failed.';
    }

    const tables = computeTableStats(db);
    const totalRecords = tables.reduce((sum, t) => sum + t.recordCount, 0);
    const firebase = inspectFirebaseMetadata();

    const combinedFiles = getAllCombinedStorageFiles(db);
    const bucketStats = (db.storageBuckets || []).map((bucket) => {
      const filesInBucket = combinedFiles.filter((f) => f.bucket === bucket.key);
      const totalSizeBytes = filesInBucket.reduce((acc, f) => acc + (Number(f.sizeBytes) || 0), 0);
      return {
        ...bucket,
        fileCount: filesInBucket.length,
        totalSizeBytes
      };
    });

    const attempts = db.examAttempts || [];
    const pendingRecords = attempts.filter((a) => a.syncStatus === 'pending_sync');
    const failedRecords = attempts.filter((a) => a.syncStatus === 'sync_failed');
    const syncedAttempts = attempts.filter((a) => a.syncStatus === 'synced');
    const offlineAttempts = attempts.filter((a) => a.syncMode === 'offline');
    const lastSuccessfulSyncAt =
      syncedAttempts
        .map((a) => a.syncedAt || a.submittedAt || '')
        .filter(Boolean)
        .sort()
        .pop() || null;

    const dbLogKeywords = ['backup', 'restore', 'storage', 'import', 'export', 'sync', 'database'];
    const recentDatabaseLogs = (db.auditLogs || [])
      .filter((log) => {
        if (log.module === 'Database & Backup' || log.module === 'Storage & Sync') return true;
        const text = `${log.action} ${log.details}`.toLowerCase();
        return dbLogKeywords.some((kw) => text.includes(kw));
      })
      .slice(0, 60);

    res.json({
      success: true,
      database: {
        status: dbHealthy ? 'Connected' : 'Unavailable',
        provider: firebase.configured
          ? 'Local Persistent Store (rgchst_db.json) + Firebase Firestore'
          : 'Local Persistent Store (rgchst_db.json)',
        engineVersion: 'Node JSON Engine v1.0 / AES-256-GCM Backups',
        fileName: path.basename(dbFile),
        fileSizeBytes,
        lastModifiedAt,
        totalCollections: tables.length,
        totalRecords,
        readWriteHealthy: dbHealthy,
        errorSummary,
        uptimeSeconds: Math.floor(process.uptime()),
        firebase,
        supabase: {
          configured: false,
          pointInTimeRecoverySupported: false,
          reason:
            'Supabase PostgreSQL and Point-in-Time Recovery (PITR) are not configured in this environment. Persistent institutional data runs on the encrypted local store and configured Firebase Firestore collections.'
        }
      },
      tables,
      migrations: db.databaseMigrations || [],
      backups: db.databaseBackups || [],
      backupPolicy: db.backupPolicy,
      restoreHistory: db.databaseRestoreHistory || [],
      storage: {
        buckets: bucketStats,
        files: combinedFiles,
        totalFiles: combinedFiles.length,
        totalSizeBytes: combinedFiles.reduce((acc, f) => acc + (Number(f.sizeBytes) || 0), 0)
      },
      cbtSync: {
        onlineEnabled: db.featureFlags?.cbtExaminations !== false && db.settings?.cbtActive !== false,
        pendingCount: pendingRecords.length,
        syncedCount: syncedAttempts.length,
        failedCount: failedRecords.length,
        totalOfflineRecords: offlineAttempts.length,
        lastSuccessfulSyncAt,
        pendingRecords: pendingRecords.map((a) => ({
          id: a.id,
          examId: a.examId,
          studentName: a.studentName,
          matricNumber: a.matricNumber,
          submittedAt: a.submittedAt,
          syncMode: a.syncMode || 'offline',
          syncStatus: a.syncStatus || 'pending_sync'
        })),
        failedRecords: failedRecords.map((a) => ({
          id: a.id,
          examId: a.examId,
          studentName: a.studentName,
          matricNumber: a.matricNumber,
          submittedAt: a.submittedAt,
          incidentSummary: a.incidentSummary
        })),
        syncHistory: db.cbtSyncHistory || [],
        offlinePackagesCount: (db.cbtOfflinePackages || []).length
      },
      recentDatabaseLogs
    });
  });

  // =========================================================================
  // 2. BACKUP MANAGEMENT
  // =========================================================================
  app.post('/api/super-admin/database/backups', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const { name, backupType = 'manual', notes, protectedFromPrune = false } = req.body || {};

    if (backupType !== 'manual' && backupType !== 'scheduled') {
      return res.status(400).json({ error: 'Invalid backupType. Must be manual or scheduled.' });
    }

    const record = executeBackupJob(db, {
      name: typeof name === 'string' ? name : undefined,
      backupType,
      actor,
      notes: typeof notes === 'string' ? notes : undefined,
      protectedFromPrune: Boolean(protectedFromPrune),
      ip: req.ip || '127.0.0.1'
    });

    if (record.status === 'Failed') {
      return res.status(500).json({ error: record.errorMessage || 'Backup execution failed.', backup: record });
    }
    res.status(201).json({ success: true, backup: record });
  });

  app.put('/api/super-admin/database/backup-policy', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const {
      autoBackupEnabled,
      scheduleIntervalHours,
      retentionCount,
      retentionDays,
      encryptBackups,
      includeStorageMetadata,
      notifyOnFailure
    } = req.body || {};

    const nextInterval = Number(scheduleIntervalHours ?? db.backupPolicy?.scheduleIntervalHours ?? 24);
    const nextCount = Number(retentionCount ?? db.backupPolicy?.retentionCount ?? 14);
    const nextDays = Number(retentionDays ?? db.backupPolicy?.retentionDays ?? 30);

    if (!Number.isFinite(nextInterval) || nextInterval < 1 || nextInterval > 720) {
      return res.status(400).json({ error: 'scheduleIntervalHours must be between 1 and 720 hours.' });
    }
    if (!Number.isFinite(nextCount) || nextCount < 1 || nextCount > 365) {
      return res.status(400).json({ error: 'retentionCount must be between 1 and 365.' });
    }
    if (!Number.isFinite(nextDays) || nextDays < 1 || nextDays > 3650) {
      return res.status(400).json({ error: 'retentionDays must be between 1 and 3650.' });
    }

    db.backupPolicy = {
      ...db.backupPolicy,
      autoBackupEnabled:
        typeof autoBackupEnabled === 'boolean' ? autoBackupEnabled : Boolean(db.backupPolicy?.autoBackupEnabled),
      scheduleIntervalHours: Math.round(nextInterval),
      retentionCount: Math.round(nextCount),
      retentionDays: Math.round(nextDays),
      encryptBackups:
        typeof encryptBackups === 'boolean' ? encryptBackups : Boolean(db.backupPolicy?.encryptBackups ?? true),
      includeStorageMetadata:
        typeof includeStorageMetadata === 'boolean'
          ? includeStorageMetadata
          : Boolean(db.backupPolicy?.includeStorageMetadata ?? true),
      notifyOnFailure:
        typeof notifyOnFailure === 'boolean' ? notifyOnFailure : Boolean(db.backupPolicy?.notifyOnFailure ?? true)
    };
    saveDatabase();

    recordDbAudit(
      actor,
      'Database configuration changed',
      'Database & Backup',
      `Updated backup retention policy (auto=${db.backupPolicy.autoBackupEnabled}, interval=${db.backupPolicy.scheduleIntervalHours}h, keep=${db.backupPolicy.retentionCount}/${db.backupPolicy.retentionDays}d, encrypted=${db.backupPolicy.encryptBackups})`,
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, backupPolicy: db.backupPolicy });
  });

  app.get('/api/super-admin/database/backups/:id/download', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const record = (db.databaseBackups || []).find((b) => b.id === req.params.id);

    if (!record) {
      return res.status(404).json({ error: 'Backup record not found.' });
    }
    if (record.status !== 'Completed') {
      return res.status(400).json({ error: 'Cannot download incomplete or failed backup.' });
    }

    try {
      const fp = resolveConfinedPath(BACKUPS_DIR, record.fileName);
      if (!fs.existsSync(fp)) {
        return res.status(404).json({ error: 'Backup archive file missing on disk.' });
      }
      const rawContent = fs.readFileSync(fp, 'utf8');
      const decryptedJson = decryptBackupFileContent(rawContent, record.encrypted);
      const actualHash = sha256Hex(decryptedJson);
      if (record.checksumSha256 && actualHash !== record.checksumSha256) {
        return res.status(409).json({ error: 'Backup integrity verification failed: SHA-256 mismatch.' });
      }

      recordDbAudit(
        actor,
        'Backup downloaded',
        'Database & Backup',
        `Downloaded verified backup "${record.name}" (${record.id})`,
        req.ip || '127.0.0.1'
      );

      const downloadName = sanitizeSafeFileName(record.fileName.replace(/\.enc$/, ''));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
      return res.send(decryptedJson);
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to read/decrypt backup file.' });
    }
  });

  app.delete('/api/super-admin/database/backups/:id', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const confirmed = req.query.confirmed === 'true' || req.body?.confirmed === true;

    if (!confirmed) {
      return res.status(400).json({ error: 'Explicit confirmation (confirmed=true) is required to delete a backup.' });
    }

    const idx = (db.databaseBackups || []).findIndex((b) => b.id === req.params.id);
    if (idx < 0) {
      return res.status(404).json({ error: 'Backup record not found.' });
    }
    const target = db.databaseBackups[idx];
    if (target.protectedFromPrune && req.query.force !== 'true' && req.body?.force !== true) {
      return res.status(409).json({
        error: 'This backup is marked protected (pre-restore or pinned). Pass force=true after confirmation to remove it.'
      });
    }

    try {
      const fp = resolveConfinedPath(BACKUPS_DIR, target.fileName);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    } catch {
      // ignore missing file
    }

    db.databaseBackups.splice(idx, 1);
    saveDatabase();

    recordDbAudit(
      actor,
      'Backup deleted',
      'Database & Backup',
      `Deleted backup "${target.name}" (${target.id})`,
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, deletedId: target.id });
  });

  // =========================================================================
  // 3. DATABASE RESTORE CENTRE
  // =========================================================================
  app.post('/api/super-admin/database/restore/validate', requireSuperAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    try {
      const result = loadAndValidateBackupSource(db, {
        backupId: req.body?.backupId,
        backupPayload: req.body?.backupPayload
      });
      res.json({
        success: true,
        backupId: result.backupId,
        backupName: result.backupName,
        checksumValid: result.checksumValid,
        checksumSha256: result.checksumSha256,
        diffSummary: result.diffSummary,
        pitrSupported: false,
        pitrNotice: 'Point-in-Time Recovery (PITR) is unavailable because Supabase PITR is not configured.'
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Backup validation failed.' });
    }
  });

  app.post('/api/super-admin/database/restore/sandbox', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const reason = String(req.body?.reason || 'Pre-flight isolated sandbox dry-run verification').trim();
    const startedAt = new Date().toISOString();

    recordDbAudit(
      actor,
      'Restore initiated',
      'Database & Backup',
      `Initiated isolated sandbox dry-run restore (${req.body?.backupId || 'uploaded JSON'}): ${reason}`,
      req.ip || '127.0.0.1'
    );

    try {
      ensureDirectories();
      const validated = loadAndValidateBackupSource(db, {
        backupId: req.body?.backupId,
        backupPayload: req.body?.backupPayload
      });

      const sandboxFileName = sanitizeSafeFileName(`sandbox_${Date.now()}_${validated.backupId}.json`);
      const sandboxPath = resolveConfinedPath(SANDBOX_DIR, sandboxFileName);
      fs.writeFileSync(sandboxPath, JSON.stringify(validated.parsedData, null, 2), 'utf8');

      const recordsSummary: Record<string, { before: number; inBackup: number; after: number }> = {};
      for (const [k, v] of Object.entries(validated.diffSummary)) {
        recordsSummary[k] = { before: v.before, inBackup: v.inBackup, after: v.inBackup };
      }

      const restoreRecord: DatabaseRestoreRecord = {
        id: `rst-${Date.now()}`,
        backupId: validated.backupId,
        backupName: validated.backupName,
        mode: 'dry_run_sandbox',
        status: 'Completed',
        executedBy: actor.fullName,
        executedByRole: actor.role,
        startedAt,
        completedAt: new Date().toISOString(),
        validatedIntegrity: true,
        recordsSummary,
        reason,
        details: `Verified integrity and restored snapshot into isolated sandbox (${sandboxFileName}) without altering production records.`
      };

      if (!Array.isArray(db.databaseRestoreHistory)) db.databaseRestoreHistory = [];
      db.databaseRestoreHistory.unshift(restoreRecord);
      saveDatabase();

      recordDbAudit(
        actor,
        'Restore completed',
        'Database & Backup',
        `Completed sandbox restore ${restoreRecord.id} -> ${sandboxFileName} (production untouched)`,
        req.ip || '127.0.0.1'
      );

      res.json({
        success: true,
        sandboxFile: sandboxFileName,
        restoreRecord,
        diffSummary: validated.diffSummary
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Sandbox restore failed.' });
    }
  });

  app.post('/api/super-admin/database/restore/commit', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const {
      backupId,
      backupPayload,
      mode = 'merge_preserve_existing',
      confirmed,
      reason,
      confirmPhrase
    } = req.body || {};

    if (confirmed !== true) {
      return res.status(400).json({ error: 'Explicit confirmation (confirmed: true) is required before restoring.' });
    }
    const cleanReason = typeof reason === 'string' ? reason.trim() : '';
    if (cleanReason.length < 5) {
      return res.status(400).json({ error: 'Please provide an authorization reason (at least 5 characters).' });
    }
    if (mode !== 'merge_preserve_existing' && mode !== 'full_replace_authorized') {
      return res.status(400).json({ error: 'Invalid restore mode.' });
    }
    if (mode === 'full_replace_authorized' && confirmPhrase !== 'RESTORE PRODUCTION DATABASE') {
      return res.status(400).json({
        error: 'Full replacement restore requires confirmPhrase to equal "RESTORE PRODUCTION DATABASE".'
      });
    }

    const startedAt = new Date().toISOString();
    recordDbAudit(
      actor,
      'Restore initiated',
      'Database & Backup',
      `Initiated ${mode} restore (${backupId || 'uploaded JSON'}): ${cleanReason}`,
      req.ip || '127.0.0.1'
    );

    let validated;
    try {
      validated = loadAndValidateBackupSource(db, { backupId, backupPayload });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Backup validation failed.' });
    }

    // Create automatic Pre-Restore Safety Backup BEFORE modifying production database
    const preRestoreBackup = executeBackupJob(db, {
      name: `Pre-Restore Safety Snapshot (${validated.backupName})`,
      backupType: 'pre_restore',
      actor,
      notes: `Automatic safety snapshot taken before ${mode} restore: ${cleanReason}`,
      protectedFromPrune: true,
      ip: req.ip || '127.0.0.1'
    });

    if (preRestoreBackup.status === 'Failed') {
      return res.status(500).json({
        error: 'Pre-restore safety backup failed; production restore aborted to guarantee zero data loss.'
      });
    }

    const recordsSummary: Record<string, { before: number; inBackup: number; after: number }> = {};

    if (mode === 'merge_preserve_existing') {
      // Safe additive merge: never overwrite existing records
      const arrayKeys = Object.keys(validated.parsedData) as Array<keyof DatabaseSchema>;
      for (const key of arrayKeys) {
        const currentVal = db[key];
        const incomingVal = (validated.parsedData as any)[key];
        if (Array.isArray(currentVal) && Array.isArray(incomingVal)) {
          const existingIds = new Set(currentVal.map((item: any) => item?.id).filter(Boolean));
          let added = 0;
          for (const item of incomingVal) {
            if (item && typeof item === 'object' && item.id && !existingIds.has(item.id)) {
              currentVal.push(item);
              existingIds.add(item.id);
              added += 1;
            }
          }
          if (key in validated.diffSummary) {
            const d = validated.diffSummary[key as string];
            recordsSummary[key as string] = {
              before: d.before,
              inBackup: d.inBackup,
              after: currentVal.length
            };
          }
        }
      }
      saveDatabase();
    } else {
      // Full replace authorized while preserving current backup/restore/audit governance and signed-in super admin
      const preservedBackups = [...(db.databaseBackups || [])];
      const preservedRestoreHistory = [...(db.databaseRestoreHistory || [])];
      const preservedAuditLogs = [...(db.auditLogs || [])];
      const preservedPolicy = db.backupPolicy;
      const currentAdminUser = (db.users || []).find((u) => u.id === actor.id);

      const nextDb = validated.parsedData;
      nextDb.databaseBackups = preservedBackups;
      nextDb.databaseRestoreHistory = preservedRestoreHistory;
      nextDb.auditLogs = preservedAuditLogs;
      nextDb.backupPolicy = preservedPolicy;
      if (currentAdminUser && Array.isArray(nextDb.users)) {
        const existingIdx = nextDb.users.findIndex((u) => u.id === currentAdminUser.id);
        if (existingIdx >= 0) {
          nextDb.users[existingIdx] = currentAdminUser;
        } else {
          nextDb.users.unshift(currentAdminUser);
        }
      }

      replaceDatabaseContents(nextDb);
      const updatedDb = getDatabase();
      for (const [k, rawDiff] of Object.entries(validated.diffSummary)) {
        const d = rawDiff as { before: number; inBackup: number };
        const arr = (updatedDb as any)[k];
        recordsSummary[k] = {
          before: d.before,
          inBackup: d.inBackup,
          after: Array.isArray(arr) ? arr.length : d.inBackup
        };
      }
    }

    const latestDb = getDatabase();
    if (!Array.isArray(latestDb.databaseRestoreHistory)) latestDb.databaseRestoreHistory = [];

    const restoreRecord: DatabaseRestoreRecord = {
      id: `rst-${Date.now()}`,
      backupId: validated.backupId,
      backupName: validated.backupName,
      mode,
      status: 'Completed',
      executedBy: actor.fullName,
      executedByRole: actor.role,
      startedAt,
      completedAt: new Date().toISOString(),
      preRestoreBackupId: preRestoreBackup.id,
      validatedIntegrity: true,
      recordsSummary,
      reason: cleanReason,
      details: `Executed ${mode} restore with pre-restore backup ${preRestoreBackup.id}.`
    };

    latestDb.databaseRestoreHistory.unshift(restoreRecord);
    saveDatabase();

    recordDbAudit(
      actor,
      'Restore completed',
      'Database & Backup',
      `Completed ${mode} restore ${restoreRecord.id} from "${validated.backupName}" (safety backup=${preRestoreBackup.id})`,
      req.ip || '127.0.0.1'
    );

    res.json({
      success: true,
      restoreRecord,
      preRestoreBackup
    });
  });

  // =========================================================================
  // 4. STORAGE MANAGEMENT
  // =========================================================================
  app.post('/api/super-admin/storage/files', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const {
      bucket = 'institutional_media',
      fileName,
      mimeType = 'application/octet-stream',
      base64Data,
      isProtected = false
    } = req.body || {};

    if (!VALID_BUCKETS.includes(bucket)) {
      return res.status(400).json({ error: 'Invalid storage bucket specified.' });
    }
    const bucketPolicy = (db.storageBuckets || []).find((b) => b.key === bucket);
    if (bucketPolicy && !bucketPolicy.allowUpload) {
      return res.status(403).json({ error: `Uploads are currently disabled for bucket "${bucket}".` });
    }
    if (!fileName || typeof fileName !== 'string') {
      return res.status(400).json({ error: 'fileName is required.' });
    }
    if (!base64Data || typeof base64Data !== 'string') {
      return res.status(400).json({ error: 'base64Data is required.' });
    }

    const cleanMime = String(mimeType).toLowerCase().trim();
    if (!ALLOWED_UPLOAD_MIME.has(cleanMime)) {
      return res.status(400).json({
        error: `Unsupported file type (${cleanMime}). Allowed: PNG, JPG, WEBP, SVG, PDF, CSV, JSON, TXT.`
      });
    }

    const rawBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(rawBase64, 'base64');
    if (buffer.length === 0) {
      return res.status(400).json({ error: 'Uploaded file is empty.' });
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      return res.status(400).json({ error: 'Uploaded file exceeds the 5 MB limit.' });
    }

    ensureDirectories();
    const safeOrig = sanitizeSafeFileName(fileName, 'upload.bin');
    const fileId = `stf-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const storedFileName = sanitizeSafeFileName(`${fileId}_${safeOrig}`);

    try {
      const targetPath = resolveConfinedPath(STORAGE_DIR, bucket, storedFileName);
      fs.writeFileSync(targetPath, buffer);
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Invalid file storage path.' });
    }

    const category: StorageFileRecord['category'] = cleanMime.startsWith('image/')
      ? 'image'
      : cleanMime === 'application/pdf'
        ? 'pdf'
        : 'document';

    const record: StorageFileRecord = {
      id: fileId,
      bucket,
      fileName: safeOrig,
      originalName: safeOrig,
      mimeType: cleanMime,
      category,
      sizeBytes: buffer.length,
      storedFileName,
      uploadedAt: new Date().toISOString(),
      uploadedBy: actor.fullName,
      accessLevel: bucketPolicy?.accessLevel || 'private_super_admin',
      isProtected: Boolean(isProtected)
    };

    if (!Array.isArray(db.storageFiles)) db.storageFiles = [];
    db.storageFiles.unshift(record);
    saveDatabase();

    recordDbAudit(
      actor,
      'File uploaded',
      'Storage & Sync',
      `Uploaded ${safeOrig} (${buffer.length} bytes) to bucket "${bucket}"`,
      req.ip || '127.0.0.1'
    );

    res.status(201).json({ success: true, file: { ...record, source: 'uploaded_file' } });
  });

  app.get('/api/super-admin/storage/files/:id/signed-url', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const fileId = req.params.id;
    const allFiles = getAllCombinedStorageFiles(db);
    const target = allFiles.find((f) => f.id === fileId);

    if (!target) {
      return res.status(404).json({ error: 'Storage file not found.' });
    }

    const ttlMinutes = Math.min(60, Math.max(1, Number(req.query.ttlMinutes) || 15));
    const expires = Date.now() + ttlMinutes * 60_000;
    const sig = crypto
      .createHmac('sha256', getSignedUrlSecret())
      .update(`${fileId}:${expires}`)
      .digest('hex');

    const signedUrl = `/api/super-admin/storage/files/${encodeURIComponent(fileId)}/download?expires=${expires}&sig=${sig}`;

    recordDbAudit(
      actor,
      'Signed download link generated',
      'Storage & Sync',
      `Generated ${ttlMinutes}-minute signed download URL for "${target.fileName}" (${target.bucket})`,
      req.ip || '127.0.0.1'
    );

    res.json({
      success: true,
      fileId,
      signedUrl,
      expiresAt: new Date(expires).toISOString(),
      ttlMinutes
    });
  });

  app.get('/api/super-admin/storage/files/:id/download', (req: Request, res: Response) => {
    const fileId = req.params.id;
    const expiresRaw = typeof req.query.expires === 'string' ? req.query.expires : '';
    const sigRaw = typeof req.query.sig === 'string' ? req.query.sig : '';

    const adminCheck = verifySuperAdminRequest(req);
    let signedAuthorized = false;

    if (!adminCheck.valid) {
      const expiresNum = Number(expiresRaw);
      if (Number.isFinite(expiresNum) && expiresNum > Date.now() && /^[a-f0-9]{64}$/i.test(sigRaw)) {
        const expectedSig = crypto
          .createHmac('sha256', getSignedUrlSecret())
          .update(`${fileId}:${expiresNum}`)
          .digest('hex');
        const sigBuf = Buffer.from(sigRaw, 'hex');
        const expBuf = Buffer.from(expectedSig, 'hex');
        if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
          signedAuthorized = true;
        }
      }
      if (!signedAuthorized) {
        return res.status(401).json({ error: 'Authorized Super Admin session or valid signed link is required.' });
      }
    }

    const db = getDatabase();
    const allFiles = getAllCombinedStorageFiles(db);
    const target = allFiles.find((f) => f.id === fileId);
    if (!target) {
      return res.status(404).json({ error: 'Storage file not found.' });
    }

    const actor: User = adminCheck.valid && adminCheck.user
      ? adminCheck.user
      : {
          id: 'signed-url',
          email: 'signed-link@richest.edu.ng',
          fullName: 'Signed URL Download',
          role: 'super_admin',
          isActive: true,
          createdAt: new Date().toISOString()
        };

    recordDbAudit(
      actor,
      'File downloaded',
      'Storage & Sync',
      `Downloaded storage object "${target.fileName}" from bucket "${target.bucket}"`,
      req.ip || '127.0.0.1'
    );

    if (target.source === 'uploaded_file' && target.storedFileName) {
      try {
        const fp = resolveConfinedPath(STORAGE_DIR, target.bucket, target.storedFileName);
        if (!fs.existsSync(fp)) {
          return res.status(404).json({ error: 'Stored file missing on disk.' });
        }
        const buf = fs.readFileSync(fp);
        res.setHeader('Content-Type', target.mimeType || 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${sanitizeSafeFileName(target.fileName)}"`);
        return res.send(buf);
      } catch (err: any) {
        return res.status(500).json({ error: err?.message || 'Failed to read stored file.' });
      }
    }

    // Linked DB object metadata/data-URI download
    if (target.externalUrl && target.externalUrl.startsWith('data:')) {
      const match = target.externalUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        res.setHeader('Content-Type', match[1]);
        res.setHeader('Content-Disposition', `attachment; filename="${sanitizeSafeFileName(target.fileName)}"`);
        return res.send(Buffer.from(match[2], 'base64'));
      }
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${sanitizeSafeFileName(target.fileName)}.json"`);
    return res.send(JSON.stringify(target, null, 2));
  });

  app.put('/api/super-admin/storage/buckets/:key/policy', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const bucketKey = req.params.key as StorageBucketKey;
    const bucket = (db.storageBuckets || []).find((b) => b.key === bucketKey);

    if (!bucket) {
      return res.status(404).json({ error: 'Storage bucket not found.' });
    }

    const { accessLevel, allowUpload, allowDelete } = req.body || {};
    const validLevels: StorageAccessLevel[] = ['private_super_admin', 'authenticated_portal', 'public_read_only'];
    if (accessLevel !== undefined && !validLevels.includes(accessLevel)) {
      return res.status(400).json({ error: 'Invalid accessLevel policy.' });
    }

    if (accessLevel !== undefined) bucket.accessLevel = accessLevel;
    if (typeof allowUpload === 'boolean') bucket.allowUpload = allowUpload;
    if (typeof allowDelete === 'boolean') bucket.allowDelete = allowDelete;
    bucket.updatedAt = new Date().toISOString();
    bucket.updatedBy = actor.fullName;

    saveDatabase();

    recordDbAudit(
      actor,
      'Storage permissions changed',
      'Storage & Sync',
      `Updated bucket "${bucket.key}" policy (access=${bucket.accessLevel}, allowUpload=${bucket.allowUpload}, allowDelete=${bucket.allowDelete})`,
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, bucket });
  });

  app.delete('/api/super-admin/storage/files/:id', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const fileId = req.params.id;
    const confirmed = req.query.confirmed === 'true' || req.body?.confirmed === true;

    if (!confirmed) {
      return res.status(400).json({ error: 'Explicit confirmation (confirmed=true) is required to delete a storage file.' });
    }

    const allFiles = getAllCombinedStorageFiles(db);
    const combinedTarget = allFiles.find((f) => f.id === fileId);
    if (!combinedTarget) {
      return res.status(404).json({ error: 'Storage object not found.' });
    }
    if (combinedTarget.source === 'linked_record') {
      return res.status(409).json({
        error: 'Institutional database-linked files (passports, admission docs, receipts, results) are deletion-protected.'
      });
    }

    const bucketPolicy = (db.storageBuckets || []).find((b) => b.key === combinedTarget.bucket);
    if (bucketPolicy && !bucketPolicy.allowDelete) {
      return res.status(409).json({
        error: `Bucket "${bucketPolicy.label}" currently enforces deletion protection (allowDelete=false).`
      });
    }
    if (combinedTarget.isProtected && req.query.force !== 'true' && req.body?.force !== true) {
      return res.status(409).json({
        error: 'This file is marked as protected. Unprotect or explicitly force delete to remove it.'
      });
    }

    const idx = (db.storageFiles || []).findIndex((f) => f.id === fileId);
    if (idx < 0) {
      return res.status(404).json({ error: 'Uploaded file record not found.' });
    }

    const [removed] = db.storageFiles.splice(idx, 1);
    if (removed.storedFileName) {
      try {
        const fp = resolveConfinedPath(STORAGE_DIR, removed.bucket, removed.storedFileName);
        if (fs.existsSync(fp)) fs.unlinkSync(fp);
      } catch {
        // ignore missing file
      }
    }
    saveDatabase();

    recordDbAudit(
      actor,
      'File deleted',
      'Storage & Sync',
      `Deleted uploaded file "${removed.fileName}" (${removed.id}) from bucket "${removed.bucket}"`,
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, deletedId: removed.id });
  });

  // =========================================================================
  // 5. DATA EXPORT & VALIDATED IMPORT
  // =========================================================================
  app.get('/api/super-admin/database/export', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const dataset = String(req.query.dataset || 'students');
    const format = String(req.query.format || 'csv').toLowerCase();

    if (!['csv', 'json'].includes(format)) {
      return res.status(400).json({ error: 'Invalid export format. Use csv or json.' });
    }

    let headers: string[] = [];
    let rows: Array<Array<string | number | boolean | null | undefined>> = [];
    let jsonPayload: unknown = null;

    if (dataset === 'students') {
      headers = ['ID', 'Matric Number', 'Full Name', 'Email', 'Phone', 'Department ID', 'Programme ID', 'Level', 'Session', 'Status'];
      rows = (db.students || []).map((s) => [
        s.id,
        s.matricNumber,
        s.fullName,
        s.email,
        s.phone || '',
        s.departmentId,
        s.programmeId,
        s.level,
        s.academicSession || '',
        s.status || 'Active'
      ]);
      jsonPayload = db.students || [];
    } else if (dataset === 'academic') {
      headers = ['Course ID', 'Course Code', 'Course Title', 'Department ID', 'Level', 'Semester', 'Credit Units', 'Lecturer'];
      rows = (db.courses || []).map((c) => [
        c.id,
        c.code,
        c.title,
        c.departmentId,
        c.level,
        c.semester,
        c.creditUnits,
        c.lecturerName
      ]);
      jsonPayload = {
        faculties: db.faculties || [],
        departments: db.departments || [],
        programmes: db.programmes || [],
        courses: db.courses || []
      };
    } else if (dataset === 'examinations') {
      headers = ['Exam ID', 'Course Code', 'Title', 'Type', 'Session', 'Level', 'Questions', 'Duration (m)', 'Status'];
      rows = (db.cbtExams || []).map((e) => [
        e.id,
        e.courseCode,
        e.title,
        e.examType || 'Examination',
        e.session || db.settings?.currentSession || '',
        e.level || 100,
        (e.questions || []).length,
        e.durationMinutes,
        e.status || 'draft'
      ]);
      jsonPayload = {
        cbtExams: db.cbtExams || [],
        examAttempts: db.examAttempts || []
      };
    } else if (dataset === 'results') {
      headers = ['Result ID', 'Student ID', 'Course Code', 'Session', 'Semester', 'CA Score', 'Exam Score', 'Total', 'Grade', 'Status'];
      rows = (db.results || []).map((r) => [
        r.id,
        r.studentId,
        r.courseCode,
        r.session,
        r.semester,
        r.caScore,
        r.examScore,
        r.totalScore,
        r.grade,
        r.status || 'Pending'
      ]);
      jsonPayload = db.results || [];
    } else if (dataset === 'document_metadata') {
      headers = ['Doc ID', 'Type', 'Reference No', 'Holder Name', 'Reg Number', 'Session', 'Status', 'Generated At'];
      rows = (db.generatedDocuments || []).map((d) => [
        d.id,
        d.templateName || d.documentType,
        d.referenceNumber,
        d.holderName,
        d.registrationNumber,
        d.session,
        d.status,
        d.generatedAt || d.issueDate
      ]);
      jsonPayload = db.generatedDocuments || [];
    } else if (dataset === 'full_backup') {
      if (format !== 'json') {
        return res.status(400).json({ error: 'Full database backup export is only available in JSON format.' });
      }
      jsonPayload = buildBackupPayload(db, {
        backupId: `exp-${Date.now()}`,
        createdAt: new Date().toISOString(),
        createdBy: actor.fullName,
        includesStorageMetadata: true
      });
    } else {
      return res.status(400).json({ error: 'Unsupported export dataset.' });
    }

    recordDbAudit(
      actor,
      'Data exported',
      'Database & Backup',
      `Exported dataset "${dataset}" in ${format.toUpperCase()} format (${rows.length || 'full'} records)`,
      req.ip || '127.0.0.1'
    );

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="richest_${dataset}_export.json"`);
      return res.send(JSON.stringify(jsonPayload, null, 2));
    }

    const csvBuf = buildCsvBuffer(headers, rows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="richest_${dataset}_export.csv"`);
    return res.send(csvBuf);
  });

  app.post('/api/super-admin/database/import/preview', requireSuperAdmin, (req: Request, res: Response) => {
    const db = getDatabase();
    const { target = 'students', format = 'csv', content = '' } = req.body || {};

    try {
      const validation = validateImportPayload(db, { target, format, content });
      res.json({
        success: true,
        target: validation.target,
        format: validation.format,
        summary: validation.summary,
        validRowsPreview: validation.validItems.slice(0, 50),
        duplicates: validation.duplicates,
        errors: validation.errors
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Import preview validation failed.' });
    }
  });

  app.post('/api/super-admin/database/import/commit', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    const { target = 'students', format = 'csv', content = '', confirmed, fileName = 'import_file' } = req.body || {};

    if (confirmed !== true) {
      return res.status(400).json({ error: 'Explicit confirmation (confirmed: true) is required to import data.' });
    }

    try {
      const validation = validateImportPayload(db, { target, format, content });
      if (validation.validItems.length === 0) {
        return res.status(400).json({
          error: 'No valid non-duplicate records found to import.',
          summary: validation.summary,
          duplicates: validation.duplicates,
          errors: validation.errors
        });
      }

      if (validation.target === 'students') {
        db.students.push(...validation.validItems);
      } else if (validation.target === 'courses') {
        db.courses.push(...validation.validItems);
      } else {
        if (!Array.isArray(db.cbtQuestionBank)) db.cbtQuestionBank = [];
        db.cbtQuestionBank.push(...validation.validItems);
      }
      saveDatabase();

      recordDbAudit(
        actor,
        'Data imported',
        'Database & Backup',
        `Imported ${validation.validItems.length} ${validation.target} record(s) from ${fileName} (skipped ${validation.duplicates.length} duplicate(s), ${validation.errors.length} invalid row(s))`,
        req.ip || '127.0.0.1'
      );

      res.status(201).json({
        success: true,
        importedCount: validation.validItems.length,
        skippedDuplicatesCount: validation.duplicates.length,
        errorsCount: validation.errors.length,
        duplicates: validation.duplicates,
        errors: validation.errors
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Data import commit failed.' });
    }
  });

  // =========================================================================
  // 6. CBT SYNCHRONIZATION MONITOR & SAFE RETRY
  // =========================================================================
  app.post('/api/super-admin/database/cbt-sync/retry', requireSuperAdmin, (req: Request, res: Response) => {
    const actor = getActor(req);
    const db = getDatabase();
    if (!Array.isArray(db.examAttempts)) db.examAttempts = [];
    if (!Array.isArray(db.cbtSyncHistory)) db.cbtSyncHistory = [];

    const nowIso = new Date().toISOString();
    let syncedCount = 0;
    let failedCount = 0;
    let skippedDuplicates = 0;

    const seenExamStudentPairs = new Set<string>();
    for (const a of db.examAttempts) {
      if (a.syncStatus === 'synced') {
        seenExamStudentPairs.add(`${a.examId}::${a.studentId}`);
      }
    }

    for (const att of db.examAttempts) {
      if (att.syncStatus !== 'pending_sync' && att.syncStatus !== 'sync_failed') {
        continue;
      }

      const exam = (db.cbtExams || []).find((e) => e.id === att.examId);
      const student = (db.students || []).find(
        (s) =>
          s.id === att.studentId ||
          (att.matricNumber && s.matricNumber.toLowerCase() === att.matricNumber.toLowerCase())
      );

      // Never delete pending/failed offline submissions — preserve cleanly for manual review
      if (!exam || !student) {
        att.syncStatus = 'sync_failed';
        att.incidentSummary = !exam
          ? 'Referenced CBT examination not found in central database; unsynchronized record preserved.'
          : 'Referenced candidate not found in central student registry; unsynchronized record preserved.';
        failedCount += 1;
        continue;
      }

      const pairKey = `${exam.id}::${student.id}`;
      if (seenExamStudentPairs.has(pairKey) && att.syncMode === 'offline') {
        // Already synced previously — keep record tagged as conflict/duplicate rather than deleting or overwriting
        att.syncStatus = 'sync_failed';
        att.incidentSummary = 'Duplicate offline submission detected for already-synced attempt; preserved for officer review.';
        skippedDuplicates += 1;
        failedCount += 1;
        continue;
      }

      att.syncStatus = 'synced';
      att.syncedAt = nowIso;
      att.incidentSummary = undefined;
      seenExamStudentPairs.add(pairKey);
      syncedCount += 1;
    }

    const status: 'Completed' | 'Partial' | 'Failed' =
      failedCount === 0 ? 'Completed' : syncedCount > 0 ? 'Partial' : 'Failed';

    const syncRun = {
      id: `syncrun-${Date.now()}`,
      triggeredBy: actor.fullName,
      triggeredAt: nowIso,
      mode: 'retry_pending' as const,
      syncedCount,
      failedCount,
      skippedDuplicates,
      status,
      details: `Synchronized ${syncedCount} attempt(s), preserved ${failedCount} failed/conflict record(s), skipped ${skippedDuplicates} duplicate(s).`
    };

    db.cbtSyncHistory.unshift(syncRun);
    if (db.cbtSyncHistory.length > 100) db.cbtSyncHistory.length = 100;
    saveDatabase();

    recordDbAudit(
      actor,
      'Synchronization retried',
      'Storage & Sync',
      syncRun.details,
      req.ip || '127.0.0.1'
    );

    res.json({
      success: true,
      syncRun,
      syncedCount,
      failedCount,
      skippedDuplicates
    });
  });
}
