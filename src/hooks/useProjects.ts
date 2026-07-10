import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';

export interface Project {
  _id: string;
  title: string;
  description: string;
  avenue: string;
  leads: any[];
  committeeMembers: any[];
  budget: { estimated: number; actual: number };
  budgetProposalUrl?: string;
  startDate?: string;
  endDate?: string;
  targetBeneficiaries?: string;
  sponsors: { name: string; contactInfo: string }[];
  externalLinks: { label: string; url: string }[];
  status: 'proposed' | 'approved' | 'ongoing' | 'completed' | 'reported' | 'rejected' | 'cancelled';
  statusHistory: any[];
  createdAt: string;
}

export function useProjects(query: { page?: number; limit?: number; avenue?: string; status?: string; search?: string } = {}) {
  return useQuery({
    queryKey: ['projects', query],
    queryFn: async () => {
      const res = await apiClient.get('/projects', { params: query });
      return res.data;
    }
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const res = await apiClient.get(`/projects/${id}`);
      return res.data as Project;
    },
    enabled: !!id
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Project>) => {
      const res = await apiClient.post('/projects', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Project> }) => {
      const res = await apiClient.put(`/projects/${id}`, data);
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    }
  });
}

export function useUpdateProjectStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, comments }: { id: string; status: string; comments?: string }) => {
      const res = await apiClient.patch(`/projects/${id}/status`, { status, comments });
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    }
  });
}

// Accept a proposal — officer-only (President / Vice President / Secretary / Treasurer).
// A proposed-budget attachment link is mandatory; supply it here if the proposal lacks one.
export function useApproveProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, budgetProposalUrl, comments }: { id: string; budgetProposalUrl?: string; comments?: string }) => {
      const res = await apiClient.patch(`/projects/${id}/approve`, { budgetProposalUrl, comments });
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    }
  });
}

// Reject a proposal — same officer-only restriction as approval.
export function useRejectProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, comments }: { id: string; comments?: string }) => {
      const res = await apiClient.patch(`/projects/${id}/reject`, { comments });
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', id] });
    }
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.delete(`/projects/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });
}
