import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUsers, useUser, useCreateUser, useUpdateUser, useDeleteUser } from '../useUsers';
import { userApi } from '../../api/user.api';
import { User, CreateUserInput, UpdateUserInput } from '../../api/user.api';

// Mock the user API
vi.mock('../../api/user.api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useUsers hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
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

  describe('useUsers', () => {
    it('should fetch users successfully', async () => {
      const mockResponse = {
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

      vi.mocked(userApi.getUsers).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useUsers(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(userApi.getUsers).toHaveBeenCalledWith(undefined);
    });

    it('should fetch users with filters', async () => {
      const filters = { role: 'learner' as const, page: 1, limit: 10 };
      const mockResponse = {
        success: true,
        message: 'Users fetched',
        data: [mockUser],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(userApi.getUsers).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useUsers(filters), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(userApi.getUsers).toHaveBeenCalledWith(filters);
    });
  });

  describe('useUser', () => {
    it('should fetch user by ID', async () => {
      vi.mocked(userApi.getUserById).mockResolvedValue(mockUser);

      const { result } = renderHook(() => useUser('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockUser);
      expect(userApi.getUserById).toHaveBeenCalledWith('1');
    });
  });

  describe('useCreateUser', () => {
    it('should create user successfully', async () => {
      const newUser: CreateUserInput = {
        name: 'New User',
        email: 'new@example.com',
        password: 'password123',
        role: 'learner',
      };

      vi.mocked(userApi.createUser).mockResolvedValue(mockUser);

      const { result } = renderHook(() => useCreateUser(), { wrapper });

      result.current.mutate(newUser);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(userApi.createUser).toHaveBeenCalledWith(newUser);
    });
  });

  describe('useUpdateUser', () => {
    it('should update user successfully', async () => {
      const updateData: UpdateUserInput = {
        name: 'Updated User',
      };

      vi.mocked(userApi.updateUser).mockResolvedValue({ ...mockUser, ...updateData });

      const { result } = renderHook(() => useUpdateUser(), { wrapper });

      result.current.mutate({ id: '1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(userApi.updateUser).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('useDeleteUser', () => {
    it('should delete user successfully', async () => {
      vi.mocked(userApi.deleteUser).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteUser(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(userApi.deleteUser).toHaveBeenCalledWith('1');
    });
  });
});

