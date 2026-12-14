import 'dotenv/config';
import readline from 'readline';
import { getDatabase, saveDatabase, addAuditLog } from './db';
import { hashPassword } from './super_admin_auth';

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return undefined;
}

function promptQuestion(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => resolve(answer.trim()));
  });
}

function validatePasswordStrength(password: string): string | null {
  if (password.length < 12) return 'Password must be at least 12 characters long.';
  if (!/[A-Z]/.test(password)) return 'Password must include at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must include at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must include at least one digit.';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must include at least one special character.';
  return null;
}

async function run() {
  let email = parseArg('--email') || process.env.SUPER_ADMIN_EMAIL || '';
  let fullName = parseArg('--name') || 'Super Administrator';
  let password = parseArg('--password') || process.env.PROVISION_PASSWORD || '';

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    if (!email) {
      email = await promptQuestion(rl, 'Super Admin Email (e.g. admin@rgchst.edu.ng): ');
    }
    if (!email || !email.includes('@')) {
      console.error('Error: A valid Super Admin email address is required.');
      process.exitCode = 1;
      return;
    }

    if (!password) {
      password = await promptQuestion(
        rl,
        'Super Admin Password (min 12 chars, upper/lower/number/symbol): '
      );
    }

    const strengthError = validatePasswordStrength(password);
    if (strengthError) {
      console.error(`Error: ${strengthError}`);
      process.exitCode = 1;
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const db = getDatabase();
    const passwordHash = hashPassword(password);

    const existing = db.users.find(
      (u) => u.role === 'super_admin' && u.email.toLowerCase() === cleanEmail
    );

    if (existing) {
      existing.passwordHash = passwordHash;
      existing.isActive = true;
      existing.updatedAt = new Date().toISOString();
      delete (existing as any).password;
      saveDatabase();
      addAuditLog(
        existing.id,
        existing.fullName,
        'super_admin',
        'Super Admin Provisioned (CLI)',
        'Security',
        `Updated scrypt credential hash for ${cleanEmail}`
      );
      console.log(`Updated Super Admin credentials for ${cleanEmail} (ID: ${existing.id}).`);
    } else {
      const newAdmin = {
        id: 'usr-admin-' + Date.now(),
        email: cleanEmail,
        fullName: fullName.trim(),
        role: 'super_admin' as const,
        phoneNumber: '',
        isActive: true,
        passwordHash,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      db.users.push(newAdmin);
      saveDatabase();
      addAuditLog(
        newAdmin.id,
        newAdmin.fullName,
        'super_admin',
        'Super Admin Created (CLI)',
        'Security',
        `Provisioned new Super Admin account ${cleanEmail}`
      );
      console.log(`Provisioned new Super Admin account: ${cleanEmail} (ID: ${newAdmin.id}).`);
    }
  } finally {
    rl.close();
  }
}

run();
