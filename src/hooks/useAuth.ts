import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import type { User } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

// ========== Login ==========
interface LoginPayload {
  email: string;
  password: string;
}

interface LoginResponse {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  avenue?: string;
  role: any;
  accessToken: string;
  refreshToken: string;
}

export function useLogin() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const res = await apiClient.post<LoginResponse>('/auth/login', payload);
      return res.data;
    },
    onSuccess: (data) => {
      const user: User = {
        _id: data._id,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        status: data.status,
        avenue: data.avenue,
        role: data.role,
      };
      login(user, data.accessToken, data.refreshToken);
      navigate('/dashboard');
    },
  });
}

// ========== Register ==========
interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  sliitIndex: string;
  faculty: string;
  batchYear: number;
  contactNumber: string;
}

export function useRegister() {
  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const res = await apiClient.post('/auth/register', payload);
      return res.data;
    },
  });
}

// ========== Get Current User ==========
export function useCurrentUser() {
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);

  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const res = await apiClient.get('/auth/me');
      const userData: User = res.data;
      setUser(userData);
      return userData;
    },
    enabled: !!token,
    staleTime: 10 * 60 * 1000, // 10 min
  });
}

// ========== Forgot Password ==========
export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => {
      const res = await apiClient.post('/auth/forgot-password', { email });
      return res.data;
    },
  });
}

// ========== Reset Password ==========
export function useResetPassword() {
  return useMutation({
    mutationFn: async (payload: { token: string; password: string }) => {
      const res = await apiClient.post('/auth/reset-password', payload);
      return res.data;
    },
  });
}

// ========== Logout ==========
export function useLogout() {
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        await apiClient.post('/auth/logout');
      } catch {
        // Even if the API call fails, still clear local state
      }
    },
    onSettled: () => {
      logout();
      queryClient.clear();
    },
  });
}

// ========== Users (for admin) ==========
interface UsersQuery {
  page?: number;
  limit?: number;
  status?: string;
  avenue?: string;
  search?: string;
}

export function useUsers(query: UsersQuery = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ['users', query],
    queryFn: async () => {
      const res = await apiClient.get('/users', { params: query });
      return res.data;
    },
    enabled: options.enabled ?? true,
  });
}

export function usePendingUsers() {
  return useQuery({
    queryKey: ['users', 'pending'],
    queryFn: async () => {
      const res = await apiClient.get('/users/pending');
      return res.data;
    },
  });
}

export function useApproveUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, roleId, avenue }: { id: string; roleId: string; avenue?: string }) => {
      const res = await apiClient.patch(`/users/${id}/approve`, { roleId, avenue });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

export function useRejectUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.patch(`/users/${id}/reject`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

// ========== Update own profile ==========
export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  return useMutation({
    mutationFn: async (payload: { firstName?: string; lastName?: string; contactNumber?: string }) => {
      const res = await apiClient.patch('/users/me', payload);
      return res.data as User;
    },
    onSuccess: (user) => {
      setUser(user);
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

// ========== Change own password ==========
export function useChangeMyPassword() {
  return useMutation({
    mutationFn: async (payload: { currentPassword: string; newPassword: string }) => {
      const res = await apiClient.patch('/users/me/password', payload);
      return res.data;
    },
  });
}

export function useRoles() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const res = await apiClient.get('/users/roles');
      return res.data;
    },
    staleTime: 30 * 60 * 1000, // Roles rarely change
  });
}
