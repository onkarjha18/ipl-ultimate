import { io, type Socket } from 'socket.io-client';
import type { ManagerProfile } from '../context/AuthContext';
import { API_BASE_URL } from './api';
import { isSupabaseConfigured, supabase } from './supabase';

const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL?.trim() || API_BASE_URL).replace(
  /\/$/,
  ''
);

export async function createRoomSocket(user: ManagerProfile): Promise<Socket> {
  let auth: Record<string, string> = {
    devUserId: user.id,
    devDisplayName: user.displayName,
  };

  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      auth = { token: data.session.access_token };
    }
  }

  return io(SOCKET_URL, {
    auth,
    transports: ['websocket', 'polling'],
  });
}
