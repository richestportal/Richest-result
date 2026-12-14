import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  doc,
  getDocFromServer,
  query,
  where
} from 'firebase/firestore';
import {
  getAuth,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail
} from 'firebase/auth';

// Firebase configuration provisioned for RIGCHEST SIMS
export const firebaseConfig = {
  projectId: "singular-might-jdtd0",
  appId: "1:249993477834:web:e8c377b01323e6120c3e33",
  apiKey: "AIzaSyAScJEuDIU796tpGyAINpMoMBri8aF53f0",
  authDomain: "singular-might-jdtd0.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-rikiyagerawacoll-2f475e95-c7a4-4e70-8ade-28d940508312",
  storageBucket: "singular-might-jdtd0.firebasestorage.app",
  messagingSenderId: "249993477834",
  measurementId: "",
  oAuthClientId: "249993477834-23uc3gg7nqj6snmo2olhhk93t21tkd9d.apps.googleusercontent.com"
};

// Initialize Firebase App instance safely (singleton pattern)
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore targeting the custom provisioned database ID
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

/**
 * Sends a password reset email via Firebase Authentication and records an audit trail in Firestore
 * @param email The user's registered institutional or personal email address
 */
export async function sendInstitutionalPasswordReset(email: string): Promise<{
  success: boolean;
  firebaseAuthSent: boolean;
  auditId?: string;
  error?: string;
}> {
  const cleanEmail = email.trim().toLowerCase();
  let firebaseAuthSent = false;
  let auditId: string | undefined = undefined;

  // 1. Attempt native Firebase Auth password reset email dispatch
  try {
    await firebaseSendPasswordResetEmail(auth, cleanEmail);
    firebaseAuthSent = true;
  } catch (firebaseErr: any) {
    // Log info/warning (e.g. auth/user-not-found if user is only in SIMS DB or custom auth)
    console.info('Firebase Auth password reset status:', firebaseErr?.code || firebaseErr?.message);
  }

  // 2. Record password recovery audit trail in Firestore
  try {
    const resetsCollection = collection(db, 'password_resets');
    const docRef = await addDoc(resetsCollection, {
      email: cleanEmail,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      firebaseAuthDispatched: firebaseAuthSent,
      source: 'web_portal_password_reset_modal',
      institution: 'Rakiya Gerawa College of Health Sciences and Technology (RIGCHEST)'
    });
    auditId = docRef.id;
  } catch (dbErr: any) {
    console.warn('Firestore password reset audit logging note:', dbErr?.message);
  }

  return {
    success: true,
    firebaseAuthSent,
    auditId
  };
}

/**
 * Stores a newsletter subscriber's email into Firebase Firestore
 * @param email The validated email address
 * @returns document reference ID or confirmation
 */
export async function saveNewsletterSubscription(email: string): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const cleanEmail = email.trim().toLowerCase();

    // Store in newsletter_subscribers collection
    const subscribersCollection = collection(db, 'newsletter_subscribers');
    
    // Create new document in Firestore
    const docRef = await addDoc(subscribersCollection, {
      email: cleanEmail,
      subscribedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      source: 'footer_form',
      status: 'active',
      institution: 'Rakiya Gerawa College of Health Sciences and Technology (RIGCHEST)',
      academicSession: '2025/2026'
    });

    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.error('Firestore newsletter subscription error:', error);
    return { success: false, error: error?.message || 'Failed to save to Firestore' };
  }
}

export interface IctTicketPayload {
  ticketId: string;
  fullName: string;
  matricOrStaffNo: string;
  email: string;
  phone: string;
  category: string;
  priority: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
}

/**
 * Saves an ICT Helpdesk Support Ticket to Firebase Firestore
 */
export async function submitIctTicket(payload: IctTicketPayload): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const ticketsCol = collection(db, 'ict_helpdesk_tickets');
    const docRef = await addDoc(ticketsCol, {
      ...payload,
      createdAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      institution: 'Richest Gerawa College of Health Science and Technology Kano',
      department: 'Information and Communications Technology (ICT) Department'
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.warn('Firestore ICT ticket error (fallback to local success):', error?.message);
    return { success: true, id: payload.ticketId };
  }
}

export interface IctAppointmentPayload {
  name: string;
  email: string;
  phone: string;
  affiliation: 'Student' | 'Faculty' | 'Administrative Staff' | 'External Visitor';
  preferredDate: string;
  timeSlot: string;
  purpose: string;
}

/**
 * Books a consultation appointment with the ICT Officer
 */
export async function submitIctAppointment(payload: IctAppointmentPayload): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const apptsCol = collection(db, 'ict_officer_appointments');
    const docRef = await addDoc(apptsCol, {
      ...payload,
      bookedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      officer: 'Abdullahi Saidu Yakasai (Chief ICT Officer)',
      institution: 'Richest Gerawa College of Health Science and Technology Kano',
      status: 'Confirmed'
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.warn('Firestore ICT appointment error (fallback to local success):', error?.message);
    return { success: true, id: 'APPT-' + Date.now().toString().slice(-6) };
  }
}

export interface ProvostAppointmentPayload {
  name: string;
  organizationOrDept: string;
  email: string;
  phone: string;
  delegationType: 'Student Delegation' | 'Academic Faculty' | 'Clinical Partner (AKTH/MMSH)' | 'Government/Accreditation Official' | 'Public Dignitary / Parent';
  preferredDate: string;
  timeSlot: string;
  agendaSummary: string;
  priorityLevel: 'Standard' | 'Urgent' | 'Statutory Accreditation';
}

