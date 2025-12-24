import db, { generateId } from './db';
import type { Product, ProductFilters, Tag } from '$lib/types';

interface ProductRow {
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
	category_name?: string | null;
	category_color?: string | null;
}

export function getProducts(filters: ProductFilters = {}): Product[] {
	let query = `
		SELECT p.*, c.name as category_name, c.color as category_color
		FROM products p
		LEFT JOIN categories c ON p.category_id = c.id
		WHERE 1=1
	`;
	const params: (string | number)[] = [];

	if (filters.search) {
		query += ` AND (p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ?)`;
		const searchTerm = `%${filters.search}%`;
		params.push(searchTerm, searchTerm, searchTerm);
	}

	if (filters.category) {
		query += ` AND p.category_id = ?`;
		params.push(filters.category);
	}

	if (filters.tag) {
		query += ` AND p.id IN (SELECT product_id FROM product_tags WHERE tag_id = ?)`;
		params.push(filters.tag);
	}

	if (filters.lowStock) {
		query += ` AND p.quantity <= p.min_quantity`;
	}

	const sortBy = filters.sortBy || 'created_at';
	const sortOrder = filters.sortOrder || 'desc';
	const validSortColumns = ['name', 'quantity', 'price', 'created_at'];
	const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
	query += ` ORDER BY p.${sortColumn} ${sortOrder === 'asc' ? 'ASC' : 'DESC'}`;

	const stmt = db.prepare(query);
	const rows = stmt.all(...params) as ProductRow[];

	return rows.map((row) => ({
		...row,
		category: row.category_name
			? {
					id: row.category_id!,
					name: row.category_name,
					color: row.category_color || '#3b82f6',
					description: null,
					created_at: '',
					updated_at: ''
				}
			: null,
		tags: getProductTags(row.id)
	}));
}

export function getProduct(id: string): Product | null {
	const stmt = db.prepare(`
		SELECT p.*, c.name as category_name, c.color as category_color
		FROM products p
		LEFT JOIN categories c ON p.category_id = c.id
		WHERE p.id = ?
	`);

	const row = stmt.get(id) as ProductRow | undefined;
	if (!row) return null;

	return {
		...row,
		category: row.category_name
			? {
					id: row.category_id!,
					name: row.category_name,
					color: row.category_color || '#3b82f6',
					description: null,
					created_at: '',
					updated_at: ''
				}
			: null,
		tags: getProductTags(row.id)
	};
}

export function getProductBySku(sku: string): Product | null {
	const stmt = db.prepare('SELECT * FROM products WHERE sku = ?');
	const row = stmt.get(sku) as ProductRow | undefined;
	if (!row) return null;
	return { ...row, category: null, tags: [] };
}

function getProductTags(productId: string): Tag[] {
	const stmt = db.prepare(`
		SELECT t.* FROM tags t
		JOIN product_tags pt ON t.id = pt.tag_id
		WHERE pt.product_id = ?
	`);
	return stmt.all(productId) as Tag[];
}

export interface CreateProductData {
	name: string;
	sku: string;
	description?: string;
	quantity?: number;
	min_quantity?: number;
	price?: number;
	cost_price?: number;
	location?: string;
	category_id?: string;
	created_by_id?: string;
	tag_ids?: string[];
}

export function createProduct(data: CreateProductData): Product {
	const id = generateId();

	const stmt = db.prepare(`
		INSERT INTO products (id, name, sku, description, quantity, min_quantity, price, cost_price, location, category_id, created_by_id)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`);

	stmt.run(
		id,
		data.name,
		data.sku,
		data.description || null,
		data.quantity || 0,
		data.min_quantity || 10,
		data.price || 0,
		data.cost_price || 0,
		data.location || null,
		data.category_id || null,
		data.created_by_id || null
	);

	// Add tags
	if (data.tag_ids && data.tag_ids.length > 0) {
		const tagStmt = db.prepare('INSERT INTO product_tags (product_id, tag_id) VALUES (?, ?)');
		for (const tagId of data.tag_ids) {
			tagStmt.run(id, tagId);
		}
	}

	return getProduct(id)!;
}

export interface UpdateProductData {
	name?: string;
	sku?: string;
	description?: string;
	quantity?: number;
	min_quantity?: number;
	price?: number;
	cost_price?: number;
	location?: string;
	category_id?: string | null;
	tag_ids?: string[];
}

export function updateProduct(id: string, data: UpdateProductData): Product | null {
	const product = getProduct(id);
	if (!product) return null;

	const updates: string[] = [];
	const params: (string | number | null)[] = [];

	if (data.name !== undefined) {
		updates.push('name = ?');
		params.push(data.name);
	}
	if (data.sku !== undefined) {
		updates.push('sku = ?');
		params.push(data.sku);
	}
	if (data.description !== undefined) {
		updates.push('description = ?');
		params.push(data.description || null);
	}
	if (data.quantity !== undefined) {
		updates.push('quantity = ?');
		params.push(data.quantity);
	}
	if (data.min_quantity !== undefined) {
		updates.push('min_quantity = ?');
		params.push(data.min_quantity);
	}
	if (data.price !== undefined) {
		updates.push('price = ?');
		params.push(data.price);
	}
	if (data.cost_price !== undefined) {
		updates.push('cost_price = ?');
		params.push(data.cost_price);
	}
	if (data.location !== undefined) {
		updates.push('location = ?');
		params.push(data.location || null);
	}
	if (data.category_id !== undefined) {
		updates.push('category_id = ?');
		params.push(data.category_id || null);
	}

	if (updates.length > 0) {
		updates.push('updated_at = CURRENT_TIMESTAMP');
		params.push(id);

		const stmt = db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`);
		stmt.run(...params);
	}

	// Update tags
	if (data.tag_ids !== undefined) {
		db.prepare('DELETE FROM product_tags WHERE product_id = ?').run(id);
		if (data.tag_ids.length > 0) {
			const tagStmt = db.prepare('INSERT INTO product_tags (product_id, tag_id) VALUES (?, ?)');
			for (const tagId of data.tag_ids) {
				tagStmt.run(id, tagId);
			}
		}
	}

	return getProduct(id);
}

export function deleteProduct(id: string): boolean {
	const stmt = db.prepare('DELETE FROM products WHERE id = ?');
	const result = stmt.run(id);
	return result.changes > 0;
}

export function getLowStockProducts(): Product[] {
	const stmt = db.prepare(`
		SELECT p.*, c.name as category_name, c.color as category_color
		FROM products p
		LEFT JOIN categories c ON p.category_id = c.id
		WHERE p.quantity <= p.min_quantity
		ORDER BY p.quantity ASC
	`);

	const rows = stmt.all() as ProductRow[];
	return rows.map((row) => ({
		...row,
		category: row.category_name
			? {
					id: row.category_id!,
					name: row.category_name,
					color: row.category_color || '#3b82f6',
					description: null,
					created_at: '',
					updated_at: ''
				}
			: null,
		tags: getProductTags(row.id)
	}));
}

export function getProductCount(): number {
	const stmt = db.prepare('SELECT COUNT(*) as count FROM products');
	const result = stmt.get() as { count: number };
	return result.count;
}

export function getTotalInventoryValue(): number {
	const stmt = db.prepare('SELECT SUM(quantity * price) as total FROM products');
	const result = stmt.get() as { total: number | null };
	return result.total || 0;
}

export function getLowStockCount(): number {
	const stmt = db.prepare('SELECT COUNT(*) as count FROM products WHERE quantity <= min_quantity');
	const result = stmt.get() as { count: number };
	return result.count;
}
