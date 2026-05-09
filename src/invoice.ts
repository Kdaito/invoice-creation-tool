import { InvoiceData } from './types';

export function buildInvoiceData(date: Date, unitPrice: number): InvoiceData {
  const invoiceDateObj = new Date(date.getFullYear(), date.getMonth(), 1);
  const paymentDeadlineObj = addMonths(invoiceDateObj, 3);

  return {
    invoiceDate: formatDateJapanese(invoiceDateObj),
    paymentDeadline: formatDateJapanese(paymentDeadlineObj),
    invoiceNumber: formatYYYYMMDD(invoiceDateObj),
    tabName: formatYYYYMMDD(invoiceDateObj),
    pdfFileName: `請求書_${formatYYYYMMDD(invoiceDateObj)}.pdf`,
    unitPrice,
  };
}

function formatDateJapanese(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
}

function formatYYYYMMDD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, date.getDate());
}
