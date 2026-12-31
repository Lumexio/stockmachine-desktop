import { defineStore } from 'pinia';
import { useSettingsStore } from './settings';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  account_type?: 'individual' | 'team';
  photo_url?: string | null;
  org_id: number | null;
  // false until the emailed code is entered; older servers omit it.
  email_verified?: boolean;
  // Date of the first "Buy the dev a coffee" payment; null or missing otherwise.
  supporter_since?: string | null;
  // Monday summary email; older servers omit it (treated as on).
  weekly_digest?: boolean;
  organization?: {
    id: number;
    name: string;
    plan_id: 'free' | 'pro' | 'max';
    account_type: 'individual' | 'team';
    // Set while the organisation is on its Pro trial (plan_id reads 'pro' until then).
    trial_ends_at?: string | null;
  } | null;
}

export interface Location {
  id: number;
  name: string;
  org_id: number;
}

export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isOfflineMode: boolean;
  pendingInviteCode: string | null;
  currentLocationId: number | null;
  locations: Location[];
  /** Account whose offline queue is on this computer; kept across logout so a re-login can still sync it. */
  queueOwnerId: number | null;
}

export const useAuthStore = defineStore('auth', {
  persist: true,
  state: (): AuthState => ({
    accessToken: null,
    refreshToken: null,
    user: null,
    isOfflineMode: true,
    pendingInviteCode: null,
    currentLocationId: null,
    locations: [],
    queueOwnerId: null,
  }),
  getters: {
    isAuthenticated: (state): boolean => !!state.accessToken && !!state.user,
  },
  actions: {
    setOfflineMode(status: boolean): void {
      this.isOfflineMode = status;
    },
    
    setPendingInviteCode(code: string | null): void {
      this.pendingInviteCode = code;
    },

    setCurrentLocationId(id: number | null): void {
      this.currentLocationId = id;
    },

    addLocalLocation(name: string): void {
      const newLoc = { id: Date.now() * -1, name, org_id: this.user?.org_id || 0 };
      this.locations.push(newLoc);
      this.currentLocationId = newLoc.id;
    },

    async fetchLocations(): Promise<void> {
      if (!this.accessToken || !this.user?.org_id) return;
      const { backendUrl } = useSettingsStore();
      try {
        const res = await this.authedFetch(`${backendUrl}/organizations/${this.user.org_id}/locations`);
        if (res.ok) {
          const json = await res.json();
          this.locations = json.data || [];
          // A stored location that is gone (deleted, or another account's) would make every inventory call 404.
          if (!this.locations.some((l) => l.id === this.currentLocationId)) {
            this.currentLocationId = this.locations[0]?.id ?? null;
          }
        }
      } catch (e) {
        console.error('Failed to fetch locations', e);
      }
    },

    /** fetch with the current access token, refreshing it once on 401: access tokens are short-lived. */
    async authedFetch(url: string, init: RequestInit = {}): Promise<Response> {
      const send = () =>
        fetch(url, {
          ...init,
          headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${this.accessToken}` },
        });
      const res = await send();
      if (res.status !== 401 || !this.refreshToken) return res;
      await this.refreshTokens();
      return send();
    },

    async fetchUser(): Promise<void> {
      if (!this.accessToken) return;
      const { backendUrl } = useSettingsStore();
      try {
        const res = await this.authedFetch(`${backendUrl}/auth/me`);
        if (res.ok) {
          const json = await res.json();
          if (json?.data) {
            this.user = json.data;
            await this.fetchLocations();
          }
        }
      } catch (e) {
        console.error('Failed to fetch current user', e);
      }
    },

    async login(email: string, password: string): Promise<void> {
      const { backendUrl } = useSettingsStore();
      const res = await fetch(`${backendUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(err.message || `HTTP ${res.status}`);
      }
      const { data } = (await res.json()) as {
        data: { access_token: string; refresh_token: string; user: User };
      };
      this.accessToken = data.access_token;
      this.refreshToken = data.refresh_token;
      this.user = data.user;
      this.isOfflineMode = false;
      await this.fetchUser();
      await this.processPendingInvite();
    },

    async register(dto: {
      name: string;
      email: string;
      password: string;
      org_name?: string;
    }): Promise<void> {
      const { backendUrl } = useSettingsStore();
      const res = await fetch(`${backendUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(err.message || `HTTP ${res.status}`);
      }
      const { data } = (await res.json()) as {
        data: { access_token: string; refresh_token: string; user: User };
      };
      this.accessToken = data.access_token;
      this.refreshToken = data.refresh_token;
      this.user = data.user;
      this.isOfflineMode = false;
      await this.fetchUser();
      await this.processPendingInvite();
    },

    async refreshTokens(): Promise<void> {
      const { backendUrl } = useSettingsStore();
      const res = await fetch(`${backendUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: this.refreshToken }),
      });
      if (!res.ok) {
        this.logout();
        throw new Error('Refresh failed');
      }
      const { data } = (await res.json()) as {
        data: { access_token: string };
      };
      this.accessToken = data.access_token;
    },

    logout(): void {
      this.accessToken = null;
      this.refreshToken = null;
      this.user = null;
      this.isOfflineMode = true;
      this.pendingInviteCode = null;
      // The next account must not inherit this one's location (its writes would land there).
      this.currentLocationId = null;
      this.locations = [];
    },

    async processPendingInvite(): Promise<void> {
      if (!this.pendingInviteCode || !this.accessToken) return;
      const { backendUrl } = useSettingsStore();
      try {
        const res = await this.authedFetch(`${backendUrl}/invitations/accept`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: this.pendingInviteCode }),
        });
        if (res.ok) {
          this.pendingInviteCode = null;
          // The token still names the old organisation; a refreshed token names the new one,
          // and the old organisation's location must not be kept.
          await this.refreshTokens();
          this.currentLocationId = null;
          this.locations = [];
          await this.fetchUser();
          await this.fetchLocations();
        } else {
          console.error('Failed to accept pending invite');
        }
      } catch (e) {
        console.error(e);
      }
    },
  },
});
