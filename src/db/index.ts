import Dexie, { Table } from 'dexie';
import { 
  CompanyProfile, 
  Employee, 
  Customer, 
  Product, 
  DocumentModel, 
  PrintSettings,
  BackupPayload 
} from '../types';

export class BillStationDB extends Dexie {
  company!: Table<CompanyProfile, string>;
  employees!: Table<Employee, string>;
  customers!: Table<Customer, string>;
  products!: Table<Product, string>;
  documents!: Table<DocumentModel, string>;
  printSettings!: Table<PrintSettings, string>;

  constructor() {
    super('BillStationDB');
    this.version(1).stores({
      company: 'id',
      employees: 'id, name, isDefaultSigner',
      customers: 'id, code, name, taxId',
      products: 'id, code, name',
      documents: 'id, docType, docNumber, issueDate, status, [docType+issueDate]',
      printSettings: 'id, docType',
    });
  }
}

export const db = new BillStationDB();

// Sample Initial Data
export const sampleCompany: CompanyProfile = {
  id: 'default_company',
  name: 'บริษัท บิลสเตชั่น ดิจิทัล โซลูชั่นส์ จำกัด',
  taxId: '0105565012345',
  branchType: 'head',
  branchCode: '00000',
  branchName: 'สำนักงานใหญ่',
  address: '88/19 อาคารสเตชั่น ทาวเวอร์ ชั้น 12 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110',
  tel: '02-123-4567, 089-999-8888',
  email: 'contact@billstation.example.com',
  website: 'https://billstation.app',
  bankAccounts: [
    {
      id: 'bank_1',
      bankName: 'ธนาคารกสิกรไทย (KBANK)',
      accountName: 'บจก. บิลสเตชั่น ดิจิทัล โซลูชั่นส์',
      accountNumber: '012-3-45678-9',
      branch: 'สาขาสุขุมวิท 21',
      promptPayNumber: '0105565012345',
      isDefault: true,
    },
    {
      id: 'bank_2',
      bankName: 'ธนาคารไทยพาณิชย์ (SCB)',
      accountName: 'บจก. บิลสเตชั่น ดิจิทัล โซลูชั่นส์',
      accountNumber: '987-6-54321-0',
      branch: 'สาขาคลองเตย',
      promptPayNumber: '0899998888',
      isDefault: false,
    }
  ],
  defaultTermsQT: '1. กำหนดยืนราคา 30 วัน นับจากวันที่ในใบเสนอราคา\n2. กำหนดส่งมอบงานภายใน 15-30 วันทำการหลังได้รับการสั่งซื้อ\n3. การชำระเงิน: มัดจำ 50% และชำระส่วนที่เหลือก่อนส่งมอบงาน',
  defaultTermsBL: 'กรุณาชำระเงินภายในกำหนดตามวันที่ระบุไว้ในใบวางบิล โดยโอนเงินเข้าบัญชีธนาคารข้างต้น',
  defaultTermsTI: 'สินค้า/บริการตามเอกสารนี้ถูกต้องครบถ้วนสมบูรณ์แล้ว',
  defaultTermsRC: 'ใบเสร็จรับเงินนี้จะสมบูรณ์ต่อเมื่อบริษัทได้รับเงินเรียบร้อยแล้ว (กรณีจ่ายด้วยเช็คจะต้องผ่านการเคลียริ่งจากธนาคารก่อน)',
  updatedAt: new Date().toISOString(),
};

