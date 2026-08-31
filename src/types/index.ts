// Data models and TypeScript types for BillStation

export type DocType = 'QT' | 'BL' | 'TI' | 'RC';

export interface BankAccount {
  id: string;
  bankName: string;
  bankCode?: string;
  accountName: string;
  accountNumber: string;
  branch?: string;
  promptPayNumber?: string;
  isDefault: boolean;
}

export interface CompanyProfile {
  id: string;
  name: string;
  taxId: string;
  branchType: 'head' | 'branch';
  branchCode?: string;
  branchName?: string;
  address: string;
  tel: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  stampUrl?: string;
  bankAccounts: BankAccount[];
  defaultTermsQT?: string;
  defaultTermsBL?: string;
  defaultTermsTI?: string;
  defaultTermsRC?: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  position: string;
  department?: string;
  tel?: string;
  email?: string;
  signatureUrl?: string; // Data URL or Image URL
  isDefaultSigner: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  taxId?: string;
  branchType: 'head' | 'branch';
  branchCode?: string;
  branchName?: string;
  address: string;
  tel?: string;
  email?: string;
  contactPerson?: string;
  creditDays?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  description?: string;
  unit: string;
  unitPrice: number;
  vatType: 'include' | 'exclude' | 'exempt';
  createdAt: string;
  updatedAt: string;
}

export interface DocumentItem {
  id: string;
  productId?: string;
  code?: string;
  name: string;
  description?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountType: 'percent' | 'amount';
  discountValue: number;
  total: number;
  isVatApplicable: boolean;
}

export type PaperSize = 
  | 'A4'
  | 'A5_LANDSCAPE'
  | 'A5_PORTRAIT'
  | 'LETTER'
  | 'CONTINUOUS_9X11'
  | 'CONTINUOUS_9X5_5'
  | 'CUSTOM';

export interface PrintSettings {
  id?: string;
  docType: DocType;
  paperSize: PaperSize;
  customWidthMm?: number;
  customHeightMm?: number;
  isPreprintedForm: boolean; // ถ้า true จะซ่อนเส้นและหัวบิลเพื่อพิมพ์ลงฟอร์มสำเร็จรูป
  hideHeaderAndLogo: boolean;
  hideBorderLines: boolean;
  hideTableHeaders: boolean;
  hideFooterNotes: boolean;
  hideSignatures: boolean;
  offsetXmm: number; // ชิฟต์แกน X (mm)
  offsetYmm: number; // ชิฟต์แกน Y (mm)
  fontSizePt: number; // ขนาดตัวอักษรหลัก (pt)
  rowHeightMm: number; // ความสูงบรรทัด (mm)
  itemsPerPage: number; // จำนวนบรรทัดสินค้าต่อหน้า
  showThaiBahtText: boolean;
  showPaymentQR: boolean;
  showBankDetails: boolean;
}

export interface DocumentSigner {
  employeeId?: string;
  name: string;
  position?: string;
  signatureUrl?: string;
  signDate?: string;
}

export interface DocumentPaymentInfo {
  method: 'bank_transfer' | 'cash' | 'cheque' | 'credit_card' | 'promptpay';
  bankAccountId?: string;
  chequeNumber?: string;
  chequeDate?: string;
  paymentDate?: string;
  paidAmount?: number;
  notes?: string;
}

export type DocumentStatus = 'draft' | 'pending' | 'approved' | 'paid' | 'void';

export interface DocumentModel {
  id: string;
  docType: DocType;
  docNumber: string;
  issueDate: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
  validUntilDate?: string; // YYYY-MM-DD
  referenceDocNumber?: string;
  referenceDocId?: string;
  
  // ข้อมูลลูกค้า snapshot
  customer: Customer;
  
  // รายการสินค้า
  items: DocumentItem[];
  
  // ยอดคำนวณ
  subtotal: number;
  itemDiscountTotal: number;
  overallDiscountType: 'percent' | 'amount';
  overallDiscountValue: number;
  overallDiscountAmount: number;
  afterDiscountTotal: number;
  
  // VAT & ภาษี
  isVatEnabled: boolean;
  vatRate: number; // e.g. 7
  vatAmount: number;
  
  // หัก ณ ที่จ่าย
  withholdingTaxEnabled: boolean;
  withholdingTaxRate: number; // 1, 3, 5%
  withholdingTaxAmount: number;
  
  grandTotal: number;
  thaiBahtText: string;
  
  // เงื่อนไขและหมายเหตุ
  notes?: string;
  terms?: string;
  
  // การชำระเงิน (สำหรับใบเสร็จ / ใบกำกับ)
  paymentInfo?: DocumentPaymentInfo;
  
  // ลายเซ็น
  issuerSigner?: DocumentSigner;
  approverSigner?: DocumentSigner;
  recipientSigner?: DocumentSigner;
  
  status: DocumentStatus;
  printSettings?: Partial<PrintSettings>;
  
  createdAt: string;
  updatedAt: string;
}

export interface BackupPayload {
  version: string;
  exportedAt: string;
  company: CompanyProfile;
  employees: Employee[];
  customers: Customer[];
  products: Product[];
  documents: DocumentModel[];
  printSettings: PrintSettings[];
}

export interface SyncState {
  isConnected: boolean;
  userEmail?: string;
  userName?: string;
  lastSyncedAt?: string;
  isSyncing: boolean;
  hasUnsavedChanges: boolean;
  error?: string;
}
