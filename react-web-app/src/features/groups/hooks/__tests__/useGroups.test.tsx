import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGroups, useGroup, useCreateGroup, useUpdateGroup, useDeleteGroup } from '../useGroups';
import { groupApi } from '../../api/group.api';
import { Group, CreateGroupInput, UpdateGroupInput } from '../../api/group.api';

vi.mock('../../api/group.api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useGroups hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  const mockGroup: Group = {
    _id: '1',
    id: '1',
    name: 'Test Group',
    description: 'Test Description',
    members: ['user1', 'user2'],
    createdBy: 'admin-id',
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('useGroups', () => {
    it('should fetch groups successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Groups fetched',
        data: [mockGroup],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(groupApi.getGroups).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useGroups(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(groupApi.getGroups).toHaveBeenCalledWith(undefined);
    });
  });

  describe('useGroup', () => {
    it('should fetch group by ID', async () => {
      vi.mocked(groupApi.getGroupById).mockResolvedValue(mockGroup);

      const { result } = renderHook(() => useGroup('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockGroup);
      expect(groupApi.getGroupById).toHaveBeenCalledWith('1');
    });
  });

  describe('useCreateGroup', () => {
    it('should create group successfully', async () => {
      const newGroup: CreateGroupInput = {
        name: 'New Group',
        description: 'New Description',
      };

      vi.mocked(groupApi.createGroup).mockResolvedValue(mockGroup);

      const { result } = renderHook(() => useCreateGroup(), { wrapper });

      result.current.mutate(newGroup);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(groupApi.createGroup).toHaveBeenCalledWith(newGroup);
    });
  });

  describe('useUpdateGroup', () => {
    it('should update group successfully', async () => {
      const updateData: UpdateGroupInput = {
        name: 'Updated Group',
      };

      vi.mocked(groupApi.updateGroup).mockResolvedValue({ ...mockGroup, ...updateData });

      const { result } = renderHook(() => useUpdateGroup(), { wrapper });

      result.current.mutate({ id: '1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(groupApi.updateGroup).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('useDeleteGroup', () => {
    it('should delete group successfully', async () => {
      vi.mocked(groupApi.deleteGroup).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteGroup(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(groupApi.deleteGroup).toHaveBeenCalledWith('1');
    });
  });
});

