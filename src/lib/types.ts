export interface User {
	id: string;
	email: string;
	name: string;
	role: string;
	created_at: string;
	updated_at: string;
}

export interface Category {
	id: string;
	name: string;
	description: string | null;
	color: string;
	created_at: string;
	updated_at: string;
	product_count?: number;
}

export interface Tag {
	id: string;
	name: string;
	created_at: string;
}

export interface Product {
	id: string;
	name: string;
	sku: string;
	description: string | null;
	quantity: number;
	min_quantity: number;
	price: number;
	cost_price: number;
	location: string | null;
	category_id: string | null;
	created_by_id: string | null;
	created_at: string;
	updated_at: string;
	category?: Category | null;
	tags?: Tag[];
}

export interface StockTransaction {
	id: string;
	type: 'in' | 'out' | 'adjustment';
	quantity: number;
	note: string | null;
	product_id: string;
	user_id: string | null;
	created_at: string;
	product?: Product;
	user?: User;
}

export interface ProductFilters {
	search?: string;
	category?: string;
	tag?: string;
	lowStock?: boolean;
	sortBy?: 'name' | 'quantity' | 'price' | 'created_at';
	sortOrder?: 'asc' | 'desc';
}

export interface DashboardStats {
	totalProducts: number;
	totalCategories: number;
	totalValue: number;
	lowStockCount: number;
	recentTransactions: StockTransaction[];
	categoryBreakdown: { name: string; count: number; color: string }[];
}
