import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCategories, useCategory, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../useCategories';
import { categoryApi } from '../../api/category.api';
import { Category, CreateCategoryInput, UpdateCategoryInput } from '../../api/category.api';

// Mock the category API
vi.mock('../../api/category.api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useCategories hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  const mockCategory: Category = {
    _id: '1',
    id: '1',
    name: 'Technology',
    description: 'Tech courses',
    color: '#3b82f6',
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('useCategories', () => {
    it('should fetch categories successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Categories fetched',
        data: [mockCategory],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
      };

      vi.mocked(categoryApi.getCategories).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useCategories(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(categoryApi.getCategories).toHaveBeenCalledWith(undefined);
    });

    it('should fetch categories with filters', async () => {
      const filters = { isActive: true };
      const mockResponse = {
        success: true,
        message: 'Categories fetched',
        data: [mockCategory],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(categoryApi.getCategories).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useCategories(filters), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(categoryApi.getCategories).toHaveBeenCalledWith(filters);
    });
  });

  describe('useCategory', () => {
    it('should fetch category by ID', async () => {
      vi.mocked(categoryApi.getCategoryById).mockResolvedValue(mockCategory);

      const { result } = renderHook(() => useCategory('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockCategory);
      expect(categoryApi.getCategoryById).toHaveBeenCalledWith('1');
    });
  });

  describe('useCreateCategory', () => {
    it('should create category successfully', async () => {
      const newCategory: CreateCategoryInput = {
        name: 'New Category',
        color: '#3b82f6',
      };

      vi.mocked(categoryApi.createCategory).mockResolvedValue(mockCategory);

      const { result } = renderHook(() => useCreateCategory(), { wrapper });

      result.current.mutate(newCategory);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(categoryApi.createCategory).toHaveBeenCalledWith(newCategory);
    });
  });

  describe('useUpdateCategory', () => {
    it('should update category successfully', async () => {
      const updateData: UpdateCategoryInput = {
        name: 'Updated Category',
      };

      vi.mocked(categoryApi.updateCategory).mockResolvedValue({ ...mockCategory, ...updateData });

      const { result } = renderHook(() => useUpdateCategory(), { wrapper });

      result.current.mutate({ id: '1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(categoryApi.updateCategory).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('useDeleteCategory', () => {
    it('should delete category successfully', async () => {
      vi.mocked(categoryApi.deleteCategory).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteCategory(), { wrapper });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(categoryApi.deleteCategory).toHaveBeenCalledWith('1');
    });
  });
});

