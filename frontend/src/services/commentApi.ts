import { api } from './api';
import { ApiSuccess, CommentWithAuthor } from '../types';

export async function listComments(bugId: string) {
  const { data } = await api.get<ApiSuccess<CommentWithAuthor[]>>(`/bugs/${bugId}/comments`);
  return data.data;
}

export async function createComment(bugId: string, content: string) {
  const { data } = await api.post<ApiSuccess<CommentWithAuthor>>(`/bugs/${bugId}/comments`, { content });
  return data.data;
}

export async function updateComment(bugId: string, commentId: string, content: string) {
  const { data } = await api.patch<ApiSuccess<CommentWithAuthor>>(`/bugs/${bugId}/comments/${commentId}`, { content });
  return data.data;
}

export async function deleteComment(bugId: string, commentId: string) {
  await api.delete(`/bugs/${bugId}/comments/${commentId}`);
}
