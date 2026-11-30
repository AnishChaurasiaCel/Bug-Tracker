import { api } from './api';
import { ApiSuccess, CreateUserInput, UpdateUserInput, User } from '../types';

export async function listUsers(includeInactive = false) {
  const { data } = await api.get<ApiSuccess<User[]>>('/users', { params: { includeInactive } });
  return data.data;
}

export async function createUser(input: CreateUserInput) {
  const { data } = await api.post<ApiSuccess<User>>('/users', input);
  return data.data;
}

export async function updateUser(id: string, input: UpdateUserInput) {
  const { data } = await api.patch<ApiSuccess<User>>(`/users/${id}`, input);
  return data.data;
}
