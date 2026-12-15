import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, Student, Staff, Applicant, UserRole } from '../types';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'unauthorized';

export interface LoginResult {
  ok: boolean;
  code?: string;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  studentProfile: Student | null;
  staffProfile: Staff | null;
  applicantProfile: Applicant | null;
  token: string | null;
  isLoading: boolean;
  authStatus: AuthStatus;
  sessionExpiresAt: number | null;
  sessionExpired: boolean;
  login: (identifier: string, password?: string) => Promise<boolean>;
  loginSuperAdmin: (identifier: string, password: string) => Promise<LoginResult>;
  loginStudent: (registrationNumber: string) => Promise<LoginResult>;
  loginStaff: (identifier: string, password?: string) => Promise<LoginResult>;
  loginApplicant: (applicationNumber: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
  refreshProfile: () => Promise<void>;
  handleSessionExpired: () => void;
  handleUnauthorized: () => void;
  clearAuthNotices: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [studentProfile, setStudentProfile] = useState<Student | null>(null);
  const [staffProfile, setStaffProfile] = useState<Staff | null>(null);
  const [applicantProfile, setApplicantProfile] = useState<Applicant | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const verifyServerSession = useCallback(async () => {
    // Purge any legacy client-side auth keys so localStorage cannot elevate privileges
    try {
      localStorage.removeItem('rgchst_user');
      localStorage.removeItem('rgchst_token');
    } catch {
      // Ignore storage access errors
    }

    try {
      const res = await fetch('/api/super-admin/session', {
        method: 'GET',
        credentials: 'include'
      });

      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data.authenticated && data.user?.role === 'super_admin') {
          setUser(data.user);
          setSessionExpiresAt(typeof data.expiresAt === 'number' ? data.expiresAt : null);
          setSessionExpired(false);
          setAuthStatus('authenticated');
          setIsLoading(false);
          return;
        }
      } else if (res.headers.get('content-type')?.includes('application/json')) {
        const errData = await res.json().catch(() => ({}));
        setUser(null);
        setToken(null);
        setSessionExpiresAt(null);
        if (errData.code === 'SESSION_EXPIRED') {
          setSessionExpired(true);
          setAuthStatus('unauthenticated');
        } else if (errData.code === 'UNAUTHORIZED_ROLE' || res.status === 403) {
          setAuthStatus('unauthorized');
        } else {
          setAuthStatus('unauthenticated');
        }
        setIsLoading(false);
        return;
      }
    } catch (err) {
      console.error('Session verification error:', err);
    }

    setUser(null);
    setToken(null);
    setSessionExpiresAt(null);
    setAuthStatus('unauthenticated');
    setIsLoading(false);
  }, []);

  useEffect(() => {
    verifyServerSession();
  }, [verifyServerSession]);

  // Monitor session expiration in real time
  useEffect(() => {
    if (!sessionExpiresAt || authStatus !== 'authenticated') return;

    const remainingMs = sessionExpiresAt - Date.now();
    if (remainingMs <= 0) {
      setUser(null);
      setToken(null);
      setSessionExpiresAt(null);
      setSessionExpired(true);
      setAuthStatus('unauthenticated');
      fetch('/api/super-admin/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
      return;
    }

    const timer = window.setTimeout(() => {
      setUser(null);
      setToken(null);
      setSessionExpiresAt(null);
      setSessionExpired(true);
      setAuthStatus('unauthenticated');
      fetch('/api/super-admin/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    }, remainingMs + 250);

    return () => window.clearTimeout(timer);
  }, [sessionExpiresAt, authStatus]);

  const loginSuperAdmin = async (identifier: string, password: string): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/super-admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier, password })
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : {};

      if (!res.ok || data.user?.role !== 'super_admin') {
        setIsLoading(false);
        if (res.status === 403 && data.code === 'UNAUTHORIZED_ROLE') {
          setAuthStatus('unauthorized');
        }
        return {
          ok: false,
          code: data.code,
          error: data.error || 'Invalid Super Admin credentials.'
        };
      }

      setUser(data.user);
      setToken(data.token || null);
      setSessionExpiresAt(typeof data.expiresAt === 'number' ? data.expiresAt : null);
      setSessionExpired(false);
      setAuthStatus('authenticated');
      setIsLoading(false);
      return { ok: true };
    } catch (err) {
      console.error('Login error:', err);
      setIsLoading(false);
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  };

  const loginStudent = async (registrationNumber: string): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/student-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationNumber: registrationNumber.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        setIsLoading(false);
        return { ok: false, error: data.error || 'Student registration record not found.' };
      }
      setUser(data.user);
      setStudentProfile(data.student);
      setStaffProfile(null);
      setApplicantProfile(null);
      setAuthStatus('authenticated');
      setIsLoading(false);
      return { ok: true };
    } catch (err) {
      console.error('Student login error:', err);
      setIsLoading(false);
      return { ok: false, error: 'Network error connecting to student registry.' };
    }
  };

  const loginStaff = async (identifier: string, _password?: string): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/staff-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        setIsLoading(false);
        return { ok: false, error: data.error || 'Staff record not found.' };
      }
      setUser(data.user);
      setStaffProfile(data.staff);
      setStudentProfile(null);
      setApplicantProfile(null);
      setAuthStatus('authenticated');
      setIsLoading(false);
      return { ok: true };
    } catch (err) {
      console.error('Staff login error:', err);
      setIsLoading(false);
      return { ok: false, error: 'Network error connecting to staff portal.' };
    }
  };

  const loginApplicant = async (applicationNumber: string): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/applicant-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationNumber: applicationNumber.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        setIsLoading(false);
        return { ok: false, error: data.error || 'Application number not found.' };
      }
      setUser(data.user);
      setApplicantProfile(data.applicant);
      setStudentProfile(null);
      setStaffProfile(null);
      setAuthStatus('authenticated');
      setIsLoading(false);
      return { ok: true };
    } catch (err) {
      console.error('Applicant login error:', err);
      setIsLoading(false);
      return { ok: false, error: 'Network error connecting to admissions server.' };
    }
  };

  const login = async (identifier: string, password?: string): Promise<boolean> => {
    const result = await loginSuperAdmin(identifier, password || '');
    return result.ok;
  };

  const switchRole = async (_role: UserRole) => {
    // Role switching and demo accounts are disabled; Super Admin CPanel only.
  };

  const logout = async () => {
    try {
      await fetch('/api/super-admin/logout', {
        method: 'POST',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      setUser(null);
      setStudentProfile(null);
      setStaffProfile(null);
      setApplicantProfile(null);
      setToken(null);
      setSessionExpiresAt(null);
      setSessionExpired(false);
      setAuthStatus('unauthenticated');
    }
  };

  const refreshProfile = async () => {
    await verifyServerSession();
  };

  const handleSessionExpired = useCallback(() => {
    setUser(null);
    setStudentProfile(null);
    setStaffProfile(null);
    setApplicantProfile(null);
    setToken(null);
    setSessionExpiresAt(null);
    setSessionExpired(true);
    setAuthStatus('unauthenticated');
  }, []);

  const handleUnauthorized = useCallback(() => {
    setUser(null);
    setStudentProfile(null);
    setStaffProfile(null);
    setApplicantProfile(null);
    setToken(null);
    setSessionExpiresAt(null);
    setAuthStatus('unauthorized');
  }, []);

  const clearAuthNotices = useCallback(() => {
    setSessionExpired(false);
    setAuthStatus((prev) => (prev === 'unauthorized' ? 'unauthenticated' : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        staffProfile,
        applicantProfile,
        token,
        isLoading,
        authStatus,
        sessionExpiresAt,
        sessionExpired,
        login,
        loginSuperAdmin,
        loginStudent,
        loginStaff,
        loginApplicant,
        logout,
        switchRole,
        refreshProfile,
        handleSessionExpired,
        handleUnauthorized,
        clearAuthNotices
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
