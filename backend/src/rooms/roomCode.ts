import crypto from 'node:crypto';
import { normalizeRoomCode } from '@shared';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateUniqueRoomCode(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const bytes = crypto.randomBytes(4);
    let suffix = '';
    for (let i = 0; i < 4; i += 1) {
      suffix += ALPHABET[bytes[i] % ALPHABET.length];
    }
    const candidate = `IPL${suffix}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `IPL${Date.now().toString(36).toUpperCase().slice(-5)}`;
}

export function sanitizeCustomRoomCode(raw: string): string {
  return normalizeRoomCode(raw);
}
