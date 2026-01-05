import { describe, it, expect, vi, beforeEach } from 'vitest';
import { certificateApi, certificateTemplateApi, IssuedCertificate, CertificateTemplate, IssueCertificateInput } from '../certificate.api';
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

describe('certificateApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  describe('getCertificates', () => {
    it('should fetch certificates successfully', async () => {
      const mockResponse: PaginatedResponse<IssuedCertificate> = {
        success: true,
        message: 'Certificates fetched',
        data: [mockCertificate],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await certificateApi.getCertificates({ page: 1, limit: 10 });

      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/issued-certificates', {
        params: { page: 1, limit: 10 },
      });
    });
  });

  describe('getCertificateById', () => {
    it('should fetch certificate by ID successfully', async () => {
      const mockResponse: ApiResponse<IssuedCertificate> = {
        success: true,
        message: 'Certificate fetched',
        data: mockCertificate,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await certificateApi.getCertificateById('1');

      expect(result).toEqual(mockCertificate);
      expect(apiClient.get).toHaveBeenCalledWith('/issued-certificates/1');
    });
  });

  describe('verifyCertificate', () => {
    it('should verify certificate successfully', async () => {
      const mockResponse: ApiResponse<IssuedCertificate> = {
        success: true,
        message: 'Certificate verified',
        data: mockCertificate,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await certificateApi.verifyCertificate('CERT-001');

      expect(result).toEqual(mockCertificate);
      expect(apiClient.get).toHaveBeenCalledWith('/issued-certificates/verify/CERT-001');
    });
  });

  describe('issueCertificate', () => {
    it('should issue certificate successfully', async () => {
      const issueData: IssueCertificateInput = {
        learner: 'learner-id',
        course: 'course-id',
        template: 'template-id',
        completionDate: '2024-01-01',
      };

      const mockResponse: ApiResponse<IssuedCertificate> = {
        success: true,
        message: 'Certificate issued',
        data: mockCertificate,
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockResponse });

      const result = await certificateApi.issueCertificate(issueData);

      expect(result).toEqual(mockCertificate);
      expect(apiClient.post).toHaveBeenCalledWith('/issued-certificates', issueData);
    });
  });
});

describe('certificateTemplateApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockTemplate: CertificateTemplate = {
    _id: '1',
    id: '1',
    name: 'Default Template',
    description: 'Default certificate template',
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

  describe('getTemplates', () => {
    it('should fetch templates successfully', async () => {
      const mockResponse: ApiResponse<CertificateTemplate[]> = {
        success: true,
        message: 'Templates fetched',
        data: [mockTemplate],
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await certificateTemplateApi.getTemplates();

      expect(result).toEqual([mockTemplate]);
      expect(apiClient.get).toHaveBeenCalledWith('/certificate-templates');
    });
  });

  describe('getDefaultTemplate', () => {
    it('should fetch default template successfully', async () => {
      const mockResponse: ApiResponse<CertificateTemplate> = {
        success: true,
        message: 'Default template fetched',
        data: mockTemplate,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await certificateTemplateApi.getDefaultTemplate();

      expect(result).toEqual(mockTemplate);
      expect(apiClient.get).toHaveBeenCalledWith('/certificate-templates/default');
    });
  });
});

