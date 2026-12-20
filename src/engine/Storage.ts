import { SaveData } from '../types.js';
import { callSupabaseRpc } from './SupabaseClient.js';

const DEFAULT_KEY = 'grand_park_world_tour_save_v3';
const LEGACY_KEY = 'pixel_park_tycoon_save_v1';

function keyForUser(username?: string | null): string {
  return username ? `grand_park_save_user_${username}` : DEFAULT_KEY;
}

export function saveParkToLocal(data: SaveData, username?: string | null): boolean {
  try {
    localStorage.setItem(keyForUser(username), JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadParkFromLocal(username?: string | null): SaveData | null {
  try {
    const primary = localStorage.getItem(keyForUser(username));
    const raw = primary ?? (!username ? localStorage.getItem(LEGACY_KEY) : null);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveData;
    if (
      !parsed ||
      (parsed.version !== 1 && parsed.version !== 2 && parsed.version !== 3) ||
      !Array.isArray(parsed.buildings)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveParkToCloud(
  token: string | null,
  data: SaveData,
  username?: string | null
): Promise<{ ok: boolean; syncedCloud: boolean }> {
  // Always keep local backup
  const localOk = saveParkToLocal(data, username);
  if (!token) {
    return { ok: localOk, syncedCloud: false };
  }
  try {
    const res = await callSupabaseRpc<{ ok: boolean }>('park_save_game', {
      p_token: token,
      p_save_data: data,
    });
    return { ok: res.ok || localOk, syncedCloud: Boolean(res.ok) };
  } catch {
    return { ok: localOk, syncedCloud: false };
  }
}

export async function loadParkFromCloud(
  token: string | null,
  username?: string | null
): Promise<{ data: SaveData | null; fromCloud: boolean }> {
  if (token) {
    try {
      const res = await callSupabaseRpc<{ ok: boolean; saveData?: SaveData }>('park_load_game', {
        p_token: token,
      });
      if (res.ok && res.saveData) {
        saveParkToLocal(res.saveData, username);
        return { data: res.saveData, fromCloud: true };
      }
    } catch {
      // fall back to local cache
    }
  }
  return { data: loadParkFromLocal(username), fromCloud: false };
}
