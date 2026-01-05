import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCertificates, useCertificate, useIssueCertificate, useCertificateTemplates, useDefaultCertificateTemplate } from '../useCertificates';
import { certificateApi, certificateTemplateApi } from '../../api/certificate.api';
import { IssuedCertificate, IssueCertificateInput, CertificateTemplate } from '../../api/certificate.api';

vi.mock('../../api/certificate.api', () => ({
  certificateApi: {
    getCertificates: vi.fn(),
    getCertificateById: vi.fn(),
    issueCertificate: vi.fn(),
  },
  certificateTemplateApi: {
    getTemplates: vi.fn(),
    getDefaultTemplate: vi.fn(),
  },
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('useCertificates hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  const mockCertificate: IssuedCertificate = {
    _id: '1',
    id: '1',
    certificateNumber: 'CERT-001',
    learner: 'learner-id',
    course: 'course-id',
    template: 'template-id',
    completionDate: '2024-01-01',
    issuedAt: '2024-01-01',
    issuedBy: 'admin-id',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };

  describe('useCertificates', () => {
    it('should fetch certificates successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Certificates fetched',
        data: [mockCertificate],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(certificateApi.getCertificates).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useCertificates(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(certificateApi.getCertificates).toHaveBeenCalledWith(undefined);
    });
  });

  describe('useCertificate', () => {
    it('should fetch certificate by ID', async () => {
      vi.mocked(certificateApi.getCertificateById).mockResolvedValue(mockCertificate);

      const { result } = renderHook(() => useCertificate('1'), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockCertificate);
      expect(certificateApi.getCertificateById).toHaveBeenCalledWith('1');
    });
  });

  describe('useCertificateTemplates', () => {
    it('should fetch certificate templates successfully', async () => {
      const mockTemplate: CertificateTemplate = {
        _id: '1',
        id: '1',
        name: 'Default Template',
        backgroundColor: '#ffffff',
        borderColor: '#000000',
        textColor: '#000000',
        accentColor: '#3b82f6',
        signatureTitle: 'Director',
        signatureName: 'John Doe',
        isActive: true,
        isDefault: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      vi.mocked(certificateTemplateApi.getTemplates).mockResolvedValue([mockTemplate]);

      const { result } = renderHook(() => useCertificateTemplates(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual([mockTemplate]);
      expect(certificateTemplateApi.getTemplates).toHaveBeenCalled();
    });
  });

  describe('useDefaultCertificateTemplate', () => {
    it('should fetch default certificate template successfully', async () => {
      const mockTemplate: CertificateTemplate = {
        _id: '1',
        id: '1',
        name: 'Default Template',
        backgroundColor: '#ffffff',
        borderColor: '#000000',
        textColor: '#000000',
        accentColor: '#3b82f6',
        signatureTitle: 'Director',
        signatureName: 'John Doe',
        isActive: true,
        isDefault: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      vi.mocked(certificateTemplateApi.getDefaultTemplate).mockResolvedValue(mockTemplate);

      const { result } = renderHook(() => useDefaultCertificateTemplate(), { wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockTemplate);
      expect(certificateTemplateApi.getDefaultTemplate).toHaveBeenCalled();
    });
  });

  describe('useIssueCertificate', () => {
    it('should issue certificate successfully', async () => {
      const issueData: IssueCertificateInput = {
        learner: 'learner-id',
        course: 'course-id',
        template: 'template-id',
        completionDate: '2024-01-01',
      };

      vi.mocked(certificateApi.issueCertificate).mockResolvedValue(mockCertificate);

      const { result } = renderHook(() => useIssueCertificate(), { wrapper });

      result.current.mutate(issueData);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(certificateApi.issueCertificate).toHaveBeenCalledWith(issueData);
    });
  });
});

