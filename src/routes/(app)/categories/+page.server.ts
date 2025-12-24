import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { getCategories, createCategory, updateCategory, deleteCategory, getCategoryByName } from '$lib/server/categories';

export const load: PageServerLoad = async () => {
	return {
		categories: getCategories()
	};
};

export const actions: Actions = {
	create: async ({ request }) => {
		const formData = await request.formData();
		const name = formData.get('name')?.toString().trim();
		const description = formData.get('description')?.toString().trim();
		const color = formData.get('color')?.toString() || '#3b82f6';

		if (!name) {
			return fail(400, { error: 'Name is required' });
		}

		const existing = getCategoryByName(name);
		if (existing) {
			return fail(400, { error: 'A category with this name already exists' });
		}

		createCategory({ name, description, color });
		return { success: true };
	},

	update: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id')?.toString();
		const name = formData.get('name')?.toString().trim();
		const description = formData.get('description')?.toString().trim();
		const color = formData.get('color')?.toString();

		if (!id || !name) {
			return fail(400, { error: 'ID and name are required' });
		}

		const existing = getCategoryByName(name);
		if (existing && existing.id !== id) {
			return fail(400, { error: 'A category with this name already exists' });
		}

		updateCategory(id, { name, description, color });
		return { success: true };
	},

	delete: async ({ request }) => {
		const formData = await request.formData();
		const id = formData.get('id')?.toString();

		if (!id) {
			return fail(400, { error: 'ID is required' });
		}

		deleteCategory(id);
		return { success: true };
	}
};
