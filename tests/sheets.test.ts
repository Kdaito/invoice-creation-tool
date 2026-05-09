import { describe, it, expect, vi } from 'vitest';
import { copyTemplateSheet, updateInvoiceCells } from '../src/sheets';
import { InvoiceData } from '../src/types';

const mockInvoiceData: InvoiceData = {
  invoiceDate: '2025年11月01日',
  paymentDeadline: '2026年02月01日',
  invoiceNumber: '20251101',
  tabName: '20251101',
  pdfFileName: '請求書_20251101.pdf',
  unitPrice: 100000,
};

describe('copyTemplateSheet', () => {
  it('テンプレートをコピーして新しいsheetIdを返す', async () => {
    const mockSheets = {
      spreadsheets: {
        sheets: {
          copyTo: vi.fn().mockResolvedValue({ data: { sheetId: 999 } }),
        },
        batchUpdate: vi.fn().mockResolvedValue({}),
      },
    };

    const result = await copyTemplateSheet(mockSheets as any, 'spreadsheet-id', 1039767096, '20251101');

    expect(result).toBe(999);
    expect(mockSheets.spreadsheets.sheets.copyTo).toHaveBeenCalledWith({
      spreadsheetId: 'spreadsheet-id',
      sheetId: 1039767096,
      requestBody: { destinationSpreadsheetId: 'spreadsheet-id' },
    });
    expect(mockSheets.spreadsheets.batchUpdate).toHaveBeenCalledWith({
      spreadsheetId: 'spreadsheet-id',
      requestBody: {
        requests: [{
          updateSheetProperties: {
            properties: { sheetId: 999, title: '20251101' },
            fields: 'title',
          },
        }],
      },
    });
  });
});

describe('updateInvoiceCells', () => {
  it('必要なセルを正しい値で更新する', async () => {
    const mockSheets = {
      spreadsheets: {
        values: {
          batchUpdate: vi.fn().mockResolvedValue({}),
        },
      },
    };

    await updateInvoiceCells(mockSheets as any, 'spreadsheet-id', '20251101', mockInvoiceData);

    expect(mockSheets.spreadsheets.values.batchUpdate).toHaveBeenCalledWith({
      spreadsheetId: 'spreadsheet-id',
      requestBody: {
        valueInputOption: 'RAW',
        data: [
          { range: '20251101!F1', values: [['請求日：2025年11月01日']] },
          { range: '20251101!F2', values: [['お支払い期限：2026年02月01日']] },
          { range: '20251101!F3', values: [['請求番号：20251101']] },
          { range: '20251101!A13', values: [['振込期日：2026年02月01日']] },
          { range: '20251101!D22', values: [[100000]] },
        ],
      },
    });
  });
});
