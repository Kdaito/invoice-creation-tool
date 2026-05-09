import { gmail_v1 } from 'googleapis';

export async function sendSuccessEmail(
  gmail: gmail_v1.Gmail,
  to: string,
  from: string,
  invoiceDate: string,
  pdfFileName: string,
): Promise<void> {
  const subject = `[請求書自動作成] 完了 - ${invoiceDate}`;
  const body = `請求書の作成が完了しました。\n\nPDFファイル名: ${pdfFileName}\n請求日: ${invoiceDate}`;
  await sendEmail(gmail, to, from, subject, body);
}

export async function sendErrorEmail(
  gmail: gmail_v1.Gmail,
  to: string,
  from: string,
  invoiceDate: string,
  error: Error,
): Promise<void> {
  const subject = `[請求書自動作成] エラー - ${invoiceDate}`;
  const body = `請求書の作成中にエラーが発生しました。\n\nエラー: ${error.message}\n\nスタックトレース:\n${error.stack ?? ''}`;
  await sendEmail(gmail, to, from, subject, body);
}

async function sendEmail(
  gmail: gmail_v1.Gmail,
  to: string,
  from: string,
  subject: string,
  body: string,
): Promise<void> {
  const encodedSubject = `=?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`;
  const message = [
    `To: ${to}`,
    `From: ${from}`,
    `Subject: ${encodedSubject}`,
    'Content-Type: text/plain; charset=utf-8',
    '',
    body,
  ].join('\r\n');

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw: Buffer.from(message).toString('base64url') },
  });
}
