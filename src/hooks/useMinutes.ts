import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';

export function useMyActionItems() {
  return useQuery({
    queryKey: ['action-items', 'me'],
    queryFn: async () => {
      const { data } = await apiClient.get('/minutes/my-action-items');
      return data;
    }
  });
}

export function useUpdateActionItemStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ minuteId, actionItemId, status }: { minuteId: string, actionItemId: string, status: string }) => {
      const { data } = await apiClient.patch(`/minutes/${minuteId}/action-items/${actionItemId}`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['action-items', 'me'] });
    }
  });
}

export function useMinutesArchive(params?: { search?: string, avenue?: string, status?: string, page?: number, limit?: number }) {
  return useQuery({
    queryKey: ['minutes', 'archive', params],
    queryFn: async () => {
      const { data } = await apiClient.get('/minutes', { params });
      return data;
    }
  });
}
