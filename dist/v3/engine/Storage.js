import { callSupabaseRpc } from './SupabaseClient.js';
const DEFAULT_KEY = 'grand_park_world_tour_save_v3';
const LEGACY_KEY = 'pixel_park_tycoon_save_v1';
function keyForUser(username) {
    return username ? `grand_park_save_user_${username}` : DEFAULT_KEY;
}
export function saveParkToLocal(data, username) {
    try {
        localStorage.setItem(keyForUser(username), JSON.stringify(data));
        return true;
    }
    catch {
        return false;
    }
}
export function loadParkFromLocal(username) {
    try {
        const primary = localStorage.getItem(keyForUser(username));
        const raw = primary ?? (!username ? localStorage.getItem(LEGACY_KEY) : null);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        if (!parsed ||
            (parsed.version !== 1 && parsed.version !== 2 && parsed.version !== 3) ||
            !Array.isArray(parsed.buildings)) {
            return null;
        }
        return parsed;
    }
    catch {
        return null;
    }
}
export async function saveParkToCloud(token, data, username) {
    // Always keep local backup
    const localOk = saveParkToLocal(data, username);
    if (!token) {
        return { ok: localOk, syncedCloud: false };
    }
    try {
        const res = await callSupabaseRpc('park_save_game', {
            p_token: token,
            p_save_data: data,
        });
        return { ok: res.ok || localOk, syncedCloud: Boolean(res.ok) };
    }
    catch {
        return { ok: localOk, syncedCloud: false };
    }
}
export async function loadParkFromCloud(token, username) {
    if (token) {
        try {
            const res = await callSupabaseRpc('park_load_game', {
                p_token: token,
            });
            if (res.ok && res.saveData) {
                saveParkToLocal(res.saveData, username);
                return { data: res.saveData, fromCloud: true };
            }
        }
        catch {
            // fall back to local cache
        }
    }
    return { data: loadParkFromLocal(username), fromCloud: false };
}
