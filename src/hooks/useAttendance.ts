import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';

export function useMyAttendance() {
  return useQuery({
    queryKey: ['attendance', 'me'],
    queryFn: async () => {
      const res = await apiClient.get('/attendance/my-attendance');
      return res.data;
    }
  });
}

export function useAttendanceSummary() {
  return useQuery({
    queryKey: ['attendance', 'summary'],
    queryFn: async () => {
      const res = await apiClient.get('/attendance/summary');
      return res.data;
    }
  });
}

export function useEventAttendance(eventId: string) {
  return useQuery({
    queryKey: ['attendance', 'event', eventId],
    queryFn: async () => {
      const res = await apiClient.get(`/attendance/event/${eventId}`);
      return res.data;
    },
    enabled: !!eventId
  });
}

export function useManualCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, userId }: { eventId: string; userId: string }) => {
      const res = await apiClient.post('/attendance/manual-check-in', { eventId, userId });
      return res.data;
    },
    onSuccess: (_, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ['attendance', 'event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['attendance', 'summary'] });
    }
  });
}
