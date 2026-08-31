import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, defaultPrintSettings } from '../../db';
import { DocumentModel, PrintSettings, PaperSize } from '../../types';
import { formatCurrency, formatDateThai, formatTaxId, getDocTypeName } from '../../utils/formatters';
import { generatePromptPayPayload } from '../../utils/promptpay';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Printer, 
  ArrowLeft, 
  Sliders, 
  Settings2, 
  Save, 
  Check, 
  FileCheck,
  Eye,
  EyeOff,
  Maximize2
} from 'lucide-react';

interface DocumentPrintViewProps {
  document: DocumentModel;
  onBack: () => void;
}

export const DocumentPrintView: React.FC<DocumentPrintViewProps> = ({
  document: doc,
  onBack,
}) => {
  const company = useLiveQuery(() => db.company.get('default_company'), []);
  const savedSettings = useLiveQuery(
    () => db.printSettings.where('docType').equals(doc.docType).first(),
    [doc.docType]
  );

  const docMeta = getDocTypeName(doc.docType);

  const [settings, setSettings] = useState<PrintSettings>({
    docType: doc.docType,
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
  });

  const [isCopyMode, setIsCopyMode] = useState<boolean>(false); // ต้นฉบับ vs สำเนา
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(true);
  const [saveSettingsSuccess, setSaveSettingsSuccess] = useState(false);

  useEffect(() => {
    if (savedSettings) {
      setSettings(savedSettings);
    } else {
      const def = defaultPrintSettings.find((s) => s.docType === doc.docType);
      if (def) setSettings(def);
    }
  }, [savedSettings, doc.docType]);

  const handlePrint = () => {
    window.print();
  };

  const handleSavePrintSettings = async () => {
    const payload: PrintSettings = {
      ...settings,
      id: `print_${doc.docType}`,
      docType: doc.docType,
    };
    await db.printSettings.put(payload);
    setSaveSettingsSuccess(true);
    setTimeout(() => setSaveSettingsSuccess(false), 2500);
  };

  // Paper Dimensions calculation for CSS style
  const getPaperDimensions = (size: PaperSize) => {
    switch (size) {
      case 'A4':
        return { width: '210mm', minHeight: '297mm' };
      case 'A5_LANDSCAPE':
        return { width: '210mm', minHeight: '148mm' };
      case 'A5_PORTRAIT':
        return { width: '148mm', minHeight: '210mm' };
      case 'CONTINUOUS_9X11':
        return { width: '228.6mm', minHeight: '279.4mm' }; // 9 x 11 inches
      case 'CONTINUOUS_9X5_5':
        return { width: '228.6mm', minHeight: '139.7mm' }; // 9 x 5.5 inches
      case 'LETTER':
        return { width: '215.9mm', minHeight: '279.4mm' };
      case 'CUSTOM':
        return {
          width: `${settings.customWidthMm || 210}mm`,
          minHeight: `${settings.customHeightMm || 297}mm`,
        };
    }
  };

  const paperDim = getPaperDimensions(settings.paperSize);

  // Selected Bank & PromptPay
  const selectedBank = company?.bankAccounts.find((b) => b.id === doc.paymentInfo?.bankAccountId) ||
    company?.bankAccounts.find((b) => b.isDefault) ||
    company?.bankAccounts[0];

  const promptPayTarget = selectedBank?.promptPayNumber || company?.taxId || '';
  const promptPayPayload = promptPayTarget ? generatePromptPayPayload(promptPayTarget, doc.grandTotal) : '';

  return (
    <div className="space-y-6 pb-20">
      {/* Top Action Bar (Screen Only) */}
      <div className="no-print flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs sticky top-2 z-30">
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
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${docMeta.badgeClass}`}>
                {docMeta.code}
              </span>
              <h1 className="text-lg font-bold text-slate-800">
                พิมพ์ {docMeta.titleTh} ({doc.docNumber})
              </h1>
            </div>
            <p className="text-xs text-slate-500">
              กระดาษ: {settings.paperSize} | {settings.isPreprintedForm ? 'โหมดฟอร์มต่อเนื่องสำเร็จรูป' : 'โหมดกระดาษเปล่า'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Toggle Original vs Copy */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              type="button"
              onClick={() => setIsCopyMode(false)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                !isCopyMode ? 'bg-white text-slate-800 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ต้นฉบับ (Original)
            </button>
            <button
              type="button"
              onClick={() => setIsCopyMode(true)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                isCopyMode ? 'bg-white text-slate-800 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              สำเนา (Copy)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors cursor-pointer ${
              showSettingsDrawer ? 'bg-sky-50 text-sky-700 border-sky-200' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Sliders className="h-4 w-4" />
            ปรับแต่งฟอร์มพิมพ์
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            พิมพ์ / บันทึก PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Settings Drawer (Screen Only) */}
        {showSettingsDrawer && (
          <div className="no-print w-full lg:w-80 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-5 shrink-0">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Settings2 className="h-4 w-4 text-sky-600" />
                ตั้งค่าแม่แบบการพิมพ์
              </h3>
              <span className="text-[11px] font-mono text-sky-600 bg-sky-50 px-2 py-0.5 rounded">
                {doc.docType}
              </span>
            </div>

            {/* Paper Size Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">ขนาดกระดาษ (Paper Size)</label>
              <select
                value={settings.paperSize}
                onChange={(e) => setSettings({ ...settings, paperSize: e.target.value as PaperSize })}
                className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 bg-white focus:outline-hidden font-medium"
              >
                <option value="A4">A4 มาตรฐาน (210 x 297 mm)</option>
                <option value="A5_LANDSCAPE">A5 แนวนอน / ครึ่ง A4 (210 x 148 mm)</option>
                <option value="A5_PORTRAIT">A5 แนวตั้ง (148 x 210 mm)</option>
                <option value="CONTINUOUS_9X11">กระดาษต่อเนื่อง 9 x 11 นิ้ว (Dot Matrix)</option>
                <option value="CONTINUOUS_9X5_5">กระดาษต่อเนื่อง 9 x 5.5 นิ้ว (Dot Matrix)</option>
                <option value="LETTER">Letter (8.5 x 11 นิ้ว)</option>
                <option value="CUSTOM">กำหนดขนาดเอง (Custom mm)</option>
              </select>
            </div>

            {/* Preprinted Form Mode Switch */}
            <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/60 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-xs text-sky-950">
                <input
                  type="checkbox"
                  checked={settings.isPreprintedForm}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSettings({
                      ...settings,
                      isPreprintedForm: checked,
                      hideHeaderAndLogo: checked,
                      hideBorderLines: checked,
                      hideTableHeaders: checked,
                    });
                  }}
                  className="h-4 w-4 rounded border-sky-400 text-sky-600 focus:ring-sky-500"
                />
                <span>โหมดพิมพ์ทับฟอร์มสำเร็จรูป</span>
              </label>
              <p className="text-[11px] text-sky-800 leading-tight">
                สำหรับกระดาษต่อเนื่องที่สกรีนหัวบิล/ตารางไว้แล้ว ระบบจะซ่อนเส้นและหัวกระดาษให้อัตโนมัติ
              </p>
            </div>

            {/* Fine Tuning Offsets */}
            <div className="space-y-3 border-t border-slate-100 pt-3">
              <h4 className="text-xs font-bold text-slate-700">ปรับระยะพิกัดตำแหน่ง (Calibration mm)</h4>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    ชิฟต์ ซ้าย/ขวา (X mm): <strong>{settings.offsetXmm}</strong>
                  </label>
                  <input
                    type="range"
                    min="-30"
                    max="30"
                    step="0.5"
                    value={settings.offsetXmm}
                    onChange={(e) => setSettings({ ...settings, offsetXmm: parseFloat(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    ชิฟต์ บน/ล่าง (Y mm): <strong>{settings.offsetYmm}</strong>
                  </label>
                  <input
                    type="range"
                    min="-30"
                    max="30"
                    step="0.5"
                    value={settings.offsetYmm}
                    onChange={(e) => setSettings({ ...settings, offsetYmm: parseFloat(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    ขนาดตัวอักษร: <strong>{settings.fontSizePt}pt</strong>
                  </label>
                  <input
                    type="range"
                    min="8"
                    max="14"
                    step="0.5"
                    value={settings.fontSizePt}
                    onChange={(e) => setSettings({ ...settings, fontSizePt: parseFloat(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    ความสูงบรรทัด: <strong>{settings.rowHeightMm}mm</strong>
                  </label>
                  <input
                    type="range"
                    min="6"
                    max="14"
                    step="0.5"
                    value={settings.rowHeightMm}
                    onChange={(e) => setSettings({ ...settings, rowHeightMm: parseFloat(e.target.value) })}
                    className="w-full accent-sky-600"
                  />
                </div>
              </div>
            </div>

            {/* Elements Visibility */}
            <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
              <h4 className="text-xs font-bold text-slate-700 mb-1">เปิด/ปิดส่วนประกอบ</h4>
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!settings.hideHeaderAndLogo}
                  onChange={(e) => setSettings({ ...settings, hideHeaderAndLogo: !e.target.checked })}
                  className="rounded border-slate-300 text-sky-600"
                />
                <span>แสดงหัวเอกสารและโลโก้</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!settings.hideBorderLines}
                  onChange={(e) => setSettings({ ...settings, hideBorderLines: !e.target.checked })}
                  className="rounded border-slate-300 text-sky-600"
                />
                <span>แสดงเส้นขอบและตาราง</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!settings.hideTableHeaders}
                  onChange={(e) => setSettings({ ...settings, hideTableHeaders: !e.target.checked })}
                  className="rounded border-slate-300 text-sky-600"
                />
                <span>แสดงหัวคอลัมน์ตาราง</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showPaymentQR}
                  onChange={(e) => setSettings({ ...settings, showPaymentQR: e.target.checked })}
                  className="rounded border-slate-300 text-sky-600"
                />
                <span>แสดง QR Code พร้อมเพย์</span>
              </label>
            </div>

            {/* Save Template Button */}
            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSavePrintSettings}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors cursor-pointer border border-sky-200"
              >
                {saveSettingsSuccess ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-700">บันทึกแม่แบบ {doc.docType} แล้ว</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    บันทึกเป็นแม่แบบเริ่มต้นของ {doc.docType}
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Printable Paper Canvas */}
        <div className="flex-1 overflow-x-auto w-full flex justify-center bg-slate-200/60 p-4 sm:p-8 rounded-2xl">
          <div
            id="printable-document"
            className={`page-container bg-white text-slate-900 shadow-xl transition-all relative font-sarabun box-border p-[12mm] ${
              settings.hideBorderLines ? 'border-none' : 'border border-slate-300'
            }`}
            style={{
              width: paperDim.width,
              minHeight: paperDim.minHeight,
              fontSize: `${settings.fontSizePt}pt`,
              transform: `translate(${settings.offsetXmm}mm, ${settings.offsetYmm}mm)`,
            }}
          >
            {/* Header Section: Company Profile + Document Title */}
            {!settings.hideHeaderAndLogo ? (
              <div className="flex justify-between items-start gap-4 border-b pb-4 mb-4 border-slate-200">
                {/* Company Info */}
                <div className="flex items-start gap-3.5 max-w-[62%]">
                  {company?.logoUrl && (
                    <img
                      src={company.logoUrl}
                      alt="Logo"
                      className="max-h-16 max-w-[90px] object-contain shrink-0"
                    />
                  )}
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      {company?.name || 'บริษัท ตัวอย่าง จำกัด'}
                    </h2>
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                      {company?.address}
                    </p>
                    <p className="text-[11px] text-slate-700 font-medium mt-0.5">
                      เลขประจำตัวผู้เสียภาษี:{' '}
                      <span className="font-mono">{formatTaxId(company?.taxId)}</span>{' '}
                      ({company?.branchType === 'head' ? 'สำนักงานใหญ่' : `สาขา ${company?.branchCode || company?.branchName}`})
                    </p>
                    <p className="text-[11px] text-slate-600">
                      โทร: {company?.tel} {company?.email && `| อีเมล: ${company.email}`}
                    </p>
                  </div>
                </div>

                {/* Document Type Badge & Status */}
                <div className="text-right">
                  <h1 className="text-lg font-bold text-slate-900 leading-tight">
                    {docMeta.titleTh}
                  </h1>
                  <h3 className="text-xs font-semibold text-slate-500 tracking-wider">
                    {docMeta.titleEn}
                  </h3>
                  <div className="mt-2 inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
                    {isCopyMode ? 'สำเนา / COPY' : 'ต้นฉบับ / ORIGINAL'}
                  </div>
                </div>
              </div>
            ) : (
              // If Header is hidden (Preprinted Form Mode), keep minimal spacer if needed
              <div className="h-6" />
            )}

            {/* Document Details & Customer Info Grid */}
            <div
              className={`grid grid-cols-2 gap-4 text-[11px] p-3 rounded-lg mb-4 ${
                settings.hideBorderLines ? '' : 'border border-slate-300 bg-slate-50/50'
              }`}
            >
              {/* Customer Info */}
              <div className="space-y-0.5">
                <div className="text-slate-500 font-semibold text-[10px] uppercase">
                  ชื่อและที่อยู่ลูกค้า (Customer):
                </div>
                <div className="font-bold text-slate-900 text-xs">{doc.customer?.name}</div>
                <div className="text-slate-700 leading-snug">{doc.customer?.address}</div>
                <div className="text-slate-800 font-medium pt-0.5">
                  เลขประจำตัวผู้เสียภาษี:{' '}
                  <span className="font-mono">{doc.customer?.taxId ? formatTaxId(doc.customer.taxId) : '-'}</span>{' '}
                  ({doc.customer?.branchType === 'head' ? 'สำนักงานใหญ่' : `สาขา ${doc.customer?.branchCode || doc.customer?.branchName}`})
                </div>
                <div className="text-slate-600">
                  โทร: {doc.customer?.tel || '-'} {doc.customer?.contactPerson && `| ผู้ติดต่อ: ${doc.customer.contactPerson}`}
                </div>
              </div>

              {/* Doc Number & Dates */}
              <div className="space-y-1 text-right sm:pl-8">
                <div className="flex justify-between">
                  <span className="text-slate-500">เลขที่เอกสาร (Doc No.):</span>
                  <span className="font-mono font-bold text-slate-900 text-xs">{doc.docNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">วันที่ (Date):</span>
                  <span className="font-medium text-slate-800">{formatDateThai(doc.issueDate)}</span>
                </div>
                {doc.docType === 'QT' && doc.validUntilDate && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">กำหนดยืนราคาถึง:</span>
                    <span className="font-medium text-slate-800">{formatDateThai(doc.validUntilDate)}</span>
                  </div>
                )}
                {doc.dueDate && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">ครบกำหนดชำระ (Due Date):</span>
                    <span className="font-medium text-slate-800">{formatDateThai(doc.dueDate)}</span>
                  </div>
                )}
                {doc.referenceDocNumber && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">เอกสารอ้างอิง:</span>
                    <span className="font-medium text-slate-800">{doc.referenceDocNumber}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mb-4">
              <table className="w-full text-left border-collapse text-[11px]">
                {!settings.hideTableHeaders && (
                  <thead>
                    <tr
                      className={`font-bold text-slate-800 ${
                        settings.hideBorderLines
                          ? 'border-b'
                          : 'border-y border-slate-400 bg-slate-100'
                      }`}
                    >
                      <th className="py-2 px-2 text-center w-10">ลำดับ</th>
                      <th className="py-2 px-2">รายการสินค้า / บริการ (Description)</th>
                      <th className="py-2 px-2 text-center w-16">จำนวน</th>
                      <th className="py-2 px-2 text-center w-16">หน่วย</th>
                      <th className="py-2 px-2 text-right w-24">ราคา/หน่วย</th>
                      <th className="py-2 px-2 text-right w-20">ส่วนลด</th>
                      <th className="py-2 px-2 text-right w-28">จำนวนเงิน (บาท)</th>
                    </tr>
                  </thead>
                )}
                <tbody
                  className={
                    settings.hideBorderLines
                      ? ''
                      : 'divide-y divide-slate-200 border-b border-slate-400'
                  }
                >
                  {doc.items.map((item, idx) => (
                    <tr
                      key={item.id || idx}
                      style={{ height: `${settings.rowHeightMm}mm` }}
                      className="avoid-break"
                    >
                      <td className="py-1 px-2 text-center font-mono text-slate-500 align-top">
                        {idx + 1}
                      </td>
                      <td className="py-1 px-2 align-top">
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        {item.description && (
                          <div className="text-[10px] text-slate-500 leading-tight whitespace-pre-line">
                            {item.description}
                          </div>
                        )}
                      </td>
                      <td className="py-1 px-2 text-center font-mono align-top">{item.quantity}</td>
                      <td className="py-1 px-2 text-center align-top">{item.unit}</td>
                      <td className="py-1 px-2 text-right font-mono align-top">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-1 px-2 text-right font-mono text-slate-600 align-top">
                        {item.discountValue > 0
                          ? item.discountType === 'percent'
                            ? `${item.discountValue}%`
                            : formatCurrency(item.discountValue)
                          : '-'}
                      </td>
                      <td className="py-1 px-2 text-right font-mono font-bold text-slate-900 align-top">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Calculations, Notes & QR Code Section */}
            <div className="avoid-break grid grid-cols-12 gap-4 text-[11px] mb-4">
              {/* Left Column: Thai Baht Text, Bank Info, PromptPay QR, Notes */}
              <div className="col-span-7 space-y-3">
                {/* Thai Baht text banner */}
                {settings.showThaiBahtText && (
                  <div
                    className={`p-2 rounded-md font-bold text-slate-900 ${
                      settings.hideBorderLines
                        ? 'bg-transparent'
                        : 'bg-slate-100 border border-slate-300'
                    }`}
                  >
                    จำนวนเงินตัวอักษร: ({doc.thaiBahtText})
                  </div>
                )}

                {/* Bank Account & PromptPay QR (If enabled) */}
                {settings.showPaymentQR && promptPayPayload && (
                  <div
                    className={`p-2.5 rounded-lg flex items-center gap-3 ${
                      settings.hideBorderLines ? '' : 'border border-slate-200 bg-slate-50/50'
                    }`}
                  >
                    <div className="shrink-0 p-1 bg-white border border-slate-300 rounded">
                      <QRCodeSVG value={promptPayPayload} size={68} level="M" />
                    </div>
                    <div className="text-[10px] space-y-0.5 text-slate-700">
                      <div className="font-bold text-slate-900 flex items-center gap-1">
                        <span>สแกน QR เพื่อชำระเงิน (PromptPay)</span>
                      </div>
                      <div>
                        ธนาคาร: <strong>{selectedBank?.bankName || '-'}</strong>
                      </div>
                      <div>
                        เลขบัญชี: <strong className="font-mono">{selectedBank?.accountNumber || '-'}</strong> (
                        {selectedBank?.accountName})
                      </div>
                      {selectedBank?.promptPayNumber && (
                        <div>
                          พร้อมเพย์: <strong className="font-mono">{selectedBank.promptPayNumber}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Terms and Notes */}
                {!settings.hideFooterNotes && (
                  <div className="space-y-1 text-[10px] text-slate-600 leading-snug">
                    {doc.terms && (
                      <div>
                        <strong className="text-slate-700">เงื่อนไข: </strong>
                        <span className="whitespace-pre-line">{doc.terms}</span>
                      </div>
                    )}
                    {doc.notes && (
                      <div>
                        <strong className="text-slate-700">หมายเหตุ: </strong>
                        <span>{doc.notes}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Financial Calculations Summary */}
              <div
                className={`col-span-5 space-y-1.5 p-3 rounded-lg text-[11px] ${
                  settings.hideBorderLines ? '' : 'border border-slate-300 bg-slate-50/70'
                }`}
              >
                <div className="flex justify-between text-slate-600">
                  <span>รวมเป็นเงิน (Subtotal):</span>
                  <span className="font-mono font-bold text-slate-800">{formatCurrency(doc.subtotal)}</span>
                </div>

                {doc.itemDiscountTotal > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>ส่วนลดรายการสินค้ารวม:</span>
                    <span className="font-mono">- {formatCurrency(doc.itemDiscountTotal)}</span>
                  </div>
                )}

                {doc.overallDiscountAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>ส่วนลดท้ายบิล:</span>
                    <span className="font-mono">- {formatCurrency(doc.overallDiscountAmount)}</span>
                  </div>
                )}

                {doc.isVatEnabled && (
                  <div className="flex justify-between text-slate-600">
                    <span>ภาษีมูลค่าเพิ่ม (VAT 7%):</span>
                    <span className="font-mono font-bold text-slate-800">{formatCurrency(doc.vatAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-xs font-bold text-slate-900 border-t border-slate-300 pt-1.5 mt-1">
                  <span>จำนวนเงินรวมทั้งสิ้น:</span>
                  <span className="font-mono text-sm">{formatCurrency(doc.grandTotal)} ฿</span>
                </div>

                {doc.withholdingTaxEnabled && (
                  <div className="flex justify-between text-[10px] text-slate-600 border-t border-slate-200 pt-1">
                    <span>หักภาษี ณ ที่จ่าย ({doc.withholdingTaxRate}%):</span>
                    <span className="font-mono">- {formatCurrency(doc.withholdingTaxAmount)}</span>
                  </div>
                )}

                {doc.withholdingTaxEnabled && (
                  <div className="flex justify-between text-xs font-bold text-emerald-800">
                    <span>ยอดชำระสุทธิ:</span>
                    <span className="font-mono">{formatCurrency(doc.grandTotal - doc.withholdingTaxAmount)} ฿</span>
                  </div>
                )}
              </div>
            </div>

            {/* Signature Blocks Section */}
            {!settings.hideSignatures && (
              <div
                className={`avoid-break mt-6 pt-4 grid grid-cols-2 sm:grid-cols-3 gap-6 text-center text-[10px] ${
                  settings.hideBorderLines ? '' : 'border-t border-slate-300'
                }`}
              >
                {/* 1. Recipient Signature */}
                <div className="flex flex-col justify-end items-center">
                  <div className="h-16 flex items-center justify-center relative w-full">
                    {doc.recipientSigner?.signatureUrl ? (
                      <img
                        src={doc.recipientSigner.signatureUrl}
                        alt="ลายเซ็นผู้รับสินค้า"
                        className="max-h-14 max-w-[140px] object-contain"
                      />
                    ) : (
                      <div className="w-32 border-b border-dotted border-slate-400 mt-8" />
                    )}
                  </div>
                  <div className="text-slate-800 font-medium mt-1">
                    ( {doc.recipientSigner?.name || '......................................................'} )
                  </div>
                  <div className="text-slate-500 font-bold mt-0.5">
                    {doc.docType === 'RC' ? 'ผู้ชำระเงิน / ผู้รับเอกสาร' : 'ผู้รับสินค้า / ผู้สั่งซื้อ'}
                  </div>
                  <div className="text-slate-400 text-[9px]">
                    วันที่ {doc.recipientSigner?.signDate ? formatDateThai(doc.recipientSigner.signDate) : '....../....../......'}
                  </div>
                </div>

                {/* 2. Issuer Signature */}
                <div className="flex flex-col justify-end items-center">
                  <div className="h-16 flex items-center justify-center relative w-full">
                    {doc.issuerSigner?.signatureUrl ? (
                      <img
                        src={doc.issuerSigner.signatureUrl}
                        alt="ลายเซ็นผู้ออกเอกสาร"
                        className="max-h-14 max-w-[140px] object-contain"
                      />
                    ) : (
                      <div className="w-32 border-b border-dotted border-slate-400 mt-8" />
                    )}
                  </div>
                  <div className="text-slate-800 font-medium mt-1">
                    ( {doc.issuerSigner?.name || '......................................................'} )
                  </div>
                  <div className="text-slate-500 font-bold mt-0.5">
                    {doc.issuerSigner?.position || 'ผู้ออกเอกสาร'}
                  </div>
                  <div className="text-slate-400 text-[9px]">
                    วันที่ {doc.issuerSigner?.signDate ? formatDateThai(doc.issuerSigner.signDate) : '....../....../......'}
                  </div>
                </div>

                {/* 3. Authorized Stamp / Director Signature */}
                <div className="flex flex-col justify-end items-center relative">
                  <div className="h-16 flex items-center justify-center relative w-full">
                    {company?.stampUrl && (
                      <img
                        src={company.stampUrl}
                        alt="Stamp"
                        className="absolute max-h-14 opacity-40 pointer-events-none"
                      />
                    )}
                    <div className="w-32 border-b border-dotted border-slate-400 mt-8" />
                  </div>
                  <div className="text-slate-800 font-medium mt-1">
                    ( ...................................................... )
                  </div>
                  <div className="text-slate-500 font-bold mt-0.5">
                    ผู้มีอำนาจลงนาม / ประทับตรา
                  </div>
                  <div className="text-slate-400 text-[9px]">
                    วันที่ ....../....../......
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
