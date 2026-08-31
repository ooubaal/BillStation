import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { 
  DocType, 
  DocumentModel, 
  DocumentItem, 
  Customer, 
  Product, 
  Employee,
  DocumentSigner 
} from '../../types';
import { thaiBahtText } from '../../utils/thaiBahtText';
import { formatCurrency, getDocTypeName } from '../../utils/formatters';
import { CustomerModal } from '../customers/CustomerModal';
import { SignaturePadModal } from '../common/SignaturePadModal';
import { 
  Plus, 
  Trash2, 
  Save, 
  Printer, 
  ArrowLeft, 
  UserPlus, 
  PenTool, 
  CreditCard,
  Building,
  CheckCircle2,
  FileCheck2,
  Copy
} from 'lucide-react';

interface DocumentEditorProps {
  initialDocType?: DocType;
  documentToEdit?: DocumentModel | null;
  onBack: () => void;
  onSaved: (doc: DocumentModel, printImmediately?: boolean) => void;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  initialDocType = 'QT',
  documentToEdit,
  onBack,
  onSaved,
}) => {
  const docType = documentToEdit ? documentToEdit.docType : initialDocType;
  const docMeta = getDocTypeName(docType);

  const customers = useLiveQuery(() => db.customers.toArray(), []);
  const products = useLiveQuery(() => db.products.toArray(), []);
  const employees = useLiveQuery(() => db.employees.toArray(), []);
  const company = useLiveQuery(() => db.company.get('default_company'), []);

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isRecipientSignModalOpen, setIsRecipientSignModalOpen] = useState(false);

  // Form State
  const [docNumber, setDocNumber] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [validUntilDate, setValidUntilDate] = useState('');
  const [referenceDocNumber, setReferenceDocNumber] = useState('');
  const [referenceDocId, setReferenceDocId] = useState('');

  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [customerSnapshot, setCustomerSnapshot] = useState<Customer | null>(null);

  const [items, setItems] = useState<DocumentItem[]>([]);
  const [overallDiscountType, setOverallDiscountType] = useState<'percent' | 'amount'>('amount');
  const [overallDiscountValue, setOverallDiscountValue] = useState<number>(0);
  
  const [isVatEnabled, setIsVatEnabled] = useState(true);
  const [vatRate] = useState(7);

  const [withholdingTaxEnabled, setWithholdingTaxEnabled] = useState(false);
  const [withholdingTaxRate, setWithholdingTaxRate] = useState<number>(3);

  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('');

  const [status, setStatus] = useState<DocumentModel['status']>('draft');

  // Signers
  const [issuerEmployeeId, setIssuerEmployeeId] = useState<string>('');
  const [issuerSigner, setIssuerSigner] = useState<DocumentSigner | undefined>();
  const [recipientSigner, setRecipientSigner] = useState<DocumentSigner | undefined>();

  // Payment Info for Receipts / Invoices
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'cash' | 'cheque' | 'credit_card' | 'promptpay'>('bank_transfer');
  const [paymentBankId, setPaymentBankId] = useState<string>('');
  const [chequeNumber, setChequeNumber] = useState('');
  const [chequeDate, setChequeDate] = useState('');

  // Initial Load / Setup
  useEffect(() => {
    if (documentToEdit) {
      setDocNumber(documentToEdit.docNumber);
      setIssueDate(documentToEdit.issueDate);
      setDueDate(documentToEdit.dueDate || '');
      setValidUntilDate(documentToEdit.validUntilDate || '');
      setReferenceDocNumber(documentToEdit.referenceDocNumber || '');
      setReferenceDocId(documentToEdit.referenceDocId || '');
      setCustomerSnapshot(documentToEdit.customer);
      setSelectedCustomerId(documentToEdit.customer.id);
      setItems(documentToEdit.items);
      setOverallDiscountType(documentToEdit.overallDiscountType);
      setOverallDiscountValue(documentToEdit.overallDiscountValue);
      setIsVatEnabled(documentToEdit.isVatEnabled);
      setWithholdingTaxEnabled(documentToEdit.withholdingTaxEnabled);
      setWithholdingTaxRate(documentToEdit.withholdingTaxRate || 3);
      setNotes(documentToEdit.notes || '');
      setTerms(documentToEdit.terms || '');
      setStatus(documentToEdit.status);
      setIssuerSigner(documentToEdit.issuerSigner);
      setIssuerEmployeeId(documentToEdit.issuerSigner?.employeeId || '');
      setRecipientSigner(documentToEdit.recipientSigner);
      if (documentToEdit.paymentInfo) {
        setPaymentMethod(documentToEdit.paymentInfo.method);
        setPaymentBankId(documentToEdit.paymentInfo.bankAccountId || '');
        setChequeNumber(documentToEdit.paymentInfo.chequeNumber || '');
        setChequeDate(documentToEdit.paymentInfo.chequeDate || '');
      }
    } else {
      // Generate running number
      generateNewDocNumber(docType);

      // Set default terms
      if (company) {
        if (docType === 'QT') setTerms(company.defaultTermsQT || '');
        else if (docType === 'BL') setTerms(company.defaultTermsBL || '');
        else if (docType === 'TI') setTerms(company.defaultTermsTI || '');
        else if (docType === 'RC') setTerms(company.defaultTermsRC || '');

        if (company.bankAccounts.length > 0) {
          const defBank = company.bankAccounts.find((b) => b.isDefault) || company.bankAccounts[0];
          setPaymentBankId(defBank.id);
        }
      }

      // Default due / valid date
      const today = new Date();
      if (docType === 'QT') {
        const validDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        setValidUntilDate(validDate.toISOString().split('T')[0]);
      } else {
        const due = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        setDueDate(due.toISOString().split('T')[0]);
      }

      // Default Item
      setItems([
        {
          id: `item_${Date.now()}`,
          name: '',
          quantity: 1,
          unit: 'รายการ',
          unitPrice: 0,
          discountType: 'amount',
          discountValue: 0,
          total: 0,
          isVatApplicable: true,
        },
      ]);
    }
  }, [documentToEdit, docType, company]);

  // Set default employee signer once employees load
  useEffect(() => {
    if (!documentToEdit && employees && employees.length > 0 && !issuerEmployeeId) {
      const defEmp = employees.find((e) => e.isDefaultSigner) || employees[0];
      setIssuerEmployeeId(defEmp.id);
      setIssuerSigner({
        employeeId: defEmp.id,
        name: defEmp.name,
        position: defEmp.position,
        signatureUrl: defEmp.signatureUrl,
        signDate: issueDate,
      });
    }
  }, [employees, documentToEdit]);

  const generateNewDocNumber = async (type: DocType) => {
    const now = new Date();
    const yearMonth = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    const existing = await db.documents
      .where('docType')
      .equals(type)
      .toArray();

    const currentMonthDocs = existing.filter((d) => d.docNumber?.startsWith(`${type}-${yearMonth}`));
    const nextSeq = (currentMonthDocs.length + 1).toString().padStart(4, '0');
    setDocNumber(`${type}-${yearMonth}-${nextSeq}`);
  };

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomerId(customerId);
    const found = customers?.find((c) => c.id === customerId);
    if (found) {
      setCustomerSnapshot(found);
      if (found.creditDays && found.creditDays > 0 && docType !== 'QT') {
        const d = new Date(issueDate);
        d.setDate(d.getDate() + found.creditDays);
        setDueDate(d.toISOString().split('T')[0]);
      }
    }
  };

  const handleIssuerEmployeeChange = (empId: string) => {
    setIssuerEmployeeId(empId);
    const emp = employees?.find((e) => e.id === empId);
    if (emp) {
      setIssuerSigner({
        employeeId: emp.id,
        name: emp.name,
        position: emp.position,
        signatureUrl: emp.signatureUrl,
        signDate: issueDate,
      });
    }
  };

  // Item management
  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: `item_${Date.now()}`,
        name: '',
        quantity: 1,
        unit: 'รายการ',
        unitPrice: 0,
        discountType: 'amount',
        discountValue: 0,
        total: 0,
        isVatApplicable: true,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) {
      alert('เอกสารต้องมีรายการสินค้าอย่างน้อย 1 รายการ');
      return;
    }
    setItems(items.filter((item) => item.id !== id));
  };

  const handleItemChange = (index: number, field: keyof DocumentItem, value: any) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: value };

    // Calculate line total
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    const rawTotal = qty * price;

    let lineDiscount = 0;
    if (item.discountType === 'percent') {
      lineDiscount = rawTotal * ((Number(item.discountValue) || 0) / 100);
    } else {
      lineDiscount = Number(item.discountValue) || 0;
    }

    item.total = Math.max(0, rawTotal - lineDiscount);
    updated[index] = item;
    setItems(updated);
  };

  const handleSelectProductForItem = (index: number, productId: string) => {
    const prod = products?.find((p) => p.id === productId);
    if (!prod) return;

    const updated = [...items];
    updated[index] = {
      ...updated[index],
      productId: prod.id,
      code: prod.code,
      name: prod.name,
      description: prod.description || '',
      unit: prod.unit,
      unitPrice: prod.unitPrice,
      isVatApplicable: prod.vatType !== 'exempt',
      total: (Number(updated[index].quantity) || 1) * prod.unitPrice,
    };
    setItems(updated);
  };

  // Overall calculations
  const rawSubtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const itemsTotalAfterLineDiscount = items.reduce((sum, item) => sum + item.total, 0);
  const itemDiscountTotal = rawSubtotal - itemsTotalAfterLineDiscount;

  let overallDiscountAmount = 0;
  if (overallDiscountType === 'percent') {
    overallDiscountAmount = itemsTotalAfterLineDiscount * ((Number(overallDiscountValue) || 0) / 100);
  } else {
    overallDiscountAmount = Number(overallDiscountValue) || 0;
  }

  const afterDiscountTotal = Math.max(0, itemsTotalAfterLineDiscount - overallDiscountAmount);
  const vatAmount = isVatEnabled ? afterDiscountTotal * (vatRate / 100) : 0;
  
  let withholdingTaxAmount = 0;
  if (withholdingTaxEnabled) {
    withholdingTaxAmount = afterDiscountTotal * ((Number(withholdingTaxRate) || 0) / 100);
  }

  const grandTotal = afterDiscountTotal + vatAmount;
  const netPayable = grandTotal - withholdingTaxAmount;
  const bahtText = thaiBahtText(grandTotal);

  // Save Document
  const handleSave = async (printImmediately = false) => {
    if (!docNumber.trim()) {
      alert('กรุณากรอกเลขที่เอกสาร');
      return;
    }
    if (!customerSnapshot) {
      alert('กรุณาเลือกลูกค้าสำหรับออกเอกสาร');
      return;
    }
    if (items.some((i) => !i.name.trim())) {
      alert('กรุณากรอกชื่อสินค้า/บริการให้ครบทุกรายการ');
      return;
    }

    const now = new Date().toISOString();
    const docData: DocumentModel = {
      id: documentToEdit ? documentToEdit.id : `doc_${Date.now()}`,
      docType,
      docNumber: docNumber.trim(),
      issueDate,
      dueDate: dueDate || undefined,
      validUntilDate: validUntilDate || undefined,
      referenceDocNumber: referenceDocNumber || undefined,
      referenceDocId: referenceDocId || undefined,
      customer: customerSnapshot,
      items,
      subtotal: rawSubtotal,
      itemDiscountTotal,
      overallDiscountType,
      overallDiscountValue: Number(overallDiscountValue) || 0,
      overallDiscountAmount,
      afterDiscountTotal,
      isVatEnabled,
      vatRate,
      vatAmount,
      withholdingTaxEnabled,
      withholdingTaxRate: Number(withholdingTaxRate) || 0,
      withholdingTaxAmount,
      grandTotal,
      thaiBahtText: bahtText,
      notes,
      terms,
      issuerSigner,
      recipientSigner,
      paymentInfo: {
        method: paymentMethod,
        bankAccountId: paymentBankId,
        chequeNumber,
        chequeDate,
        paymentDate: issueDate,
        paidAmount: grandTotal,
      },
      status,
      createdAt: documentToEdit ? documentToEdit.createdAt : now,
      updatedAt: now,
    };

    await db.documents.put(docData);
    onSaved(docData, printImmediately);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${docMeta.badgeClass}`}>
                {docMeta.code}
              </span>
              <h1 className="text-xl font-bold text-slate-800">
                {documentToEdit ? `แก้ไข ${docMeta.titleTh}` : `สร้าง ${docMeta.titleTh}`}
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{docMeta.titleEn}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            บันทึกเอกสาร
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            บันทึก & พิมพ์ / PDF
          </button>
        </div>
      </div>

      {/* Main Document Form Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        {/* Row 1: Document Metadata (Number, Dates, Status) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">เลขที่เอกสาร *</label>
            <input
              type="text"
              required
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono font-semibold text-slate-800 bg-white focus:border-sky-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">วันที่ออกเอกสาร *</label>
            <input
              type="date"
              required
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:outline-hidden"
            />
          </div>

          {docType === 'QT' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">กำหนดยืนราคาถึงวันที่</label>
              <input
                type="date"
                value={validUntilDate}
                onChange={(e) => setValidUntilDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:outline-hidden"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">วันครบกำหนดชำระ (Due Date)</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:outline-hidden"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">สถานะเอกสาร</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:outline-hidden font-medium"
            >
              <option value="draft">📝 ร่างเอกสาร (Draft)</option>
              <option value="pending">⏳ รอดำเนินการ (Pending)</option>
              <option value="approved">✅ อนุมัติแล้ว (Approved)</option>
              <option value="paid">💰 ชำระเงินแล้ว (Paid)</option>
              <option value="void">❌ ยกเลิก (Void)</option>
            </select>
          </div>
        </div>

        {/* Reference Document Field */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">เอกสารอ้างอิง (ถ้ามี)</label>
            <input
              type="text"
              value={referenceDocNumber}
              onChange={(e) => setReferenceDocNumber(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-hidden"
              placeholder="เช่น อ้างอิงใบเสนอราคา QT-202608-0001 หรือ PO-98765"
            />
          </div>
        </div>

        {/* Customer Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Building className="h-4 w-4 text-sky-600" />
              ข้อมูลลูกค้า / ผู้รับเอกสาร *
            </h2>
            <button
              type="button"
              onClick={() => setIsCustomerModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:text-sky-800"
            >
              <UserPlus className="h-3.5 w-3.5" />
              สร้างลูกค้าใหม่
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-600 mb-1">เลือกลูกค้าจากฐานข้อมูล</label>
              <select
                value={selectedCustomerId}
                onChange={(e) => handleCustomerChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:outline-hidden font-medium"
              >
                <option value="">-- เลือกลูกค้า --</option>
                {customers?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            {customerSnapshot && (
              <div className="sm:col-span-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-900 text-sm">{customerSnapshot.name}</div>
                <div className="text-slate-600">
                  เลขผู้เสียภาษี: <span className="font-mono">{customerSnapshot.taxId || '-'}</span> |{' '}
                  {customerSnapshot.branchType === 'head' ? 'สำนักงานใหญ่' : `สาขา: ${customerSnapshot.branchCode || customerSnapshot.branchName}`}
                </div>
                <div className="text-slate-600">{customerSnapshot.address}</div>
                <div className="text-slate-500">
                  โทร: {customerSnapshot.tel || '-'} | ผู้ติดต่อ: {customerSnapshot.contactPerson || '-'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 className="text-sm font-bold text-slate-800">รายการสินค้าและบริการ (Line Items)</h2>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              เพิ่มรายการ
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-2.5 w-12 text-center">#</th>
                  <th className="p-2.5">เลือกสินค้า / ชื่อรายการและรายละเอียด *</th>
                  <th className="p-2.5 w-20 text-center">จำนวน</th>
                  <th className="p-2.5 w-24 text-center">หน่วย</th>
                  <th className="p-2.5 w-32 text-right">ราคา/หน่วย</th>
                  <th className="p-2.5 w-28 text-right">ส่วนลด</th>
                  <th className="p-2.5 w-32 text-right">จำนวนเงิน</th>
                  <th className="p-2.5 w-10 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="p-2.5 text-center font-mono text-slate-400 font-medium">
                      {index + 1}
                    </td>
                    <td className="p-2.5 space-y-1.5">
                      {/* Quick Select Product */}
                      <select
                        value={item.productId || ''}
                        onChange={(e) => handleSelectProductForItem(index, e.target.value)}
                        className="w-full text-[11px] text-slate-500 border border-slate-200 rounded px-2 py-1 bg-white mb-1"
                      >
                        <option value="">-- เลือกจากแคตตาล็อกสินค้า (ดึงข้อมูลอัตโนมัติ) --</option>
                        {products?.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.code} - {p.name} ({formatCurrency(p.unitPrice)} บ./{p.unit})
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                        placeholder="ชื่อสินค้า / รายการบริการ *"
                        className="w-full px-2.5 py-1.5 text-xs font-semibold rounded border border-slate-300 focus:border-sky-500 focus:outline-hidden"
                      />
                      <textarea
                        rows={1}
                        value={item.description || ''}
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                        placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"
                        className="w-full px-2 py-1 text-[11px] rounded border border-slate-200 focus:border-sky-500 focus:outline-hidden"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1.5 text-xs text-center font-mono rounded border border-slate-300 focus:border-sky-500 focus:outline-hidden"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        className="w-full px-2 py-1.5 text-xs text-center rounded border border-slate-300 focus:border-sky-500 focus:outline-hidden"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1.5 text-xs text-right font-mono rounded border border-slate-300 focus:border-sky-500 focus:outline-hidden"
                      />
                    </td>
                    <td className="p-2.5">
                      <div className="flex gap-1">
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.discountValue}
                          onChange={(e) => handleItemChange(index, 'discountValue', parseFloat(e.target.value) || 0)}
                          className="w-full px-1.5 py-1.5 text-xs text-right font-mono rounded border border-slate-300 focus:border-sky-500 focus:outline-hidden"
                        />
                        <select
                          value={item.discountType}
                          onChange={(e) => handleItemChange(index, 'discountType', e.target.value)}
                          className="text-[10px] border border-slate-300 rounded px-1"
                        >
                          <option value="amount">฿</option>
                          <option value="percent">%</option>
                        </select>
                      </div>
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-slate-800 text-sm">
                      {formatCurrency(item.total)}
                    </td>
                    <td className="p-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                        title="ลบรายการ"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Calculations and Summary Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
          {/* Notes & Terms Section */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">หมายเหตุ (Notes)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ระบุข้อความหมายเหตุถึงลูกค้า..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">เงื่อนไขการชำระเงินและข้อตกลง (Terms)</label>
              <textarea
                rows={3}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                placeholder="เงื่อนไขการรับประกัน การส่งมอบ และการชำระเงิน..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Totals & Tax Calculation Breakdown */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>รวมเป็นเงิน (Subtotal):</span>
              <span className="font-mono font-semibold">{formatCurrency(rawSubtotal)} บาท</span>
            </div>

            {itemDiscountTotal > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>ส่วนลดรายการสินค้ารวม:</span>
                <span className="font-mono">- {formatCurrency(itemDiscountTotal)} บาท</span>
              </div>
            )}

            {/* Overall Discount */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200">
              <div className="flex items-center gap-1.5">
                <span>ส่วนลดท้ายบิล:</span>
                <select
                  value={overallDiscountType}
                  onChange={(e) => setOverallDiscountType(e.target.value as any)}
                  className="rounded border border-slate-300 text-[11px] px-1.5 py-0.5 bg-white"
                >
                  <option value="amount">บาท (฿)</option>
                  <option value="percent">เปอร์เซ็นต์ (%)</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={overallDiscountValue}
                  onChange={(e) => setOverallDiscountValue(parseFloat(e.target.value) || 0)}
                  className="w-20 px-2 py-0.5 rounded border border-slate-300 font-mono text-right bg-white"
                />
              </div>
              <span className="font-mono font-semibold text-slate-800">
                {overallDiscountAmount > 0 ? `- ${formatCurrency(overallDiscountAmount)} บาท` : '0.00 บาท'}
              </span>
            </div>

            {/* VAT 7% */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-200">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isVatEnabled}
                  onChange={(e) => setIsVatEnabled(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <span>ภาษีมูลค่าเพิ่ม (VAT 7%)</span>
              </label>
              <span className="font-mono font-semibold text-slate-800">
                {isVatEnabled ? `${formatCurrency(vatAmount)} บาท` : '0.00 บาท'}
              </span>
            </div>

            {/* Withholding Tax */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-200">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="whtCheck"
                  checked={withholdingTaxEnabled}
                  onChange={(e) => setWithholdingTaxEnabled(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <label htmlFor="whtCheck" className="cursor-pointer">
                  ภาษีหัก ณ ที่จ่าย (Withholding Tax)
                </label>
                {withholdingTaxEnabled && (
                  <select
                    value={withholdingTaxRate}
                    onChange={(e) => setWithholdingTaxRate(parseFloat(e.target.value) || 0)}
                    className="rounded border border-slate-300 text-[11px] px-1.5 py-0.5 bg-white font-medium"
                  >
                    <option value={1}>1% (ค่าขนส่ง)</option>
                    <option value={3}>3% (ค่าบริการ/รับจ้าง)</option>
                    <option value={5}>5% (ค่าเช่า)</option>
                    <option value={0.75}>0.75%</option>
                  </select>
                )}
              </div>
              <span className="font-mono font-semibold text-amber-700">
                {withholdingTaxEnabled ? `- ${formatCurrency(withholdingTaxAmount)} บาท` : '0.00 บาท'}
              </span>
            </div>

            {/* Grand Total */}
            <div className="flex justify-between items-center pt-3 border-t-2 border-slate-300 text-sm font-bold text-slate-900">
              <span>จำนวนเงินรวมทั้งสิ้น (Grand Total):</span>
              <span className="text-lg font-mono text-sky-700">{formatCurrency(grandTotal)} บาท</span>
            </div>

            {withholdingTaxEnabled && (
              <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                <span>ยอดชำระสุทธิหลังหักภาษี ณ ที่จ่าย:</span>
                <span className="font-mono text-emerald-700">{formatCurrency(netPayable)} บาท</span>
              </div>
            )}

            {/* Thai Baht text representation */}
            <div className="bg-sky-50/70 p-2.5 rounded-lg text-[11px] text-sky-900 border border-sky-200/50">
              <strong>ตัวอักษร:</strong> {bahtText}
            </div>
          </div>
        </div>

        {/* Payment Details & Signers Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
          {/* Payment Method Details (Especially for Receipt & Tax Invoice) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <CreditCard className="h-4 w-4 text-sky-600" />
              ข้อมูลการชำระเงิน (Payment Method)
            </h3>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">ช่องทางการชำระ</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs bg-white focus:outline-hidden"
                >
                  <option value="bank_transfer">โอนเงินผ่านธนาคาร</option>
                  <option value="promptpay">พร้อมเพย์ (QR PromptPay)</option>
                  <option value="cash">เงินสด (Cash)</option>
                  <option value="cheque">เช็คธนาคาร (Cheque)</option>
                  <option value="credit_card">บัตรเครดิต</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">บัญชีธนาคาร</label>
                <select
                  value={paymentBankId}
                  onChange={(e) => setPaymentBankId(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs bg-white focus:outline-hidden"
                >
                  {company?.bankAccounts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bankName} - {b.accountNumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {paymentMethod === 'cheque' && (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">เลขที่เช็ค</label>
                  <input
                    type="text"
                    value={chequeNumber}
                    onChange={(e) => setChequeNumber(e.target.value)}
                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                    placeholder="CHQ-xxxxx"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">วันที่หน้าเช็ค</label>
                  <input
                    type="date"
                    value={chequeDate}
                    onChange={(e) => setChequeDate(e.target.value)}
                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Signers Configuration */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <PenTool className="h-4 w-4 text-sky-600" />
              ผู้ลงนามในเอกสาร (Authorized Signers)
            </h3>

            <div className="space-y-3">
              {/* Issuer (ฝ่ายบริษัท) */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  ผู้ออกเอกสาร / ผู้มีอำนาจลงนาม (บริษัท)
                </label>
                <select
                  value={issuerEmployeeId}
                  onChange={(e) => handleIssuerEmployeeChange(e.target.value)}
                  className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs bg-white focus:outline-hidden"
                >
                  <option value="">-- เลือกผู้ลงนาม --</option>
                  {employees?.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.position}) {emp.signatureUrl ? '✍️ มีลายเซ็น' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recipient (ลูกค้า / ผู้รับสินค้า / ผู้รับเงิน) */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                <div className="text-xs">
                  <span className="font-semibold text-slate-700">ลายเซ็นผู้รับสินค้า/ลูกค้า: </span>
                  {recipientSigner?.signatureUrl ? (
                    <span className="text-emerald-600 font-medium">เซ็นแล้ว</span>
                  ) : (
                    <span className="text-slate-400">ยังไม่เซ็น</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsRecipientSignModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-sky-700 bg-sky-100 hover:bg-sky-200 rounded-lg transition-colors"
                >
                  <PenTool className="h-3 w-3" />
                  {recipientSigner?.signatureUrl ? 'เซ็นใหม่' : 'ให้ลูกค้าเซ็นสด'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Modal */}
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSaved={(newCust) => {
          setSelectedCustomerId(newCust.id);
          setCustomerSnapshot(newCust);
        }}
      />

      {/* Recipient Signature Pad Modal */}
      <SignaturePadModal
        isOpen={isRecipientSignModalOpen}
        onClose={() => setIsRecipientSignModalOpen(false)}
        onSave={(sigData) => {
          setRecipientSigner({
            name: customerSnapshot?.contactPerson || customerSnapshot?.name || 'ผู้รับสินค้า / ลูกค้า',
            signatureUrl: sigData,
            signDate: issueDate,
          });
        }}
        signerName={customerSnapshot?.contactPerson || customerSnapshot?.name}
      />
    </div>
  );
};
