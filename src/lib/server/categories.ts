import db, { generateId } from './db';
import type { Category } from '$lib/types';

interface CategoryRow {
	id: string;
	name: string;
	description: string | null;
	color: string;
	created_at: string;
	updated_at: string;
	product_count?: number;
}

export function getCategories(): Category[] {
	const stmt = db.prepare(`
		SELECT c.*, COUNT(p.id) as product_count
		FROM categories c
		LEFT JOIN products p ON c.id = p.category_id
		GROUP BY c.id
		ORDER BY c.name ASC
	`);
	return stmt.all() as Category[];
}

export function getCategory(id: string): Category | null {
	const stmt = db.prepare(`
		SELECT c.*, COUNT(p.id) as product_count
		FROM categories c
		LEFT JOIN products p ON c.id = p.category_id
		WHERE c.id = ?
		GROUP BY c.id
	`);
	return (stmt.get(id) as Category) || null;
}

export function getCategoryByName(name: string): Category | null {
	const stmt = db.prepare('SELECT * FROM categories WHERE name = ?');
	return (stmt.get(name) as Category) || null;
}

export interface CreateCategoryData {
	name: string;
	description?: string;
	color?: string;
}

export function createCategory(data: CreateCategoryData): Category {
	const id = generateId();

	const stmt = db.prepare(`
		INSERT INTO categories (id, name, description, color)
		VALUES (?, ?, ?, ?)
	`);

	stmt.run(id, data.name, data.description || null, data.color || '#3b82f6');

	return getCategory(id)!;
}

export interface UpdateCategoryData {
	name?: string;
	description?: string;
	color?: string;
}

export function updateCategory(id: string, data: UpdateCategoryData): Category | null {
	const category = getCategory(id);
	if (!category) return null;

	const updates: string[] = [];
	const params: (string | null)[] = [];

	if (data.name !== undefined) {
		updates.push('name = ?');
		params.push(data.name);
	}
	if (data.description !== undefined) {
		updates.push('description = ?');
		params.push(data.description || null);
	}
	if (data.color !== undefined) {
		updates.push('color = ?');
		params.push(data.color);
	}

	if (updates.length > 0) {
		updates.push('updated_at = CURRENT_TIMESTAMP');
		params.push(id);

		const stmt = db.prepare(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`);
		stmt.run(...params);
	}

	return getCategory(id);
}

export function deleteCategory(id: string): boolean {
	// First, set category_id to null for all products in this category
	db.prepare('UPDATE products SET category_id = NULL WHERE category_id = ?').run(id);

	const stmt = db.prepare('DELETE FROM categories WHERE id = ?');
	const result = stmt.run(id);
	return result.changes > 0;
}

export function getCategoryCount(): number {
	const stmt = db.prepare('SELECT COUNT(*) as count FROM categories');
	const result = stmt.get() as { count: number };
	return result.count;
}

export function getCategoryBreakdown(): { name: string; count: number; color: string }[] {
	const stmt = db.prepare(`
		SELECT c.name, c.color, COUNT(p.id) as count
		FROM categories c
		LEFT JOIN products p ON c.id = p.category_id
		GROUP BY c.id
		ORDER BY count DESC
	`);
	return stmt.all() as { name: string; count: number; color: string }[];
}
