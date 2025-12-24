import type { Handle } from '@sveltejs/kit';
import { getUserFromEvent } from '$lib/server/auth';

export const handle: Handle = async ({ event, resolve }) => {
	// Get user from session
	const user = getUserFromEvent(event);
	event.locals.user = user;

	// Protected routes
	const protectedPaths = ['/dashboard', '/products', '/categories', '/reports', '/settings'];
	const isProtectedPath = protectedPaths.some((path) => event.url.pathname.startsWith(path));

	if (isProtectedPath && !user) {
		return new Response(null, {
			status: 302,
			headers: { location: '/login' }
		});
	}

	// Redirect logged-in users away from auth pages
	const authPaths = ['/login', '/register'];
	const isAuthPath = authPaths.some((path) => event.url.pathname === path);

	if (isAuthPath && user) {
		return new Response(null, {
			status: 302,
			headers: { location: '/dashboard' }
		});
	}

	return resolve(event);
};
