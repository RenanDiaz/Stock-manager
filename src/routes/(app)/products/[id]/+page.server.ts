import { error, fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { getProduct, updateProduct, deleteProduct, getProductBySku } from '$lib/server/products';
import { getCategories } from '$lib/server/categories';
import { getTags, getOrCreateTag } from '$lib/server/tags';
import { getProductTransactions, createTransaction } from '$lib/server/transactions';

export const load: PageServerLoad = async ({ params }) => {
	const product = getProduct(params.id);
	if (!product) {
		throw error(404, 'Product not found');
	}

	return {
		product,
		categories: getCategories(),
		tags: getTags(),
		transactions: getProductTransactions(params.id, 20)
	};
};

export const actions: Actions = {
	update: async ({ request, params }) => {
		const product = getProduct(params.id);
		if (!product) {
			throw error(404, 'Product not found');
		}

		const formData = await request.formData();

		const name = formData.get('name')?.toString().trim();
		const sku = formData.get('sku')?.toString().trim();
		const description = formData.get('description')?.toString().trim();
		const minQuantity = parseInt(formData.get('minQuantity')?.toString() || '10');
		const price = parseFloat(formData.get('price')?.toString() || '0');
		const costPrice = parseFloat(formData.get('costPrice')?.toString() || '0');
		const location = formData.get('location')?.toString().trim();
		const categoryId = formData.get('categoryId')?.toString() || null;
		const tagsInput = formData.get('tags')?.toString().trim();

		if (!name || !sku) {
			return fail(400, { error: 'Name and SKU are required' });
		}

		// Check for duplicate SKU
		if (sku !== product.sku) {
			const existing = getProductBySku(sku);
			if (existing) {
				return fail(400, { error: 'A product with this SKU already exists' });
			}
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
			updateProduct(params.id, {
				name,
				sku,
				description: description || undefined,
				min_quantity: minQuantity,
				price,
				cost_price: costPrice,
				location: location || undefined,
				category_id: categoryId,
				tag_ids: tagIds
			});

			return { success: true };
		} catch (err) {
			return fail(500, { error: 'Failed to update product' });
		}
	},

	delete: async ({ params }) => {
		const product = getProduct(params.id);
		if (!product) {
			throw error(404, 'Product not found');
		}

		deleteProduct(params.id);
		throw redirect(302, '/products');
	},

	stockIn: async ({ request, params, locals }) => {
		const product = getProduct(params.id);
		if (!product) {
			throw error(404, 'Product not found');
		}

		const formData = await request.formData();
		const quantity = parseInt(formData.get('quantity')?.toString() || '0');
		const note = formData.get('note')?.toString().trim();

		if (quantity <= 0) {
			return fail(400, { stockError: 'Quantity must be greater than 0' });
		}

		createTransaction({
			type: 'in',
			quantity,
			note: note || undefined,
			product_id: params.id,
			user_id: locals.user?.id
		});

		return { stockSuccess: true };
	},

	stockOut: async ({ request, params, locals }) => {
		const product = getProduct(params.id);
		if (!product) {
			throw error(404, 'Product not found');
		}

		const formData = await request.formData();
		const quantity = parseInt(formData.get('quantity')?.toString() || '0');
		const note = formData.get('note')?.toString().trim();

		if (quantity <= 0) {
			return fail(400, { stockError: 'Quantity must be greater than 0' });
		}

		if (quantity > product.quantity) {
			return fail(400, { stockError: 'Not enough stock available' });
		}

		createTransaction({
			type: 'out',
			quantity,
			note: note || undefined,
			product_id: params.id,
			user_id: locals.user?.id
		});

		return { stockSuccess: true };
	},

	adjust: async ({ request, params, locals }) => {
		const product = getProduct(params.id);
		if (!product) {
			throw error(404, 'Product not found');
		}

		const formData = await request.formData();
		const quantity = parseInt(formData.get('quantity')?.toString() || '0');
		const note = formData.get('note')?.toString().trim();

		if (quantity < 0) {
			return fail(400, { stockError: 'Quantity cannot be negative' });
		}

		createTransaction({
			type: 'adjustment',
			quantity,
			note: note || `Adjusted from ${product.quantity} to ${quantity}`,
			product_id: params.id,
			user_id: locals.user?.id
		});

		return { stockSuccess: true };
	}
};
