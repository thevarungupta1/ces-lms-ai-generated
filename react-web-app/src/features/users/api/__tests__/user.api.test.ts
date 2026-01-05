import { describe, it, expect, vi, beforeEach } from 'vitest';
import { userApi, User, CreateUserInput, UpdateUserInput } from '../user.api';
import apiClient from '@/shared/api/client';
import { ApiResponse, PaginatedResponse } from '@/shared/api/types';

// Mock the API client
vi.mock('@/shared/api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('userApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockUser: User = {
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

  describe('getUsers', () => {
    it('should fetch users successfully', async () => {
      const mockResponse: PaginatedResponse<User> = {
        success: true,
        message: 'Users fetched',
        data: [mockUser],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await userApi.getUsers({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/users', {
        params: { page: 1, limit: 10 },
      });
    });

    it('should throw error on failed fetch', async () => {
      const mockResponse: PaginatedResponse<User> = {
        success: false,
        message: 'Failed to fetch',
        data: [],
        meta: {},
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(userApi.getUsers()).rejects.toThrow('Failed to fetch');
    });
  });

  describe('getUserById', () => {
    it('should fetch user by ID successfully', async () => {
      const mockResponse: ApiResponse<User> = {
        success: true,
        message: 'User fetched',
        data: mockUser,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await userApi.getUserById('1');

      expect(result).toEqual(mockUser);
      expect(apiClient.get).toHaveBeenCalledWith('/users/1');
    });
  });

  describe('createUser', () => {
    it('should create user successfully', async () => {
      const createData: CreateUserInput = {
        name: 'New User',
        email: 'new@example.com',
        password: 'password123',
        role: 'learner',
        department: 'Engineering',
      };

      const mockResponse: ApiResponse<User> = {
        success: true,
        message: 'User created',
        data: { ...mockUser, ...createData, id: '2' },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await userApi.createUser(createData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/users', createData);
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const updateData: UpdateUserInput = {
        name: 'Updated User',
        department: 'Marketing',
      };

      const mockResponse: ApiResponse<User> = {
        success: true,
        message: 'User updated',
        data: { ...mockUser, ...updateData },
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockResponse });

      const result = await userApi.updateUser('1', updateData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.put).toHaveBeenCalledWith('/users/1', updateData);
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
        message: 'User deleted',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await userApi.deleteUser('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/users/1');
    });
  });
});

