import { UserAccount } from '../types.js';
import { callSupabaseRpc } from './SupabaseClient.js';

const TOKEN_KEY = 'grand_park_sb_token_v1';

export interface CloudAccountInfo {
  username: string;
  role: 'admin' | 'player';
  createdAt: string;
  hasSave?: boolean;
}

interface AuthRpcResponse {
  ok: boolean;
  token?: string;
  username?: string;
  role?: 'admin' | 'player';
  createdAt?: string;
  reason?: string;
}

export class AuthService {
  getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private setToken(token: string | null): void {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore storage quota errors
    }
  }

  async restoreSession(): Promise<UserAccount | null> {
    const token = this.getToken();
    if (!token) return null;
    try {
      const res = await callSupabaseRpc<AuthRpcResponse>('park_me', { p_token: token });
      if (!res.ok || !res.username || !res.role) {
        this.setToken(null);
        return null;
      }
      return {
        username: res.username,
        password: '',
        role: res.role,
        createdAt: res.createdAt ?? '',
      };
    } catch {
      return null;
    }
  }

  async login(
    usernameRaw: string,
    password: string
  ): Promise<{ ok: boolean; user?: UserAccount; reason?: string }> {
    const username = usernameRaw.trim().toLowerCase();
    if (!username || !password) {
      return { ok: false, reason: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' };
    }
    try {
      const res = await callSupabaseRpc<AuthRpcResponse>('park_login', {
        p_username: username,
        p_password: password,
      });
      if (!res.ok || !res.token || !res.username || !res.role) {
        return { ok: false, reason: res.reason ?? 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
      }
      this.setToken(res.token);
      return {
        ok: true,
        user: {
          username: res.username,
          password: '',
          role: res.role,
          createdAt: '',
        },
      };
    } catch {
      return { ok: false, reason: 'เชื่อมต่อฐานข้อมูล Supabase ไม่สำเร็จ กรุณาลองใหม่' };
    }
  }

  async register(
    usernameRaw: string,
    password: string
  ): Promise<{ ok: boolean; user?: UserAccount; reason?: string }> {
    const username = usernameRaw.trim().toLowerCase();
    if (username.length < 2 || username.length > 20) {
      return { ok: false, reason: 'ชื่อผู้ใช้ต้องมีความยาว 2–20 ตัวอักษร' };
    }
    if (password.length < 3) {
      return { ok: false, reason: 'รหัสผ่านต้องมีอย่างน้อย 3 ตัวอักษร' };
    }
    try {
      const res = await callSupabaseRpc<AuthRpcResponse>('park_register', {
        p_username: username,
        p_password: password,
      });
      if (!res.ok || !res.token || !res.username || !res.role) {
        return { ok: false, reason: res.reason ?? 'สมัครสมาชิกไม่สำเร็จ' };
      }
      this.setToken(res.token);
      return {
        ok: true,
        user: {
          username: res.username,
          password: '',
          role: res.role,
          createdAt: '',
        },
      };
    } catch {
      return { ok: false, reason: 'เชื่อมต่อฐานข้อมูล Supabase ไม่สำเร็จ กรุณาลองใหม่' };
    }
  }

  async logout(): Promise<void> {
    const token = this.getToken();
    this.setToken(null);
    if (!token) return;
    try {
      await callSupabaseRpc('park_logout', { p_token: token });
    } catch {
      // ignore network errors on logout
    }
  }

  async listAccounts(): Promise<CloudAccountInfo[]> {
    const token = this.getToken();
    if (!token) return [];
    try {
      const res = await callSupabaseRpc<{ ok: boolean; accounts?: CloudAccountInfo[] }>(
        'park_admin_list_accounts',
        { p_token: token }
      );
      return res.ok && Array.isArray(res.accounts) ? res.accounts : [];
    } catch {
      return [];
    }
  }

  async deletePlayerAccount(username: string): Promise<{ ok: boolean; reason?: string }> {
    const token = this.getToken();
    if (!token) return { ok: false, reason: 'ไม่มีสิทธิ์' };
    try {
      const res = await callSupabaseRpc<{ ok: boolean; reason?: string }>(
        'park_admin_delete_account',
        { p_token: token, p_target_username: username }
      );
      return res;
    } catch {
      return { ok: false, reason: 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ' };
    }
  }
}
