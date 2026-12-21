import { LeaderboardEntry, SaveData } from '../types.js';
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
  username?: string | null,
  starRating = 1,
  guestCount = 0
): Promise<{ ok: boolean; syncedCloud: boolean }> {
  const localOk = saveParkToLocal(data, username);
  if (!token) {
    return { ok: localOk, syncedCloud: false };
  }
  try {
    const res = await callSupabaseRpc<{ ok: boolean }>('park_save_game', {
      p_token: token,
      p_save_data: data,
      p_star_rating: starRating,
      p_guest_count: guestCount,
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

export async function fetchLeaderboard(limit = 15): Promise<LeaderboardEntry[]> {
  try {
    const res = await callSupabaseRpc<{ ok: boolean; entries?: LeaderboardEntry[] }>(
      'park_leaderboard',
      { p_limit: limit }
    );
    return res.ok && Array.isArray(res.entries) ? res.entries : [];
  } catch {
    return [];
  }
}

export async function fetchVisitPark(
  targetUsername: string,
  viewerToken: string | null
): Promise<{
  ok: boolean;
  username?: string;
  starRating?: number;
  likesCount?: number;
  liked?: boolean;
  saveData?: SaveData;
  reason?: string;
}> {
  try {
    return await callSupabaseRpc('park_visit_park', {
      p_target_username: targetUsername,
      p_viewer_token: viewerToken,
    });
  } catch {
    return { ok: false, reason: 'เชื่อมต่อ Supabase ไม่สำเร็จ' };
  }
}

export async function toggleParkLike(
  token: string | null,
  targetUsername: string
): Promise<{ ok: boolean; liked?: boolean; likesCount?: number; reason?: string }> {
  if (!token) return { ok: false, reason: 'กรุณาเข้าสู่ระบบก่อนกดถูกใจ' };
  try {
    return await callSupabaseRpc('park_toggle_like', {
      p_token: token,
      p_target_username: targetUsername,
    });
  } catch {
    return { ok: false, reason: 'เชื่อมต่อ Supabase ไม่สำเร็จ' };
  }
}
