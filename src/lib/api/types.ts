/** Shared API response shapes — adjust to match your backend contract. */
export interface Paginated<T> {
	data: T[];
	total: number;
	page: number;
	pageSize: number;
}

// ---- Example domain types (JSONPlaceholder) ----
export interface User {
	id: number;
	name: string;
	username: string;
	email: string;
	phone: string;
	website: string;
	company: { name: string; catchPhrase: string };
}

export interface Post {
	id: number;
	userId: number;
	title: string;
	body: string;
}

export type CreatePostInput = Omit<Post, 'id'>;
