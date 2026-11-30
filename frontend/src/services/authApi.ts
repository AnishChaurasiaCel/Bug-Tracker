import { api } from './api';
import { ApiSuccess, AuthResult, User } from '../types';

export async function registerUser(input: { email: string; password: string; name: string }) {
  const { data } = await api.post<ApiSuccess<AuthResult>>('/auth/register', input);
  return data.data;
}

export async function loginUser(input: { email: string; password: string }) {
  const { data } = await api.post<ApiSuccess<AuthResult>>('/auth/login', input);
  return data.data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get<ApiSuccess<User>>('/auth/me');
  return data.data;
}
