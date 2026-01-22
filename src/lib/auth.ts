import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import {
  customers,
  bankAdmins,
  getCustomerByEmail,
  getBankAdminByEmail,
  getCustomerById,
  getBankAdminById
} from './data/store';
import { Session, UserRole } from './types';

const SESSION_COOKIE = 'bawaba_session';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(
  userId: string,
  email: string,
  name: string,
  role: UserRole,
  bankId?: string
): Promise<Session> {
  const session: Session = {
    user: {
      id: userId,
      email,
      name,
      role,
      bankId,
    },
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
  };

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, JSON.stringify(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });

  return session;
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    const session: Session = JSON.parse(sessionCookie.value);

    // Check if session has expired
    if (new Date(session.expires) < new Date()) {
      await destroySession();
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function authenticateCustomer(
  email: string,
  password: string
): Promise<{ success: boolean; session?: Session; error?: string }> {
  const customer = getCustomerByEmail(email);

  if (!customer) {
    return { success: false, error: 'Invalid email or password' };
  }

  const isValid = await verifyPassword(password, customer.password);

  if (!isValid) {
    return { success: false, error: 'Invalid email or password' };
  }

  const session = await createSession(
    customer.id,
    customer.email,
    customer.name,
    'customer'
  );

  return { success: true, session };
}

export async function authenticateBankAdmin(
  email: string,
  password: string
): Promise<{ success: boolean; session?: Session; error?: string }> {
  const admin = getBankAdminByEmail(email);

  if (!admin) {
    return { success: false, error: 'Invalid email or password' };
  }

  const isValid = await verifyPassword(password, admin.password);

  if (!isValid) {
    return { success: false, error: 'Invalid email or password' };
  }

  const session = await createSession(
    admin.id,
    admin.email,
    admin.name,
    'bank_admin',
    admin.bankId
  );

  return { success: true, session };
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<Session> {
  const session = await getSession();

  if (!session) {
    throw new Error('Unauthorized');
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    throw new Error('Forbidden');
  }

  return session;
}

export function getCurrentUser(session: Session) {
  if (session.user.role === 'customer') {
    return getCustomerById(session.user.id);
  } else if (session.user.role === 'bank_admin') {
    return getBankAdminById(session.user.id);
  }
  return null;
}

// Demo credentials for testing
export const demoCredentials = {
  customer: {
    email: 'ahmed@example.com',
    password: 'password123',
  },
  bank: {
    nbk: { email: 'admin@nbk.com', password: 'password123' },
    kfh: { email: 'admin@kfh.com', password: 'password123' },
    gulf: { email: 'admin@gulf.com', password: 'password123' },
  },
};
