import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadConfig } from '../src/config';

describe('loadConfig', () => {
  const validEnv = {
    SPREADSHEET_ID: 'sheet-id',
    TEMPLATE_SHEET_GID: '1039767096',
    PDF_FOLDER_ID: 'folder-id',
    UNIT_PRICE: '100000',
    NOTIFICATION_EMAIL: 'test@example.com',
    GMAIL_CLIENT_ID: 'client-id',
    GMAIL_CLIENT_SECRET: 'client-secret',
    GMAIL_REFRESH_TOKEN: 'refresh-token',
    GMAIL_USER: 'user@gmail.com',
  };

  beforeEach(() => {
    Object.entries(validEnv).forEach(([k, v]) => (process.env[k] = v));
  });

  afterEach(() => {
    Object.keys(validEnv).forEach((k) => delete process.env[k]);
  });

  it('すべての環境変数が設定されている場合にConfigを返す', () => {
    const config = loadConfig();
    expect(config.spreadsheetId).toBe('sheet-id');
    expect(config.templateSheetGid).toBe(1039767096);
    expect(config.unitPrice).toBe(100000);
    expect(config.gmailUser).toBe('user@gmail.com');
  });

  it('必須の環境変数が未設定の場合にエラーをスローする', () => {
    delete process.env.SPREADSHEET_ID;
    expect(() => loadConfig()).toThrow('Missing required env var: SPREADSHEET_ID');
  });
});