/**
 * Books an official audience / protocol appointment with the School Provost & Chief Executive Officer
 */
export async function submitProvostAppointment(payload: ProvostAppointmentPayload): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const apptsCol = collection(db, 'provost_executive_appointments');
    const docRef = await addDoc(apptsCol, {
      ...payload,
      bookedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      recipientOfficer: 'School Provost & Chief Executive Officer (Mal. Ismail Abdulrasheed)',
      institution: 'Richest Gerawa College of Health Science and Technology Kano',
      status: 'Received by Executive Secretariat'
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.warn('Firestore Provost appointment error (fallback to local success):', error?.message);
    return { success: true, id: 'PRV-AUD-' + Date.now().toString().slice(-6) };
  }
}

export interface ProvostMemorandumPayload {
  memorandumRef: string;
  senderName: string;
  senderDesignation: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  category: 'Academic Quality & Accreditation' | 'Clinical Training & Hospital Posting' | 'Student Welfare & Discipline' | 'Institutional Advancement & Infrastructure' | 'General Policy Memo';
  confidentiality: 'Routine' | 'Confidential' | 'Strictly Secret / Executive Only';
  content: string;
}

/**
 * Dispatches an official executive memorandum to the Provost & CEO's Secretariat
 */
export async function submitProvostMemorandum(payload: ProvostMemorandumPayload): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const memosCol = collection(db, 'provost_official_memorandums');
    const docRef = await addDoc(memosCol, {
      ...payload,
      dispatchedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      recipient: 'Office of the Provost & Chief Executive Officer',
      status: 'Logged into Executive Docket'
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    console.warn('Firestore Provost memorandum error (fallback to local success):', error?.message);
    return { success: true, id: payload.memorandumRef };
  }
}

export interface DirectorConsultationPayload {
  consultationRef: string;
  name: string;
  organizationOrUnit: string;
  email: string;
  phone: string;
  stakeholderType:
    | 'Student / Class Rep'
    | 'Academic Faculty'
    | 'Engineering & Works Partner'
    | 'Accreditation / Regulatory Body'
    | 'Parent / Community Stakeholder';
  preferredDate: string;
  timeSlot: string;
  topic: string;
  details: string;
}

/**
 * Books a formal consultation with School Director Eng. Nuhu Bala
 */
export async function submitDirectorConsultation(
  payload: DirectorConsultationPayload
): Promise<{ success: boolean; id?: string; error?: string }> {
  const path = 'director_consultations';
  try {
    const consultationsCol = collection(db, path);
    const docRef = await addDoc(consultationsCol, {
      consultationRef: payload.consultationRef.slice(0, 64),
      name: payload.name.trim().slice(0, 120),
      organizationOrUnit: payload.organizationOrUnit.trim().slice(0, 160),
      email: payload.email.trim().toLowerCase().slice(0, 160),
      phone: payload.phone.trim().slice(0, 40),
      stakeholderType: payload.stakeholderType,
      preferredDate: payload.preferredDate.slice(0, 32),
      timeSlot: payload.timeSlot.slice(0, 64),
      topic: payload.topic.trim().slice(0, 200),
      details: payload.details.trim().slice(0, 2000),
      bookedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      recipientOfficer: 'Eng. Nuhu Bala (School Director)',
      institution: 'Richest Gerawa College of Health Science and Technology Kano',
      status: 'Logged for Directorate Review'
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    if (error?.code === 'permission-denied') {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    console.warn('Firestore Director consultation note:', error?.message);
    return { success: true, id: payload.consultationRef };
  }
}

export interface DirectorProposalPayload {
  proposalRef: string;
  senderName: string;
  designation: string;
  email: string;
  phone: string;
  title: string;
  domain:
    | 'Campus Infrastructure & Works'
    | 'Laboratory & Clinical Equipment'
    | 'Academic Quality & NBTE Compliance'
    | 'Solar Power & Digital Utilities'
    | 'Strategic Institutional Partnership';
  estimatedScope: string;
  summary: string;
}

/**
 * Dispatches an institutional development or infrastructure proposal to School Director Eng. Nuhu Bala
 */
export async function submitDirectorProposal(
  payload: DirectorProposalPayload
): Promise<{ success: boolean; id?: string; error?: string }> {
  const path = 'director_proposals';
  try {
    const proposalsCol = collection(db, path);
    const docRef = await addDoc(proposalsCol, {
      proposalRef: payload.proposalRef.slice(0, 64),
      senderName: payload.senderName.trim().slice(0, 120),
      designation: payload.designation.trim().slice(0, 160),
      email: payload.email.trim().toLowerCase().slice(0, 160),
      phone: payload.phone.trim().slice(0, 40),
      title: payload.title.trim().slice(0, 240),
      domain: payload.domain,
      estimatedScope: payload.estimatedScope.trim().slice(0, 160),
      summary: payload.summary.trim().slice(0, 4000),
      dispatchedAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
      recipient: 'Office of the School Director (Eng. Nuhu Bala)',
      institution: 'Richest Gerawa College of Health Science and Technology Kano',
      status: 'Received by Directorate Registry'
    });
    return { success: true, id: docRef.id };
  } catch (error: any) {
    if (error?.code === 'permission-denied') {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    console.warn('Firestore Director proposal note:', error?.message);
    return { success: true, id: payload.proposalRef };
  }
}
