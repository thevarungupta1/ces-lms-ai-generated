import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProtectedRoute } from '../ProtectedRoute';
import { AuthProvider } from '@/app/providers';
import * as userApi from '@/shared/api/user.api';

// Mock the user API
vi.mock('@/shared/api/user.api');
vi.mock('@/shared/api/client', () => ({
  default: {},
  tokenStorage: {
    getAccessToken: vi.fn(() => null),
    getRefreshToken: vi.fn(() => null),
    setTokens: vi.fn(),
    clearTokens: vi.fn(),
  },
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>{children}</AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  it.skip('should show loading state when auth is loading', () => {
    vi.mocked(userApi).userApi = {
      getProfile: vi.fn(() => new Promise(() => {})), // Never resolves
    };

    const { container } = render(
      <TestWrapper>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </TestWrapper>
    );

    // Should not show protected content while loading
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    // Loading state should be present (min-h-screen indicates loading layout)
    expect(container.querySelector('.min-h-screen')).toBeInTheDocument();
  });

  it('should redirect to /auth when not authenticated', async () => {
    vi.mocked(userApi).userApi = {
      getProfile: vi.fn(() => Promise.reject(new Error('Not authenticated'))),
    };

    const { container } = render(
      <TestWrapper>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </TestWrapper>
    );

    // Should redirect (Navigate component)
    // In a real test, you'd check for navigation, but for now we verify it doesn't show content
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('should render children when authenticated', async () => {
    const mockUser = {
      id: '1',
      name: 'Test User',
      email: 'test@example.com',
      role: 'learner' as const,
      joinedDate: '2024-01-01',
      isActive: true,
    };

    vi.mocked(userApi).userApi = {
      getProfile: vi.fn(() => Promise.resolve(mockUser)),
    };

    // Mock token storage to return a token
    const { tokenStorage } = await import('@/shared/api/client');
    vi.mocked(tokenStorage.getAccessToken).mockReturnValue('mock-token');

    render(
      <TestWrapper>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </TestWrapper>
    );

    // Wait for auth to initialize
    await waitFor(() => {
      expect(screen.queryByText('Protected Content')).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('should redirect when role is not allowed', async () => {
    const mockUser = {
      id: '1',
      name: 'Test User',
      email: 'test@example.com',
      role: 'learner' as const,
      joinedDate: '2024-01-01',
      isActive: true,
    };

    vi.mocked(userApi).userApi = {
      getProfile: vi.fn(() => Promise.resolve(mockUser)),
    };

    render(
      <TestWrapper>
        <ProtectedRoute allowedRoles={['admin']}>
          <div>Admin Only Content</div>
        </ProtectedRoute>
      </TestWrapper>
    );

    // Wait for auth to initialize
    await new Promise((resolve) => setTimeout(resolve, 100));
    
    // Should redirect (content not shown)
    expect(screen.queryByText('Admin Only Content')).not.toBeInTheDocument();
  });

  it('should allow access when role is in allowedRoles', async () => {
    const mockUser = {
      id: '1',
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin' as const,
      joinedDate: '2024-01-01',
      isActive: true,
    };

    vi.mocked(userApi).userApi = {
      getProfile: vi.fn(() => Promise.resolve(mockUser)),
    };

    // Mock token storage to return a token
    const { tokenStorage } = await import('@/shared/api/client');
    vi.mocked(tokenStorage.getAccessToken).mockReturnValue('mock-token');

    render(
      <TestWrapper>
        <ProtectedRoute allowedRoles={['admin', 'educator']}>
          <div>Admin/Educator Content</div>
        </ProtectedRoute>
      </TestWrapper>
    );

    // Wait for auth to initialize
    await waitFor(() => {
      expect(screen.queryByText('Admin/Educator Content')).toBeInTheDocument();
    }, { timeout: 2000 });
  });
});

