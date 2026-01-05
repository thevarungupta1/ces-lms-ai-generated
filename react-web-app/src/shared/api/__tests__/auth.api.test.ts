import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authApi } from '../auth.api';
import apiClient from '../client';
import { ApiResponse, AuthResponse, RefreshTokenResponse } from '../types';

// Mock the API client
vi.mock('../client', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('authApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully', async () => {
      const mockResponse: ApiResponse<AuthResponse> = {
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: '1',
            name: 'Test User',
            email: 'test@example.com',
            role: 'learner',
            joinedDate: '2024-01-01',
          },
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
        },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await authApi.login({ email: 'test@example.com', password: 'password' });

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password',
      });
    });

    it('should throw error on failed login', async () => {
      const mockResponse: ApiResponse = {
        success: false,
        message: 'Invalid credentials',
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      await expect(
        authApi.login({ email: 'test@example.com', password: 'wrong' })
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('register', () => {
    it('should register successfully', async () => {
      const mockResponse: ApiResponse<AuthResponse> = {
        success: true,
        message: 'Registration successful',
        data: {
          user: {
            id: '1',
            name: 'New User',
            email: 'new@example.com',
            role: 'learner',
            joinedDate: '2024-01-01',
          },
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
        },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await authApi.register({
        name: 'New User',
        email: 'new@example.com',
        password: 'password',
        role: 'learner',
      });

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/auth/register', {
        name: 'New User',
        email: 'new@example.com',
        password: 'password',
        role: 'learner',
      });
    });

    it('should throw error on failed registration', async () => {
      const mockResponse: ApiResponse = {
        success: false,
        message: 'Email already exists',
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      await expect(
        authApi.register({
          name: 'User',
          email: 'existing@example.com',
          password: 'password',
        })
      ).rejects.toThrow('Email already exists');
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const mockResponse: ApiResponse<RefreshTokenResponse> = {
        success: true,
        message: 'Token refreshed',
        data: {
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await authApi.refreshToken({ refreshToken: 'old-refresh-token' });

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/auth/refresh-token', {
        refreshToken: 'old-refresh-token',
      });
    });

    it('should throw error on failed refresh', async () => {
      const mockResponse: ApiResponse = {
        success: false,
        message: 'Invalid refresh token',
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      await expect(
        authApi.refreshToken({ refreshToken: 'invalid-token' })
      ).rejects.toThrow('Invalid refresh token');
    });
  });
});

