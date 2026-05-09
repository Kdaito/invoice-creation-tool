import { describe, it, expect, vi } from 'vitest';
import { exportSheetAsPdf, savePdfToFolder } from '../src/drive';

describe('exportSheetAsPdf', () => {
  it('認証クライアントで正しいURLにリクエストしBufferを返す', async () => {
    const fakeArrayBuffer = new ArrayBuffer(8);
    const mockAuthClient = {
      request: vi.fn().mockResolvedValue({ data: fakeArrayBuffer }),
    };

    const result = await exportSheetAsPdf(mockAuthClient, 'spreadsheet-id', 999);

    expect(result).toBeInstanceOf(Buffer);
    expect(mockAuthClient.request).toHaveBeenCalledWith({
      url: 'https://docs.google.com/spreadsheets/d/spreadsheet-id/export?format=pdf&gid=999&portrait=true&fitw=true',
      responseType: 'arraybuffer',
    });
  });
});

describe('savePdfToFolder', () => {
  it('Drive APIでファイルを作成する', async () => {
    const mockDrive = {
      files: {
        create: vi.fn().mockResolvedValue({ data: { id: 'file-id' } }),
      },
    };
    const pdfBuffer = Buffer.from('fake-pdf');

    await savePdfToFolder(mockDrive as any, pdfBuffer, '請求書_20251101.pdf', 'folder-id');

    expect(mockDrive.files.create).toHaveBeenCalledWith(
      expect.objectContaining({
        requestBody: {
          name: '請求書_20251101.pdf',
          parents: ['folder-id'],
          mimeType: 'application/pdf',
        },
      }),
    );
  });
});
