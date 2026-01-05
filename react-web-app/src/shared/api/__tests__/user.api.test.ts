import { describe, it, expect, vi, beforeEach } from 'vitest';
import { userApi, UserProfile } from '../user.api';
import apiClient from '../client';
import { ApiResponse } from '../types';

vi.mock('../client', () => ({
  default: {
    get: vi.fn(),
  },
}));

describe('userApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockProfile: UserProfile = {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'learner',
    department: 'Engineering',
    isActive: true,
    joinedDate: '2024-01-01',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('getProfile', () => {
    it('should fetch user profile successfully', async () => {
      const mockResponse: ApiResponse<UserProfile> = {
        success: true,
        message: 'Profile fetched',
        data: mockProfile,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await userApi.getProfile();

      expect(result).toEqual(mockProfile);
      expect(apiClient.get).toHaveBeenCalledWith('/users/profile');
    });

    it('should throw error when profile fetch fails', async () => {
      const mockResponse: ApiResponse<UserProfile> = {
        success: false,
        message: 'Failed to fetch profile',
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(userApi.getProfile()).rejects.toThrow('Failed to fetch profile');
    });
  });

  describe('getUserById', () => {
    it('should fetch user by ID successfully', async () => {
      const mockResponse: ApiResponse<UserProfile> = {
        success: true,
        message: 'User fetched',
        data: mockProfile,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await userApi.getUserById('1');

      expect(result).toEqual(mockProfile);
      expect(apiClient.get).toHaveBeenCalledWith('/users/1');
    });

    it('should throw error when user not found', async () => {
      const mockResponse: ApiResponse<UserProfile> = {
        success: false,
        message: 'User not found',
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(userApi.getUserById('999')).rejects.toThrow('User not found');
    });
  });
});

