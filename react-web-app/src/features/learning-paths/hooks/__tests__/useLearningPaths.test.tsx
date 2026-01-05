import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLearningPaths, useLearningPath } from '../useLearningPaths';
import { learningPathApi } from '../../api/learningPath.api';
import { LearningPath } from '../../api/learningPath.api';

vi.mock('../../api/learningPath.api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useLearningPaths hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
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

  describe('useLearningPaths', () => {
    it('should fetch learning paths successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Learning paths fetched',
        data: [mockLearningPath],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(learningPathApi.getLearningPaths).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useLearningPaths(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(learningPathApi.getLearningPaths).toHaveBeenCalledWith(undefined);
    });

    it('should fetch learning paths with filters', async () => {
      const filters = { isActive: true };
      const mockResponse = {
        success: true,
        message: 'Learning paths fetched',
        data: [mockLearningPath],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(learningPathApi.getLearningPaths).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useLearningPaths(filters), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(learningPathApi.getLearningPaths).toHaveBeenCalledWith(filters);
    });
  });

  describe('useLearningPath', () => {
    it('should fetch learning path by ID', async () => {
      vi.mocked(learningPathApi.getLearningPathById).mockResolvedValue(mockLearningPath);

      const { result } = renderHook(() => useLearningPath('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockLearningPath);
      expect(learningPathApi.getLearningPathById).toHaveBeenCalledWith('1');
    });

    it('should not fetch when ID is empty', () => {
      const { result } = renderHook(() => useLearningPath(''), { wrapper });

      expect(result.current.isFetching).toBe(false);
      expect(learningPathApi.getLearningPathById).not.toHaveBeenCalled();
    });
  });
});

