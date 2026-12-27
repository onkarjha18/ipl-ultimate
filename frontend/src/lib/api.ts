import type {
  ApiErrorResponse,
  CreateRoomInput,
  JoinRoomInput,
  RoomSnapshot,
} from '@shared';
import type { ManagerProfile } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from './supabase';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL?.trim() || 'http://localhost:4000'
).replace(/\/$/, '');

async function buildAuthHeaders(user: ManagerProfile): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      return headers;
    }
  }

  // Strictly for local development preview when Supabase is not linked yet.
  headers['x-dev-user-id'] = user.id;
  headers['x-dev-display-name'] = user.displayName;
  return headers;
}

async function requestJson<T>(
  path: string,
  user: ManagerProfile,
  options: RequestInit = {}
): Promise<T> {
  const headers = await buildAuthHeaders(user);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers ?? {}) },
  });

  const payload = (await response.json()) as T | ApiErrorResponse;
  if (!response.ok) {
    const errPayload = payload as ApiErrorResponse;
    throw new Error(errPayload?.error?.message ?? 'Request failed.');
  }
  return payload as T;
}

export async function createRoomApi(
  user: ManagerProfile,
  input: CreateRoomInput
): Promise<RoomSnapshot> {
  const data = await requestJson<{ room: RoomSnapshot }>('/api/rooms', user, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.room;
}

export async function joinRoomApi(
  user: ManagerProfile,
  input: JoinRoomInput
): Promise<RoomSnapshot> {
  const data = await requestJson<{ room: RoomSnapshot }>('/api/rooms/join', user, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.room;
}

export async function fetchRoomApi(
  user: ManagerProfile,
  roomId: string
): Promise<RoomSnapshot> {
  const data = await requestJson<{ room: RoomSnapshot }>(`/api/rooms/${roomId}`, user);
  return data.room;
}
