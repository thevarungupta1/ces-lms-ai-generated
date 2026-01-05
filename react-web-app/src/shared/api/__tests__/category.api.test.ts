import { describe, it, expect, vi, beforeEach } from 'vitest';
import { categoryApi, Category, CreateCategoryInput, UpdateCategoryInput } from '@/features/categories/api/category.api';
import apiClient from '../client';
import { ApiResponse, PaginatedResponse } from '../types';

// Mock the API client
vi.mock('../client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('categoryApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  describe('getCategories', () => {
    it('should fetch categories successfully', async () => {
      const mockResponse: PaginatedResponse<Category> = {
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

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await categoryApi.getCategories({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/categories', {
        params: { page: 1, limit: 10 },
      });
    });

    it('should throw error on failed fetch', async () => {
      const mockResponse: PaginatedResponse<Category> = {
        success: false,
        message: 'Failed to fetch',
        data: [],
        meta: {},
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(categoryApi.getCategories()).rejects.toThrow('Failed to fetch');
    });
  });

  describe('getCategoryById', () => {
    it('should fetch category by ID successfully', async () => {
      const mockResponse: ApiResponse<Category> = {
        success: true,
        message: 'Category fetched',
        data: mockCategory,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await categoryApi.getCategoryById('1');

      expect(result).toEqual(mockCategory);
      expect(apiClient.get).toHaveBeenCalledWith('/categories/1');
    });

    it('should throw error when category not found', async () => {
      const mockResponse: ApiResponse<Category> = {
        success: false,
        message: 'Category not found',
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      await expect(categoryApi.getCategoryById('999')).rejects.toThrow('Category not found');
    });
  });

  describe('createCategory', () => {
    it('should create category successfully', async () => {
      const createData: CreateCategoryInput = {
        name: 'New Category',
        color: '#3b82f6',
      };

      const mockResponse: ApiResponse<Category> = {
        success: true,
        message: 'Category created',
        data: { ...mockCategory, ...createData },
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await categoryApi.createCategory(createData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.post).toHaveBeenCalledWith('/categories', createData);
    });
  });

  describe('updateCategory', () => {
    it('should update category successfully', async () => {
      const updateData: UpdateCategoryInput = {
        name: 'Updated Category',
      };

      const mockResponse: ApiResponse<Category> = {
        success: true,
        message: 'Category updated',
        data: { ...mockCategory, ...updateData },
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockResponse });

      const result = await categoryApi.updateCategory('1', updateData);

      expect(result).toEqual(mockResponse.data);
      expect(apiClient.put).toHaveBeenCalledWith('/categories/1', updateData);
    });
  });

  describe('deleteCategory', () => {
    it('should delete category successfully', async () => {
      const mockResponse: ApiResponse<void> = {
        success: true,
        message: 'Category deleted',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await categoryApi.deleteCategory('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/categories/1');
    });

    it('should throw error on failed delete', async () => {
      const mockResponse: ApiResponse<void> = {
        success: false,
        message: 'Delete failed',
      };

      vi.mocked(apiClient.delete).mockResolvedValue({ data: mockResponse });

      await expect(categoryApi.deleteCategory('1')).rejects.toThrow('Delete failed');
    });
  });
});

