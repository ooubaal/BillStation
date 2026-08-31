import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { Customer } from '../../types';
import { CustomerModal } from './CustomerModal';
import { Plus, Search, Edit2, Trash2, Users, Building, Phone, Mail, FileText } from 'lucide-react';
import { formatTaxId } from '../../utils/formatters';

interface CustomerListProps {
  onSelectCustomerForDoc?: (customer: Customer) => void;
}

export const CustomerList: React.FC<CustomerListProps> = ({ onSelectCustomerForDoc }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const customers = useLiveQuery(
    () => db.customers.toArray(),
    []
  );

  const filteredCustomers = (customers || []).filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      (c.taxId && c.taxId.includes(q)) ||
      (c.contactPerson && c.contactPerson.toLowerCase().includes(q)) ||
      (c.tel && c.tel.includes(q))
    );
  });

  const handleDelete = async (customer: Customer) => {
    if (confirm(`คุณต้องการลบข้อมูลลูกค้า "${customer.name}" ใช่หรือไม่?`)) {
      await db.customers.delete(customer.id);
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingCustomer(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="h-7 w-7 text-sky-600" />
            ฐานข้อมูลลูกค้า (Customers)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            จัดการรายชื่อบริษัท ลูกค้า เลขประจำตัวผู้เสียภาษี และที่อยู่สำหรับออกเอกสาร
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          เพิ่มลูกค้าใหม่
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อลูกค้า, รหัส, เลขผู้เสียภาษี, เบอร์โทร..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:border-sky-500 focus:outline-hidden"
          />
        </div>
        <div className="text-xs text-slate-500 px-2 flex items-center justify-between sm:justify-end gap-2">
          <span>ทั้งหมด <strong>{filteredCustomers.length}</strong> รายการ</span>
        </div>
      </div>

      {/* Customers Table / Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">ไม่พบข้อมูลลูกค้า</p>
            <p className="text-xs text-slate-400 mt-1">
              {searchTerm ? 'ลองค้นหาด้วยคำค้นอื่น หรือ' : 'เริ่มต้นด้วยการสร้างรายชื่อลูกค้าคนแรกของคุณ'}
            </p>
            <button
              onClick={handleAddNew}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-sky-600 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              เพิ่มลูกค้าใหม่
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">รหัส / ชื่อลูกค้า</th>
                  <th className="px-4 py-3.5">เลขผู้เสียภาษี / สาขา</th>
                  <th className="px-4 py-3.5">ที่อยู่ & ข้อมูลติดต่อ</th>
                  <th className="px-4 py-3.5 text-center">เครดิต (วัน)</th>
                  <th className="px-4 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{cust.name}</div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">{cust.code}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-mono text-xs text-slate-700">
                        {cust.taxId ? formatTaxId(cust.taxId) : <span className="text-slate-300">-</span>}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {cust.branchType === 'head' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700">
                            สำนักงานใหญ่
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700">
                            สาขา ({cust.branchCode || cust.branchName})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <div className="text-xs text-slate-600 truncate" title={cust.address}>
                        {cust.address}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
                        {cust.tel && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 text-slate-400" />
                            {cust.tel}
                          </span>
                        )}
                        {cust.contactPerson && (
                          <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                            {cust.contactPerson}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs font-semibold text-slate-700">
                      {cust.creditDays ? `${cust.creditDays} วัน` : 'เงินสด'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {onSelectCustomerForDoc && (
                          <button
                            type="button"
                            onClick={() => onSelectCustomerForDoc(cust)}
                            className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                            title="เลือกเพื่อออกเอกสาร"
                          >
                            <FileText className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleEdit(cust)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                          title="แก้ไข"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cust)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="ลบ"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        customerToEdit={editingCustomer}
      />
    </div>
  );
};
