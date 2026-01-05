import { describe, it, expect, vi, beforeEach } from 'vitest';
import { learningPathApi, LearningPath } from '../learningPath.api';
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

describe('learningPathApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockLearningPath: LearningPath = {
    _id: '1',
    id: '1',
    title: 'Test Learning Path',
    description: 'Test Description',
    category: 'category-id',
    difficultyLevel: 'Beginner',
    durationWeeks: 4,
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('getLearningPaths', () => {
    it('should fetch learning paths successfully', async () => {
      const mockResponse: PaginatedResponse<LearningPath> = {
        success: true,
        message: 'Learning paths fetched',
        data: [mockLearningPath],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await learningPathApi.getLearningPaths({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/learning-paths', {
        params: { page: 1, limit: 10 },
      });
    });
  });

  describe('getLearningPathById', () => {
    it('should fetch learning path by ID successfully', async () => {
      const mockResponse: ApiResponse<LearningPath> = {
        success: true,
        message: 'Learning path fetched',
        data: mockLearningPath,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await learningPathApi.getLearningPathById('1');

      expect(result).toEqual(mockLearningPath);
      expect(apiClient.get).toHaveBeenCalledWith('/learning-paths/1');
    });
  });

  describe('createLearningPath', () => {
    it('should create learning path successfully', async () => {
      const createData = {
        title: 'New Learning Path',
        description: 'New Description',
        category: 'category-id',
        difficultyLevel: 'Intermediate',
        durationWeeks: 6,
      };

      const mockResponse: ApiResponse<LearningPath> = {
        success: true,
        message: 'Learning path created',
        data: { ...mockLearningPath, ...createData },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await learningPathApi.createLearningPath(createData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/learning-paths', createData);
    });
  });

  describe('updateLearningPath', () => {
    it('should update learning path successfully', async () => {
      const updateData = {
        title: 'Updated Learning Path',
      };

      const mockResponse: ApiResponse<LearningPath> = {
        success: true,
        message: 'Learning path updated',
        data: { ...mockLearningPath, ...updateData },
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockResponse });

      const result = await learningPathApi.updateLearningPath('1', updateData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.put).toHaveBeenCalledWith('/learning-paths/1', updateData);
    });
  });

  describe('deleteLearningPath', () => {
    it('should delete learning path successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
        message: 'Learning path deleted',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await learningPathApi.deleteLearningPath('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/learning-paths/1');
    });
  });
});

