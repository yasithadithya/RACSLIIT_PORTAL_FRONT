import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';

export interface Event {
  _id: string;
  title: string;
  description?: string;
  type: 'meeting' | 'project_session' | 'social';
  linkedProjectId?: any;
  avenue?: string;
  startTime: string;
  endTime: string;
  location: string;
  recurringRule?: string;
  createdBy: any;
}

export function useEvents(query: { start?: string; end?: string; avenue?: string; type?: string } = {}) {
  return useQuery({
    queryKey: ['events', query],
    queryFn: async () => {
      const res = await apiClient.get('/events', { params: query });
      return res.data as Event[];
    }
  });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      const res = await apiClient.get(`/events/${id}`);
      return res.data as Event;
    },
    enabled: !!id
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Event>) => {
      const res = await apiClient.post('/events', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    }
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Event> }) => {
      const res = await apiClient.put(`/events/${id}`, data);
      return res.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['event', id] });
    }
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.delete(`/events/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    }
  });
}
