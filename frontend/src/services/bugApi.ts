import { api } from './api';
import { ApiSuccess, BugDetail, CreateBugInput, ListBugsParams, PaginatedBugs, UpdateBugInput } from '../types';

export async function listBugs(params: ListBugsParams) {
  const { data } = await api.get<ApiSuccess<PaginatedBugs>>('/bugs', { params });
  return data.data;
}

export async function getBug(id: string) {
  const { data } = await api.get<ApiSuccess<BugDetail>>(`/bugs/${id}`);
  return data.data;
}

export async function createBug(input: CreateBugInput) {
  const { data } = await api.post<ApiSuccess<BugDetail>>('/bugs', input);
  return data.data;
}

export async function updateBug(id: string, input: UpdateBugInput) {
  const { data } = await api.patch<ApiSuccess<BugDetail>>(`/bugs/${id}`, input);
  return data.data;
}

export async function deleteBug(id: string) {
  await api.delete(`/bugs/${id}`);
}
