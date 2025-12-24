import Database from 'better-sqlite3';
import { dev } from '$app/environment';
import path from 'path';

const dbPath = dev ? 'data/stock-manager.db' : path.join(process.cwd(), 'data', 'stock-manager.db');

// Ensure data directory exists
import fs from 'fs';
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
	fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
	CREATE TABLE IF NOT EXISTS users (
		id TEXT PRIMARY KEY,
		email TEXT UNIQUE NOT NULL,
		password TEXT NOT NULL,
		name TEXT NOT NULL,
		role TEXT DEFAULT 'user',
		created_at TEXT DEFAULT CURRENT_TIMESTAMP,
		updated_at TEXT DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS categories (
		id TEXT PRIMARY KEY,
		name TEXT UNIQUE NOT NULL,
		description TEXT,
		color TEXT DEFAULT '#3b82f6',
		created_at TEXT DEFAULT CURRENT_TIMESTAMP,
		updated_at TEXT DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS products (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		sku TEXT UNIQUE NOT NULL,
		description TEXT,
		quantity INTEGER DEFAULT 0,
		min_quantity INTEGER DEFAULT 10,
		price REAL DEFAULT 0,
		cost_price REAL DEFAULT 0,
		location TEXT,
		category_id TEXT REFERENCES categories(id),
		created_by_id TEXT REFERENCES users(id),
		created_at TEXT DEFAULT CURRENT_TIMESTAMP,
		updated_at TEXT DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS tags (
		id TEXT PRIMARY KEY,
		name TEXT UNIQUE NOT NULL,
		created_at TEXT DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS product_tags (
		product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
		tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
		PRIMARY KEY (product_id, tag_id)
	);

	CREATE TABLE IF NOT EXISTS stock_transactions (
		id TEXT PRIMARY KEY,
		type TEXT NOT NULL,
		quantity INTEGER NOT NULL,
		note TEXT,
		product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
		user_id TEXT REFERENCES users(id),
		created_at TEXT DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS sessions (
		id TEXT PRIMARY KEY,
		user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		expires_at TEXT NOT NULL,
		created_at TEXT DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
	CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
	CREATE INDEX IF NOT EXISTS idx_stock_transactions_product ON stock_transactions(product_id);
	CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`);

export default db;

// Helper to generate IDs
export function generateId(): string {
	return crypto.randomUUID();
}
