import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { createProduct, getProductBySku } from '$lib/server/products';
import { getCategories } from '$lib/server/categories';
import { getTags, getOrCreateTag } from '$lib/server/tags';

export const load: PageServerLoad = async () => {
	return {
		categories: getCategories(),
		tags: getTags()
	};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const formData = await request.formData();

		const name = formData.get('name')?.toString().trim();
		const sku = formData.get('sku')?.toString().trim();
		const description = formData.get('description')?.toString().trim();
		const quantity = parseInt(formData.get('quantity')?.toString() || '0');
		const minQuantity = parseInt(formData.get('minQuantity')?.toString() || '10');
		const price = parseFloat(formData.get('price')?.toString() || '0');
		const costPrice = parseFloat(formData.get('costPrice')?.toString() || '0');
		const location = formData.get('location')?.toString().trim();
		const categoryId = formData.get('categoryId')?.toString() || null;
		const tagsInput = formData.get('tags')?.toString().trim();

		if (!name || !sku) {
			return fail(400, { error: 'Name and SKU are required', name, sku });
		}

		// Check for duplicate SKU
		const existing = getProductBySku(sku);
		if (existing) {
			return fail(400, { error: 'A product with this SKU already exists', name, sku });
		}

		// Process tags
		const tagIds: string[] = [];
		if (tagsInput) {
			const tagNames = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
			for (const tagName of tagNames) {
				const tag = getOrCreateTag(tagName);
				tagIds.push(tag.id);
			}
		}

		try {
			const product = createProduct({
				name,
				sku,
				description: description || undefined,
				quantity,
				min_quantity: minQuantity,
				price,
				cost_price: costPrice,
				location: location || undefined,
				category_id: categoryId || undefined,
				created_by_id: locals.user?.id,
				tag_ids: tagIds
			});

			throw redirect(302, `/products/${product.id}`);
		} catch (err) {
			if (err instanceof Response) throw err;
			return fail(500, { error: 'Failed to create product' });
		}
	}
};
