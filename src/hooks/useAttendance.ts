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

// The current user's own personal identity QR token — used to generate/download
// a QR code that organizers scan to mark this member's attendance.
export function useMyQrToken() {
  return useQuery({
    queryKey: ['attendance', 'my-qr'],
    queryFn: async () => {
      const res = await apiClient.get('/attendance/my-qr');
      return res.data as { token: string };
    },
    staleTime: Infinity,
  });
}

// Organizer-side: scan a member's personal QR to mark their attendance for an event.
export function useScanMemberQr() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, qrToken }: { eventId: string; qrToken: string }) => {
      const res = await apiClient.post('/attendance/scan', { eventId, qrToken });
      return res.data;
    },
    onSuccess: (_, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ['attendance', 'event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['attendance', 'summary'] });
    }
  });
}
