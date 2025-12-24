import db, { generateId } from './db';
import type { StockTransaction, Product, User } from '$lib/types';

interface TransactionRow {
	id: string;
	type: 'in' | 'out' | 'adjustment';
	quantity: number;
	note: string | null;
	product_id: string;
	user_id: string | null;
	created_at: string;
	product_name?: string;
	product_sku?: string;
	user_name?: string;
}

export function getTransactions(limit: number = 50): StockTransaction[] {
	const stmt = db.prepare(`
		SELECT t.*, p.name as product_name, p.sku as product_sku, u.name as user_name
		FROM stock_transactions t
		LEFT JOIN products p ON t.product_id = p.id
		LEFT JOIN users u ON t.user_id = u.id
		ORDER BY t.created_at DESC
		LIMIT ?
	`);

	const rows = stmt.all(limit) as TransactionRow[];

	return rows.map((row) => ({
		...row,
		product: row.product_name
			? ({
					id: row.product_id,
					name: row.product_name,
					sku: row.product_sku
				} as Product)
			: undefined,
		user: row.user_name ? ({ id: row.user_id, name: row.user_name } as User) : undefined
	}));
}

export function getProductTransactions(productId: string, limit: number = 50): StockTransaction[] {
	const stmt = db.prepare(`
		SELECT t.*, u.name as user_name
		FROM stock_transactions t
		LEFT JOIN users u ON t.user_id = u.id
		WHERE t.product_id = ?
		ORDER BY t.created_at DESC
		LIMIT ?
	`);

	const rows = stmt.all(productId, limit) as TransactionRow[];

	return rows.map((row) => ({
		...row,
		user: row.user_name ? ({ id: row.user_id, name: row.user_name } as User) : undefined
	}));
}

export interface CreateTransactionData {
	type: 'in' | 'out' | 'adjustment';
	quantity: number;
	note?: string;
	product_id: string;
	user_id?: string;
}

export function createTransaction(data: CreateTransactionData): StockTransaction {
	const id = generateId();

	// Start a transaction
	const createTx = db.transaction(() => {
		// Create the transaction record
		const stmt = db.prepare(`
			INSERT INTO stock_transactions (id, type, quantity, note, product_id, user_id)
			VALUES (?, ?, ?, ?, ?, ?)
		`);
		stmt.run(id, data.type, data.quantity, data.note || null, data.product_id, data.user_id || null);

		// Update product quantity
		let quantityChange = data.quantity;
		if (data.type === 'out') {
			quantityChange = -data.quantity;
		} else if (data.type === 'adjustment') {
			// For adjustment, the quantity is the absolute value to set
			const updateStmt = db.prepare('UPDATE products SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
			updateStmt.run(data.quantity, data.product_id);
			return;
		}

		const updateStmt = db.prepare('UPDATE products SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
		updateStmt.run(quantityChange, data.product_id);
	});

	createTx();

	return getTransaction(id)!;
}

export function getTransaction(id: string): StockTransaction | null {
	const stmt = db.prepare(`
		SELECT t.*, p.name as product_name, p.sku as product_sku, u.name as user_name
		FROM stock_transactions t
		LEFT JOIN products p ON t.product_id = p.id
		LEFT JOIN users u ON t.user_id = u.id
		WHERE t.id = ?
	`);

	const row = stmt.get(id) as TransactionRow | undefined;
	if (!row) return null;

	return {
		...row,
		product: row.product_name
			? ({
					id: row.product_id,
					name: row.product_name,
					sku: row.product_sku
				} as Product)
			: undefined,
		user: row.user_name ? ({ id: row.user_id, name: row.user_name } as User) : undefined
	};
}

export function getTransactionsByDateRange(
	startDate: string,
	endDate: string
): StockTransaction[] {
	const stmt = db.prepare(`
		SELECT t.*, p.name as product_name, p.sku as product_sku, u.name as user_name
		FROM stock_transactions t
		LEFT JOIN products p ON t.product_id = p.id
		LEFT JOIN users u ON t.user_id = u.id
		WHERE t.created_at >= ? AND t.created_at <= ?
		ORDER BY t.created_at DESC
	`);

	const rows = stmt.all(startDate, endDate) as TransactionRow[];

	return rows.map((row) => ({
		...row,
		product: row.product_name
			? ({
					id: row.product_id,
					name: row.product_name,
					sku: row.product_sku
				} as Product)
			: undefined,
		user: row.user_name ? ({ id: row.user_id, name: row.user_name } as User) : undefined
	}));
}

export function getTransactionStats(): {
	totalIn: number;
	totalOut: number;
	totalAdjustments: number;
} {
	const stmt = db.prepare(`
		SELECT
			SUM(CASE WHEN type = 'in' THEN quantity ELSE 0 END) as totalIn,
			SUM(CASE WHEN type = 'out' THEN quantity ELSE 0 END) as totalOut,
			COUNT(CASE WHEN type = 'adjustment' THEN 1 END) as totalAdjustments
		FROM stock_transactions
	`);

	const result = stmt.get() as { totalIn: number; totalOut: number; totalAdjustments: number };
	return {
		totalIn: result.totalIn || 0,
		totalOut: result.totalOut || 0,
		totalAdjustments: result.totalAdjustments || 0
	};
}
