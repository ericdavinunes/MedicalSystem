import { restClient } from '../../lib/restClient';
import type { LoginResponse } from '../../types/api';

export async function loginRequest(email: string, password: string) {
  const { data } = await restClient.post<LoginResponse>('/login', { email, password });
  return data;
}
