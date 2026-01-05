import { describe, it, expect, vi, beforeEach } from 'vitest';
import { courseApi, Course, CreateCourseInput, UpdateCourseInput } from '../course.api';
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

describe('courseApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  describe('getCourses', () => {
    it('should fetch courses successfully', async () => {
      const mockResponse: PaginatedResponse<Course> = {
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

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await courseApi.getCourses({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/courses', {
        params: { page: 1, limit: 10 },
      });
    });

    it('should throw error on failed fetch', async () => {
      const mockResponse: PaginatedResponse<Course> = {
        success: false,
        message: 'Failed to fetch',
        data: [],
        meta: {},
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(courseApi.getCourses()).rejects.toThrow('Failed to fetch');
    });
  });

  describe('getCourseById', () => {
    it('should fetch course by ID successfully', async () => {
      const mockResponse: ApiResponse<Course> = {
        success: true,
        message: 'Course fetched',
        data: mockCourse,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await courseApi.getCourseById('1');

      expect(result).toEqual(mockCourse);
      expect(apiClient.get).toHaveBeenCalledWith('/courses/1');
    });

    it('should throw error when course not found', async () => {
      const mockResponse: ApiResponse<Course> = {
        success: false,
        message: 'Course not found',
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(courseApi.getCourseById('999')).rejects.toThrow('Course not found');
    });
  });

  describe('createCourse', () => {
    it('should create course successfully', async () => {
      const createData: CreateCourseInput = {
        title: 'New Course',
        description: 'New Description',
        educator: 'educator-id',
        duration: '5 hours',
        level: 'Intermediate',
        category: 'category-id',
      };

      const mockResponse: ApiResponse<Course> = {
        success: true,
        message: 'Course created',
        data: { ...mockCourse, ...createData },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await courseApi.createCourse(createData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/courses', createData);
    });
  });

  describe('updateCourse', () => {
    it('should update course successfully', async () => {
      const updateData: UpdateCourseInput = {
        title: 'Updated Course',
      };

      const mockResponse: ApiResponse<Course> = {
        success: true,
        message: 'Course updated',
        data: { ...mockCourse, ...updateData },
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockResponse });

      const result = await courseApi.updateCourse('1', updateData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.put).toHaveBeenCalledWith('/courses/1', updateData);
    });
  });

  describe('deleteCourse', () => {
    it('should delete course successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
        message: 'Course deleted',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await courseApi.deleteCourse('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/courses/1');
    });

    it('should throw error on failed delete', async () => {
      const mockResponse: ApiResponse<void> = {
        success: false,
        message: 'Delete failed',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await expect(courseApi.deleteCourse('1')).rejects.toThrow('Delete failed');
    });
  });
});

