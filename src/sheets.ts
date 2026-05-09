import { sheets_v4 } from 'googleapis';
import { InvoiceData } from './types';

async function deleteSheetIfExists(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  tabName: string,
): Promise<void> {
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
  const existing = spreadsheet.data.sheets?.find(s => s.properties?.title === tabName);
  if (existing?.properties?.sheetId != null) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ deleteSheet: { sheetId: existing.properties.sheetId } }],
      },
    });
  }
}

export async function copyTemplateSheet(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  templateGid: number,
  tabName: string,
): Promise<number> {
  await deleteSheetIfExists(sheets, spreadsheetId, tabName);

  const copyResponse = await sheets.spreadsheets.sheets.copyTo({
    spreadsheetId,
    sheetId: templateGid,
    requestBody: { destinationSpreadsheetId: spreadsheetId },
  });

  const newSheetId = copyResponse.data.sheetId!;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [{
        updateSheetProperties: {
          properties: { sheetId: newSheetId, title: tabName },
          fields: 'title',
        },
      }],
    },
  });

  return newSheetId;
}

export async function updateInvoiceCells(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  tabName: string,
  data: InvoiceData,
): Promise<void> {
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: {
      valueInputOption: 'RAW',
      data: [
        { range: `${tabName}!F1`, values: [[`請求日：${data.invoiceDate}`]] },
        { range: `${tabName}!F2`, values: [[`お支払い期限：${data.paymentDeadline}`]] },
        { range: `${tabName}!F3`, values: [[`請求番号：${data.invoiceNumber}`]] },
        { range: `${tabName}!A13`, values: [[`振込期日：${data.paymentDeadline}`]] },
        { range: `${tabName}!D22`, values: [[data.unitPrice]] },
      ],
    },
  });
}
