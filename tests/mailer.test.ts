import { describe, it, expect, vi } from 'vitest';
import { sendSuccessEmail, sendErrorEmail } from '../src/mailer';

describe('sendSuccessEmail', () => {
  it('成功メールを送信する', async () => {
    const mockGmail = {
      users: {
        messages: {
          send: vi.fn().mockResolvedValue({}),
        },
      },
    };

    await sendSuccessEmail(
      mockGmail as any,
      'notify@example.com',
      'sender@gmail.com',
      '2025年11月01日',
      '請求書_20251101.pdf',
    );

    expect(mockGmail.users.messages.send).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'me',
        requestBody: expect.objectContaining({ raw: expect.any(String) }),
      }),
    );

    const rawBase64 = mockGmail.users.messages.send.mock.calls[0][0].requestBody.raw;
    const decoded = Buffer.from(rawBase64, 'base64url').toString();
    expect(decoded).toContain('To: notify@example.com');
    expect(decoded).toContain('完了');
    expect(decoded).toContain('請求書_20251101.pdf');
  });
});

describe('sendErrorEmail', () => {
  it('エラーメールを送信する', async () => {
    const mockGmail = {
      users: {
        messages: {
          send: vi.fn().mockResolvedValue({}),
        },
      },
    };
    const error = new Error('Sheets API failed');

    await sendErrorEmail(
      mockGmail as any,
      'notify@example.com',
      'sender@gmail.com',
      '2025年11月01日',
      error,
    );

    const rawBase64 = mockGmail.users.messages.send.mock.calls[0][0].requestBody.raw;
    const decoded = Buffer.from(rawBase64, 'base64url').toString();
    expect(decoded).toContain('エラー');
    expect(decoded).toContain('Sheets API failed');
  });
});