export const sampleEmployees: Employee[] = [
  {
    id: 'emp_1',
    name: 'นายสมศักดิ์ พัฒนาการ',
    position: 'กรรมการผู้จัดการ (Managing Director)',
    department: 'บริหาร',
    tel: '081-234-5678',
    email: 'somsak@billstation.example.com',
    isDefaultSigner: true,
    // Sample high-quality SVG signature as Data URL
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100" width="300" height="100"><path d="M 20 60 Q 50 10 90 40 T 160 50 Q 200 80 230 30 T 280 60" fill="none" stroke="%231e3a8a" stroke-width="3" stroke-linecap="round"/><path d="M 40 70 L 260 70" fill="none" stroke="%231e3a8a" stroke-width="2" stroke-dasharray="4"/></svg>',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'emp_2',
    name: 'นางสาวกานดา สดใส',
    position: 'เจ้าหน้าที่ฝ่ายขายและบัญชี',
    department: 'การเงินและบัญชี',
    tel: '089-876-5432',
    email: 'kanda@billstation.example.com',
    isDefaultSigner: false,
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100" width="300" height="100"><path d="M 30 50 Q 80 20 120 60 Q 170 90 210 40 Q 250 10 270 70" fill="none" stroke="%230369a1" stroke-width="2.5" stroke-linecap="round"/></svg>',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export const sampleCustomers: Customer[] = [
  {
    id: 'cust_1',
    code: 'CUST-001',
    name: 'บริษัท สยามพาณิชย์การ อินเตอร์เนชั่นแนล จำกัด',
    taxId: '0105558098765',
    branchType: 'head',
    branchCode: '00000',
    branchName: 'สำนักงานใหญ่',
    address: '999/88 ถนนพระราม 9 แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพมหานคร 10310',
    tel: '02-789-0123',
    email: 'purchasing@siaminter.example.com',
    contactPerson: 'คุณวิชัย วาณิชย์กุล (ฝ่ายจัดซื้อ)',
    creditDays: 30,
    notes: 'ลูกค้าเกรด A วางบิลทุกวันพฤหัสบดีที่ 2 ของเดือน',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'cust_2',
    code: 'CUST-002',
    name: 'ห้างหุ้นส่วนจำกัด โชคดีการช่างและก่อสร้าง',
    taxId: '0103554011223',
    branchType: 'branch',
    branchCode: '00001',
    branchName: 'สาขาพัทยา',
    address: '123/45 หมู่ 5 ถนนพัทยา-นาเกลือ ตำบลนาเกลือ อำเภอบางละมุง จังหวัดชลบุรี 20150',
    tel: '038-123-456',
    email: 'chokdee.mech@example.com',
    contactPerson: 'คุณสมชาย ใจดี',
    creditDays: 15,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export const sampleProducts: Product[] = [
  {
    id: 'prod_1',
    code: 'SRV-001',
    name: 'บริการพัฒนาระบบคลาวด์แอปพลิเคชัน (Cloud System Development)',
    description: 'พัฒนาและติดตั้งระบบเว็บแอปพลิเคชัน รองรับ Responsive บนทุกอุปกรณ์ พร้อมระบบสำรองข้อมูลอัตโนมัติ',
    unit: 'ระบบ',
    unitPrice: 45000,
    vatType: 'include',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_2',
    code: 'SRV-002',
    name: 'บริการบำรุงรักษาระบบและสนับสนุนทางเทคนิครายปี (Yearly Maintenance & Support)',
    description: 'ดูแลอัปเดตระบบ ตรวจสอบความปลอดภัย และสำรองข้อมูลทุกสัปดาห์ ระยะเวลา 12 เดือน',
    unit: 'ปี',
    unitPrice: 18000,
    vatType: 'include',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_3',
    code: 'HW-001',
    name: 'เครื่องพิมพ์ Dot Matrix สำหรับกระดาษต่อเนื่อง (Tractor Feed Printer)',
    description: 'เครื่องพิมพ์ 24-Pin ความเร็วสูง รองรับการพิมพ์สำเนา 1 ต้นฉบับ + 3 สำเนา พอร์ต USB และ LAN',
    unit: 'เครื่อง',
    unitPrice: 12500,
    vatType: 'include',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod_4',
    code: 'MAT-001',
    name: 'กระดาษต่อเนื่อง 9 x 11 นิ้ว 3 ชั้น (1 กล่อง / 500 ชุด)',
    description: 'กระดาษคาร์บอนในตัว ชัดเจนทุกสำเนา สีขาว/เขียว/ชมพู',
    unit: 'กล่อง',
    unitPrice: 850,
    vatType: 'include',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export const defaultPrintSettings: PrintSettings[] = [
  {
    id: 'print_QT',
    docType: 'QT',
    paperSize: 'A4',
    isPreprintedForm: false,
    hideHeaderAndLogo: false,
    hideBorderLines: false,
    hideTableHeaders: false,
    hideFooterNotes: false,
    hideSignatures: false,
    offsetXmm: 0,
    offsetYmm: 0,
    fontSizePt: 10,
    rowHeightMm: 8,
    itemsPerPage: 8,
    showThaiBahtText: true,
    showPaymentQR: true,
    showBankDetails: true,
  },
  {
    id: 'print_BL',
    docType: 'BL',
    paperSize: 'A4',
    isPreprintedForm: false,
    hideHeaderAndLogo: false,
    hideBorderLines: false,
    hideTableHeaders: false,
    hideFooterNotes: false,
    hideSignatures: false,
    offsetXmm: 0,
    offsetYmm: 0,
    fontSizePt: 10,
    rowHeightMm: 8,
    itemsPerPage: 8,
    showThaiBahtText: true,
    showPaymentQR: true,
    showBankDetails: true,
  },
  {
    id: 'print_TI',
    docType: 'TI',
    paperSize: 'CONTINUOUS_9X11',
    isPreprintedForm: false,
    hideHeaderAndLogo: false,
    hideBorderLines: false,
    hideTableHeaders: false,
    hideFooterNotes: false,
    hideSignatures: false,
    offsetXmm: 0,
    offsetYmm: 0,
    fontSizePt: 10,
    rowHeightMm: 8.5,
    itemsPerPage: 8,
    showThaiBahtText: true,
    showPaymentQR: true,
    showBankDetails: true,
  },
  {
    id: 'print_RC',
    docType: 'RC',
    paperSize: 'A4',
    isPreprintedForm: false,
    hideHeaderAndLogo: false,
    hideBorderLines: false,
    hideTableHeaders: false,
    hideFooterNotes: false,
    hideSignatures: false,
    offsetXmm: 0,
    offsetYmm: 0,
    fontSizePt: 10,
    rowHeightMm: 8,
    itemsPerPage: 8,
    showThaiBahtText: true,
    showPaymentQR: true,
    showBankDetails: true,
  }
];

// Initialize database with default sample data if empty
export async function initializeDatabase(): Promise<void> {
  const companyCount = await db.company.count();
  if (companyCount === 0) {
    await db.company.put(sampleCompany);
    await db.employees.bulkPut(sampleEmployees);
    await db.customers.bulkPut(sampleCustomers);
    await db.products.bulkPut(sampleProducts);
    await db.printSettings.bulkPut(defaultPrintSettings);

    // Create a demo Quotation & Tax Invoice
    const demoItems = [
      {
        id: 'item_1',
        productId: 'prod_1',
        code: 'SRV-001',
        name: 'บริการพัฒนาระบบคลาวด์แอปพลิเคชัน (Cloud System Development)',
        description: 'พัฒนาระบบใบเสนอราคา/ใบกำกับภาษี รองรับเชื่อมต่อ OneDrive',
        quantity: 1,
        unit: 'ระบบ',
        unitPrice: 45000,
        discountType: 'percent' as const,
        discountValue: 0,
        total: 45000,
        isVatApplicable: true,
      },
      {
        id: 'item_2',
        productId: 'prod_2',
        code: 'SRV-002',
        name: 'บริการบำรุงรักษาระบบรายปี (Yearly Maintenance & Support)',
        description: 'แพ็กเกจดูแลและสำรองข้อมูล 12 เดือน',
        quantity: 1,
        unit: 'ปี',
        unitPrice: 18000,
        discountType: 'percent' as const,
        discountValue: 10, // 10% discount = 1800
        total: 16200,
        isVatApplicable: true,
      }
    ];

    const subtotal = 45000 + 16200; // 61200
    const vat = subtotal * 0.07; // 4284
    const totalWithVat = subtotal + vat; // 65484

    const demoQuotation: DocumentModel = {
      id: 'doc_demo_qt_1',
      docType: 'QT',
      docNumber: 'QT-202608-0001',
      issueDate: new Date().toISOString().split('T')[0],
      validUntilDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      customer: sampleCustomers[0],
      items: demoItems,
      subtotal: 63000,
      itemDiscountTotal: 1800,
      overallDiscountType: 'amount',
      overallDiscountValue: 0,
      overallDiscountAmount: 0,
      afterDiscountTotal: 61200,
      isVatEnabled: true,
      vatRate: 7,
      vatAmount: 4284,
      withholdingTaxEnabled: true,
      withholdingTaxRate: 3, // 3% of 61200 = 1836
      withholdingTaxAmount: 1836,
      grandTotal: 65484,
      thaiBahtText: 'หกหมื่นห้าพันสี่ร้อยแปดสิบสี่บาทถ้วน',
      notes: 'ขอขอบพระคุณที่ให้ความไว้วางใจในบริการของเรา',
      terms: sampleCompany.defaultTermsQT,
      issuerSigner: {
        employeeId: sampleEmployees[0].id,
        name: sampleEmployees[0].name,
        position: sampleEmployees[0].position,
        signatureUrl: sampleEmployees[0].signatureUrl,
        signDate: new Date().toISOString().split('T')[0],
      },
      status: 'approved',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.documents.put(demoQuotation);
  }
}

// Export Full Database as JSON Payload
export async function exportDatabaseBackup(): Promise<BackupPayload> {
  const company = (await db.company.get('default_company')) || sampleCompany;
  const employees = await db.employees.toArray();
  const customers = await db.customers.toArray();
  const products = await db.products.toArray();
  const documents = await db.documents.toArray();
  const printSettings = await db.printSettings.toArray();

  return {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    company,
    employees,
    customers,
    products,
    documents,
    printSettings,
  };
}

// Import JSON Payload into Database
export async function importDatabaseBackup(payload: BackupPayload): Promise<void> {
  if (!payload || !payload.company) {
    throw new Error('โครงสร้างไฟล์สำรองข้อมูลไม่ถูกต้อง (Invalid Backup Format)');
  }

  await db.transaction('rw', [db.company, db.employees, db.customers, db.products, db.documents, db.printSettings], async () => {
    if (payload.company) {
      await db.company.put(payload.company);
    }
    if (payload.employees && payload.employees.length > 0) {
      await db.employees.clear();
      await db.employees.bulkPut(payload.employees);
    }
    if (payload.customers && payload.customers.length > 0) {
      await db.customers.clear();
      await db.customers.bulkPut(payload.customers);
    }
    if (payload.products && payload.products.length > 0) {
      await db.products.clear();
      await db.products.bulkPut(payload.products);
    }
    if (payload.documents && payload.documents.length > 0) {
      await db.documents.clear();
      await db.documents.bulkPut(payload.documents);
    }
    if (payload.printSettings && payload.printSettings.length > 0) {
      await db.printSettings.clear();
      await db.printSettings.bulkPut(payload.printSettings);
    }
  });
}
