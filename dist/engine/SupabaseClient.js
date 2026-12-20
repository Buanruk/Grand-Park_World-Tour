// Supabase PostgREST RPC client for Grand Park: World Tour
// Uses only the public Publishable Key (safe for browser/GitHub Pages).
export const SUPABASE_URL = 'https://bjbrinoepewexximghcq.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_M76XvshbATL74xOC7GbwxQ_qvwH2b-X';
export async function callSupabaseRpc(fnName, params = {}) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify(params),
    });
    if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Supabase RPC ${fnName} failed (${res.status}): ${errText}`);
    }
    return (await res.json());
}
