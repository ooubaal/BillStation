import React, { useState, useEffect } from 'react';
import { Customer } from '../../types';
import { Modal } from '../common/Modal';
import { db } from '../../db';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerToEdit?: Customer | null;
  onSaved?: (savedCustomer: Customer) => void;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  customerToEdit,
  onSaved,
}) => {
  const [formData, setFormData] = useState<Partial<Customer>>({
    code: '',
    name: '',
    taxId: '',
    branchType: 'head',
    branchCode: '00000',
    branchName: 'สำนักงานใหญ่',
    address: '',
    tel: '',
    email: '',
    contactPerson: '',
    creditDays: 30,
    notes: '',
  });

  useEffect(() => {
    if (customerToEdit) {
      setFormData(customerToEdit);
    } else {
      // Auto-generate code
      const randCode = 'CUST-' + Math.floor(100 + Math.random() * 900);
      setFormData({
        code: randCode,
        name: '',
        taxId: '',
        branchType: 'head',
        branchCode: '00000',
        branchName: 'สำนักงานใหญ่',
        address: '',
        tel: '',
        email: '',
        contactPerson: '',
        creditDays: 30,
        notes: '',
      });
    }
  }, [customerToEdit, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('กรุณากรอกชื่อลูกค้า / บริษัท');
      return;
    }

    const now = new Date().toISOString();
    const customerData: Customer = {
      id: customerToEdit ? customerToEdit.id : `cust_${Date.now()}`,
      code: formData.code || 'CUST-001',
      name: formData.name.trim(),
      taxId: formData.taxId?.trim() || '',
      branchType: formData.branchType || 'head',
      branchCode: formData.branchType === 'branch' ? formData.branchCode || '00001' : '00000',
      branchName: formData.branchType === 'branch' ? formData.branchName || 'สาขา' : 'สำนักงานใหญ่',
      address: formData.address?.trim() || '',
      tel: formData.tel?.trim() || '',
      email: formData.email?.trim() || '',
      contactPerson: formData.contactPerson?.trim() || '',
      creditDays: Number(formData.creditDays) || 0,
      notes: formData.notes?.trim() || '',
      createdAt: customerToEdit ? customerToEdit.createdAt : now,
      updatedAt: now,
    };

    await db.customers.put(customerData);
    if (onSaved) onSaved(customerData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={customerToEdit ? 'แก้ไขข้อมูลลูกค้า' : 'เพิ่มลูกค้าใหม่'}
      subtitle="บันทึกข้อมูลบริษัท ห้างหุ้นส่วน หรือบุคคลธรรมดาสำหรับออกเอกสาร"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">รหัสลูกค้า *</label>
            <input
              type="text"
              required
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="CUST-001"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อลูกค้า / บริษัท / องค์กร *</label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="เช่น บริษัท เอสซีจี เทรดดิ้ง จำกัด"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">เลขประจำตัวผู้เสียภาษี (13 หลัก)</label>
            <input
              type="text"
              maxLength={13}
              value={formData.taxId || ''}
              onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="01055xxxxxxxx"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">ประเภทสำนักงาน</label>
            <select
              value={formData.branchType || 'head'}
              onChange={(e) => setFormData({ ...formData, branchType: e.target.value as 'head' | 'branch' })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
            >
              <option value="head">สำนักงานใหญ่</option>
              <option value="branch">สาขา</option>
            </select>
          </div>

          {formData.branchType === 'branch' && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">รหัสสาขา</label>
                <input
                  type="text"
                  value={formData.branchCode || ''}
                  onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                  placeholder="00001"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อสาขา</label>
                <input
                  type="text"
                  value={formData.branchName || ''}
                  onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                  placeholder="สาขาอโศก"
                />
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">ที่อยู่สำหรับออกเอกสารและใบกำกับภาษี *</label>
          <textarea
            rows={2}
            value={formData.address || ''}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
            placeholder="บ้านเลขที่, อาคาร, ถนน, แขวง/ตำบล, เขต/อำเภอ, จังหวัด, รหัสไปรษณีย์"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">เบอร์โทรศัพท์</label>
            <input
              type="text"
              value={formData.tel || ''}
              onChange={(e) => setFormData({ ...formData, tel: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="02-xxx-xxxx, 08x-xxx-xxxx"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">อีเมล</label>
            <input
              type="email"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="customer@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">ผู้ติดต่อ / แผนก</label>
            <input
              type="text"
              value={formData.contactPerson || ''}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="เช่น คุณกฤษฎา (ฝ่ายจัดซื้อ)"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">เครดิตเทอม (วัน)</label>
            <input
              type="number"
              min={0}
              value={formData.creditDays ?? 30}
              onChange={(e) => setFormData({ ...formData, creditDays: parseInt(e.target.value, 10) || 0 })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="30"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">หมายเหตุเพิ่มเติม</label>
            <input
              type="text"
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="เช่น วางบิลเฉพาะวันศุกร์"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="px-6 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-sm transition-colors"
          >
            บันทึกข้อมูลลูกค้า
          </button>
        </div>
      </form>
    </Modal>
  );
};
