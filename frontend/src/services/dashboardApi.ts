import { api } from './api';
import { ApiSuccess, DashboardSummary } from '../types';

export async function fetchDashboardSummary() {
  const { data } = await api.get<ApiSuccess<DashboardSummary>>('/dashboard');
  return data.data;
}
