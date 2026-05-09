import { describe, it, expect, vi } from 'vitest';
import { buildInvoiceData } from '../src/invoice';

describe('buildInvoiceData', () => {
  it('11月1日を基準に正しいデータを生成する', () => {
    const date = new Date(2025, 10, 15);
    const result = buildInvoiceData(date, 100000);
    expect(result.invoiceDate).toBe('2025年11月01日');
    expect(result.paymentDeadline).toBe('2026年02月01日');
    expect(result.invoiceNumber).toBe('20251101');
    expect(result.tabName).toBe('20251101');
    expect(result.pdfFileName).toBe('請求書_20251101.pdf');
    expect(result.unitPrice).toBe(100000);
  });

  it('12月は3ヶ月後が翌年3月になる', () => {
    const date = new Date(2025, 11, 1);
    const result = buildInvoiceData(date, 100000);
    expect(result.invoiceDate).toBe('2025年12月01日');
    expect(result.paymentDeadline).toBe('2026年03月01日');
    expect(result.invoiceNumber).toBe('20251201');
  });

  it('単価を環境変数から反映する', () => {
    const date = new Date(2025, 10, 1);
    const result = buildInvoiceData(date, 200000);
    expect(result.unitPrice).toBe(200000);
  });
});
