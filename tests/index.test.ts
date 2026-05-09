import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from '@google-cloud/functions-framework';

vi.mock('../src/config', () => ({
  loadConfig: vi.fn().mockReturnValue({
    spreadsheetId: 'sheet-id',
    templateSheetGid: 1039767096,
    pdfFolderId: 'folder-id',
    unitPrice: 100000,
    notificationEmail: 'notify@example.com',
    gmailClientId: 'client-id',
    gmailClientSecret: 'client-secret',
    gmailRefreshToken: 'refresh-token',
    gmailUser: 'sender@gmail.com',
  }),
}));

vi.mock('../src/sheets', () => ({
  copyTemplateSheet: vi.fn().mockResolvedValue(999),
  updateInvoiceCells: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../src/drive', () => ({
  exportSheetAsPdf: vi.fn().mockResolvedValue(Buffer.from('pdf')),
  savePdfToFolder: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../src/mailer', () => ({
  sendSuccessEmail: vi.fn().mockResolvedValue(undefined),
  sendErrorEmail: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('googleapis', () => ({
  google: {
    auth: {
      GoogleAuth: vi.fn().mockImplementation(function () {
        return {
          getClient: vi.fn().mockResolvedValue({
            request: vi.fn().mockResolvedValue({ data: new ArrayBuffer(8) }),
          }),
        };
      }),
      OAuth2: vi.fn().mockImplementation(function () {
        return { setCredentials: vi.fn() };
      }),
    },
    sheets: vi.fn().mockReturnValue({}),
    drive: vi.fn().mockReturnValue({}),
    gmail: vi.fn().mockReturnValue({}),
  },
}));

describe('createInvoice', () => {
  let mockReq: Partial<Request>;
  let mockRes: { status: vi.Mock; json: vi.Mock };

  beforeEach(() => {
    mockReq = {};
    mockRes = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    vi.clearAllMocks();
  });

  it('成功時に200を返す', async () => {
    const { createInvoice } = await import('../src/index');
    await createInvoice(mockReq as Request, mockRes as unknown as Response);
    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  it('エラー発生時に500を返しエラーメールを送信する', async () => {
    const { copyTemplateSheet } = await import('../src/sheets');
    (copyTemplateSheet as vi.Mock).mockRejectedValueOnce(new Error('Sheets API failed'));

    const { createInvoice } = await import('../src/index');
    await createInvoice(mockReq as Request, mockRes as unknown as Response);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    const { sendErrorEmail } = await import('../src/mailer');
    expect(sendErrorEmail).toHaveBeenCalled();
  });
});
