import { create } from 'zustand';

export interface RolePermission {
  resource: string;
  actions: string[];
  scope?: string;
}

export interface UserRole {
  _id: string;
  name: string;
  permissions: RolePermission[];
}

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  sliitIndex?: string;
  faculty?: string;
  batchYear?: number;
  contactNumber?: string;
  status: string;
  avenue?: string;
  profilePhotoUrl?: string;
  joinDate?: string;
  emailVerified?: boolean;
  role: UserRole | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  login: (userData: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  // Permission helpers
  hasPermission: (resource: string, action: string) => boolean;
  hasRole: (...roleNames: string[]) => boolean;
  isAdmin: () => boolean;
}

// Rehydrate user from localStorage on init
const getStoredUser = (): User | null => {
  try {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: getStoredUser(),
  token: localStorage.getItem('token') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,

  login: (user, accessToken, refreshToken) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, token: accessToken, refreshToken });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    set({ user: null, token: null, refreshToken: null });
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    set({ token: accessToken, refreshToken });
  },

  hasPermission: (resource: string, action: string) => {
    const { user } = get();
    if (!user?.role?.permissions) return false;

    return user.role.permissions.some(
      (p) =>
        (p.resource === 'all' && p.actions.includes('*')) ||
        (p.resource === resource && (p.actions.includes('*') || p.actions.includes(action)))
    );
  },

  hasRole: (...roleNames: string[]) => {
    const { user } = get();
    if (!user?.role?.name) return false;
    return roleNames.includes(user.role.name);
  },

  isAdmin: () => {
    const { user } = get();
    return user?.role?.name === 'Admin' || user?.role?.name === 'President';
  },
}));
