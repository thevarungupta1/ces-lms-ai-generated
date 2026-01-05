import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCourses, useCourse, useCreateCourse, useUpdateCourse, useDeleteCourse } from '../useCourses';
import { courseApi } from '../../api/course.api';
import { Course, CreateCourseInput, UpdateCourseInput } from '../../api/course.api';

// Mock the course API
vi.mock('../../api/course.api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useCourses hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  const mockCourse: Course = {
    _id: '1',
    id: '1',
    title: 'Test Course',
    description: 'Test Description',
    educator: 'educator-id',
    duration: '10 hours',
    level: 'Beginner',
    enrolledCount: 0,
    category: 'category-id',
    status: 'active',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('useCourses', () => {
    it('should fetch courses successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Courses fetched',
        data: [mockCourse],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      };

      vi.mocked(courseApi.getCourses).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useCourses(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(courseApi.getCourses).toHaveBeenCalledWith(undefined);
    });

    it('should fetch courses with filters', async () => {
      const filters = { page: 1, limit: 10, status: 'active' as const };
      const mockResponse = {
        success: true,
        message: 'Courses fetched',
        data: [mockCourse],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(courseApi.getCourses).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useCourses(filters), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(courseApi.getCourses).toHaveBeenCalledWith(filters);
    });
  });

  describe('useCourse', () => {
    it('should fetch course by ID', async () => {
      vi.mocked(courseApi.getCourseById).mockResolvedValue(mockCourse);

      const { result } = renderHook(() => useCourse('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockCourse);
      expect(courseApi.getCourseById).toHaveBeenCalledWith('1');
    });

    it('should not fetch when ID is empty', () => {
      const { result } = renderHook(() => useCourse(''), { wrapper });

      expect(result.current.isFetching).toBe(false);
      expect(courseApi.getCourseById).not.toHaveBeenCalled();
    });
  });

  describe('useCreateCourse', () => {
    it('should create course successfully', async () => {
      const newCourse: CreateCourseInput = {
        title: 'New Course',
        description: 'New Description',
        educator: 'educator-id',
        duration: '5 hours',
        level: 'Intermediate',
        category: 'category-id',
      };

      vi.mocked(courseApi.createCourse).mockResolvedValue(mockCourse);

      const { result } = renderHook(() => useCreateCourse(), { wrapper });

      result.current.mutate(newCourse);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(courseApi.createCourse).toHaveBeenCalledWith(newCourse);
    });
  });

  describe('useUpdateCourse', () => {
    it('should update course successfully', async () => {
      const updateData: UpdateCourseInput = {
        title: 'Updated Course',
      };

      vi.mocked(courseApi.updateCourse).mockResolvedValue({ ...mockCourse, ...updateData });

      const { result } = renderHook(() => useUpdateCourse(), { wrapper });

      result.current.mutate({ id: '1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(courseApi.updateCourse).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('useDeleteCourse', () => {
    it('should delete course successfully', async () => {
      vi.mocked(courseApi.deleteCourse).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteCourse(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(courseApi.deleteCourse).toHaveBeenCalledWith('1');
    });
  });
});

