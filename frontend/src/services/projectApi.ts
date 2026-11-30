import { api } from './api';
import { ApiSuccess, CreateProjectInput, Project, ProjectDetail, ProjectMemberWithUser, ProjectWithCounts, UpdateProjectInput } from '../types';

export async function listProjects() {
  const { data } = await api.get<ApiSuccess<ProjectWithCounts[]>>('/projects');
  return data.data;
}

export async function getProject(id: string) {
  const { data } = await api.get<ApiSuccess<ProjectDetail>>(`/projects/${id}`);
  return data.data;
}

export async function createProject(input: CreateProjectInput) {
  const { data } = await api.post<ApiSuccess<Project>>('/projects', input);
  return data.data;
}

export async function updateProject(id: string, input: UpdateProjectInput) {
  const { data } = await api.patch<ApiSuccess<Project>>(`/projects/${id}`, input);
  return data.data;
}

export async function addProjectMember(projectId: string, userId: string) {
  const { data } = await api.post<ApiSuccess<ProjectMemberWithUser>>(`/projects/${projectId}/members`, { userId });
  return data.data;
}

export async function removeProjectMember(projectId: string, userId: string) {
  await api.delete(`/projects/${projectId}/members/${userId}`);
}
