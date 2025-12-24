import type { PageServerLoad } from './$types';
import { getProducts } from '$lib/server/products';
import { getCategories } from '$lib/server/categories';
import { getTags } from '$lib/server/tags';
import type { ProductFilters } from '$lib/types';

export const load: PageServerLoad = async ({ url }) => {
	const filters: ProductFilters = {
		search: url.searchParams.get('search') || undefined,
		category: url.searchParams.get('category') || undefined,
		tag: url.searchParams.get('tag') || undefined,
		lowStock: url.searchParams.get('lowStock') === 'true',
		sortBy: (url.searchParams.get('sortBy') as ProductFilters['sortBy']) || 'created_at',
		sortOrder: (url.searchParams.get('sortOrder') as ProductFilters['sortOrder']) || 'desc'
	};

	return {
		products: getProducts(filters),
		categories: getCategories(),
		tags: getTags(),
		filters
	};
};
