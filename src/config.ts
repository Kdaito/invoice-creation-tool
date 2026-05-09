import { Config } from './types';

const REQUIRED_ENV_VARS = [
  'SPREADSHEET_ID',
  'TEMPLATE_SHEET_GID',
  'PDF_FOLDER_ID',
  'UNIT_PRICE',
  'NOTIFICATION_EMAIL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GOOGLE_REFRESH_TOKEN',
  'GMAIL_USER',
] as const;

export function loadConfig(): Config {
  for (const key of REQUIRED_ENV_VARS) {
    if (!process.env[key]) {
      throw new Error(`Missing required env var: ${key}`);
    }
  }

  return {
    spreadsheetId: process.env.SPREADSHEET_ID!,
    templateSheetGid: Number(process.env.TEMPLATE_SHEET_GID!),
    pdfFolderId: process.env.PDF_FOLDER_ID!,
    unitPrice: Number(process.env.UNIT_PRICE!),
    notificationEmail: process.env.NOTIFICATION_EMAIL!,
    googleClientId: process.env.GOOGLE_CLIENT_ID!,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    googleRefreshToken: process.env.GOOGLE_REFRESH_TOKEN!,
    gmailUser: process.env.GMAIL_USER!,
  };
}
