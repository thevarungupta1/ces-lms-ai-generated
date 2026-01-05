import { describe, it, expect, vi, beforeEach } from 'vitest';
import { groupApi, Group, CreateGroupInput, UpdateGroupInput } from '../group.api';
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

describe('groupApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  describe('getGroups', () => {
    it('should fetch groups successfully', async () => {
      const mockResponse: PaginatedResponse<Group> = {
        success: true,
        message: 'Groups fetched',
        data: [mockGroup],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await groupApi.getGroups({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/groups', {
        params: { page: 1, limit: 10 },
      });
    });
  });

  describe('getGroupById', () => {
    it('should fetch group by ID successfully', async () => {
      const mockResponse: ApiResponse<Group> = {
        success: true,
        message: 'Group fetched',
        data: mockGroup,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await groupApi.getGroupById('1');

      expect(result).toEqual(mockGroup);
      expect(apiClient.get).toHaveBeenCalledWith('/groups/1');
    });
  });

  describe('createGroup', () => {
    it('should create group successfully', async () => {
      const createData: CreateGroupInput = {
        name: 'New Group',
        description: 'New Description',
      };

      const mockResponse: ApiResponse<Group> = {
        success: true,
        message: 'Group created',
        data: { ...mockGroup, ...createData },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await groupApi.createGroup(createData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/groups', createData);
    });
  });

  describe('updateGroup', () => {
    it('should update group successfully', async () => {
      const updateData: UpdateGroupInput = {
        name: 'Updated Group',
      };

      const mockResponse: ApiResponse<Group> = {
        success: true,
        message: 'Group updated',
        data: { ...mockGroup, ...updateData },
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockResponse });

      const result = await groupApi.updateGroup('1', updateData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.put).toHaveBeenCalledWith('/groups/1', updateData);
    });
  });

  describe('deleteGroup', () => {
    it('should delete group successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
        message: 'Group deleted',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await groupApi.deleteGroup('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/groups/1');
    });
  });

  describe('addMember', () => {
    it('should add member to group successfully', async () => {
      const mockResponse: ApiResponse<Group> = {
        success: true,
        message: 'Member added',
        data: { ...mockGroup, members: [...mockGroup.members, 'user3'] },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await groupApi.addMember('1', 'user3');

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/groups/1/members/user3');
    });
  });

  describe('removeMember', () => {
    it('should remove member from group successfully', async () => {
      const mockResponse: ApiResponse<Group> = {
        success: true,
        message: 'Member removed',
        data: { ...mockGroup, members: ['user1'] },
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      const result = await groupApi.removeMember('1', 'user2');

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.delete).toHaveBeenCalledWith('/groups/1/members/user2');
    });
  });
});

