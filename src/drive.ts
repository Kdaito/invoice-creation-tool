import { drive_v3 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { Readable } from 'stream';

export async function exportSheetAsPdf(
  authClient: OAuth2Client,
  spreadsheetId: string,
  sheetId: number,
): Promise<Buffer> {
  const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=pdf&gid=${sheetId}&portrait=true&fitw=true&gridlines=false`;
  const response = await authClient.request<ArrayBuffer>({ url, responseType: 'arraybuffer' });
  return Buffer.from(response.data);
}

export async function savePdfToFolder(
  drive: drive_v3.Drive,
  pdfBuffer: Buffer,
  fileName: string,
  folderId: string,
): Promise<void> {
  await drive.files.create({
    supportsAllDrives: true,
    requestBody: {
      name: fileName,
      parents: [folderId],
      mimeType: 'application/pdf',
    },
    media: {
      mimeType: 'application/pdf',
      body: Readable.from(pdfBuffer),
    },
  });
}
