import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { DocType, DocumentModel, DocumentStatus } from '../../types';
import { formatCurrency, formatDateShort, getDocTypeName } from '../../utils/formatters';
import { 
  Plus, 
  Search, 
  Printer, 
  Edit2, 
  Trash2, 
  Copy, 
  FileText, 
  ArrowRightCircle, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  FileCheck,
  Filter
} from 'lucide-react';

interface DocumentListProps {
  activeDocTypeTab: DocType | 'ALL';
  onNewDocument: (docType: DocType) => void;
  onEditDocument: (doc: DocumentModel) => void;
  onPrintDocument: (doc: DocumentModel) => void;
  onConvertDocument: (sourceDoc: DocumentModel, targetDocType: DocType) => void;
}

export const DocumentList: React.FC<DocumentListProps> = ({
  activeDocTypeTab,
  onNewDocument,
  onEditDocument,
  onPrintDocument,
  onConvertDocument,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const documents = useLiveQuery(
    () => db.documents.orderBy('issueDate').reverse().toArray(),
    []
  );

  const filteredDocs = (documents || []).filter((doc) => {
    // Type filter
    if (activeDocTypeTab !== 'ALL' && doc.docType !== activeDocTypeTab) {
      return false;
    }
    // Status filter
    if (statusFilter !== 'ALL' && doc.status !== statusFilter) {
      return false;
    }
    // Search
    const q = searchTerm.toLowerCase();
    return (
      doc.docNumber.toLowerCase().includes(q) ||
      doc.customer?.name?.toLowerCase().includes(q) ||
      (doc.referenceDocNumber && doc.referenceDocNumber.toLowerCase().includes(q))
    );
  });

  const handleDelete = async (doc: DocumentModel) => {
    if (confirm(`คุณต้องการลบเอกสารเลขที่ "${doc.docNumber}" ใช่หรือไม่?`)) {
      await db.documents.delete(doc.id);
    }
  };

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
            <FileText className="h-3 w-3" /> ร่างเอกสาร
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="h-3 w-3" /> รอดำเนินการ
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
            <FileCheck className="h-3 w-3" /> อนุมัติแล้ว
          </span>
        );
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> ชำระเงินแล้ว
          </span>
        );
      case 'void':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="h-3 w-3" /> ยกเลิก
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & New Document Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="h-7 w-7 text-sky-600" />
            {activeDocTypeTab === 'ALL' ? 'รายการเอกสารทั้งหมด' : getDocTypeName(activeDocTypeTab).titleTh}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ค้นหา ตรวจสอบสถานะ พิมพ์เอกสาร หรือแปลงเอกสารข้ามประเภทได้สะดวกรวดเร็ว
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeDocTypeTab === 'ALL' ? (
            <>
              <button
                onClick={() => onNewDocument('QT')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" /> ใบเสนอราคา
              </button>
              <button
                onClick={() => onNewDocument('BL')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" /> ใบวางบิล
              </button>
              <button
                onClick={() => onNewDocument('TI')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" /> ใบกำกับภาษี
              </button>
              <button
                onClick={() => onNewDocument('RC')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" /> ใบเสร็จรับเงิน
              </button>
            </>
          ) : (
            <button
              onClick={() => onNewDocument(activeDocTypeTab)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              สร้าง {getDocTypeName(activeDocTypeTab).titleTh} ใหม่
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า, เลขอ้างอิง..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:border-sky-500 focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs rounded-lg border border-slate-200 px-3 py-2 bg-white focus:outline-hidden font-medium text-slate-700"
          >
            <option value="ALL">สถานะทั้งหมด</option>
            <option value="draft">ร่างเอกสาร (Draft)</option>
            <option value="pending">รอดำเนินการ (Pending)</option>
            <option value="approved">อนุมัติแล้ว (Approved)</option>
            <option value="paid">ชำระแล้ว (Paid)</option>
            <option value="void">ยกเลิก (Void)</option>
          </select>
        </div>
      </div>

      {/* Document List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredDocs.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">ไม่พบรายการเอกสาร</p>
            <p className="text-xs text-slate-400 mt-1">
              {searchTerm ? 'ลองค้นหาด้วยคำค้นอื่น หรือ' : 'เริ่มต้นสร้างเอกสารฉบับใหม่'}
            </p>
            <button
              onClick={() => onNewDocument(activeDocTypeTab === 'ALL' ? 'QT' : activeDocTypeTab)}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-sky-600 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              สร้างเอกสารใหม่
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">ประเภท / เลขที่</th>
                  <th className="px-4 py-3.5">วันที่ / ลูกค้า</th>
                  <th className="px-4 py-3.5 text-right">ยอดเงินรวมสุทธิ</th>
                  <th className="px-4 py-3.5 text-center">สถานะ</th>
                  <th className="px-4 py-3.5 text-center">แปลงเอกสาร</th>
                  <th className="px-4 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocs.map((doc) => {
                  const meta = getDocTypeName(doc.docType);
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                            {meta.code}
                          </span>
                          <span className="font-mono font-bold text-slate-900">{doc.docNumber}</span>
                        </div>
                        {doc.referenceDocNumber && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            อ้างอิง: {doc.referenceDocNumber}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900 truncate max-w-xs" title={doc.customer?.name}>
                          {doc.customer?.name || '-'}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          ออกเมื่อ: {formatDateShort(doc.issueDate)}
                          {doc.dueDate && ` | กำหนดชำระ: ${formatDateShort(doc.dueDate)}`}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900 text-sm">
                        {formatCurrency(doc.grandTotal)} ฿
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        {getStatusBadge(doc.status)}
                      </td>

                      {/* Quick Convert Buttons */}
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {doc.docType === 'QT' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onConvertDocument(doc, 'BL')}
                                className="px-2 py-1 text-[11px] font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded border border-amber-200 transition-colors"
                                title="แปลงเป็นใบวางบิล"
                              >
                                → วางบิล
                              </button>
                              <button
                                type="button"
                                onClick={() => onConvertDocument(doc, 'TI')}
                                className="px-2 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 transition-colors"
                                title="แปลงเป็นใบกำกับภาษี"
                              >
                                → ใบกำกับ
                              </button>
                            </>
                          )}
                          {doc.docType === 'BL' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onConvertDocument(doc, 'TI')}
                                className="px-2 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 transition-colors"
                                title="แปลงเป็นใบกำกับภาษี"
                              >
                                → ใบกำกับ
                              </button>
                              <button
                                type="button"
                                onClick={() => onConvertDocument(doc, 'RC')}
                                className="px-2 py-1 text-[11px] font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 transition-colors"
                                title="แปลงเป็นใบเสร็จรับเงิน"
                              >
                                → ใบเสร็จ
                              </button>
                            </>
                          )}
                          {doc.docType === 'TI' && (
                            <button
                              type="button"
                              onClick={() => onConvertDocument(doc, 'RC')}
                              className="px-2 py-1 text-[11px] font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 transition-colors"
                              title="แปลงเป็นใบเสร็จรับเงิน"
                            >
                              → ใบเสร็จ
                            </button>
                          )}
                          {doc.docType === 'RC' && (
                            <span className="text-[11px] text-slate-400">ครบกระบวนการ</span>
                          )}
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPrintDocument(doc)}
                            className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                            title="ดูตัวอย่าง / พิมพ์เอกสาร"
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditDocument(doc)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="แก้ไขเอกสาร"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(doc)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="ลบเอกสาร"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
