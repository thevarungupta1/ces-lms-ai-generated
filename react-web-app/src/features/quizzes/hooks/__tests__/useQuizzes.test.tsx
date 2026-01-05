import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useQuizzes, useQuiz, useCreateQuiz, useUpdateQuiz, useDeleteQuiz } from '../useQuizzes';
import { quizApi } from '../../api/quiz.api';
import { Quiz, CreateQuizInput, UpdateQuizInput } from '../../api/quiz.api';

// Mock the quiz API
vi.mock('../../api/quiz.api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useQuizzes hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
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

  describe('useQuizzes', () => {
    it('should fetch quizzes successfully', async () => {
      const mockResponse = {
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

      vi.mocked(quizApi.getQuizzes).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useQuizzes(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(quizApi.getQuizzes).toHaveBeenCalledWith(undefined);
    });
  });

  describe('useQuiz', () => {
    it('should fetch quiz by ID', async () => {
      vi.mocked(quizApi.getQuizById).mockResolvedValue(mockQuiz);

      const { result } = renderHook(() => useQuiz('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockQuiz);
      expect(quizApi.getQuizById).toHaveBeenCalledWith('1');
    });
  });

  describe('useCreateQuiz', () => {
    it('should create quiz successfully', async () => {
      const newQuiz: CreateQuizInput = {
        title: 'New Quiz',
        course: 'course-id',
        duration: 20,
        totalQuestions: 5,
        passingScore: 60,
        questions: mockQuiz.questions,
      };

      vi.mocked(quizApi.createQuiz).mockResolvedValue(mockQuiz);

      const { result } = renderHook(() => useCreateQuiz(), { wrapper });

      result.current.mutate(newQuiz);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(quizApi.createQuiz).toHaveBeenCalledWith(newQuiz);
    });
  });

  describe('useUpdateQuiz', () => {
    it('should update quiz successfully', async () => {
      const updateData: UpdateQuizInput = {
        title: 'Updated Quiz',
      };

      vi.mocked(quizApi.updateQuiz).mockResolvedValue({ ...mockQuiz, ...updateData });

      const { result } = renderHook(() => useUpdateQuiz(), { wrapper });

      result.current.mutate({ id: '1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(quizApi.updateQuiz).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('useDeleteQuiz', () => {
    it('should delete quiz successfully', async () => {
      vi.mocked(quizApi.deleteQuiz).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteQuiz(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(quizApi.deleteQuiz).toHaveBeenCalledWith('1');
    });
  });
});

