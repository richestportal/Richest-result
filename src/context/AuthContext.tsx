import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Student, Staff, Applicant, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  studentProfile: Student | null;
  staffProfile: Staff | null;
  applicantProfile: Applicant | null;
  token: string | null;
  isLoading: boolean;
  login: (identifier: string, role?: UserRole) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [studentProfile, setStudentProfile] = useState<Student | null>(null);
  const [staffProfile, setStaffProfile] = useState<Staff | null>(null);
  const [applicantProfile, setApplicantProfile] = useState<Applicant | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize with student or saved session
  useEffect(() => {
    const savedUser = localStorage.getItem('rgchst_user');
    const savedToken = localStorage.getItem('rgchst_token');

    if (savedUser && savedToken) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed.user);
        setStudentProfile(parsed.studentProfile || null);
        setStaffProfile(parsed.staffProfile || null);
        setApplicantProfile(parsed.applicantProfile || null);
        setToken(savedToken);
      } catch (e) {
        console.error('Failed to parse saved session', e);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (identifier: string, role?: UserRole): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, role })
      });

      if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) {
        setIsLoading(false);
        return false;
      }

      const data = await res.json();
      setUser(data.user);
      setStudentProfile(data.studentProfile || null);
      setStaffProfile(data.staffProfile || null);
      setApplicantProfile(data.applicantProfile || null);
      setToken(data.token);

      localStorage.setItem('rgchst_user', JSON.stringify({
        user: data.user,
        studentProfile: data.studentProfile,
        staffProfile: data.staffProfile,
        applicantProfile: data.applicantProfile
      }));
      localStorage.setItem('rgchst_token', data.token);

      setIsLoading(false);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      setIsLoading(false);
      return false;
    }
  };

  const switchRole = async (role: UserRole) => {
    await login('', role);
  };

  const logout = () => {
    setUser(null);
    setStudentProfile(null);
    setStaffProfile(null);
    setApplicantProfile(null);
    setToken(null);
    localStorage.removeItem('rgchst_user');
    localStorage.removeItem('rgchst_token');
  };

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: user.email, role: user.role })
      });
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setUser(data.user);
        setStudentProfile(data.studentProfile || null);
        setStaffProfile(data.staffProfile || null);
        setApplicantProfile(data.applicantProfile || null);
        localStorage.setItem('rgchst_user', JSON.stringify({
          user: data.user,
          studentProfile: data.studentProfile,
          staffProfile: data.staffProfile,
          applicantProfile: data.applicantProfile
        }));
      }
    } catch (e) {
      console.error('Failed to refresh profile', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        staffProfile,
        applicantProfile,
        token,
        isLoading,
        login,
        logout,
        switchRole,
        refreshProfile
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
