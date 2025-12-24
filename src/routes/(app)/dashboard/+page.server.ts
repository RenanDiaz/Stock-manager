import type { PageServerLoad } from './$types';
import { getProductCount, getTotalInventoryValue, getLowStockCount, getLowStockProducts } from '$lib/server/products';
import { getCategoryCount, getCategoryBreakdown } from '$lib/server/categories';
import { getTransactions } from '$lib/server/transactions';

export const load: PageServerLoad = async () => {
	return {
		stats: {
			totalProducts: getProductCount(),
			totalCategories: getCategoryCount(),
			totalValue: getTotalInventoryValue(),
			lowStockCount: getLowStockCount()
		},
		lowStockProducts: getLowStockProducts().slice(0, 5),
		recentTransactions: getTransactions(10),
		categoryBreakdown: getCategoryBreakdown()
	};
};
