import db, { generateId } from './db';
import type { Tag } from '$lib/types';

export function getTags(): Tag[] {
	const stmt = db.prepare('SELECT * FROM tags ORDER BY name ASC');
	return stmt.all() as Tag[];
}

export function getTag(id: string): Tag | null {
	const stmt = db.prepare('SELECT * FROM tags WHERE id = ?');
	return (stmt.get(id) as Tag) || null;
}

export function getTagByName(name: string): Tag | null {
	const stmt = db.prepare('SELECT * FROM tags WHERE name = ?');
	return (stmt.get(name) as Tag) || null;
}

export function createTag(name: string): Tag {
	const id = generateId();

	const stmt = db.prepare('INSERT INTO tags (id, name) VALUES (?, ?)');
	stmt.run(id, name);

	return getTag(id)!;
}

export function updateTag(id: string, name: string): Tag | null {
	const tag = getTag(id);
	if (!tag) return null;

	const stmt = db.prepare('UPDATE tags SET name = ? WHERE id = ?');
	stmt.run(name, id);

	return getTag(id);
}

export function deleteTag(id: string): boolean {
	const stmt = db.prepare('DELETE FROM tags WHERE id = ?');
	const result = stmt.run(id);
	return result.changes > 0;
}

export function getOrCreateTag(name: string): Tag {
	const existing = getTagByName(name);
	if (existing) return existing;
	return createTag(name);
}
