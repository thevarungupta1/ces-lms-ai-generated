import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useWebinars, useUpcomingWebinars, useWebinar, useCreateWebinar, useUpdateWebinar, useDeleteWebinar } from '../useWebinars';
import { webinarApi } from '../../api/webinar.api';
import { Webinar, CreateWebinarInput, UpdateWebinarInput } from '../../api/webinar.api';

vi.mock('../../api/webinar.api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useWebinars hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  const mockWebinar: Webinar = {
    _id: '1',
    id: '1',
    title: 'Test Webinar',
    description: 'Test Description',
    host: 'host-id',
    scheduledDate: '2024-12-31',
    startTime: '10:00',
    endTime: '11:00',
    timezone: 'UTC',
    status: 'published',
    registrationRequired: true,
    isRecorded: false,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('useWebinars', () => {
    it('should fetch webinars successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Webinars fetched',
        data: [mockWebinar],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(webinarApi.getWebinars).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useWebinars(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(webinarApi.getWebinars).toHaveBeenCalledWith(undefined);
    });
  });

  describe('useUpcomingWebinars', () => {
    it('should fetch upcoming webinars successfully', async () => {
      vi.mocked(webinarApi.getUpcomingWebinars).mockResolvedValue([mockWebinar]);

      const { result } = renderHook(() => useUpcomingWebinars(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual([mockWebinar]);
      expect(webinarApi.getUpcomingWebinars).toHaveBeenCalled();
    });
  });

  describe('useWebinar', () => {
    it('should fetch webinar by ID', async () => {
      vi.mocked(webinarApi.getWebinarById).mockResolvedValue(mockWebinar);

      const { result } = renderHook(() => useWebinar('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockWebinar);
      expect(webinarApi.getWebinarById).toHaveBeenCalledWith('1');
    });
  });

  describe('useCreateWebinar', () => {
    it('should create webinar successfully', async () => {
      const newWebinar: CreateWebinarInput = {
        title: 'New Webinar',
        host: 'host-id',
        scheduledDate: '2024-12-31',
        startTime: '10:00',
      };

      vi.mocked(webinarApi.createWebinar).mockResolvedValue(mockWebinar);

      const { result } = renderHook(() => useCreateWebinar(), { wrapper });

      result.current.mutate(newWebinar);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(webinarApi.createWebinar).toHaveBeenCalledWith(newWebinar);
    });
  });

  describe('useUpdateWebinar', () => {
    it('should update webinar successfully', async () => {
      const updateData: UpdateWebinarInput = {
        title: 'Updated Webinar',
      };

      vi.mocked(webinarApi.updateWebinar).mockResolvedValue({ ...mockWebinar, ...updateData });

      const { result } = renderHook(() => useUpdateWebinar(), { wrapper });

      result.current.mutate({ id: '1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(webinarApi.updateWebinar).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('useDeleteWebinar', () => {
    it('should delete webinar successfully', async () => {
      vi.mocked(webinarApi.deleteWebinar).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteWebinar(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(webinarApi.deleteWebinar).toHaveBeenCalledWith('1');
    });
  });
});

