import { api } from './api';
import { ApiSuccess, BugActivityWithUser } from '../types';

export async function listActivities(bugId: string) {
  const { data } = await api.get<ApiSuccess<BugActivityWithUser[]>>(`/bugs/${bugId}/activities`);
  return data.data;
}
