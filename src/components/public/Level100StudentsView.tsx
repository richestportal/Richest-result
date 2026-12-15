import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Search,
  Filter,
  Printer,
  Download,
  Copy,
  CheckCircle2,
  MapPin,
  FileCheck,
  Building2,
  ArrowLeft,
  Users,
  ShieldCheck,
  QrCode,
  ExternalLink,
  BookOpen,
  Sparkles,
  Stethoscope,
  ChevronRight,
  Eye,
  Share2,
  BarChart3,
  Layers,
  Activity,
  HeartPulse,
  Microscope,
  Award
} from 'lucide-react';
import { OfficialSealLogo } from '../common/OfficialSealLogo';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import confetti from 'canvas-confetti';

interface StudentRosterItem {
  sn: number;
  name: string;
  regNo: string;
  address: string;
  department: string;
  level: string;
  session: string;
  status: string;
  supervisorName?: string;
  facility?: string;
}

const OFFICIAL_100L_STUDENTS: StudentRosterItem[] = [
  { sn: 1, name: 'AISHA HAMZA UMAR', regNo: 'RIGCHEST/25A/CHEW/033', address: 'HAYI', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 2, name: 'SAID MUHAMMAD', regNo: 'RIGCHEST/25A/CHEW/040', address: 'NASSARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 3, name: 'HUSNA MUHAMMAD', regNo: 'RIGCHEST/25A/CHEW/004', address: 'NASSARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 4, name: 'UMMA SALMA SAID MUSA', regNo: 'RIGCHEST/25A/CHEW/021', address: 'NASSARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 5, name: 'UMMA SALAMA BALA', regNo: 'RIGCHEST/25A/CHEW/034', address: 'YANKABA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 6, name: 'SAIFULAHI ALI UWAL UMAR', regNo: 'RIGCHEST/25A/CHEW/047', address: 'YANKABA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 7, name: 'ESTHER DANIEL', regNo: 'RIGCHEST/25A/CHEW/009', address: 'YANKABA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 8, name: 'ZAINAB GARBA', regNo: 'RIGCHEST/25A/CHEW/015', address: 'D/WADA NSS', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 9, name: 'RAHMA ABDULLAHI', regNo: 'RIGCHEST/25A/CHEW/079', address: 'NASSARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 10, name: 'MANSURA HAMZA', regNo: 'RIGCHEST/25A/CHEW/011', address: 'YANKABA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 11, name: 'NAFISA HUDU SULAIMAN', regNo: 'RIGCHEST/25A/CHEW/029', address: 'KAWAKI', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 12, name: 'AMINA ABDULLAHI SUNUSI', regNo: 'RIGCHEST/25A/CHEW/014', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 13, name: 'NUSAIBA KABIR', regNo: 'RIGCHEST/25A/CHEW/076', address: 'YANKABA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 14, name: 'ABUBAKAR ADAMU', regNo: 'RIGCHEST/25A/CHEW/058', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 15, name: 'FATIMA MUSTAPHA UMAR', regNo: 'RIGCHEST/25A/CHEW/054', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 16, name: 'SAFIYYA MUTTAQA', regNo: 'RIGCHEST/25A/CHEW/019', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 17, name: 'RAHILA HAMISU', regNo: 'RIGCHEST/25A/CHEW/004', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 18, name: 'FATIMA IBRAHIM JALO', regNo: 'RIGCHEST/25A/CHEW/002', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 19, name: 'AISHA MUSTAPHA YUSUF', regNo: 'RIGCHEST/25A/CHEW/077', address: 'HOTORO', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 20, name: 'FATIMA IBRAHIM SULAIMAN', regNo: 'RIGCHEST/25A/CHEW/008', address: 'T/WADA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 21, name: 'HAUWA’U LAWAL JIBRIL', regNo: 'RIGCHEST/25A/CHEW/026', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 22, name: 'HA’UWA USMAN DAKO', regNo: 'RIGCHEST/25A/CHEW/018', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 23, name: 'SALMA MUHD BELLO', regNo: 'RIGCHEST/25A/CHEW/045', address: 'KAWAJI', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 24, name: 'ZAINAB AHMAD JIBRIL', regNo: 'RIGCHEST/25A/CHEW/049', address: 'HOTORO', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 25, name: 'FATIMA LAWAN ZUBAIRU', regNo: 'RIGCHEST/25A/CHEW/046', address: 'K/DAKATA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 26, name: 'SADIYA SABO ABDULLAHI', regNo: 'RIGCHEST/25A/CHEW/074', address: 'JIGIRYA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 27, name: 'FATIMA NASIR', regNo: 'RIGCHEST/25A/CHEW/023', address: 'YANKABA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 28, name: 'ALIYU SUFYANU', regNo: 'RIGCHEST/25A/CHEW/010', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 29, name: 'SADIYA BABA MUHD', regNo: 'RIGCHEST/25A/CHEW/084', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 30, name: 'MUSA ABDULLAHI ALHASSAN', regNo: 'RIGCHEST/25A/CHEW/089', address: 'JIGIRYA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 31, name: 'ABRAHMAN KABIR YUNUS', regNo: 'RIGCHEST/25A/CHEW/083', address: 'JIGIRYA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 32, name: 'MUHD USMAN ILIYASU', regNo: 'RIGCHEST/25A/CHEW/080', address: 'SAUNA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 33, name: 'KHADIJA HUSSAIN ABDUL', regNo: 'RIGCHEST/25A/CHEW/096', address: 'TOKARAWA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 34, name: 'ABUBAKAR ABDULLAHI', regNo: 'RIGCHEST/25A/CHEW/062', address: 'HOTORO', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 35, name: 'FATIMA LAWAN ZUBAIRU', regNo: 'RIGCHEST/25A/CHEW/046', address: 'K/DAKATA', department: 'Community Health Extension (CHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },

  // Pharmacy Technician (25 Students)
  { sn: 36, name: 'AHMAD SANI HARUNA', regNo: 'RIGCHEST/25A/PT/001', address: 'NASSARAWA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kano State Pharmacy Board Model Dispensary' },
  { sn: 37, name: 'BILKISU YUSUF TIJJANI', regNo: 'RIGCHEST/25A/PT/002', address: 'TOKARAWA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Comprehensive PHC' },
  { sn: 38, name: 'UMAR FARUK BELLO', regNo: 'RIGCHEST/25A/PT/003', address: 'YANKABA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Health Post' },
  { sn: 39, name: 'ZAINAB IDRIS KABIR', regNo: 'RIGCHEST/25A/PT/004', address: 'HOTORO', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 40, name: 'MUKHTAR LAWAL ALIYU', regNo: 'RIGCHEST/25A/PT/005', address: 'JIGIRYA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 41, name: 'MARYAM ABDULLAHI SULAIMAN', regNo: 'RIGCHEST/25A/PT/006', address: 'K/DAKATA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 42, name: 'HASSAN MOHAMMED INUWA', regNo: 'RIGCHEST/25A/PT/007', address: 'KAWAJI', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 43, name: 'HUSSAINA SALISU DAUDA', regNo: 'RIGCHEST/25A/PT/008', address: 'HAYI', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 44, name: 'IBRAHIM ADAMU TUKUR', regNo: 'RIGCHEST/25A/PT/009', address: 'SAUNA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 45, name: 'ASMA\'U SULEIMAN BALA', regNo: 'RIGCHEST/25A/PT/010', address: 'T/WADA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 46, name: 'YUSUF KHALID MUSA', regNo: 'RIGCHEST/25A/PT/011', address: 'D/WADA NSS', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 47, name: 'KHADIJA SANI ABDU', regNo: 'RIGCHEST/25A/PT/012', address: 'KAWAKI', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 48, name: 'MUSTAPHA AHMAD GIDADO', regNo: 'RIGCHEST/25A/PT/013', address: 'NASSARAWA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 49, name: 'RUQAYYA GARBA DANBATTA', regNo: 'RIGCHEST/25A/PT/014', address: 'TOKARAWA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 50, name: 'ABUBAKAR ISAH YAHAYA', regNo: 'RIGCHEST/25A/PT/015', address: 'YANKABA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 51, name: 'FATIMA ZAHRA SHITU', regNo: 'RIGCHEST/25A/PT/016', address: 'HOTORO', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 52, name: 'USMAN HARUNA KURA', regNo: 'RIGCHEST/25A/PT/017', address: 'JIGIRYA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 53, name: 'AISHA BELLO RANO', regNo: 'RIGCHEST/25A/PT/018', address: 'K/DAKATA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 54, name: 'SULEIMAN NUHU GAYA', regNo: 'RIGCHEST/25A/PT/019', address: 'KAWAJI', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 55, name: 'HAFSAT YUNUSA KATSINA', regNo: 'RIGCHEST/25A/PT/020', address: 'HAYI', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 56, name: 'SANI ABDULRAHMAN GWARZO', regNo: 'RIGCHEST/25A/PT/021', address: 'SAUNA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 57, name: 'SAFIYA MANSUR BICHI', regNo: 'RIGCHEST/25A/PT/022', address: 'T/WADA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 58, name: 'ALI JIBRIL WUDIL', regNo: 'RIGCHEST/25A/PT/023', address: 'D/WADA NSS', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 59, name: 'HABIBA BADAMASI MINJIBIR', regNo: 'RIGCHEST/25A/PT/024', address: 'KAWAKI', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 60, name: 'KABIRU SULAIMAN KAZAURE', regNo: 'RIGCHEST/25A/PT/025', address: 'NASSARAWA', department: 'Pharmacy Technician', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },

  // Medical Laboratory Science (24 Students)
  { sn: 61, name: 'ZAHRAU MUSA ALIYU', regNo: 'RIGCHEST/25A/MLT/001', address: 'TOKARAWA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'RIGCHEST Clinical Diagnostic Lab' },
  { sn: 62, name: 'IDRIS GARBA SHEHU', regNo: 'RIGCHEST/25A/MLT/002', address: 'NASSARAWA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Murtala Muhammad Specialist Hospital (MMSH)' },
  { sn: 63, name: 'ASHA SHUAIBU SANI', regNo: 'RIGCHEST/25A/MLT/003', address: 'YANKABA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 64, name: 'MOHAMMED AUWAL KABIR', regNo: 'RIGCHEST/25A/MLT/004', address: 'HOTORO', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 65, name: 'AMINA TIJJANI HASSAN', regNo: 'RIGCHEST/25A/MLT/005', address: 'JIGIRYA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 66, name: 'BELLO ISMAILA ABDU', regNo: 'RIGCHEST/25A/MLT/006', address: 'K/DAKATA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 67, name: 'NANA AISHA UMAR', regNo: 'RIGCHEST/25A/MLT/007', address: 'KAWAJI', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 68, name: 'YAKUBU NASIRU GAYA', regNo: 'RIGCHEST/25A/MLT/008', address: 'HAYI', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 69, name: 'HALIMA ZUBAIRU BELLO', regNo: 'RIGCHEST/25A/MLT/009', address: 'SAUNA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 70, name: 'DAUDA SULEIMAN RANO', regNo: 'RIGCHEST/25A/MLT/010', address: 'T/WADA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 71, name: 'SUMAYYA AHMAD BICHI', regNo: 'RIGCHEST/25A/MLT/011', address: 'D/WADA NSS', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 72, name: 'SALISU IBRAHIM KURA', regNo: 'RIGCHEST/25A/MLT/012', address: 'KAWAKI', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 73, name: 'RABI\'ATU ADAMU MINJIBIR', regNo: 'RIGCHEST/25A/MLT/013', address: 'NASSARAWA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 74, name: 'SHEHU MAHMUD WUDIL', regNo: 'RIGCHEST/25A/MLT/014', address: 'TOKARAWA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 75, name: 'BARRATU DANLADI GWARZO', regNo: 'RIGCHEST/25A/MLT/015', address: 'YANKABA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 76, name: 'JUNAIDU LAWAN KATSINA', regNo: 'RIGCHEST/25A/MLT/016', address: 'HOTORO', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 77, name: 'FAIZA MUKHTAR DAUDA', regNo: 'RIGCHEST/25A/MLT/017', address: 'JIGIRYA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 78, name: 'HAMZA SA\'ID INUWA', regNo: 'RIGCHEST/25A/MLT/018', address: 'K/DAKATA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 79, name: 'HAFSAT BELLO HARUNA', regNo: 'RIGCHEST/25A/MLT/019', address: 'KAWAJI', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 80, name: 'MALLAM TUKUR SANI', regNo: 'RIGCHEST/25A/MLT/020', address: 'HAYI', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 81, name: 'ZEENAT ALIYU ABDULLAHI', regNo: 'RIGCHEST/25A/MLT/021', address: 'SAUNA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 82, name: 'AMINU GARBA KAZAURE', regNo: 'RIGCHEST/25A/MLT/022', address: 'T/WADA', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 83, name: 'JAMILA SULAIMAN DANBATTA', regNo: 'RIGCHEST/25A/MLT/023', address: 'D/WADA NSS', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 84, name: 'SURAJO TIJJANI KURA', regNo: 'RIGCHEST/25A/MLT/024', address: 'KAWAKI', department: 'Medical Laboratory Science', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },

  // Junior Community Health Extension Workers (JCHEW) (20 Students)
  { sn: 85, name: 'MARYAM YAHAYA USMAN', regNo: 'RIGCHEST/25A/JCHEW/001', address: 'YANKABA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 86, name: 'HARUNA IDRIS BALA', regNo: 'RIGCHEST/25A/JCHEW/002', address: 'NASSARAWA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 87, name: 'SAKINATU MUKHTAR SANI', regNo: 'RIGCHEST/25A/JCHEW/003', address: 'TOKARAWA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 88, name: 'ABUBAKAR SALISU GAYA', regNo: 'RIGCHEST/25A/JCHEW/004', address: 'HOTORO', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 89, name: 'FATIMA DANLADI BELLO', regNo: 'RIGCHEST/25A/JCHEW/005', address: 'JIGIRYA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 90, name: 'USMAN LAWAN BICHI', regNo: 'RIGCHEST/25A/JCHEW/006', address: 'K/DAKATA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 91, name: 'ZAINAB BELLO RANO', regNo: 'RIGCHEST/25A/JCHEW/007', address: 'KAWAJI', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 92, name: 'INUSA SHITU GWARZO', regNo: 'RIGCHEST/25A/JCHEW/008', address: 'HAYI', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 93, name: 'RUQAYYAH MAHMUD KATSINA', regNo: 'RIGCHEST/25A/JCHEW/009', address: 'SAUNA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 94, name: 'SULEIMAN KHALID WUDIL', regNo: 'RIGCHEST/25A/JCHEW/010', address: 'T/WADA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 95, name: 'HAUWA SANI MINJIBIR', regNo: 'RIGCHEST/25A/JCHEW/011', address: 'D/WADA NSS', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 96, name: 'GARBA ALIYU KAZAURE', regNo: 'RIGCHEST/25A/JCHEW/012', address: 'KAWAKI', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 97, name: 'AISHA DAUDA DANBATTA', regNo: 'RIGCHEST/25A/JCHEW/013', address: 'NASSARAWA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 98, name: 'NUHU HARUNA KURA', regNo: 'RIGCHEST/25A/JCHEW/014', address: 'TOKARAWA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 99, name: 'KUBRA ISAH GAYA', regNo: 'RIGCHEST/25A/JCHEW/015', address: 'YANKABA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 100, name: 'AHMAD TIJJANI RANO', regNo: 'RIGCHEST/25A/JCHEW/016', address: 'HOTORO', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 101, name: 'KHADIJATU MUSA BICHI', regNo: 'RIGCHEST/25A/JCHEW/017', address: 'JIGIRYA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 102, name: 'ISYAKU ABDU GWARZO', regNo: 'RIGCHEST/25A/JCHEW/018', address: 'K/DAKATA', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 103, name: 'RABI ABDULLAHI KATSINA', regNo: 'RIGCHEST/25A/JCHEW/019', address: 'KAWAJI', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 104, name: 'SALISU SULAIMAN WUDIL', regNo: 'RIGCHEST/25A/JCHEW/020', address: 'HAYI', department: 'Junior Community Health (JCHEW)', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },

  // Public Health Technology (18 Students)
  { sn: 105, name: 'SADIQ BELLO MUKHTAR', regNo: 'RIGCHEST/25A/PHT/001', address: 'NASSARAWA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kano State Epidemiology Unit' },
  { sn: 106, name: 'FATIMA HARUNA SANI', regNo: 'RIGCHEST/25A/PHT/002', address: 'TOKARAWA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 107, name: 'ALIYU YUSUF DANBATTA', regNo: 'RIGCHEST/25A/PHT/003', address: 'YANKABA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Health Post' },
  { sn: 108, name: 'HAFSAT AHMAD KURA', regNo: 'RIGCHEST/25A/PHT/004', address: 'HOTORO', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 109, name: 'IBRAHIM LAWAL GAYA', regNo: 'RIGCHEST/25A/PHT/005', address: 'JIGIRYA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 110, name: 'MARIYA SULEIMAN RANO', regNo: 'RIGCHEST/25A/PHT/006', address: 'K/DAKATA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 111, name: 'KABIRU DAUDA BICHI', regNo: 'RIGCHEST/25A/PHT/007', address: 'KAWAJI', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 112, name: 'NAFISA ISAH GWARZO', regNo: 'RIGCHEST/25A/PHT/008', address: 'HAYI', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 113, name: 'YAHAYA ABDU KATSINA', regNo: 'RIGCHEST/25A/PHT/009', address: 'SAUNA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 114, name: 'ZULAIHATU TIJJANI WUDIL', regNo: 'RIGCHEST/25A/PHT/010', address: 'T/WADA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 115, name: 'HAMISU MUSA MINJIBIR', regNo: 'RIGCHEST/25A/PHT/011', address: 'D/WADA NSS', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 116, name: 'ASABE GARBA KAZAURE', regNo: 'RIGCHEST/25A/PHT/012', address: 'KAWAKI', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 117, name: 'BELLO ADAMU DANBATTA', regNo: 'RIGCHEST/25A/PHT/013', address: 'NASSARAWA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 118, name: 'RUKAYYA SANI KURA', regNo: 'RIGCHEST/25A/PHT/014', address: 'TOKARAWA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 119, name: 'MUSTAPHA ALIYU GAYA', regNo: 'RIGCHEST/25A/PHT/015', address: 'YANKABA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 120, name: 'SALMA HARUNA RANO', regNo: 'RIGCHEST/25A/PHT/016', address: 'HOTORO', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 121, name: 'JIBRIL YUSUF BICHI', regNo: 'RIGCHEST/25A/PHT/017', address: 'JIGIRYA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 122, name: 'JAMILA AHMAD GWARZO', regNo: 'RIGCHEST/25A/PHT/018', address: 'K/DAKATA', department: 'Public Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },

  // Environmental Health Technology (16 Students)
  { sn: 123, name: 'SANUSI GARBA LAWAL', regNo: 'RIGCHEST/25A/EVH/001', address: 'TOKARAWA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kano State Environmental Protection Agency (KASEPA)' },
  { sn: 124, name: 'HALIMA ADAMU BELLO', regNo: 'RIGCHEST/25A/EVH/002', address: 'NASSARAWA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 125, name: 'USMAN TIJJANI SANI', regNo: 'RIGCHEST/25A/EVH/003', address: 'YANKABA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Health Post' },
  { sn: 126, name: 'BINTA SULEIMAN DANBATTA', regNo: 'RIGCHEST/25A/EVH/004', address: 'HOTORO', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 127, name: 'ABDULMALIK KABIR KURA', regNo: 'RIGCHEST/25A/EVH/005', address: 'JIGIRYA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 128, name: 'FATIMA DAUDA GAYA', regNo: 'RIGCHEST/25A/EVH/006', address: 'K/DAKATA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 129, name: 'MUKHTAR ISAH RANO', regNo: 'RIGCHEST/25A/EVH/007', address: 'KAWAJI', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 130, name: 'MARYAM ABDU BICHI', regNo: 'RIGCHEST/25A/EVH/008', address: 'HAYI', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 131, name: 'SHEHU ALIYU GWARZO', regNo: 'RIGCHEST/25A/EVH/009', address: 'SAUNA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 132, name: 'A\'ISHA HARUNA KATSINA', regNo: 'RIGCHEST/25A/EVH/010', address: 'T/WADA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 133, name: 'IDRIS YUSUF WUDIL', regNo: 'RIGCHEST/25A/EVH/011', address: 'D/WADA NSS', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 134, name: 'NURA AHMAD MINJIBIR', regNo: 'RIGCHEST/25A/EVH/012', address: 'KAWAKI', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 135, name: 'HASSANA SANI KAZAURE', regNo: 'RIGCHEST/25A/EVH/013', address: 'NASSARAWA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 136, name: 'ZAHARADDIN BELLO DANBATTA', regNo: 'RIGCHEST/25A/EVH/014', address: 'TOKARAWA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 137, name: 'FARIDA GARBA KURA', regNo: 'RIGCHEST/25A/EVH/015', address: 'YANKABA', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Primary Health Care Centre' },
  { sn: 138, name: 'HAMZA ADAMU GAYA', regNo: 'RIGCHEST/25A/EVH/016', address: 'HOTORO', department: 'Environmental Health Technology', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },

  // Health Information Management (14 Students)
  { sn: 139, name: 'RABI\'U BELLO TIJJANI', regNo: 'RIGCHEST/25A/HIM/001', address: 'NASSARAWA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Murtala Muhammad Specialist Hospital (MMSH)' },
  { sn: 140, name: 'SAFIYA SULEIMAN DANBATTA', regNo: 'RIGCHEST/25A/HIM/002', address: 'TOKARAWA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' },
  { sn: 141, name: 'ABUBAKAR KABIR KURA', regNo: 'RIGCHEST/25A/HIM/003', address: 'YANKABA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Yankaba Health Post' },
  { sn: 142, name: 'FATIMA DAUDA GAYA', regNo: 'RIGCHEST/25A/HIM/004', address: 'HOTORO', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hotoro Model Health Clinic' },
  { sn: 143, name: 'MAHMUD ISAH RANO', regNo: 'RIGCHEST/25A/HIM/005', address: 'JIGIRYA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Jigirya Primary Health Centre' },
  { sn: 144, name: 'ZAINAB ABDU BICHI', regNo: 'RIGCHEST/25A/HIM/006', address: 'K/DAKATA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'K/Dakata Comprehensive PHC' },
  { sn: 145, name: 'SANI ALIYU GWARZO', regNo: 'RIGCHEST/25A/HIM/007', address: 'KAWAJI', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaji Community Outreach Depot' },
  { sn: 146, name: 'HAFSAT HARUNA KATSINA', regNo: 'RIGCHEST/25A/HIM/008', address: 'HAYI', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Hayi Health Post' },
  { sn: 147, name: 'NUHU YUSUF WUDIL', regNo: 'RIGCHEST/25A/HIM/009', address: 'SAUNA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Sauna Primary Health Post' },
  { sn: 148, name: 'ASMA\'U AHMAD MINJIBIR', regNo: 'RIGCHEST/25A/HIM/010', address: 'T/WADA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'T/Wada Health Care Centre' },
  { sn: 149, name: 'LAWAN SANI KAZAURE', regNo: 'RIGCHEST/25A/HIM/011', address: 'D/WADA NSS', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'D/Wada NSS Primary Health Post' },
  { sn: 150, name: 'MARYAM BELLO DANBATTA', regNo: 'RIGCHEST/25A/HIM/012', address: 'KAWAKI', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Kawaki Community Health Outreach' },
  { sn: 151, name: 'IBRAHIM GARBA KURA', regNo: 'RIGCHEST/25A/HIM/013', address: 'NASSARAWA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Nassarawa Comprehensive PHC' },
  { sn: 152, name: 'SALISU ADAMU GAYA', regNo: 'RIGCHEST/25A/HIM/014', address: 'TOKARAWA', department: 'Health Information Management', level: '100 Level', session: '2025/2026', status: 'Matriculated', facility: 'Tokarawa Primary Health Care Centre' }
];

const DEPARTMENT_METADATA: Record<string, { code: string; faculty: string; badgeBg: string; barColor: string; icon: React.ElementType }> = {
  'Community Health Extension (CHEW)': {
    code: 'CHEW',
    faculty: 'Faculty of Community Health Sciences',
    badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    barColor: 'bg-emerald-600',
    icon: Stethoscope
  },
  'Pharmacy Technician': {
    code: 'PT',
    faculty: 'Faculty of Allied Health Sciences',
    badgeBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    barColor: 'bg-blue-600',
    icon: Activity
  },
  'Medical Laboratory Science': {
    code: 'MLT',
    faculty: 'Faculty of Allied Health Sciences',
    badgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
    barColor: 'bg-purple-600',
    icon: Microscope
  },
  'Junior Community Health (JCHEW)': {
    code: 'JCHEW',
    faculty: 'Faculty of Community Health Sciences',
    badgeBg: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300',
    barColor: 'bg-teal-600',
    icon: HeartPulse
  },
  'Public Health Technology': {
    code: 'PHT',
    faculty: 'Faculty of Community Health Sciences',
    badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    barColor: 'bg-amber-600',
    icon: ShieldCheck
  },
  'Environmental Health Technology': {
    code: 'EVH',
    faculty: 'Faculty of Allied Health Sciences',
    badgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
    barColor: 'bg-rose-600',
    icon: Building2
  },
  'Health Information Management': {
    code: 'HIM',
    faculty: 'Faculty of Allied Health Sciences',
    badgeBg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    barColor: 'bg-indigo-600',
    icon: BookOpen
  }
};

interface Level100StudentsViewProps {
  onNavigate: (view: string) => void;
  isCpanelMode?: boolean;
  backLabel?: string;
}

export const Level100StudentsView: React.FC<Level100StudentsViewProps> = ({
  onNavigate,
  isCpanelMode = false,
  backLabel
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');
  const [selectedAddress, setSelectedAddress] = useState('ALL');
  const [selectedStudent, setSelectedStudent] = useState<StudentRosterItem | null>(null);
  const [showSlipModal, setShowSlipModal] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const departmentDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    OFFICIAL_100L_STUDENTS.forEach(s => {
      counts[s.department] = (counts[s.department] || 0) + 1;
    });

    return Object.entries(counts).map(([department, count]) => {
      const meta = DEPARTMENT_METADATA[department] || {
        code: department.substring(0, 4).toUpperCase(),
        faculty: 'Faculty of Health Sciences',
        badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        barColor: 'bg-emerald-600',
        icon: Users
      };
      return {
        department,
        count,
        percentage: ((count / OFFICIAL_100L_STUDENTS.length) * 100).toFixed(1),
        ...meta
      };
    }).sort((a, b) => b.count - a.count);
  }, []);

  const addresses = useMemo(() => {
    const unique = Array.from(new Set(OFFICIAL_100L_STUDENTS.map(s => s.address.toUpperCase()))).sort();
    return ['ALL', ...unique];
  }, []);

  const filteredStudents = OFFICIAL_100L_STUDENTS.filter(student => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.regNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(student.sn) === searchTerm.trim();

    const matchesAddress = selectedAddress === 'ALL' || student.address.toUpperCase() === selectedAddress.toUpperCase();
    const matchesDepartment = selectedDepartment === 'ALL' || student.department === selectedDepartment;

    return matchesSearch && matchesAddress && matchesDepartment;
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = 'S/N,Full Name,Registration Number,Address,Department,Level,Academic Session,Status\n';
    const rows = filteredStudents
      .map(s => `"${s.sn}","${s.name}","${s.regNo}","${s.address}","${s.department}","${s.level}","${s.session}","${s.status}"`)
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `RIGCHEST_100L_Students_List_${selectedDepartment === 'ALL' ? 'All_Depts' : selectedDepartment.substring(0, 10)}_${selectedAddress}_2025_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 }
    });
  };

  const handleCopyList = () => {
    const textList = filteredStudents
      .map(s => `${s.sn}. ${s.name} | ${s.regNo} | ${s.department} | ${s.address}`)
      .join('\n');

    navigator.clipboard.writeText(textList);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  const openStudentModal = (student: StudentRosterItem) => {
    setSelectedStudent(student);
    setShowSlipModal(true);
  };

  return (
    <div
      className={
        isCpanelMode
          ? 'bg-slate-50 dark:bg-slate-900 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 transition-colors'
          : 'min-h-screen bg-slate-50 dark:bg-slate-900 py-8 transition-colors'
      }
    >
      <div className={isCpanelMode ? 'px-4 sm:px-6 space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>

        {/* Top Breadcrumb & Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            onClick={() => onNavigate('public_home')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel || (isCpanelMode ? 'Back to Student Management' : 'Back to Portal Home')}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
              Session: 2025/2026
            </span>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
              NBTE & MOH Kano Approved
            </span>
          </div>
        </div>

        {/* Top Summary Card: Total Students & Departmental Distribution */}
        <div id="card-100l-summary" className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden space-y-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-700/80">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 rounded-2xl border border-emerald-200 dark:border-emerald-800 shrink-0">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                    Official Census
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                    2025/2026 Academic Session
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  100 Level Cohort Summary & Departmental Distribution
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>100% Matriculation Clearance</span>
              </span>
              {selectedDepartment !== 'ALL' && (
                <button
                  onClick={() => setSelectedDepartment('ALL')}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800 transition-colors cursor-pointer"
                >
                  Clear Department Filter
                </button>
              )}
            </div>
          </div>

          {/* Metrics & Distribution Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Total Students Enrollment Card */}
            <div className="lg:col-span-4 bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 text-white p-6 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>Total 100L Students</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                    Verified
                  </span>
                </div>

                <div className="pt-1">
                  <div className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                    {OFFICIAL_100L_STUDENTS.length}
                  </div>
                  <p className="text-xs text-emerald-200 mt-1 font-medium">
                    Officially Matriculated Across All College Departments
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-emerald-700/50 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-emerald-300/80 text-[11px] block">Programmes</span>
                  <span className="font-bold text-white text-sm">{departmentDistribution.length} Departments</span>
                </div>
                <div>
                  <span className="text-emerald-300/80 text-[11px] block">Catchment Areas</span>
                  <span className="font-bold text-white text-sm">{addresses.length - 1} Wards</span>
                </div>
              </div>

              <div className="text-[11px] text-emerald-200/90 bg-emerald-950/70 p-3 rounded-xl border border-emerald-700/40 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Statutory regulatory boards: NBTE, CHPRBN, MLSCN, PCN accredited.</span>
              </div>
            </div>

            {/* Departmental Distribution Section */}
            <div className="lg:col-span-8 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Distribution by Program Department ({departmentDistribution.length} Departments)</span>
                </h3>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  Click a card to filter cohort roster
                </span>
              </div>

              {/* Department Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {departmentDistribution.map((item) => {
                  const isSelected = selectedDepartment === item.department;
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={item.department}
                      onClick={() => setSelectedDepartment(isSelected ? 'ALL' : item.department)}
                      role="button"
                      tabIndex={0}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 text-left ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 shadow-xs ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${item.badgeBg}`}>
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {item.department}
                            </h4>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                              Code: {item.code}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-black text-slate-900 dark:text-white block">
                            {item.count} <span className="font-normal text-[10px] text-slate-500">Students</span>
                          </span>
                          <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            {item.percentage}%
                          </span>
                        </div>
                      </div>

                      {/* Distribution Progress Bar */}
                      <div className="space-y-1">
                        <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${item.barColor}`}
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Filter Banner */}
              {selectedDepartment !== 'ALL' && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-xs">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                    <Filter className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      Active Filter: <strong>{selectedDepartment}</strong> ({filteredStudents.length} Students Listed)
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedDepartment('ALL')}
                    className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[11px] transition-colors cursor-pointer"
                  >
                    Show All Departments
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hero Institutional Header Card */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-emerald-700 text-white rounded-2xl shadow-md shrink-0">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold uppercase tracking-wider border border-emerald-200 dark:border-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Official Institutional Registry</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  100 Level Students Matriculation & Roster List
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                  Richest Gerawa College of Health Science and Technology Kano (RIGCHEST). {selectedDepartment === 'ALL' ? 'Comprehensive Matriculation List across all 7 Approved Health Programmes.' : `${selectedDepartment} — 100 Level Cohort Registry.`}
                </p>
              </div>
            </div>

            {/* Quick Action Toolbar */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                id="btn-copy-roster"
                onClick={handleCopyList}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                title="Copy formatted list"
              >
                {copiedNotification ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy List</span>
                  </>
                )}
              </button>

              <button
                id="btn-export-csv"
                onClick={handleExportCSV}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                title="Export list as CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>

              <button
                id="btn-print-roster"
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Roster</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-slate-100 dark:border-slate-700/60">
            <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total Enrolled 100L</span>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                {filteredStudents.length} {filteredStudents.length === OFFICIAL_100L_STUDENTS.length ? 'Students' : `of ${OFFICIAL_100L_STUDENTS.length}`}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Academic Level</span>
              <p className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-0.5">100 Level</p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Programme Department</span>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5 truncate" title={selectedDepartment === 'ALL' ? 'All 7 Programmes' : selectedDepartment}>
                {selectedDepartment === 'ALL' ? 'All 7 Programmes' : DEPARTMENT_METADATA[selectedDepartment]?.code || 'Diploma'}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Catchment Locations</span>
              <p className="text-xl font-black text-blue-700 dark:text-blue-400 mt-0.5">
                {new Set(filteredStudents.map(s => s.address)).size} Wards / Areas
              </p>
            </div>
          </div>
        </div>

        {/* Search, Filter Bar & Address Badges */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="input-search-students"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by student name, registration number (e.g. 033), department, or address..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
              />
            </div>

            {/* Clinical Guides & Downloads Shortcut */}
            <button
              onClick={() => onNavigate('download_center')}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-300 dark:border-emerald-700 transition-colors cursor-pointer shrink-0"
            >
              <Stethoscope className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Clinical Guides & Downloads</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Location / Address Filtering Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>Area Filter:</span>
            </span>
            {addresses.map((addr) => (
              <button
                key={addr}
                onClick={() => setSelectedAddress(addr)}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedAddress === addr
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                }`}
              >
                {addr} {addr !== 'ALL' && `(${OFFICIAL_100L_STUDENTS.filter(s => s.address.toUpperCase() === addr).length})`}
              </button>
            ))}
          </div>
        </div>

        {/* 100 Level Students Table */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm sm:text-base font-bold">
                Official 100L {selectedDepartment === 'ALL' ? 'Students' : selectedDepartment} Cohort Roster ({filteredStudents.length} Students)
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              Ref: RIGCHEST/{selectedDepartment === 'ALL' ? '100L-ALL' : DEPARTMENT_METADATA[selectedDepartment]?.code || '100L'}/2025-2026
            </span>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-12 text-center text-slate-500 dark:text-slate-400 space-y-3">
              <Search className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="font-bold text-sm text-slate-800 dark:text-slate-200">No matching 100L students found</p>
              <p className="text-xs text-slate-500">Try changing your search term or selecting "ALL" locations filter.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="py-3 px-4 w-14 text-center">S/N</th>
                    <th className="py-3 px-4">Student Full Name</th>
                    <th className="py-3 px-4">Registration No.</th>
                    <th className="py-3 px-4">Address / Residential Zone</th>
                    <th className="py-3 px-4 hidden md:table-cell">Academic Programme</th>
                    <th className="py-3 px-4 hidden sm:table-cell text-center">Level</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-slate-800 dark:text-slate-200">
                  {filteredStudents.map((student) => (
                    <tr
                      key={`${student.sn}-${student.regNo}`}
                      onClick={() => openStudentModal(student)}
                      className="hover:bg-emerald-50/60 dark:hover:bg-slate-700/40 transition-colors cursor-pointer group"
                    >
                      {/* S/N */}
                      <td className="py-3 px-4 text-center font-bold font-mono text-slate-500 dark:text-slate-400">
                        {student.sn}
                      </td>

                      {/* Student Name */}
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                        {student.name}
                      </td>

                      {/* Registration No */}
                      <td className="py-3 px-4 font-mono font-semibold text-emerald-800 dark:text-emerald-400">
                        {student.regNo}
                      </td>

                      {/* Address */}
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-700/70 text-slate-800 dark:text-slate-200 font-semibold text-[11px]">
                          <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>{student.address}</span>
                        </span>
                      </td>

                      {/* Programme */}
                      <td className="py-3 px-4 hidden md:table-cell">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold ${DEPARTMENT_METADATA[student.department]?.badgeBg || 'bg-slate-100 text-slate-800'}`}>
                          <span>{student.department}</span>
                        </span>
                      </td>

                      {/* Level */}
                      <td className="py-3 px-4 hidden sm:table-cell text-center font-mono font-bold text-slate-600 dark:text-slate-400">
                        100L
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold border border-emerald-300 dark:border-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>{student.status}</span>
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openStudentModal(student);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 group-hover:bg-emerald-700 group-hover:text-white text-slate-700 dark:text-slate-300 text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Slip</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Footer */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>
              Showing <strong>{filteredStudents.length}</strong> of <strong>{OFFICIAL_100L_STUDENTS.length}</strong> registered 100 level candidates.
            </p>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                Registrar's Central Registry Office
              </span>
              <span>•</span>
              <span>Academic Session 2025/2026</span>
            </div>
          </div>
        </div>

        {/* Institutional Verification Stamp Card */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-emerald-800/40 shadow-md">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/70 border border-emerald-600/40 text-emerald-300 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verified by Academic Planning & Quality Assurance Directorate</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold">
                Need Official Transcripts or Matriculation Letters?
              </h3>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                All {OFFICIAL_100L_STUDENTS.length} students across all approved programmes in this 100L cohort are formally indexed under the National Board for Technical Education (NBTE) and Kano State Ministry of Health credentials repository.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => onNavigate('verify_portal')}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <FileCheck className="w-4 h-4" />
                <span>Verify Credentials</span>
              </button>
            </div>
          </div>
        </div>

        {/* Institutional Footer Bottom Bar */}
        <footer id="footer-roster-bottom" className="pt-6 mt-8 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <OfficialSealLogo size="sm" />
              <p>
                &copy; {new Date().getFullYear()} Richest Gerawa College of Health Science and Technology Kano (RIGCHEST). All rights reserved.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
              <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
                Current Session: 2025/2026
              </span>
              <span>&bull;</span>
              <button
                onClick={() => onNavigate('privacy_policy')}
                className="hover:text-emerald-700 dark:hover:text-emerald-400 underline underline-offset-2 transition-colors cursor-pointer"
              >
                Privacy Policy & Student Data Protection
              </button>
              <span>&bull;</span>
              <button
                onClick={() => onNavigate('academic_registry')}
                className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                Academic Registry Directorate
              </button>
            </div>
          </div>
        </footer>

      </div>

      {/* ================= STUDENT MODAL SLIP ================= */}
      {showSlipModal && selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 animate-in fade-in zoom-in duration-200">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <OfficialSealLogo size="sm" />
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                    RICHEST GERAWA COLLEGE
                  </h3>
                  <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold uppercase">
                    100L Student Information Slip
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSlipModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Student Biodata Summary */}
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Serial Number</span>
                  <p className="text-lg font-black font-mono text-emerald-700 dark:text-emerald-400">
                    #{selectedStudent.sn}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs border border-emerald-300 dark:border-emerald-800">
                  {selectedStudent.status}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">Full Name</span>
                <p className="text-base font-extrabold text-slate-900 dark:text-white">
                  {selectedStudent.name}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Registration Number</span>
                  <p className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400">
                    {selectedStudent.regNo}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Residential Area</span>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    <span>{selectedStudent.address}</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Department</span>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {selectedStudent.department}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Academic Session</span>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {selectedStudent.session}
                  </p>
                </div>
              </div>
            </div>

            {/* QR Code Verification */}
            <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/60">
              <div className="space-y-1">
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                  Digital Verification QR
                </span>
                <p className="text-[10px] text-slate-600 dark:text-slate-400">
                  Scan to verify candidate status on the central portal.
                </p>
              </div>
              <QRCodeDisplay
                value={`https://rigchest.edu.ng/verify/${encodeURIComponent(selectedStudent.regNo)}`}
                size={64}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowSlipModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Slip</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
