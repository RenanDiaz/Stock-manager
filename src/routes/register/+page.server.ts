import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { createUser, createSession, getUserCount } from '$lib/server/auth';
import db from '$lib/server/db';

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const name = formData.get('name')?.toString().trim();
		const email = formData.get('email')?.toString().trim().toLowerCase();
		const password = formData.get('password')?.toString();
		const confirmPassword = formData.get('confirmPassword')?.toString();

		if (!name || !email || !password || !confirmPassword) {
			return fail(400, { error: 'All fields are required', name, email });
		}

		if (password.length < 6) {
			return fail(400, { error: 'Password must be at least 6 characters', name, email });
		}

		if (password !== confirmPassword) {
			return fail(400, { error: 'Passwords do not match', name, email });
		}

		// Check if email exists
		const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
		if (existingUser) {
			return fail(400, { error: 'Email already registered', name, email });
		}

		// First user becomes admin
		const userCount = getUserCount();
		const role = userCount === 0 ? 'admin' : 'user';

		try {
			const user = await createUser(email, password, name, role);
			const sessionId = createSession(user.id);

			cookies.set('session', sessionId, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				secure: process.env.NODE_ENV === 'production',
				maxAge: 60 * 60 * 24 * 7 // 7 days
			});

			throw redirect(302, '/dashboard');
		} catch (err) {
			if (err instanceof Response) throw err; // Re-throw redirect
			return fail(500, { error: 'Failed to create account', name, email });
		}
	}
};
