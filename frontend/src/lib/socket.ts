import { io, type Socket } from 'socket.io-client';
import type { ManagerProfile } from '../context/AuthContext';
import { PUBLIC_SOCKET_URL } from './publicConfig';
import { isSupabaseConfigured, supabase } from './supabase';

const SOCKET_URL = PUBLIC_SOCKET_URL;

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
