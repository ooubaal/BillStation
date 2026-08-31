import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { DocType, DocumentModel } from '../../types';
import { formatCurrency, formatDateThai, getDocTypeName } from '../../utils/formatters';
import { 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  Plus, 
  Printer, 
  Receipt, 
  Building, 
  Package, 
  Users, 
  CloudCheck,
  ShieldCheck
} from 'lucide-react';

interface DashboardViewProps {
  onNewDocument: (docType: DocType) => void;
  onViewDocument: (doc: DocumentModel) => void;
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNewDocument,
  onViewDocument,
  onNavigate,
}) => {
  const documents = useLiveQuery(() => db.documents.toArray(), []);
  const customers = useLiveQuery(() => db.customers.toArray(), []);
  const products = useLiveQuery(() => db.products.toArray(), []);
  const company = useLiveQuery(() => db.company.get('default_company'), []);

  // Stats Calculations
  const totalInvoiced = (documents || [])
    .filter((d) => d.docType === 'TI' || d.docType === 'BL')
    .reduce((sum, d) => sum + d.grandTotal, 0);

  const totalPaid = (documents || [])
    .filter((d) => d.status === 'paid' || d.docType === 'RC')
    .reduce((sum, d) => sum + d.grandTotal, 0);

  const pendingCollection = (documents || [])
    .filter((d) => (d.docType === 'BL' || d.docType === 'TI') && d.status !== 'paid')
    .reduce((sum, d) => sum + d.grandTotal, 0);

  const totalVat = (documents || [])
    .filter((d) => d.docType === 'TI')
    .reduce((sum, d) => sum + d.vatAmount, 0);

  const recentDocs = (documents || [])
    .slice()
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-semibold">
            <CloudCheck className="h-3.5 w-3.5" /> ระบบออกเอกสารการเงินบนคลาวด์ พร้อมเชื่อมต่อ OneDrive
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-sans">
            {company?.name || 'BillStation ระบบออกเอกสารธุรกิจ'}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            ออกใบเสนอราคา ใบวางบิล ใบกำกับภาษี และใบเสร็จรับเงินอย่างมืออาชีพ พร้อมระบบ E-Signature และรองรับการพิมพ์ลงกระดาษต่อเนื่อง Dot Matrix
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              onClick={() => onNewDocument('QT')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> ใบเสนอราคา
            </button>
            <button
              onClick={() => onNewDocument('BL')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> ใบวางบิล
            </button>
            <button
              onClick={() => onNewDocument('TI')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> ใบกำกับภาษี
            </button>
            <button
              onClick={() => onNewDocument('RC')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white text-xs font-semibold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> ใบเสร็จรับเงิน
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Invoiced */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">ยอดออกบิล / ใบแจ้งหนี้</span>
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900">
            {formatCurrency(totalInvoiced)} <span className="text-xs font-sans text-slate-400 font-normal">฿</span>
          </div>
          <div className="text-[11px] text-slate-400">
            จากใบแจ้งหนี้และใบกำกับภาษีทั้งหมด
          </div>
        </div>

        {/* Card 2: Received */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">ยอดรับชำระแล้ว</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600">
            {formatCurrency(totalPaid)} <span className="text-xs font-sans text-slate-400 font-normal">฿</span>
          </div>
          <div className="text-[11px] text-slate-400">
            ออกใบเสร็จรับเงินเรียบร้อยแล้ว
          </div>
        </div>

        {/* Card 3: Pending Collection */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">ยอดค้างรับ / รอดำเนินการ</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-600">
            {formatCurrency(pendingCollection)} <span className="text-xs font-sans text-slate-400 font-normal">฿</span>
          </div>
          <div className="text-[11px] text-slate-400">
            ยอดที่รอเรียกเก็บตามเครดิตเทอม
          </div>
        </div>

        {/* Card 4: VAT Output */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">ภาษีขายสะสม (VAT 7%)</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-purple-700">
            {formatCurrency(totalVat)} <span className="text-xs font-sans text-slate-400 font-normal">฿</span>
          </div>
          <div className="text-[11px] text-slate-400">
            สำหรับจัดทำรายงาน ภ.พ.30
          </div>
        </div>
      </div>

      {/* Quick Access & Recent Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Documents Table (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <FileText className="h-5 w-5 text-sky-600" />
              เอกสารล่าสุด (Recent Documents)
            </h3>
            <button
              onClick={() => onNavigate('ALL_DOCS')}
              className="text-xs font-semibold text-sky-600 hover:text-sky-800"
            >
              ดูทั้งหมด ({documents?.length || 0}) →
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentDocs.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                ยังไม่มีรายการเอกสาร
              </div>
            ) : (
              recentDocs.map((doc) => {
                const meta = getDocTypeName(doc.docType);
                return (
                  <div
                    key={doc.id}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-xl transition-colors cursor-pointer"
                    onClick={() => onViewDocument(doc)}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${meta.badgeClass}`}>
                        {meta.code}
                      </span>
                      <div>
                        <div className="font-semibold text-xs text-slate-900">{doc.docNumber}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-xs">{doc.customer?.name}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <div className="font-mono font-bold text-xs text-slate-900">
                          {formatCurrency(doc.grandTotal)} ฿
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {formatDateThai(doc.issueDate)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewDocument(doc);
                        }}
                        className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-sky-50"
                        title="พิมพ์เอกสาร"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Master Data Quick Summary (1 Col) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <h3 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3">
            สรุปฐานข้อมูลในระบบ
          </h3>

          <div className="space-y-3">
            <div
              onClick={() => onNavigate('CUSTOMERS')}
              className="p-3 rounded-xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">ฐานข้อมูลลูกค้า</div>
                  <div className="text-[10px] text-slate-400">บริษัท, ห้างหุ้นส่วน, บุคคล</div>
                </div>
              </div>
              <span className="font-mono font-bold text-sm text-slate-700">
                {customers?.length || 0}
              </span>
            </div>

            <div
              onClick={() => onNavigate('PRODUCTS')}
              className="p-3 rounded-xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                  <Package className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">สินค้าและบริการ</div>
                  <div className="text-[10px] text-slate-400">แคตตาล็อกและราคาต่อหน่วย</div>
                </div>
              </div>
              <span className="font-mono font-bold text-sm text-slate-700">
                {products?.length || 0}
              </span>
            </div>

            <div
              onClick={() => onNavigate('EMPLOYEES')}
              className="p-3 rounded-xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">ผู้ลงนาม & E-Signature</div>
                  <div className="text-[10px] text-slate-400">จัดการลายเซ็นต์ดิจิทัล</div>
                </div>
              </div>
              <span className="text-xs text-sky-600 font-semibold">
                จัดการ →
              </span>
            </div>

            <div
              onClick={() => onNavigate('COMPANY')}
              className="p-3 rounded-xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                  <Building className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">ข้อมูลองค์กร / บริษัท</div>
                  <div className="text-[10px] text-slate-400">โลโก้, เลขผู้เสียภาษี, บัญชี</div>
                </div>
              </div>
              <span className="text-xs text-sky-600 font-semibold">
                ตั้งค่า →
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
