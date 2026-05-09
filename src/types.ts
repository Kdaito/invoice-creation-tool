export interface InvoiceData {
  invoiceDate: string;
  paymentDeadline: string;
  invoiceNumber: string;
  tabName: string;
  pdfFileName: string;
  unitPrice: number;
}

export interface Config {
  spreadsheetId: string;
  templateSheetGid: number;
  pdfFolderId: string;
  unitPrice: number;
  notificationEmail: string;
  googleClientId: string;
  googleClientSecret: string;
  googleRefreshToken: string;
  gmailUser: string;
}
