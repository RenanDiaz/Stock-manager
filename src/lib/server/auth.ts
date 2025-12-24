import db, { generateId } from './db';
import bcrypt from 'bcryptjs';
import type { RequestEvent } from '@sveltejs/kit';

export interface User {
	id: string;
	email: string;
	name: string;
	role: string;
	created_at: string;
	updated_at: string;
}

interface UserRow extends User {
	password: string;
}

const SALT_ROUNDS = 10;
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function createUser(
	email: string,
	password: string,
	name: string,
	role: string = 'user'
): Promise<User> {
	const id = generateId();
	const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

	const stmt = db.prepare(`
		INSERT INTO users (id, email, password, name, role)
		VALUES (?, ?, ?, ?, ?)
	`);

	stmt.run(id, email, hashedPassword, name, role);

	return { id, email, name, role, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
}

export async function verifyCredentials(email: string, password: string): Promise<User | null> {
	const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
	const user = stmt.get(email) as UserRow | undefined;

	if (!user) return null;

	const valid = await bcrypt.compare(password, user.password);
	if (!valid) return null;

	const { password: _, ...userWithoutPassword } = user;
	return userWithoutPassword;
}

export function createSession(userId: string): string {
	const sessionId = generateId();
	const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();

	const stmt = db.prepare(`
		INSERT INTO sessions (id, user_id, expires_at)
		VALUES (?, ?, ?)
	`);

	stmt.run(sessionId, userId, expiresAt);
	return sessionId;
}

export function getSession(sessionId: string): User | null {
	const stmt = db.prepare(`
		SELECT u.id, u.email, u.name, u.role, u.created_at, u.updated_at
		FROM sessions s
		JOIN users u ON s.user_id = u.id
		WHERE s.id = ? AND s.expires_at > datetime('now')
	`);

	return (stmt.get(sessionId) as User) || null;
}

export function deleteSession(sessionId: string): void {
	const stmt = db.prepare('DELETE FROM sessions WHERE id = ?');
	stmt.run(sessionId);
}

export function getUserFromEvent(event: RequestEvent): User | null {
	const sessionId = event.cookies.get('session');
	if (!sessionId) return null;
	return getSession(sessionId);
}

export function getAllUsers(): User[] {
	const stmt = db.prepare('SELECT id, email, name, role, created_at, updated_at FROM users');
	return stmt.all() as User[];
}

export function getUserCount(): number {
	const stmt = db.prepare('SELECT COUNT(*) as count FROM users');
	const result = stmt.get() as { count: number };
	return result.count;
}

// Clean up expired sessions
export function cleanupExpiredSessions(): void {
	const stmt = db.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')");
	stmt.run();
}
