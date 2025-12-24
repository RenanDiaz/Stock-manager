import type { PageServerLoad } from './$types';
import { getProducts, getProductCount, getTotalInventoryValue, getLowStockCount } from '$lib/server/products';
import { getCategoryCount, getCategoryBreakdown } from '$lib/server/categories';
import { getTransactions, getTransactionStats } from '$lib/server/transactions';

export const load: PageServerLoad = async () => {
	const products = getProducts({});
	const transactions = getTransactions(100);

	// Calculate top products by value
	const topByValue = [...products]
		.map((p) => ({ ...p, totalValue: p.quantity * p.price }))
		.sort((a, b) => b.totalValue - a.totalValue)
		.slice(0, 10);

	// Calculate low margin products
	const lowMarginProducts = products
		.filter((p) => p.price > 0 && p.cost_price > 0)
		.map((p) => ({
			...p,
			margin: ((p.price - p.cost_price) / p.price) * 100
		}))
		.filter((p) => p.margin < 20)
		.sort((a, b) => a.margin - b.margin)
		.slice(0, 10);

	// Calculate transaction stats by day (last 30 days)
	const thirtyDaysAgo = new Date();
	thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

	const dailyStats: Record<string, { in: number; out: number }> = {};
	transactions.forEach((tx) => {
		const date = tx.created_at.split('T')[0];
		if (!dailyStats[date]) {
			dailyStats[date] = { in: 0, out: 0 };
		}
		if (tx.type === 'in') {
			dailyStats[date].in += tx.quantity;
		} else if (tx.type === 'out') {
			dailyStats[date].out += tx.quantity;
		}
	});

	return {
		stats: {
			totalProducts: getProductCount(),
			totalCategories: getCategoryCount(),
			totalValue: getTotalInventoryValue(),
			lowStockCount: getLowStockCount(),
			...getTransactionStats()
		},
		categoryBreakdown: getCategoryBreakdown(),
		topByValue,
		lowMarginProducts,
		dailyStats: Object.entries(dailyStats)
			.sort(([a], [b]) => a.localeCompare(b))
			.slice(-14) // Last 14 days
	};
};
