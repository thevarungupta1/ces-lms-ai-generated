import { describe, it, expect, vi, beforeEach } from 'vitest';
import { quizApi, Quiz, CreateQuizInput, UpdateQuizInput } from '../quiz.api';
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

describe('quizApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockQuiz: Quiz = {
    _id: '1',
    id: '1',
    title: 'Test Quiz',
    course: 'course-id',
    duration: 30,
    totalQuestions: 10,
    passingScore: 70,
    attempts: 3,
    createdBy: 'educator-id',
    questions: [
      {
        question: 'What is React?',
        options: ['Library', 'Framework', 'Language', 'Tool'],
        correctAnswer: 0,
      },
    ],
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('getQuizzes', () => {
    it('should fetch quizzes successfully', async () => {
      const mockResponse: PaginatedResponse<Quiz> = {
        success: true,
        message: 'Quizzes fetched',
        data: [mockQuiz],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await quizApi.getQuizzes({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/quizzes', {
        params: { page: 1, limit: 10 },
      });
    });
  });

  describe('getQuizById', () => {
    it('should fetch quiz by ID successfully', async () => {
      const mockResponse: ApiResponse<Quiz> = {
        success: true,
        message: 'Quiz fetched',
        data: mockQuiz,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await quizApi.getQuizById('1');

      expect(result).toEqual(mockQuiz);
      expect(apiClient.get).toHaveBeenCalledWith('/quizzes/1');
    });
  });

  describe('getQuizzesByCourse', () => {
    it('should fetch quizzes by course ID successfully', async () => {
      const mockResponse: ApiResponse<Quiz[]> = {
        success: true,
        message: 'Quizzes fetched',
        data: [mockQuiz],
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await quizApi.getQuizzesByCourse('course-id');

      expect(result).toEqual([mockQuiz]);
      expect(apiClient.get).toHaveBeenCalledWith('/quizzes/course/course-id');
    });
  });

  describe('createQuiz', () => {
    it('should create quiz successfully', async () => {
      const createData: CreateQuizInput = {
        title: 'New Quiz',
        course: 'course-id',
        duration: 20,
        totalQuestions: 5,
        passingScore: 60,
        questions: mockQuiz.questions,
      };

      const mockResponse: ApiResponse<Quiz> = {
        success: true,
        message: 'Quiz created',
        data: { ...mockQuiz, ...createData },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await quizApi.createQuiz(createData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/quizzes', createData);
    });
  });

  describe('updateQuiz', () => {
    it('should update quiz successfully', async () => {
      const updateData: UpdateQuizInput = {
        title: 'Updated Quiz',
        duration: 45,
      };

      const mockResponse: ApiResponse<Quiz> = {
        success: true,
        message: 'Quiz updated',
        data: { ...mockQuiz, ...updateData },
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockResponse });

      const result = await quizApi.updateQuiz('1', updateData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.put).toHaveBeenCalledWith('/quizzes/1', updateData);
    });
  });

  describe('deleteQuiz', () => {
    it('should delete quiz successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
        message: 'Quiz deleted',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await quizApi.deleteQuiz('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/quizzes/1');
    });
  });
});

