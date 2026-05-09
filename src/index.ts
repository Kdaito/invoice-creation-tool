import { Request, Response } from '@google-cloud/functions-framework';
import { google } from 'googleapis';
import { loadConfig } from './config';
import { buildInvoiceData } from './invoice';
import { copyTemplateSheet, updateInvoiceCells } from './sheets';
import { exportSheetAsPdf, savePdfToFolder } from './drive';
import { sendSuccessEmail, sendErrorEmail } from './mailer';

export async function createInvoice(req: Request, res: Response): Promise<void> {
  const config = loadConfig();
  const invoiceData = buildInvoiceData(new Date(), config.unitPrice);

  const oauth2Client = new google.auth.OAuth2(config.googleClientId, config.googleClientSecret);
  oauth2Client.setCredentials({ refresh_token: config.googleRefreshToken });
  const sheets = google.sheets({ version: 'v4', auth: oauth2Client });
  const drive = google.drive({ version: 'v3', auth: oauth2Client });
  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

  try {
    const newSheetId = await copyTemplateSheet(sheets, config.spreadsheetId, config.templateSheetGid, invoiceData.tabName);
    await updateInvoiceCells(sheets, config.spreadsheetId, invoiceData.tabName, invoiceData);
    const pdfBuffer = await exportSheetAsPdf(oauth2Client, config.spreadsheetId, newSheetId);
    await savePdfToFolder(drive, pdfBuffer, invoiceData.pdfFileName, config.pdfFolderId);
    await sendSuccessEmail(gmail, config.notificationEmail, config.gmailUser, invoiceData.invoiceDate, invoiceData.pdfFileName);

    res.status(200).json({ success: true, pdfFileName: invoiceData.pdfFileName });
  } catch (error) {
    await sendErrorEmail(gmail, config.notificationEmail, config.gmailUser, invoiceData.invoiceDate, error as Error);
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}
