import { api, type RequestOptions } from '../client';
import type { User } from '../types';

type Opts = Omit<RequestOptions, 'body'>;

export const usersService = {
	list: (options?: Opts) => api.get<User[]>('/users', options),
	get: (id: number, options?: Opts) => api.get<User>(`/users/${id}`, options)
};
