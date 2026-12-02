import { api, type RequestOptions } from '../client';
import type { CreatePostInput, Post } from '../types';

type Opts = Omit<RequestOptions, 'body'>;

/** Example resource service — copy this file for each backend resource. */
export const postsService = {
	list: (params: { _page?: number; _limit?: number; q?: string } = {}, options?: Opts) =>
		api.get<Post[]>('/posts', { ...options, params }),
	get: (id: number, options?: Opts) => api.get<Post>(`/posts/${id}`, options),
	create: (input: CreatePostInput, options?: Opts) => api.post<Post>('/posts', input, options),
	update: (id: number, input: Partial<CreatePostInput>, options?: Opts) =>
		api.patch<Post>(`/posts/${id}`, input, options),
	remove: (id: number, options?: Opts) => api.delete<void>(`/posts/${id}`, options)
};
