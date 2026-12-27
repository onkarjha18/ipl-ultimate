import dotenv from 'dotenv';

dotenv.config();

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && value.trim().length > 0 && !value.includes('YOUR_'));
}

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

export const config = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientOrigin: (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173,https://ipl-ultimate-sigma.vercel.app')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  reconnectTimeoutSeconds: Math.max(
    15,
    Number(process.env.RECONNECT_TIMEOUT_SECONDS ?? 60)
  ),
  supabaseUrl: isConfigured(supabaseUrl) ? supabaseUrl : null,
  supabaseServiceRoleKey: isConfigured(supabaseServiceRoleKey)
    ? supabaseServiceRoleKey
    : null,
  roomPersistencePath:
    process.env.ROOM_PERSISTENCE_PATH ?? './data/rooms-state.json',
  get isSupabaseConfigured(): boolean {
    return Boolean(this.supabaseUrl && this.supabaseServiceRoleKey);
  },
} as const;
