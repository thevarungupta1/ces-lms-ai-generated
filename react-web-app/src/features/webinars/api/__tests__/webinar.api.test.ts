import { describe, it, expect, vi, beforeEach } from 'vitest';
import { webinarApi, Webinar, CreateWebinarInput, UpdateWebinarInput } from '../webinar.api';
import apiClient from '@/shared/api/client';
import { ApiResponse, PaginatedResponse } from '@/shared/api/types';

vi.mock('@/shared/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('webinarApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  describe('getWebinars', () => {
    it('should fetch webinars successfully', async () => {
      const mockResponse: PaginatedResponse<Webinar> = {
        success: true,
        message: 'Webinars fetched',
        data: [mockWebinar],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await webinarApi.getWebinars({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/webinars', {
        params: { page: 1, limit: 10 },
      });
    });

    it('should throw error on failed fetch', async () => {
      const mockResponse: PaginatedResponse<Webinar> = {
        success: false,
        message: 'Failed to fetch',
        data: [],
        meta: {},
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(webinarApi.getWebinars()).rejects.toThrow('Failed to fetch');
    });
  });

  describe('getUpcomingWebinars', () => {
    it('should fetch upcoming webinars successfully', async () => {
      const mockResponse: ApiResponse<Webinar[]> = {
        success: true,
        message: 'Upcoming webinars fetched',
        data: [mockWebinar],
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await webinarApi.getUpcomingWebinars();

      expect(result).toEqual([mockWebinar]);
      expect(apiClient.get).toHaveBeenCalledWith('/webinars/upcoming');
    });
  });

  describe('getWebinarById', () => {
    it('should fetch webinar by ID successfully', async () => {
      const mockResponse: ApiResponse<Webinar> = {
        success: true,
        message: 'Webinar fetched',
        data: mockWebinar,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await webinarApi.getWebinarById('1');

      expect(result).toEqual(mockWebinar);
      expect(apiClient.get).toHaveBeenCalledWith('/webinars/1');
    });
  });

  describe('createWebinar', () => {
    it('should create webinar successfully', async () => {
      const createData: CreateWebinarInput = {
        title: 'New Webinar',
        host: 'host-id',
        scheduledDate: '2024-12-31',
        startTime: '10:00',
      };

      const mockResponse: ApiResponse<Webinar> = {
        success: true,
        message: 'Webinar created',
        data: { ...mockWebinar, ...createData },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await webinarApi.createWebinar(createData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/webinars', createData);
    });
  });

  describe('updateWebinar', () => {
    it('should update webinar successfully', async () => {
      const updateData: UpdateWebinarInput = {
        title: 'Updated Webinar',
      };

      const mockResponse: ApiResponse<Webinar> = {
        success: true,
        message: 'Webinar updated',
        data: { ...mockWebinar, ...updateData },
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockResponse });

      const result = await webinarApi.updateWebinar('1', updateData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.put).toHaveBeenCalledWith('/webinars/1', updateData);
    });
  });

  describe('deleteWebinar', () => {
    it('should delete webinar successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
        message: 'Webinar deleted',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await webinarApi.deleteWebinar('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/webinars/1');
    });
  });
});

